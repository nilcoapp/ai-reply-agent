import { Request, Response } from "express";
import * as facebookOAuth from "./facebookOAuth";
import * as db from "../db";
import { generateAgentReply } from "./agentLLM";

/**
 * Verify Facebook webhook token
 */
export function verifyWebhookToken(req: Request): boolean {
  const token = req.query["hub.verify_token"];
  const expectedToken = process.env.FACEBOOK_WEBHOOK_TOKEN;

  return token === expectedToken;
}

/**
 * Handle Facebook webhook events
 */
export async function handleWebhookEvent(
  req: Request,
  res: Response
): Promise<void> {
  const signature = req.headers["x-hub-signature-256"] as string;
  const body = JSON.stringify(req.body);
  const appSecret = process.env.FACEBOOK_APP_SECRET;

  if (!appSecret) {
    res.status(500).json({ error: "Facebook app secret not configured" });
    return;
  }

  // Verify webhook signature
  if (!facebookOAuth.verifyWebhookSignature(signature, body, appSecret)) {
    res.status(403).json({ error: "Invalid signature" });
    return;
  }

  const data = req.body;

  if (data.object !== "page") {
    res.status(200).json({ received: true });
    return;
  }

  // Process each entry
  for (const entry of data.entry) {
    const pageId = entry.id;

    // Handle messages
    if (entry.messaging) {
      for (const event of entry.messaging) {
        if (event.message && !event.message.is_echo) {
          await handleMessage(pageId, event);
        }
      }
    }

    // Handle comments
    if (entry.changes) {
      for (const change of entry.changes) {
        if (change.field === "feed" && change.value.comment_id) {
          await handleComment(pageId, change.value);
        }
      }
    }
  }

  res.status(200).json({ received: true });
}

/**
 * Handle incoming message
 */
async function handleMessage(pageId: string, event: any): Promise<void> {
  try {
    const senderId = event.sender.id;
    const messageText = event.message.text;
    const messageId = event.message.mid;

    // Get page details
    const page = await db.getFacebookPageByPageId(pageId);
    if (!page) {
      console.warn(`Page ${pageId} not found in database`);
      return;
    }

    // Get agent
    const agent = await db.getAgentById(page.agentId);
    if (!agent) {
      console.warn(`Agent ${page.agentId} not found`);
      return;
    }

    // Store interaction
    const interaction = await db.createFacebookInteraction({
      pageId,
      facebookId: messageId,
      type: "message",
      senderName: senderId,
      senderFacebookId: senderId,
      content: messageText,
    });

    // Generate AI response
    const knowledgeBase = await db.getAgentKnowledge(agent.id);
    const aiResponse = await generateAgentReply(agent, messageText, knowledgeBase);

    // Send response
    await facebookOAuth.sendMessage(senderId, aiResponse, page.accessToken);

    // Mark as replied
    // Note: interaction ID would be returned from the database in a real scenario
    // For now, we'll skip marking as replied since we don't have the ID

    console.log(`[Facebook] Replied to message from ${senderId}`);
  } catch (error) {
    console.error("[Facebook] Error handling message:", error);
  }
}

/**
 * Handle incoming comment
 */
async function handleComment(pageId: string, value: any): Promise<void> {
  try {
    const commentId = value.comment_id;
    const senderName = value.from?.name || "Unknown";
    const senderId = value.from?.id || "unknown";
    const commentText = value.message;
    const postId = value.post_id;

    // Get page details
    const page = await db.getFacebookPageByPageId(pageId);
    if (!page) {
      console.warn(`Page ${pageId} not found in database`);
      return;
    }

    // Get agent
    const agent = await db.getAgentById(page.agentId);
    if (!agent) {
      console.warn(`Agent ${page.agentId} not found`);
      return;
    }

    // Store interaction
    const interaction = await db.createFacebookInteraction({
      pageId,
      facebookId: commentId,
      type: "comment",
      senderName,
      senderFacebookId: senderId,
      content: commentText,
      parentId: postId,
    });

    // Generate AI response
    const knowledgeBase = await db.getAgentKnowledge(agent.id);
    const aiResponse = await generateAgentReply(agent, commentText, knowledgeBase);

    // Post reply
    await facebookOAuth.postCommentReply(commentId, aiResponse, page.accessToken);

    // Mark as replied
    // Note: interaction ID would be returned from the database in a real scenario
    // For now, we'll skip marking as replied since we don't have the ID

    console.log(`[Facebook] Replied to comment ${commentId}`);
  } catch (error) {
    console.error("[Facebook] Error handling comment:", error);
  }
}
