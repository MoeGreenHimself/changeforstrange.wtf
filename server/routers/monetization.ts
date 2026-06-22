import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import {
  createSubscriptionTier,
  updateSubscriptionTier,
  deactivateSubscriptionTier,
  createSubscription,
  cancelSubscription,
  sendTip,
  getTipsForCreator,
  calculateMonthlyRevenue,
  getCreatorDashboard,
  getActiveSubscribersForCreator,
  getUserSubscriptions,
} from "../db/monetization";

export const monetizationRouter = router({
  // Subscription Tier Management
  subscriptionTier: router({
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        price: z.number().min(0), // in cents
        description: z.string().optional(),
        benefits: z.array(z.string()).default([]),
      }))
      .mutation(async ({ input, ctx }) => {
        // Only creators can create tiers
        if (ctx.user.role !== "admin") {
          throw new Error("Only creators can create subscription tiers");
        }

        return await createSubscriptionTier(
          ctx.user.id,
          input.name,
          input.price,
          input.description || "",
          input.benefits
        );
      }),

    update: protectedProcedure
      .input(z.object({
        tierId: z.string(),
        name: z.string().optional(),
        price: z.number().optional(),
        description: z.string().optional(),
        benefits: z.array(z.string()).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Only creator who owns the tier can update
        return await updateSubscriptionTier(input.tierId, ctx.user.id, {
          name: input.name,
          price: input.price,
          description: input.description,
          benefits: input.benefits,
        });
      }),

    deactivate: protectedProcedure
      .input(z.object({
        tierId: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Only creator who owns the tier can deactivate
        return await deactivateSubscriptionTier(input.tierId);
      }),
  }),

  // Subscription Management
  subscription: router({
    subscribe: protectedProcedure
      .input(z.object({
        creatorId: z.number(),
        tierId: z.string(),
        price: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        // User cannot subscribe to themselves
        if (ctx.user.id === input.creatorId) {
          throw new Error("Cannot subscribe to yourself");
        }

        return await createSubscription(
          ctx.user.id,
          input.creatorId,
          input.tierId,
          input.price
        );
      }),

    cancel: protectedProcedure
      .input(z.object({
        subscriptionId: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        return await cancelSubscription(input.subscriptionId);
      }),

    getActive: protectedProcedure
      .query(async ({ ctx }) => {
        return await getUserSubscriptions(ctx.user.id);
      }),
  }),

  // Tips System
  tips: router({
    send: protectedProcedure
      .input(z.object({
        toCreatorId: z.number(),
        amount: z.number().min(1), // in cents
        message: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return await sendTip(
          ctx.user.id,
          input.toCreatorId,
          input.amount,
          input.message
        );
      }),

    getForCreator: protectedProcedure
      .input(z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
      }))
      .query(async ({ input, ctx }) => {
        return await getTipsForCreator(ctx.user.id, input.limit, input.offset);
      }),
  }),

  // Earnings & Dashboard
  earnings: router({
    getMonthly: protectedProcedure
      .input(z.object({
        period: z.string(), // YYYY-MM format
      }))
      .query(async ({ input, ctx }) => {
        return await calculateMonthlyRevenue(ctx.user.id, input.period);
      }),

    getDashboard: protectedProcedure
      .query(async ({ ctx }) => {
        return await getCreatorDashboard(ctx.user.id);
      }),

    getSubscribers: protectedProcedure
      .query(async ({ ctx }) => {
        return await getActiveSubscribersForCreator(ctx.user.id);
      }),
  }),
});
