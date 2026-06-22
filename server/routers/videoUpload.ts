import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { videos } from "../../drizzle/schema";
import { storagePut } from "../storage";
import { eq } from "drizzle-orm";

export const videoUploadRouter = router({
  // Initiate video upload (get presigned URL)
  initiateUpload: protectedProcedure
    .input(
      z.object({
        filename: z.string().min(1).max(255),
        mimeType: z.string().regex(/^video\//),
        size: z.number().min(1).max(5 * 1024 * 1024 * 1024), // 5GB max
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");

      // Generate unique video key
      const videoKey = `videos/${ctx.user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}`;

      return {
        videoKey,
        uploadUrl: `/api/upload/${videoKey}`,
        expiresIn: 3600, // 1 hour
      };
    }),

  // Complete upload and create video record
  completeUpload: protectedProcedure
    .input(
      z.object({
        videoKey: z.string(),
        title: z.string().min(1).max(255),
        description: z.string().max(2000).optional(),
        categoryId: z.number().optional(),
        isPublished: z.boolean().default(true),
        thumbnail: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");

      // Create video record
      const result = await db.insert(videos).values({
        creatorId: ctx.user.id,
        title: input.title,
        description: input.description || null,
        videoUrl: `https://storage.example.com/${input.videoKey}`,
        thumbnailUrl: input.thumbnail || null,
        duration: 0, // Will be updated after processing
        viewCount: 0,
        isLiveStream: 0,
        isPublished: input.isPublished ? 1 : 0,
        categoryId: input.categoryId || 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      return {
        videoId: result[0].insertId,
        status: "processing",
        message: "Video uploaded successfully. Processing will begin shortly.",
      };
    }),

  // Get upload status
  getUploadStatus: protectedProcedure
    .input(z.object({ videoId: z.number() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");

      const video = await db
        .select()
        .from(videos)
        .where(eq(videos.id, input.videoId));

      if (!video.length) {
        throw new Error("Video not found");
      }

      if (video[0].creatorId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      return {
        videoId: video[0].id,
        status: video[0].isPublished ? "published" : "draft",
        progress: video[0].isPublished ? 100 : 50,
        duration: video[0].duration,
        resolution: "1080p", // Will be dynamic
      };
    }),

  // Get creator's videos
  getCreatorVideos: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(20),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");

      const creatorVideos = await db
        .select()
        .from(videos)
        .where(eq(videos.creatorId, ctx.user.id))
        .limit(input.limit)
        .offset(input.offset);

      return {
        videos: creatorVideos.map((v) => ({
          id: v.id,
          title: v.title,
          description: v.description,
          thumbnailUrl: v.thumbnailUrl,
          duration: v.duration,
          views: v.viewCount,
          isPublished: v.isPublished === 1,
          createdAt: v.createdAt,
        })),
        total: creatorVideos.length,
      };
    }),

  // Delete video
  deleteVideo: protectedProcedure
    .input(z.object({ videoId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");

      const video = await db
        .select()
        .from(videos)
        .where(eq(videos.id, input.videoId));

      if (!video.length) {
        throw new Error("Video not found");
      }

      if (video[0].creatorId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      // Soft delete by unpublishing
      await db
        .update(videos)
        .set({ isPublished: 0, updatedAt: new Date().toISOString() })
        .where(eq(videos.id, input.videoId));

      return { success: true, message: "Video deleted successfully" };
    }),

  // Update video metadata
  updateVideo: protectedProcedure
    .input(
      z.object({
        videoId: z.number(),
        title: z.string().min(1).max(255).optional(),
        description: z.string().max(2000).optional(),
        isPublished: z.boolean().optional(),
        categoryId: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");

      const video = await db
        .select()
        .from(videos)
        .where(eq(videos.id, input.videoId));

      if (!video.length) {
        throw new Error("Video not found");
      }

      if (video[0].creatorId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      const updateData: any = {
        updatedAt: new Date().toISOString(),
      };

      if (input.title !== undefined) updateData.title = input.title;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.isPublished !== undefined) updateData.isPublished = input.isPublished ? 1 : 0;
      if (input.categoryId !== undefined) updateData.categoryId = input.categoryId;

      await db
        .update(videos)
        .set(updateData)
        .where(eq(videos.id, input.videoId));

      return { success: true, message: "Video updated successfully" };
    }),
});
