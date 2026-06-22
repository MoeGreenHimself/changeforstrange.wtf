import { router, protectedProcedure, publicProcedure } from "../_core/trpc";
import { z } from "zod";
import * as analyticsDb from "../db/analytics";

export const analyticsRouter = router({
  /**
   * Get top search terms driving traffic to creator's content
   */
  getTopSearchTerms: protectedProcedure
    .input(
      z.object({
        limit: z.number().int().min(1).max(100).default(20),
        offset: z.number().int().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!ctx.user) throw new Error("Unauthorized");

      try {
        const terms = await analyticsDb.getTopSearchTermsByClicks(
          ctx.user.id,
          input.limit,
          input.offset
        );

        return {
          success: true,
          data: terms,
          count: terms.length,
        };
      } catch (error) {
        console.error("Error fetching top search terms:", error);
        throw new Error("Failed to fetch top search terms");
      }
    }),

  /**
   * Get detailed metrics for a specific search term
   */
  getSearchTermMetrics: protectedProcedure
    .input(
      z.object({
        searchTerm: z.string().min(1).max(255),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!ctx.user) throw new Error("Unauthorized");

      try {
        const metrics = await analyticsDb.getSearchTermMetrics(
          ctx.user.id,
          input.searchTerm
        );

        return {
          success: true,
          data: metrics,
        };
      } catch (error) {
        console.error("Error fetching search term metrics:", error);
        throw new Error("Failed to fetch search term metrics");
      }
    }),

  /**
   * Get trends for a specific search term over time
   */
  getSearchTermTrends: protectedProcedure
    .input(
      z.object({
        searchTerm: z.string().min(1).max(255),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!ctx.user) throw new Error("Unauthorized");

      try {
        const trends = await analyticsDb.getSearchTermTrends(
          ctx.user.id,
          input.searchTerm,
          input.startDate,
          input.endDate
        );

        return {
          success: true,
          data: trends,
          count: trends.length,
        };
      } catch (error) {
        console.error("Error fetching search term trends:", error);
        throw new Error("Failed to fetch search term trends");
      }
    }),

  /**
   * Get daily search performance summary
   */
  getDailyPerformance: protectedProcedure
    .input(
      z.object({
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!ctx.user) throw new Error("Unauthorized");

      try {
        const performance = await analyticsDb.getDailySearchPerformance(
          ctx.user.id,
          input.startDate,
          input.endDate
        );

        return {
          success: true,
          data: performance,
          count: performance.length,
        };
      } catch (error) {
        console.error("Error fetching daily performance:", error);
        throw new Error("Failed to fetch daily performance");
      }
    }),

  /**
   * Get overall search performance summary
   */
  getPerformanceSummary: protectedProcedure
    .input(
      z.object({
        days: z.number().int().min(1).max(365).default(30),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!ctx.user) throw new Error("Unauthorized");

      try {
        const summary = await analyticsDb.getSearchPerformanceSummary(
          ctx.user.id,
          input.days
        );

        return {
          success: true,
          data: summary,
        };
      } catch (error) {
        console.error("Error fetching performance summary:", error);
        throw new Error("Failed to fetch performance summary");
      }
    }),

  /**
   * Get search terms driving traffic to a specific video
   */
  getSearchTermsForVideo: protectedProcedure
    .input(
      z.object({
        videoId: z.number().int().min(1),
        limit: z.number().int().min(1).max(50).default(10),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!ctx.user) throw new Error("Unauthorized");

      try {
        const terms = await analyticsDb.getSearchTermsForVideo(
          ctx.user.id,
          input.videoId,
          input.limit
        );

        return {
          success: true,
          data: terms,
          count: terms.length,
        };
      } catch (error) {
        console.error("Error fetching search terms for video:", error);
        throw new Error("Failed to fetch search terms for video");
      }
    }),

  /**
   * Compare performance of multiple search terms
   */
  compareSearchTerms: protectedProcedure
    .input(
      z.object({
        searchTerms: z.array(z.string().min(1).max(255)).min(2).max(10),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!ctx.user) throw new Error("Unauthorized");

      try {
        const comparison = await analyticsDb.compareSearchTerms(
          ctx.user.id,
          input.searchTerms
        );

        return {
          success: true,
          data: comparison,
          count: comparison.length,
        };
      } catch (error) {
        console.error("Error comparing search terms:", error);
        throw new Error("Failed to compare search terms");
      }
    }),

  /**
   * Track a search impression (video appeared in search results)
   */
  trackImpression: publicProcedure
    .input(
      z.object({
        creatorId: z.number().int().min(1),
        videoId: z.number().int().min(1),
        searchTerm: z.string().min(1).max(255),
        position: z.number().int().min(1),
        sessionId: z.string().optional(),
        userId: z.number().int().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        await analyticsDb.trackSearchImpression(
          input.creatorId,
          input.videoId,
          input.searchTerm,
          input.position,
          input.sessionId,
          input.userId
        );

        return {
          success: true,
          message: "Impression tracked successfully",
        };
      } catch (error) {
        console.error("Error tracking impression:", error);
        throw new Error("Failed to track impression");
      }
    }),

  /**
   * Track a search click (user clicked on video from search results)
   */
  trackClick: publicProcedure
    .input(
      z.object({
        creatorId: z.number().int().min(1),
        videoId: z.number().int().min(1),
        searchTerm: z.string().min(1).max(255),
        sessionId: z.string().optional(),
        userId: z.number().int().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        await analyticsDb.trackSearchClick(
          input.creatorId,
          input.videoId,
          input.searchTerm,
          input.sessionId,
          input.userId
        );

        return {
          success: true,
          message: "Click tracked successfully",
        };
      } catch (error) {
        console.error("Error tracking click:", error);
        throw new Error("Failed to track click");
      }
    }),
});
