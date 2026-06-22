import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { users } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export const creatorProfileContentRouter = router({
  // Get creator profile
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    const user = await db.select().from(users).where(eq(users.id, ctx.user.id));

    if (!user.length) {
      throw new Error("User not found");
    }

    const profile = user[0];

    return {
      id: profile.id,
      username: profile.name || "",
      email: profile.email,
      role: profile.role,
      createdAt: profile.createdAt,
      galleries: [],
      shorts: [],
      longFormVideos: [],
      gifs: [],
    };
  }),

  // Update profile basic info
  updateProfile: protectedProcedure
    .input(
      z.object({
        username: z.string().min(3).max(50).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");

      const updateData: any = {};
      if (input.username) updateData.name = input.username;

      await db.update(users).set(updateData).where(eq(users.id, ctx.user.id));

      return { success: true, message: "Profile updated successfully" };
    }),

  // Upload custom avatar
  uploadAvatar: protectedProcedure
    .input(
      z.object({
        avatarUrl: z.string().url(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // TODO: Store avatar URL in a creator profile table
      return { success: true, avatarUrl: input.avatarUrl };
    }),

  // Upload custom banner
  uploadBanner: protectedProcedure
    .input(
      z.object({
        bannerUrl: z.string().url(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // TODO: Store banner URL in a creator profile table
      return { success: true, bannerUrl: input.bannerUrl };
    }),

  // Add to gallery
  addToGallery: protectedProcedure
    .input(
      z.object({
        imageUrl: z.string().url(),
        title: z.string().max(255).optional(),
        description: z.string().max(1000).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // TODO: Insert into gallery table
      return {
        success: true,
        galleryId: Math.random(),
        imageUrl: input.imageUrl,
      };
    }),

  // Get gallery
  getGallery: protectedProcedure
    .input(
      z.object({
        creatorId: z.number().optional(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      // TODO: Query gallery table
      return {
        images: [],
        total: 0,
      };
    }),

  // Add short (TikTok-like video)
  addShort: protectedProcedure
    .input(
      z.object({
        videoUrl: z.string().url(),
        title: z.string().max(255),
        description: z.string().max(1000).optional(),
        duration: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // TODO: Insert into shorts table
      return {
        success: true,
        shortId: Math.random(),
        videoUrl: input.videoUrl,
      };
    }),

  // Get shorts
  getShorts: protectedProcedure
    .input(
      z.object({
        creatorId: z.number().optional(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      // TODO: Query shorts table
      return {
        shorts: [],
        total: 0,
      };
    }),

  // Add long-form video
  addLongFormVideo: protectedProcedure
    .input(
      z.object({
        videoUrl: z.string().url(),
        title: z.string().max(255),
        description: z.string().max(2000).optional(),
        duration: z.number(),
        categoryId: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // TODO: Insert into videos table or long_form_videos table
      return {
        success: true,
        videoId: Math.random(),
        videoUrl: input.videoUrl,
      };
    }),

  // Get long-form videos
  getLongFormVideos: protectedProcedure
    .input(
      z.object({
        creatorId: z.number().optional(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      // TODO: Query videos table
      return {
        videos: [],
        total: 0,
      };
    }),

  // Add GIF
  addGif: protectedProcedure
    .input(
      z.object({
        gifUrl: z.string().url(),
        title: z.string().max(255).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // TODO: Insert into gifs table
      return {
        success: true,
        gifId: Math.random(),
        gifUrl: input.gifUrl,
      };
    }),

  // Get GIFs
  getGifs: protectedProcedure
    .input(
      z.object({
        creatorId: z.number().optional(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      // TODO: Query gifs table
      return {
        gifs: [],
        total: 0,
      };
    }),

  // Delete gallery item
  deleteGalleryItem: protectedProcedure
    .input(z.object({ galleryId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      // TODO: Delete from gallery table
      return { success: true };
    }),

  // Delete short
  deleteShort: protectedProcedure
    .input(z.object({ shortId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      // TODO: Delete from shorts table
      return { success: true };
    }),

  // Delete long-form video
  deleteLongFormVideo: protectedProcedure
    .input(z.object({ videoId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      // TODO: Delete from videos table
      return { success: true };
    }),

  // Delete GIF
  deleteGif: protectedProcedure
    .input(z.object({ gifId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      // TODO: Delete from gifs table
      return { success: true };
    }),
});
