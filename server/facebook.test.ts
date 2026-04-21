import { describe, it, expect } from "vitest";
import * as facebookOAuth from "./_core/facebookOAuth";

describe("Facebook OAuth", () => {
  it("should generate valid OAuth URL", () => {
    const appId = "test-app-id";
    const redirectUri = "http://localhost:3000/callback";

    const authUrl = facebookOAuth.getFacebookAuthUrl(redirectUri, appId);

    expect(authUrl).toContain("facebook.com");
    expect(authUrl).toContain(`client_id=${appId}`);
    expect(authUrl).toContain("redirect_uri=");
    expect(authUrl).toContain("scope=");
  });

  it("should verify webhook signature correctly", () => {
    const appSecret = "test-secret";
    const body = JSON.stringify({ test: "data" });
    const crypto = require("crypto");
    const hash = crypto
      .createHmac("sha256", appSecret)
      .update(body)
      .digest("hex");
    const signature = `sha256=${hash}`;

    const isValid = facebookOAuth.verifyWebhookSignature(signature, body, appSecret);
    expect(isValid).toBe(true);
  });

  it("should reject invalid webhook signature", () => {
    const appSecret = "test-secret";
    const body = JSON.stringify({ test: "data" });
    const invalidSignature = "sha256=invalid";

    const isValid = facebookOAuth.verifyWebhookSignature(
      invalidSignature,
      body,
      appSecret
    );
    expect(isValid).toBe(false);
  });

  it("should handle Facebook API errors gracefully", async () => {
    // Test that error handling works
    try {
      // This will fail because we don't have valid credentials, but it should throw an error
      await facebookOAuth.getUserPages("invalid-token");
    } catch (error: any) {
      expect(error.message).toContain("Failed to get user pages");
    }
  });
});
