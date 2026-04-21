import axios from "axios";

const FACEBOOK_API_VERSION = "v18.0";
const FACEBOOK_GRAPH_API = `https://graph.facebook.com/${FACEBOOK_API_VERSION}`;

/**
 * Get Facebook OAuth authorization URL
 */
export function getFacebookAuthUrl(redirectUri: string, appId: string): string {
  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: redirectUri,
    scope: "pages_manage_metadata,pages_read_engagement,pages_manage_posts",
    response_type: "code",
    state: Math.random().toString(36).substring(7),
  });

  return `https://www.facebook.com/${FACEBOOK_API_VERSION}/dialog/oauth?${params.toString()}`;
}

/**
 * Exchange authorization code for access token
 */
export async function exchangeCodeForToken(
  code: string,
  redirectUri: string,
  appId: string,
  appSecret: string
): Promise<{ accessToken: string; expiresIn: number }> {
  try {
    const response = await axios.get(`${FACEBOOK_GRAPH_API}/oauth/access_token`, {
      params: {
        client_id: appId,
        client_secret: appSecret,
        redirect_uri: redirectUri,
        code,
      },
    });

    return {
      accessToken: response.data.access_token,
      expiresIn: response.data.expires_in,
    };
  } catch (error: any) {
    throw new Error(`Failed to exchange code for token: ${error.message}`);
  }
}

/**
 * Get user's Facebook pages
 */
export async function getUserPages(accessToken: string): Promise<any[]> {
  try {
    const response = await axios.get(`${FACEBOOK_GRAPH_API}/me/accounts`, {
      params: {
        access_token: accessToken,
        fields: "id,name,picture,access_token",
      },
    });

    return response.data.data;
  } catch (error: any) {
    throw new Error(`Failed to get user pages: ${error.message}`);
  }
}

/**
 * Get page details
 */
export async function getPageDetails(pageId: string, pageAccessToken: string): Promise<any> {
  try {
    const response = await axios.get(`${FACEBOOK_GRAPH_API}/${pageId}`, {
      params: {
        access_token: pageAccessToken,
        fields: "id,name,picture,about,category",
      },
    });

    return response.data;
  } catch (error: any) {
    throw new Error(`Failed to get page details: ${error.message}`);
  }
}

/**
 * Subscribe to page webhook events
 */
export async function subscribeToPageWebhook(
  pageId: string,
  pageAccessToken: string,
  webhookUrl: string
): Promise<boolean> {
  try {
    const response = await axios.post(
      `${FACEBOOK_GRAPH_API}/${pageId}/subscribed_apps`,
      {},
      {
        params: {
          access_token: pageAccessToken,
          subscribed_fields: "messages,feed",
        },
      }
    );

    return response.data.success;
  } catch (error: any) {
    throw new Error(`Failed to subscribe to webhook: ${error.message}`);
  }
}

/**
 * Post a comment reply on Facebook
 */
export async function postCommentReply(
  commentId: string,
  message: string,
  pageAccessToken: string
): Promise<{ id: string }> {
  try {
    const response = await axios.post(
      `${FACEBOOK_GRAPH_API}/${commentId}/comments`,
      {
        message,
      },
      {
        params: {
          access_token: pageAccessToken,
        },
      }
    );

    return { id: response.data.id };
  } catch (error: any) {
    throw new Error(`Failed to post comment reply: ${error.message}`);
  }
}

/**
 * Send a message to a user
 */
export async function sendMessage(
  recipientId: string,
  message: string,
  pageAccessToken: string
): Promise<{ id: string }> {
  try {
    const response = await axios.post(
      `${FACEBOOK_GRAPH_API}/me/messages`,
      {
        recipient: { id: recipientId },
        message: { text: message },
      },
      {
        params: {
          access_token: pageAccessToken,
        },
      }
    );

    return { id: response.data.message_id };
  } catch (error: any) {
    throw new Error(`Failed to send message: ${error.message}`);
  }
}

/**
 * Verify webhook signature
 */
export function verifyWebhookSignature(
  signature: string,
  body: string,
  appSecret: string
): boolean {
  const crypto = require("crypto");
  const hash = crypto
    .createHmac("sha256", appSecret)
    .update(body)
    .digest("hex");

  return `sha256=${hash}` === signature;
}
