import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { storagePut } from "../storage";
import { getDb } from "../db";
import { users } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";

/**
 * Generate a random suffix to prevent S3 key enumeration
 */
function generateRandomSuffix(): string {
  return crypto.randomBytes(8).toString("hex");
}

/**
 * Generate a safe S3 key for uploads
 */
function generateS3Key(userId: number, type: "avatar" | "banner" | "gallery" | "short" | "video" | "gif", originalFileName?: string): string {
  const suffix = generateRandomSuffix();
  const timestamp = Date.now();
  const extension = originalFileName?.split(".").pop() || "bin";
  return `users/${userId}/${type}/${timestamp}-${suffix}.${extension}`;
}

export const s3UploadRouter = router({
  // Upload avatar
  uploadAvatar: protectedProcedure
    .input(
      z.object({
        fileData: z.string(), // Base64 encoded file data
        fileName: z.string(),
        mimeType: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const buffer = Buffer.from(input.fileData, "base64");
        const s3Key = generateS3Key(ctx.user.id, "avatar", input.fileName);

        const { url } = await storagePut(s3Key, buffer, input.mimeType);

        // Update user avatar in database
        const db = await getDb();
        if (db) {
          // TODO: Add avatar field to users table or create creatorProfiles table
          // await db.update(users).set({ avatar: url }).where(eq(users.id, ctx.user.id));
        }

        return {
          success: true,
          url,
          key: s3Key,
        };
      } catch (error) {
        throw new Error(`Avatar upload failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }),

  // Upload banner
  uploadBanner: protectedProcedure
    .input(
      z.object({
        fileData: z.string(), // Base64 encoded file data
        fileName: z.string(),
        mimeType: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const buffer = Buffer.from(input.fileData, "base64");
        const s3Key = generateS3Key(ctx.user.id, "banner", input.fileName);

        const { url } = await storagePut(s3Key, buffer, input.mimeType);

        // Update user banner in database
        const db = await getDb();
        if (db) {
          // TODO: Add banner field to users table or create creatorProfiles table
          // await db.update(users).set({ banner: url }).where(eq(users.id, ctx.user.id));
        }

        return {
          success: true,
          url,
          key: s3Key,
        };
      } catch (error) {
        throw new Error(`Banner upload failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }),

  // Upload gallery image
  uploadGalleryImage: protectedProcedure
    .input(
      z.object({
        fileData: z.string(), // Base64 encoded file data
        fileName: z.string(),
        mimeType: z.string(),
        title: z.string().optional(),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const buffer = Buffer.from(input.fileData, "base64");
        const s3Key = generateS3Key(ctx.user.id, "gallery", input.fileName);

        const { url } = await storagePut(s3Key, buffer, input.mimeType);

        // TODO: Insert into gallery table with metadata
        // const db = await getDb();
        // if (db) {
        //   await db.insert(gallery).values({
        //     userId: ctx.user.id,
        //     imageUrl: url,
        //     s3Key,
        //     title: input.title,
        //     description: input.description,
        //     createdAt: new Date(),
        //   });
        // }

        return {
          success: true,
          url,
          key: s3Key,
        };
      } catch (error) {
        throw new Error(`Gallery upload failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }),

  // Upload short video
  uploadShort: protectedProcedure
    .input(
      z.object({
        fileData: z.string(), // Base64 encoded file data
        fileName: z.string(),
        mimeType: z.string(),
        title: z.string(),
        description: z.string().optional(),
        duration: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const buffer = Buffer.from(input.fileData, "base64");
        const s3Key = generateS3Key(ctx.user.id, "short", input.fileName);

        const { url } = await storagePut(s3Key, buffer, input.mimeType);

        // TODO: Insert into shorts table
        // const db = await getDb();
        // if (db) {
        //   await db.insert(shorts).values({
        //     userId: ctx.user.id,
        //     videoUrl: url,
        //     s3Key,
        //     title: input.title,
        //     description: input.description,
        //     duration: input.duration,
        //     createdAt: new Date(),
        //   });
        // }

        return {
          success: true,
          url,
          key: s3Key,
        };
      } catch (error) {
        throw new Error(`Short upload failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }),

  // Upload long-form video
  uploadLongFormVideo: protectedProcedure
    .input(
      z.object({
        fileData: z.string(), // Base64 encoded file data
        fileName: z.string(),
        mimeType: z.string(),
        title: z.string(),
        description: z.string().optional(),
        duration: z.number(),
        categoryId: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const buffer = Buffer.from(input.fileData, "base64");
        const s3Key = generateS3Key(ctx.user.id, "video", input.fileName);

        const { url } = await storagePut(s3Key, buffer, input.mimeType);

        // TODO: Insert into videos table
        // const db = await getDb();
        // if (db) {
        //   await db.insert(videos).values({
        //     creatorId: ctx.user.id,
        //     videoUrl: url,
        //     s3Key,
        //     title: input.title,
        //     description: input.description,
        //     duration: input.duration,
        //     categoryId: input.categoryId,
        //     isPublished: false,
        //     createdAt: new Date(),
        //   });
        // }

        return {
          success: true,
          url,
          key: s3Key,
        };
      } catch (error) {
        throw new Error(`Video upload failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }),

  // Upload GIF
  uploadGif: protectedProcedure
    .input(
      z.object({
        fileData: z.string(), // Base64 encoded file data
        fileName: z.string(),
        mimeType: z.string(),
        title: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const buffer = Buffer.from(input.fileData, "base64");
        const s3Key = generateS3Key(ctx.user.id, "gif", input.fileName);

        const { url } = await storagePut(s3Key, buffer, input.mimeType);

        // TODO: Insert into gifs table
        // const db = await getDb();
        // if (db) {
        //   await db.insert(gifs).values({
        //     userId: ctx.user.id,
        //     gifUrl: url,
        //     s3Key,
        //     title: input.title,
        //     createdAt: new Date(),
        //   });
        // }

        return {
          success: true,
          url,
          key: s3Key,
        };
      } catch (error) {
        throw new Error(`GIF upload failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }),

  // Get presigned download URL for a file
  getDownloadUrl: protectedProcedure
    .input(
      z.object({
        s3Key: z.string(),
      })
    )
    .query(async ({ input, ctx }) => {
      try {
        const { storageGet } = await import("../storage");
        const { url } = await storageGet(input.s3Key);
        return { url };
      } catch (error) {
        throw new Error(`Failed to get download URL: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }),
});
