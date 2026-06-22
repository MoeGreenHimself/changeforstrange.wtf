import { protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import {
  analyzeContentForTags,
  analyzeVideoMetadata,
  refineTagSuggestions,
} from "../services/aiTagAnalyzer";
import * as tagsDb from "../db/tags";

export const autoTagsRouter = {
  /**
   * Generate tag suggestions for a video
   */
  suggestTags: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        description: z.string().optional(),
        contentType: z.string(),
        videoUrl: z.string().optional(),
        duration: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Analyze content for tags
        const tags = await analyzeContentForTags(
          input.title,
          input.description || "",
          input.contentType,
          input.duration
        );

        // If video URL provided, get additional suggestions
        let additionalTags: typeof tags = [];
        if (input.videoUrl) {
          additionalTags = await analyzeVideoMetadata(
            input.videoUrl,
            input.title,
            input.description || ""
          );
        }

        // Combine and deduplicate tags
        const allTags = [...tags, ...additionalTags];
        const uniqueTags = Array.from(
          new Map(allTags.map((t) => [t.tag, t])).values()
        ).sort((a, b) => b.confidence - a.confidence);

        return {
          success: true,
          tags: uniqueTags.slice(0, 12),
        };
      } catch (error) {
        console.error("Error suggesting tags:", error);
        return {
          success: false,
          tags: [],
          error: "Failed to generate tag suggestions",
        };
      }
    }),

  /**
   * Apply tags to a video
   */
  applyTags: protectedProcedure
    .input(
      z.object({
        videoId: z.number(),
        tags: z.array(z.string()),
      })
    )
    .mutation(async ({ input }) => {
      try {
        await tagsDb.addTagsToVideo(input.videoId, input.tags);
        return {
          success: true,
          message: "Tags applied successfully",
        };
      } catch (error) {
        console.error("Error applying tags:", error);
        return {
          success: false,
          error: "Failed to apply tags",
        };
      }
    }),

  /**
   * Get tags for a video
   */
  getVideoTags: protectedProcedure
    .input(z.object({ videoId: z.number() }))
    .query(async ({ input }) => {
      try {
        const tags = await tagsDb.getVideoTags(input.videoId);
        return {
          success: true,
          tags: tags.map((t) => t.tag),
        };
      } catch (error) {
        console.error("Error getting video tags:", error);
        return {
          success: false,
          tags: [],
          error: "Failed to get video tags",
        };
      }
    }),

  /**
   * Refine tag suggestions based on user feedback
   */
  refineTags: protectedProcedure
    .input(
      z.object({
        originalTags: z.array(
          z.object({
            tag: z.string(),
            confidence: z.number(),
            category: z.enum(["content", "performer", "mood", "setting", "other"]),
          })
        ),
        accepted: z.array(z.string()),
        rejected: z.array(z.string()),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const refinedTags = await refineTagSuggestions(input.originalTags, {
          accepted: input.accepted,
          rejected: input.rejected,
        });

        return {
          success: true,
          tags: refinedTags,
        };
      } catch (error) {
        console.error("Error refining tags:", error);
        return {
          success: false,
          tags: [],
          error: "Failed to refine tags",
        };
      }
    }),

  /**
   * Search videos by tag
   */
  searchByTag: protectedProcedure
    .input(
      z.object({
        tag: z.string(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      try {
        const results = await tagsDb.searchVideosByTag(
          input.tag,
          input.limit,
          input.offset
        );

        return {
          success: true,
          results,
        };
      } catch (error) {
        console.error("Error searching by tag:", error);
        return {
          success: false,
          results: [],
          error: "Failed to search by tag",
        };
      }
    }),

  /**
   * Get popular tags
   */
  getPopularTags: protectedProcedure
    .input(z.object({ limit: z.number().default(20) }))
    .query(async ({ input }) => {
      try {
        const tags = await tagsDb.getPopularTags(input.limit);
        return {
          success: true,
          tags,
        };
      } catch (error) {
        console.error("Error getting popular tags:", error);
        return {
          success: false,
          tags: [],
          error: "Failed to get popular tags",
        };
      }
    }),

  /**
   * Get tag suggestions for autocomplete
   */
  getTagSuggestions: protectedProcedure
    .input(
      z.object({
        query: z.string(),
        limit: z.number().default(10),
      })
    )
    .query(async ({ input }) => {
      try {
        const suggestions = await tagsDb.getTagSuggestions(
          input.query,
          input.limit
        );
        return {
          success: true,
          suggestions,
        };
      } catch (error) {
        console.error("Error getting tag suggestions:", error);
        return {
          success: false,
          suggestions: [],
          error: "Failed to get tag suggestions",
        };
      }
    }),
};
