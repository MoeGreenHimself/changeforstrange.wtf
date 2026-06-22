import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import { storageProviders, storageConnections, uploadJobs, videoMetadata, videoContentRatings } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

export const uploadsRouter = router({
  /**
   * Get available storage providers
   */
  getStorageProviders: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

    const providers = await db.select().from(storageProviders).where(eq(storageProviders.isActive, 1 as any));
    return providers;
  }),

  /**
   * Get user's connected storage accounts
   */
  getConnectedStorages: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

    const connections = await db
      .select()
      .from(storageConnections)
      .where(and(eq(storageConnections.userId, ctx.user!.id), eq(storageConnections.isActive, 1 as any)));

    return connections;
  }),

  /**
   * Connect a storage provider (OAuth flow)
   */
  connectStorage: protectedProcedure
    .input(
      z.object({
        providerId: z.number(),
        accessToken: z.string(),
        refreshToken: z.string().optional(),
        folderPath: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const provider = await db.select().from(storageProviders).where(eq(storageProviders.id, input.providerId)).limit(1);

      if (!provider.length) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Storage provider not found" });
      }

      const connection = await db.insert(storageConnections).values({
        userId: ctx.user!.id,
        providerId: input.providerId,
        accessToken: input.accessToken,
        refreshToken: input.refreshToken,
        folderPath: input.folderPath || "/",
        isActive: 1,
      });

      return { success: true, connectionId: connection[0] };
    }),

  /**
   * Disconnect storage provider
   */
  disconnectStorage: protectedProcedure
    .input(z.object({ connectionId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const connection = await db
        .select()
        .from(storageConnections)
        .where(and(eq(storageConnections.id, input.connectionId), eq(storageConnections.userId, ctx.user!.id)))
        .limit(1);

      if (!connection.length) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Storage connection not found" });
      }

      await db
        .update(storageConnections)
        .set({ isActive: 0, disconnectedAt: new Date().toISOString() as any })
        .where(eq(storageConnections.id, input.connectionId));

      return { success: true };
    }),

  /**
   * Initiate video upload
   */
  initiateUpload: protectedProcedure
    .input(
      z.object({
        storageConnectionId: z.number(),
        fileName: z.string(),
        fileSize: z.number(),
        mimeType: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      // Verify storage connection belongs to user
      const connection = await db
        .select()
        .from(storageConnections)
        .where(
          and(
            eq(storageConnections.id, input.storageConnectionId),
            eq(storageConnections.userId, ctx.user!.id),
            eq(storageConnections.isActive, 1 as any)
          )
        )
        .limit(1);

      if (!connection.length) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Storage connection not found or inactive" });
      }

      const uploadJob = await db.insert(uploadJobs).values({
        userId: ctx.user!.id,
        storageConnectionId: input.storageConnectionId,
        fileName: input.fileName,
        fileSize: input.fileSize.toString(),
        mimeType: input.mimeType,
        status: "pending",
        uploadProgress: 0,
      });

      return {
        uploadJobId: uploadJob[0],
        status: "pending",
      };
    }),

  /**
   * Update upload progress
   */
  updateUploadProgress: protectedProcedure
    .input(
      z.object({
        uploadJobId: z.number(),
        progress: z.number().min(0).max(100),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const job = await db
        .select()
        .from(uploadJobs)
        .where(and(eq(uploadJobs.id, input.uploadJobId), eq(uploadJobs.userId, ctx.user!.id)))
        .limit(1);

      if (!job.length) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Upload job not found" });
      }

      await db
        .update(uploadJobs)
        .set({
          uploadProgress: input.progress,
          status: input.progress === 100 ? "processing" : "uploading",
          startedAt: job[0].startedAt || new Date().toISOString() as any,
        })
        .where(eq(uploadJobs.id, input.uploadJobId));

      return { success: true };
    }),

  /**
   * Complete upload and add video metadata
   */
  completeUpload: protectedProcedure
    .input(
      z.object({
        uploadJobId: z.number(),
        remoteFileId: z.string(),
        remoteFileUrl: z.string(),
        title: z.string(),
        description: z.string().optional(),
        category: z.string(),
        tags: z.array(z.string()).optional(),
        contentRating: z.enum(["sfw", "nsfw", "restricted"]).default("sfw"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const job = await db
        .select()
        .from(uploadJobs)
        .where(and(eq(uploadJobs.id, input.uploadJobId), eq(uploadJobs.userId, ctx.user!.id)))
        .limit(1);

      if (!job.length) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Upload job not found" });
      }

      // Update upload job
      await db
        .update(uploadJobs)
        .set({
          status: "completed",
          remoteFileId: input.remoteFileId,
          remoteFileUrl: input.remoteFileUrl,
          uploadProgress: 100,
          completedAt: new Date().toISOString() as any,
        })
        .where(eq(uploadJobs.id, input.uploadJobId));

      // Create video metadata (videoId will be auto-generated)
      const metadata = await db.insert(videoMetadata).values({
        videoId: 0, // Placeholder, should be updated with actual video ID
        uploadJobId: input.uploadJobId,
        title: input.title,
        description: input.description,
        category: input.category,
        tags: input.tags ? JSON.stringify(input.tags) : null,
        isProcessing: 1 as any,
        processingProgress: 0,
      });

      // Create content rating
      await db.insert(videoContentRatings).values({
        videoId: 0, // Placeholder
        rating: input.contentRating as any,
        ratedBy: ctx.user!.id,
      });

      return {
        success: true,
        uploadJobId: input.uploadJobId,
        message: "Video uploaded successfully. Processing will begin shortly.",
      };
    }),

  /**
   * Get upload history
   */
  getUploadHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const jobs = await db
        .select()
        .from(uploadJobs)
        .where(eq(uploadJobs.userId, ctx.user!.id))
        .limit(input.limit)
        .offset(input.offset);

      return jobs;
    }),

  /**
   * Cancel upload
   */
  cancelUpload: protectedProcedure
    .input(z.object({ uploadJobId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const job = await db
        .select()
        .from(uploadJobs)
        .where(and(eq(uploadJobs.id, input.uploadJobId), eq(uploadJobs.userId, ctx.user!.id)))
        .limit(1);

      if (!job.length) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Upload job not found" });
      }

      await db
        .update(uploadJobs)
        .set({
          status: "failed",
          errorMessage: "Upload cancelled by user",
        })
        .where(eq(uploadJobs.id, input.uploadJobId));

      return { success: true };
    }),
});
