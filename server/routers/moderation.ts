import { protectedProcedure, publicProcedure } from "../_core/trpc";
import { z } from "zod";
import * as moderationDb from "../db/moderation";
import { TRPCError } from "@trpc/server";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user?.role !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Only admins can access moderation features",
    });
  }
  return next({ ctx });
});

export const moderationRouter = {
  /**
   * Get pending moderation items
   */
  getPending: adminProcedure
    .input(
      z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      return await moderationDb.getPendingModerationItems(
        input.limit,
        input.offset
      );
    }),

  /**
   * Get all moderation items with filters
   */
  getAll: adminProcedure
    .input(
      z.object({
        status: z
          .enum(["pending", "approved", "rejected", "flagged"])
          .optional(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      return await moderationDb.getModerationItems(
        input.status,
        input.limit,
        input.offset
      );
    }),

  /**
   * Get moderation statistics
   */
  getStats: adminProcedure.query(async () => {
    return await moderationDb.getModerationStats();
  }),

  /**
   * Get content details for review
   */
  getContent: adminProcedure
    .input(z.object({ queueId: z.number() }))
    .query(async ({ input }) => {
      return await moderationDb.getContentForReview(input.queueId);
    }),

  /**
   * Approve content
   */
  approve: adminProcedure
    .input(
      z.object({
        queueId: z.number(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await moderationDb.approveContent(
        input.queueId,
        ctx.user!.id,
        input.notes
      );
    }),

  /**
   * Reject content
   */
  reject: adminProcedure
    .input(
      z.object({
        queueId: z.number(),
        reason: z.string(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await moderationDb.rejectContent(
        input.queueId,
        ctx.user!.id,
        input.reason,
        input.notes
      );
    }),

  /**
   * Flag content for review
   */
  flag: adminProcedure
    .input(
      z.object({
        queueId: z.number(),
        reason: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await moderationDb.flagContent(
        input.queueId,
        ctx.user!.id,
        input.reason
      );
    }),

  /**
   * Get moderator activity log
   */
  getActivityLog: adminProcedure
    .input(
      z.object({
        limit: z.number().default(50),
      })
    )
    .query(async ({ input, ctx }) => {
      return await moderationDb.getModeratorActivityLog(
        ctx.user!.id,
        input.limit
      );
    }),
};
