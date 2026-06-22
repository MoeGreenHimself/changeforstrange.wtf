import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";

export const searchRouter = router({
  searchVideos: publicProcedure
    .input(
      z.object({
        query: z.string().min(1),
        categoryId: z.string().optional(),
        contentRating: z.enum(["SFW", "NSFW", "restricted"]).optional(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      // Placeholder for full-text search implementation
      return [
        {
          id: "video1",
          title: `Search result for "${input.query}"`,
          description: "Matching video",
          creatorId: 1,
          contentRating: input.contentRating || "SFW",
          categoryId: input.categoryId,
          views: 1000,
          createdAt: new Date(),
        },
      ];
    }),
});
