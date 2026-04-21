import { Router, Request, Response } from "express";
import * as facebookWebhook from "./_core/facebookWebhook";

const router = Router();

/**
 * Verify Facebook webhook
 */
router.get("/facebook", (req: Request, res: Response) => {
  if (facebookWebhook.verifyWebhookToken(req)) {
    const challenge = req.query["hub.challenge"];
    res.status(200).send(challenge);
  } else {
    res.status(403).json({ error: "Invalid token" });
  }
});

/**
 * Handle Facebook webhook events
 */
router.post("/facebook", async (req: Request, res: Response) => {
  await facebookWebhook.handleWebhookEvent(req, res);
});

export default router;
