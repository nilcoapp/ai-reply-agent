import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import webhookRouter from "../webhooks";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  registerStorageProxy(app);
  registerOAuthRoutes(app);
  
  // Webhook routes (MUST be before Vite)
  app.use("/api/webhooks", webhookRouter);
  
  // Simple webhook endpoint for Facebook verification (MUST be before Vite)
  app.get("/webhook", (req, res) => {
    try {
      const mode = req.query["hub.mode"];
      const challenge = req.query["hub.challenge"];
      
      console.log("[Webhook] GET /webhook");
      console.log("  mode:", mode);
      console.log("  challenge:", challenge);
      
      if (mode === "subscribe" && challenge) {
        console.log("[Webhook] SUCCESS");
        res.setHeader("Content-Type", "text/plain");
        res.status(200).send(String(challenge));
      } else {
        console.log("[Webhook] FAILED");
        res.setHeader("Content-Type", "application/json");
        res.status(403).json({ error: "Invalid request" });
      }
    } catch (error) {
      console.error("[Webhook] ERROR:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  app.post("/webhook", (req, res) => {
    try {
      console.log("[Webhook] POST /webhook");
      console.log("  body:", JSON.stringify(req.body));
      res.status(200).json({ received: true });
    } catch (error) {
      console.error("[Webhook] POST ERROR:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  // tRPC API (MUST be before Vite)
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  
  // development mode uses Vite, production mode uses static files
  // Vite MUST be registered last as it catches all unmatched routes
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
