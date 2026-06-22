import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { getCategories, getVideosByCategory, searchVideos, getVideoById, createVideo, updateUserAgeVerification, updateUserCreatorStatus, getVideosByContentRating, trackVideoView, getVideoWithMetadata } from "../db";

export const videosRouter = router({
  // Get all categories
  getCategories: publicProcedure.query(async () => {
    return await getCategories();
  }),

  // Get videos by category
  getByCategory: publicProcedure
    .input(z.object({ categoryId: z.number(), limit: z.number().default(20), offset: z.number().default(0) }))
    .query(async ({ input }) => {
      return await getVideosByCategory(input.categoryId, input.limit, input.offset);
    }),

  // Search videos with filters
  search: publicProcedure
    .input(z.object({
      query: z.string().default(""),
      categoryId: z.number().optional(),
      creatorId: z.number().optional(),
      limit: z.number().default(20),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      return await searchVideos(input.query, {
        categoryId: input.categoryId,
        creatorId: input.creatorId,
      }, input.limit, input.offset);
    }),

  // Get video by ID
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return await getVideoById(input.id);
    }),

  // Upload video (protected - requires authentication)
  upload: protectedProcedure
    .input(z.object({
      title: z.string().min(1).max(255),
      description: z.string().optional(),
      categoryId: z.number(),
      videoUrl: z.string().url(),
      thumbnailUrl: z.string().url().optional(),
      duration: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      if (!(ctx.user as any).isContentCreator) {
        throw new Error("You must be a verified content creator to upload videos");
      }

      await createVideo({
        title: input.title,
        description: input.description,
        creatorId: ctx.user.id,
        categoryId: input.categoryId,
        videoUrl: input.videoUrl,
        thumbnailUrl: input.thumbnailUrl,
        duration: input.duration,
        isLiveStream: false,
        isPublished: true,
      });

      return { success: true };
    }),

  // Verify age (protected)
  verifyAge: protectedProcedure.mutation(async ({ ctx }) => {
    await updateUserAgeVerification(ctx.user.id);
    return { success: true };
  }),

  // Request creator status (protected)
  requestCreatorStatus: protectedProcedure.mutation(async ({ ctx }) => {
    await updateUserCreatorStatus(ctx.user.id, true);
    return { success: true };
  }),

  // Get videos by content rating (SFW/NSFW)
  getByContentRating: publicProcedure
    .input(z.object({
      rating: z.enum(["sfw", "nsfw", "restricted"]),
      limit: z.number().default(20),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      return await getVideosByContentRating(input.rating, input.limit, input.offset);
    }),

  // Get video with metadata and content rating
  getWithMetadata: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return await getVideoWithMetadata(input.id);
    }),

  // Track video view
  trackView: publicProcedure
    .input(z.object({ videoId: z.number() }))
    .mutation(async ({ input }) => {
      await trackVideoView(input.videoId);
      return { success: true };
    }),
});
