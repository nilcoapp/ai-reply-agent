import { Request, Response } from "express";
import * as facebookOAuth from "./facebookOAuth";
import * as db from "../db";
import { generateAgentReply } from "./agentLLM";

/**
 * Verify Facebook webhook token
 */
export function verifyWebhookToken(req: Request): boolean {
  const token = req.query["hub.verify_token"] as string;
  // Use environment variable or default
  const expectedToken = process.env.FACEBOOK_WEBHOOK_TOKEN || "my_secure_webhook_token_2026";
  
  // Debug: log the token being used
  if (!process.env.FACEBOOK_WEBHOOK_TOKEN) {
    console.warn("[Facebook Webhook] FACEBOOK_WEBHOOK_TOKEN not set in environment, using default");
  }

  console.log(`[Facebook Webhook] Verification attempt:`);
  console.log(`  Received token: ${token}`);
  console.log(`  Expected token: ${expectedToken}`);
  console.log(`  Match: ${token === expectedToken}`);

  return token === expectedToken;
}

/**
 * Handle Facebook webhook events
 */
export async function handleWebhookEvent(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const signature = req.headers["x-hub-signature-256"] as string;
    const body = JSON.stringify(req.body);
    const appSecret = process.env.FACEBOOK_APP_SECRET;

    // Skip signature verification if no secret (for testing)
    if (appSecret && signature) {
      if (!facebookOAuth.verifyWebhookSignature(signature, body, appSecret)) {
        res.status(403).json({ error: "Invalid signature" });
        return;
      }
    }

    const data = req.body;

    if (data.object !== "page") {
      res.status(200).json({ received: true });
      return;
    }

    // Process each entry
    for (const entry of data.entry || []) {
      const pageId = entry.id;

      // Handle messages (direct messages to page)
      if (entry.messaging) {
        for (const event of entry.messaging) {
          if (event.message && !event.message.is_echo && event.message.text) {
            await handleMessage(pageId, event);
          }
        }
      }

      // Handle comments on posts
      if (entry.changes) {
        for (const change of entry.changes) {
          if (change.field === "feed" && change.value) {
            // Handle comments
            if (change.value.comment_id && change.value.message) {
              await handleComment(pageId, change.value);
            }
            // Handle posts
            if (change.value.post_id && change.value.message) {
              await handlePost(pageId, change.value);
            }
          }
        }
      }
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error("[Facebook Webhook] Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

/**
 * Handle incoming direct message
 */
async function handleMessage(pageId: string, event: any): Promise<void> {
  try {
    const senderId = event.sender.id;
    const messageText = event.message.text;
    const messageId = event.message.mid;

    console.log(`[Facebook] Received message from ${senderId}: ${messageText}`);

    // Get page details
    const page = await db.getFacebookPageByPageId(pageId);
    if (!page) {
      console.warn(`[Facebook] Page ${pageId} not found in database`);
      return;
    }

    // Get agent
    const agent = await db.getAgentById(page.agentId);
    if (!agent) {
      console.warn(`[Facebook] Agent ${page.agentId} not found`);
      return;
    }

    // Get knowledge base
    const knowledgeBase = await db.getAgentKnowledge(agent.id);

    // Generate AI response
    const aiResponse = await generateAgentReply(agent, messageText, knowledgeBase);

    // Send response
    await facebookOAuth.sendMessage(senderId, aiResponse, page.accessToken);

    console.log(`[Facebook] Replied to message from ${senderId}`);
  } catch (error) {
    console.error("[Facebook] Error handling message:", error);
  }
}

/**
 * Handle incoming comment on post
 */
async function handleComment(pageId: string, value: any): Promise<void> {
  try {
    const commentId = value.comment_id;
    const senderName = value.from?.name || "Unknown";
    const senderId = value.from?.id || "unknown";
    const commentText = value.message;
    const postId = value.post_id;

    console.log(`[Facebook] Received comment ${commentId} from ${senderId}: ${commentText}`);

    // Get page details
    const page = await db.getFacebookPageByPageId(pageId);
    if (!page) {
      console.warn(`[Facebook] Page ${pageId} not found in database`);
      return;
    }

    // Get agent
    const agent = await db.getAgentById(page.agentId);
    if (!agent) {
      console.warn(`[Facebook] Agent ${page.agentId} not found`);
      return;
    }

    // Get knowledge base
    const knowledgeBase = await db.getAgentKnowledge(agent.id);

    // Generate AI response
    const aiResponse = await generateAgentReply(agent, commentText, knowledgeBase);

    // Post reply
    await facebookOAuth.postCommentReply(commentId, aiResponse, page.accessToken);

    console.log(`[Facebook] Replied to comment ${commentId}`);
  } catch (error) {
    console.error("[Facebook] Error handling comment:", error);
  }
}

/**
 * Handle post interactions
 */
async function handlePost(pageId: string, value: any): Promise<void> {
  try {
    const postId = value.post_id;
    const postText = value.message;

    console.log(`[Facebook] Received post interaction on ${postId}`);

    // Get page details
    const page = await db.getFacebookPageByPageId(pageId);
    if (!page) {
      console.warn(`[Facebook] Page ${pageId} not found in database`);
      return;
    }

    // Get agent
    const agent = await db.getAgentById(page.agentId);
    if (!agent) {
      console.warn(`[Facebook] Agent ${page.agentId} not found`);
      return;
    }

    console.log(`[Facebook] Processing post ${postId} with agent ${agent.name}`);
  } catch (error) {
    console.error("[Facebook] Error handling post:", error);
  }
}
