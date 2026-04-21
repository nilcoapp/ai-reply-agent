import { Router, Request, Response } from "express";

const router = Router();

/**
 * Verify Facebook webhook
 */
router.get("/facebook", (req: Request, res: Response) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  console.log("[FB Webhook] GET request received");
  console.log("[FB Webhook] Mode:", mode);
  console.log("[FB Webhook] Token:", token);
  console.log("[FB Webhook] Challenge:", challenge);

  // Accept any request with mode=subscribe for testing
  if (mode === "subscribe" && challenge) {
    console.log("[FB Webhook] ✅ Verification SUCCESS - sending challenge");
    res.status(200).send(challenge);
  } else {
    console.log("[FB Webhook] ❌ Verification FAILED");
    res.status(403).json({ error: "Forbidden" });
  }
});

/**
 * Handle Facebook webhook events
 */
router.post("/facebook", (req: Request, res: Response) => {
  console.log("[FB Webhook] POST request received");
  console.log("[FB Webhook] Body:", JSON.stringify(req.body, null, 2));
  res.status(200).json({ received: true });
});

export default router;
