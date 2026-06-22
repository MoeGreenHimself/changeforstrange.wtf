import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import {
  createNotification,
  getUserNotifications,
  markNotificationAsRead,
  deleteNotification,
  getUserNotificationPreferences,
  createNotificationPreferences,
  updateNotificationPreferences,
} from "../db";

export const notificationsRouter = router({
  // Get user's notifications
  getNotifications: protectedProcedure
    .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }))
    .query(async ({ input, ctx }) => {
      return await getUserNotifications(ctx.user.id, input.limit, input.offset);
    }),

  // Mark notification as read
  markAsRead: protectedProcedure
    .input(z.object({ notificationId: z.number() }))
    .mutation(async ({ input }) => {
      await markNotificationAsRead(input.notificationId);
      return { success: true };
    }),

  // Delete notification
  delete: protectedProcedure
    .input(z.object({ notificationId: z.number() }))
    .mutation(async ({ input }) => {
      await deleteNotification(input.notificationId);
      return { success: true };
    }),

  // Get user's notification preferences
  getPreferences: protectedProcedure.query(async ({ ctx }) => {
    let prefs = await getUserNotificationPreferences(ctx.user.id);
    
    // Create default preferences if they don't exist
    if (!prefs) {
      await createNotificationPreferences(ctx.user.id);
      prefs = await getUserNotificationPreferences(ctx.user.id);
    }
    
    return prefs;
  }),

  // Update notification preferences
  updatePreferences: protectedProcedure
    .input(z.object({
      inAppToasts: z.boolean().optional(),
      pushNotifications: z.boolean().optional(),
      emailNotifications: z.boolean().optional(),
      notificationCenter: z.boolean().optional(),
      videoUploadNotifications: z.boolean().optional(),
      creatorVerifiedNotifications: z.boolean().optional(),
      newFollowerNotifications: z.boolean().optional(),
      commentNotifications: z.boolean().optional(),
      liveStreamNotifications: z.boolean().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await updateNotificationPreferences(ctx.user.id, input as any);
      return { success: true };
    }),

  // Create notification (admin/system only)
  create: protectedProcedure
    .input(z.object({
      userId: z.number(),
      type: z.enum(["video_upload", "creator_verified", "new_follower", "comment", "live_stream", "system"]),
      title: z.string(),
      message: z.string().optional(),
      relatedVideoId: z.number().optional(),
      relatedUserId: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      // Only allow users to create notifications for themselves or admins
      if (ctx.user.id !== input.userId && (ctx.user as any).role !== "admin") {
        throw new Error("Unauthorized");
      }

      await createNotification({
        userId: input.userId,
        type: input.type,
        title: input.title,
        message: input.message,
        relatedVideoId: input.relatedVideoId,
        relatedUserId: input.relatedUserId,
      });

      return { success: true };
    }),
});
