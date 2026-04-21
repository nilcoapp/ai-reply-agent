import { describe, it, expect, beforeEach, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "test",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("Agents Router", () => {
  describe("agents.create", () => {
    it("should create a new agent", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.agents.create({
        name: "Test Agent",
        description: "A test agent",
        personality: "friendly",
        tone: "casual",
        language: "ar",
      });

      expect(result).toBeDefined();
      expect(result.name).toBe("Test Agent");
      expect(result.userId).toBe(ctx.user.id);
    });

    it("should require a name", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.agents.create({
          name: "",
          personality: "friendly",
          tone: "casual",
          language: "ar",
        });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });
  });

  describe("agents.list", () => {
    it("should return agents for the user", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Create an agent first
      await caller.agents.create({
        name: "Test Agent",
        personality: "friendly",
        tone: "casual",
        language: "ar",
      });

      // List agents
      const agents = await caller.agents.list();
      expect(Array.isArray(agents)).toBe(true);
      expect(agents.length).toBeGreaterThan(0);
      expect(agents[0].userId).toBe(ctx.user.id);
    });
  });

  describe("agents.update", () => {
    it("should update agent properties", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Create an agent
      const created = await caller.agents.create({
        name: "Original Name",
        personality: "friendly",
        tone: "casual",
        language: "ar",
      });

      // Update it
      const updated = await caller.agents.update({
        id: created.id,
        name: "Updated Name",
        personality: "formal",
      });

      expect(updated.name).toBe("Updated Name");
      expect(updated.personality).toBe("formal");
    });

    it("should prevent updating another user's agent", async () => {
      const ctx1 = createAuthContext(1);
      const ctx2 = createAuthContext(2);
      const caller1 = appRouter.createCaller(ctx1);
      const caller2 = appRouter.createCaller(ctx2);

      // Create an agent as user 1
      const created = await caller1.agents.create({
        name: "User 1 Agent",
        personality: "friendly",
        tone: "casual",
        language: "ar",
      });

      // Try to update as user 2
      try {
        await caller2.agents.update({
          id: created.id,
          name: "Hacked",
        });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.code).toBe("NOT_FOUND");
      }
    });
  });

  describe("agents.delete", () => {
    it("should delete an agent", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Create an agent
      const created = await caller.agents.create({
        name: "To Delete",
        personality: "friendly",
        tone: "casual",
        language: "ar",
      });

      // Delete it
      await caller.agents.delete({ id: created.id });

      // Try to get it
      try {
        await caller.agents.get({ id: created.id });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.code).toBe("NOT_FOUND");
      }
    });
  });
});

describe("Knowledge Router", () => {
  describe("knowledge.add", () => {
    it("should add knowledge to an agent", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Create an agent
      const agent = await caller.agents.create({
        name: "Test Agent",
        personality: "friendly",
        tone: "casual",
        language: "ar",
      });

      // Add knowledge
      const result = await caller.knowledge.add({
        agentId: agent.id,
        category: "product",
        title: "Product Info",
        content: "This is a test product",
      });

      expect(result).toBeDefined();
      expect(result.title).toBe("Product Info");
    });
  });

  describe("knowledge.getByAgent", () => {
    it("should retrieve knowledge for an agent", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Create an agent
      const agent = await caller.agents.create({
        name: "Test Agent",
        personality: "friendly",
        tone: "casual",
        language: "ar",
      });

      // Add knowledge
      await caller.knowledge.add({
        agentId: agent.id,
        category: "product",
        title: "Product Info",
        content: "This is a test product",
      });

      // Get knowledge
      const knowledge = await caller.knowledge.getByAgent({
        agentId: agent.id,
      });

      expect(Array.isArray(knowledge)).toBe(true);
      expect(knowledge.length).toBeGreaterThan(0);
      expect(knowledge[0].title).toBe("Product Info");
    });
  });
});

describe("Conversations Router", () => {
  describe("conversations.create", () => {
    it("should create a new conversation", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Create an agent
      const agent = await caller.agents.create({
        name: "Test Agent",
        personality: "friendly",
        tone: "casual",
        language: "ar",
      });

      // Create a conversation
      const result = await caller.conversations.create({
        agentId: agent.id,
        title: "Test Conversation",
      });

      expect(result).toBeDefined();
      expect(result.agentId).toBe(agent.id);
    });
  });
});
