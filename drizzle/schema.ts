import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Agents table - stores AI agents created by users
 */
export const agents = mysqlTable("agents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  personality: varchar("personality", { length: 50 }).notNull(), // "formal", "friendly", "playful"
  tone: varchar("tone", { length: 50 }).notNull(), // "professional", "casual", "humorous"
  language: varchar("language", { length: 20 }).default("ar").notNull(), // "ar", "en"
  style: text("style"), // Custom style instructions
  isActive: int("isActive").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Agent = typeof agents.$inferSelect;
export type InsertAgent = typeof agents.$inferInsert;

/**
 * Knowledge base table - stores information for training agents
 */
export const knowledgeBase = mysqlTable("knowledge_base", {
  id: int("id").autoincrement().primaryKey(),
  agentId: int("agentId").notNull().references(() => agents.id, { onDelete: "cascade" }),
  category: varchar("category", { length: 100 }).notNull(), // e.g., "product", "service", "faq"
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type KnowledgeItem = typeof knowledgeBase.$inferSelect;
export type InsertKnowledgeItem = typeof knowledgeBase.$inferInsert;

/**
 * Conversations table - stores conversation sessions
 */
export const conversations = mysqlTable("conversations", {
  id: int("id").autoincrement().primaryKey(),
  agentId: int("agentId").notNull().references(() => agents.id, { onDelete: "cascade" }),
  userId: int("userId").notNull().references(() => users.id),
  title: varchar("title", { length: 255 }),
  isActive: int("isActive").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = typeof conversations.$inferInsert;

/**
 * Messages table - stores individual messages in conversations
 */
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  conversationId: int("conversationId").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  role: mysqlEnum("role", ["user", "agent"]).notNull(), // who sent the message
  content: text("content").notNull(),
  isApproved: int("isApproved").default(1).notNull(), // for agent responses
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

/**
 * Facebook pages table - stores Facebook pages connected to agents
 */
export const facebookPages = mysqlTable("facebook_pages", {
  id: int("id").autoincrement().primaryKey(),
  agentId: int("agentId").notNull().references(() => agents.id, { onDelete: "cascade" }),
  pageId: varchar("pageId", { length: 255 }).notNull().unique(),
  pageName: varchar("pageName", { length: 255 }).notNull(),
  accessToken: text("accessToken").notNull(), // Encrypted
  isActive: int("isActive").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FacebookPage = typeof facebookPages.$inferSelect;
export type InsertFacebookPage = typeof facebookPages.$inferInsert;

/**
 * Facebook interactions table - stores comments and messages from Facebook
 */
export const facebookInteractions = mysqlTable("facebook_interactions", {
  id: int("id").autoincrement().primaryKey(),
  pageId: varchar("pageId", { length: 255 }).notNull(),
  conversationId: int("conversationId").references(() => conversations.id, { onDelete: "cascade" }),
  facebookId: varchar("facebookId", { length: 255 }).notNull().unique(), // Comment or message ID from Facebook
  type: mysqlEnum("type", ["comment", "message"]).notNull(),
  senderName: varchar("senderName", { length: 255 }).notNull(),
  senderFacebookId: varchar("senderFacebookId", { length: 255 }).notNull(),
  content: text("content").notNull(),
  parentId: varchar("parentId", { length: 255 }), // For threaded comments
  isReplied: int("isReplied").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FacebookInteraction = typeof facebookInteractions.$inferSelect;
export type InsertFacebookInteraction = typeof facebookInteractions.$inferInsert;