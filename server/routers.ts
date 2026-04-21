import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { generateAgentReply } from "./_core/agentLLM";
import { facebookRouter } from "./routers/facebook";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Agent management routers
  agents: router({
    list: protectedProcedure.query(({ ctx }) =>
      db.getUserAgents(ctx.user.id)
    ),
    
    get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ ctx, input }) => {
      const agent = await db.getAgentById(input.id);
      if (!agent || agent.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      return agent;
    }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        personality: z.enum(["formal", "friendly", "playful"]),
        tone: z.enum(["professional", "casual", "humorous"]),
        language: z.enum(["ar", "en"]).default("ar"),
        style: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const result = await db.createAgent(ctx.user.id, input as any);
        return result;
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        personality: z.enum(["formal", "friendly", "playful"]).optional(),
        tone: z.enum(["professional", "casual", "humorous"]).optional(),
        language: z.enum(["ar", "en"]).optional(),
        style: z.string().optional(),
        isActive: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const agent = await db.getAgentById(input.id);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        const { id, ...data } = input;
        return db.updateAgent(id, data);
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const agent = await db.getAgentById(input.id);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        return db.deleteAgent(input.id);
      }),
  }),

  // Knowledge base routers
  knowledge: router({
    getByAgent: protectedProcedure
      .input(z.object({ agentId: z.number() }))
      .query(async ({ ctx, input }) => {
        const agent = await db.getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        return db.getAgentKnowledge(input.agentId);
      }),
    
    add: protectedProcedure
      .input(z.object({
        agentId: z.number(),
        category: z.string(),
        title: z.string(),
        content: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const agent = await db.getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        return db.addKnowledgeItem(input);
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number(), agentId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const agent = await db.getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        return db.deleteKnowledgeItem(input.id);
      }),
  }),

  // Conversation routers
  conversations: router({
    getByAgent: protectedProcedure
      .input(z.object({ agentId: z.number() }))
      .query(async ({ ctx, input }) => {
        const agent = await db.getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        return db.getAgentConversations(input.agentId);
      }),
    
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const conversation = await db.getConversation(input.id);
        if (!conversation) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        const agent = await db.getAgentById(conversation.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        return conversation;
      }),
    
    create: protectedProcedure
      .input(z.object({
        agentId: z.number(),
        title: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const agent = await db.getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        return db.createConversation({
          agentId: input.agentId,
          userId: ctx.user.id,
          title: input.title,
        });
      }),
  }),

  // Message routers
  messages: router({
    getByConversation: protectedProcedure
      .input(z.object({ conversationId: z.number() }))
      .query(async ({ ctx, input }) => {
        const conversation = await db.getConversation(input.conversationId);
        if (!conversation) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        const agent = await db.getAgentById(conversation.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        return db.getConversationMessages(input.conversationId);
      }),
    
    send: protectedProcedure
      .input(z.object({
        conversationId: z.number(),
        content: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const conversation = await db.getConversation(input.conversationId);
        if (!conversation) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        const agent = await db.getAgentById(conversation.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        
        // Add user message
        await db.addMessage({
          conversationId: input.conversationId,
          role: "user",
          content: input.content,
        });
        
        // Generate AI response using LLM
        try {
          const knowledgeBase = await db.getAgentKnowledge(agent.id);
          const aiResponse = await generateAgentReply(agent, input.content, knowledgeBase);
          
          // Add AI response to conversation
          await db.addMessage({
            conversationId: input.conversationId,
            role: "agent",
            content: aiResponse,
          });
          
          return { success: true, response: aiResponse };
        } catch (error) {
          console.error("[Messages] Error generating AI response:", error);
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to generate response" });
        }
      }),
  }),
  
  // Facebook integration
  facebook: facebookRouter,
});

export type AppRouter = typeof appRouter;
