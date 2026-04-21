import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  createFacebookPage,
  getFacebookPagesByAgent,
  deleteFacebookPage,
  getFacebookInteractionsByPage,
  updateFacebookInteractionAsReplied,
  createFacebookInteraction,
  getAgentById,
} from "../db";

export const facebookRouter = router({
  // Connect a Facebook page to an agent
  connectPage: protectedProcedure
    .input(
      z.object({
        agentId: z.number(),
        pageId: z.string(),
        pageName: z.string(),
        accessToken: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify agent belongs to user
      const agent = await getAgentById(input.agentId);
      if (!agent || agent.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      try {
        const result = await createFacebookPage({
          agentId: input.agentId,
          pageId: input.pageId,
          pageName: input.pageName,
          accessToken: input.accessToken,
        });

        return { success: true, message: "تم ربط صفحة فيسبوك بنجاح" };
      } catch (error: any) {
        if (error.message.includes("Duplicate entry")) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "هذه الصفحة مربوطة بالفعل",
          });
        }
        throw error;
      }
    }),

  // Get Facebook pages for an agent
  getPages: protectedProcedure
    .input(z.object({ agentId: z.number() }))
    .query(async ({ ctx, input }) => {
      const agent = await getAgentById(input.agentId);
      if (!agent || agent.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      return await getFacebookPagesByAgent(input.agentId);
    }),

  // Disconnect a Facebook page
  disconnectPage: protectedProcedure
    .input(z.object({ pageId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      // Verify page belongs to user's agent
      // TODO: Add proper authorization check
      
      try {
        await deleteFacebookPage(input.pageId);
        return { success: true, message: "تم فصل الصفحة بنجاح" };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "فشل فصل الصفحة",
        });
      }
    }),

  // Get interactions (comments/messages) from a Facebook page
  getInteractions: protectedProcedure
    .input(z.object({ pageId: z.string() }))
    .query(async ({ input }) => {
      return await getFacebookInteractionsByPage(input.pageId);
    }),

  // Mark interaction as replied
  markAsReplied: protectedProcedure
    .input(z.object({ interactionId: z.number() }))
    .mutation(async ({ input }) => {
      try {
        await updateFacebookInteractionAsReplied(input.interactionId);
        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "فشل تحديث الحالة",
        });
      }
    }),

  // Store a Facebook interaction (called by webhook)
  storeInteraction: protectedProcedure
    .input(
      z.object({
        pageId: z.string(),
        facebookId: z.string(),
        type: z.enum(["comment", "message"]),
        senderName: z.string(),
        senderFacebookId: z.string(),
        content: z.string(),
        parentId: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        await createFacebookInteraction({
          pageId: input.pageId,
          facebookId: input.facebookId,
          type: input.type,
          senderName: input.senderName,
          senderFacebookId: input.senderFacebookId,
          content: input.content,
          parentId: input.parentId,
          isReplied: 0,
        });

        return { success: true };
      } catch (error: any) {
        if (error.message.includes("Duplicate entry")) {
          // Interaction already exists
          return { success: true };
        }
        throw error;
      }
    }),
});
