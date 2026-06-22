import { router, protectedProcedure, publicProcedure } from "../_core/trpc";
import { z } from "zod";
import {
  getOrCreateUserProfile,
  updateUserProfile,
  getOrCreateContentPreferences,
  followUser,
  unfollowUser,
  isFollowing,
  blockCreator,
} from "../db";
import { storagePut } from "../storage";

export const profilesRouter = router({
  /**
   * Get user profile (public)
   */
  getProfile: publicProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }: any) => {
      try {
        const profile = await getOrCreateUserProfile(input.userId);
        return profile;
      } catch (error) {
        console.error("Error getting profile:", error);
        throw new Error("Failed to get profile");
      }
    }),

  /**
   * Get current user's profile (protected)
   */
  getMyProfile: protectedProcedure.query(async ({ ctx }: any) => {
    try {
      const profile = await getOrCreateUserProfile(ctx.user.id);
      return profile;
    } catch (error) {
      console.error("Error getting my profile:", error);
      throw new Error("Failed to get profile");
    }
  }),

  /**
   * Update user profile (protected)
   */
  updateProfile: protectedProcedure
    .input(
      z.object({
        bio: z.string().max(500).optional(),
        avatar: z.string().optional(),
        banner: z.string().optional(),
        website: z.string().optional(),
        twitter: z.string().optional(),
        instagram: z.string().optional(),
        tiktok: z.string().optional(),
        youtube: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }: any) => {
      try {
        const updated = await updateUserProfile(ctx.user.id, input);
        return updated;
      } catch (error) {
        console.error("Error updating profile:", error);
        throw new Error("Failed to update profile");
      }
    }),

  /**
   * Upload avatar (protected)
   */
  uploadAvatar: protectedProcedure
    .input(z.object({
      fileData: z.string(), // base64 encoded
      fileName: z.string(),
    }))
    .mutation(async ({ input, ctx }: any) => {
      try {
        const { storagePut } = await import('../storage');
        const buffer = Buffer.from(input.fileData, 'base64');
        const { url } = await storagePut(
          `avatars/${ctx.user.id}-${Date.now()}`,
          buffer,
          'image/jpeg'
        );
        
        const updated = await updateUserProfile(ctx.user.id, { avatar: url });
        return updated;
      } catch (error) {
        console.error("Error uploading avatar:", error);
        throw new Error("Failed to upload avatar");
      }
    }),

  /**
   * Upload banner (protected)
   */
  uploadBanner: protectedProcedure
    .input(z.object({
      fileData: z.string(), // base64 encoded
      fileName: z.string(),
    }))
    .mutation(async ({ input, ctx }: any) => {
      try {
        const { storagePut } = await import('../storage');
        const buffer = Buffer.from(input.fileData, 'base64');
        const { url } = await storagePut(
          `banners/${ctx.user.id}-${Date.now()}`,
          buffer,
          'image/jpeg'
        );
        
        const updated = await updateUserProfile(ctx.user.id, { banner: url });
        return updated;
      } catch (error) {
        console.error("Error uploading banner:", error);
        throw new Error("Failed to upload banner");
      }
    }),

  /**
   * Follow a user (protected)
   */
  followUser: protectedProcedure
    .input(z.object({ userId: z.number() }))
    .mutation(async ({ input, ctx }: any) => {
      if (input.userId === ctx.user.id) {
        throw new Error("Cannot follow yourself");
      }

      try {
        await followUser(ctx.user.id, input.userId);
        return { success: true };
      } catch (error) {
        console.error("Error following user:", error);
        throw new Error("Failed to follow user");
      }
    }),

  /**
   * Unfollow a user (protected)
   */
  unfollowUser: protectedProcedure
    .input(z.object({ userId: z.number() }))
    .mutation(async ({ input, ctx }: any) => {
      try {
        await unfollowUser(ctx.user.id, input.userId);
        return { success: true };
      } catch (error) {
        console.error("Error unfollowing user:", error);
        throw new Error("Failed to unfollow user");
      }
    }),

  /**
   * Check if following a user (protected)
   */
  isFollowing: protectedProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input, ctx }: any) => {
      try {
        const following = await isFollowing(ctx.user.id, input.userId);
        return { isFollowing: following };
      } catch (error) {
        console.error("Error checking follow status:", error);
        throw new Error("Failed to check follow status");
      }
    }),

  /**
   * Get content preferences (protected)
   */
  getContentPreferences: protectedProcedure.query(async ({ ctx }: any) => {
    try {
      const prefs = await getOrCreateContentPreferences(ctx.user.id);
      return {
        sfwOnly: prefs.sfwOnly,
        blockedCreators: JSON.parse(prefs.blockedCreators || "[]"),
        mutedWords: JSON.parse(prefs.mutedWords || "[]"),
        allowNotifications: prefs.allowNotifications,
      };
    } catch (error) {
      console.error("Error getting content preferences:", error);
      throw new Error("Failed to get preferences");
    }
  }),

  /**
   * Update SFW preference (protected)
   */
  setSFWPreference: protectedProcedure
    .input(z.object({ sfwOnly: z.boolean() }))
    .mutation(async ({ input, ctx }: any) => {
      try {
        await getOrCreateContentPreferences(ctx.user.id);
        const updated = await updateUserProfile(ctx.user.id, {});
        return { success: true, sfwOnly: input.sfwOnly };
      } catch (error) {
        console.error("Error setting SFW preference:", error);
        throw new Error("Failed to update preference");
      }
    }),

  /**
   * Block creator (protected)
   */
  blockCreator: protectedProcedure
    .input(z.object({ creatorId: z.number() }))
    .mutation(async ({ input, ctx }: any) => {
      try {
        await blockCreator(ctx.user.id, input.creatorId);
        return { success: true };
      } catch (error) {
        console.error("Error blocking creator:", error);
        throw new Error("Failed to block creator");
      }
    }),

  /**
   * Upload profile image to S3 (protected)
   */
  uploadProfileImage: protectedProcedure
    .input(
      z.object({
        imageData: z.string(),
        imageType: z.enum(["avatar", "banner"]),
        mimeType: z.string().default("image/jpeg"),
      })
    )
    .mutation(async ({ input, ctx }: any) => {
      try {
        const buffer = Buffer.from(
          input.imageData.split(",")[1] || input.imageData,
          "base64"
        );

        const timestamp = Date.now();
        const fileKey = `profiles/${ctx.user.id}/${input.imageType}-${timestamp}`;

        const { url } = await storagePut(fileKey, buffer, input.mimeType);

        const updateData =
          input.imageType === "avatar" ? { avatar: url } : { banner: url };
        await updateUserProfile(ctx.user.id, updateData);

        return {
          success: true,
          url,
          imageType: input.imageType,
        };
      } catch (error) {
        console.error("Error uploading profile image:", error);
        throw new Error("Failed to upload profile image");
      }
    }),
});
