import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, InsertAgent, InsertKnowledgeItem, InsertConversation, InsertMessage, agents, knowledgeBase, conversations, messages, facebookPages, facebookInteractions, InsertFacebookPage, InsertFacebookInteraction } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Agent queries
export async function createAgent(userId: number, data: InsertAgent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(agents).values({ ...data, userId });
  return result;
}

export async function getAgentById(agentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(agents).where(eq(agents.id, agentId)).limit(1);
  return result[0];
}

export async function getUserAgents(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(agents).where(eq(agents.userId, userId));
}

export async function updateAgent(agentId: number, data: Partial<InsertAgent>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(agents).set(data).where(eq(agents.id, agentId));
}

export async function deleteAgent(agentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.delete(agents).where(eq(agents.id, agentId));
}

// Knowledge base queries
export async function addKnowledgeItem(data: InsertKnowledgeItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(knowledgeBase).values(data);
}

export async function getAgentKnowledge(agentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(knowledgeBase).where(eq(knowledgeBase.agentId, agentId));
}

export async function deleteKnowledgeItem(itemId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.delete(knowledgeBase).where(eq(knowledgeBase.id, itemId));
}

// Conversation queries
export async function createConversation(data: InsertConversation) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(conversations).values(data);
  return result;
}

export async function getConversation(conversationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(conversations).where(eq(conversations.id, conversationId)).limit(1);
  return result[0];
}

export async function getAgentConversations(agentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(conversations).where(eq(conversations.agentId, agentId));
}

export async function updateConversation(conversationId: number, data: Partial<InsertConversation>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(conversations).set(data).where(eq(conversations.id, conversationId));
}

// Message queries
export async function addMessage(data: InsertMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(messages).values(data);
}

export async function getConversationMessages(conversationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(messages).where(eq(messages.conversationId, conversationId));
}

// Facebook Pages queries
export async function createFacebookPage(data: InsertFacebookPage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(facebookPages).values(data);
  return result;
}

export async function getFacebookPagesByAgent(agentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.select().from(facebookPages).where(eq(facebookPages.agentId, agentId));
}

export async function getFacebookPageByPageId(pageId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.select().from(facebookPages).where(eq(facebookPages.pageId, pageId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function deleteFacebookPage(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(facebookPages).where(eq(facebookPages.id, id));
}

// Facebook Interactions queries
export async function createFacebookInteraction(data: InsertFacebookInteraction) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(facebookInteractions).values(data);
  return result;
}

export async function getFacebookInteractionsByPage(pageId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.select().from(facebookInteractions).where(eq(facebookInteractions.pageId, pageId));
}

export async function updateFacebookInteractionAsReplied(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(facebookInteractions).set({ isReplied: 1 }).where(eq(facebookInteractions.id, id));
}

