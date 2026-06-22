import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import {
  getExpiringOAuthSessions,
  getUserOAuthSessions,
  getRefreshStatistics,
  getOAuthSessionById,
} from "../db/tokenRefresh";
import { runTokenRefreshJob, getTokenRefreshStats } from "../jobs/tokenRefreshJob";

export const tokenRefreshRouter = router({
  /**
   * Get OAuth sessions for current user
   */
  getUserSessions: protectedProcedure.query(async ({ ctx }) => {
    try {
      const sessions = await getUserOAuthSessions(ctx.user.id);
      return {
        success: true,
        sessions: sessions || [],
      };
    } catch (error) {
      console.error("Error fetching user OAuth sessions:", error);
      return {
        success: false,
        sessions: [],
        error: "Failed to fetch OAuth sessions",
      };
    }
  }),

  /**
   * Get expiring OAuth sessions (admin only)
   */
  getExpiringSessions: protectedProcedure.query(async ({ ctx }) => {
    // Only allow admins to view all expiring sessions
    if (ctx.user.role !== "admin") {
      return {
        success: false,
        sessions: [],
        error: "Unauthorized",
      };
    }

    try {
      const sessions = await getExpiringOAuthSessions(1);
      return {
        success: true,
        sessions: sessions || [],
        count: sessions?.length || 0,
      };
    } catch (error) {
      console.error("Error fetching expiring sessions:", error);
      return {
        success: false,
        sessions: [],
        error: "Failed to fetch expiring sessions",
      };
    }
  }),

  /**
   * Get token refresh statistics (admin only)
   */
  getStatistics: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "admin") {
      return {
        success: false,
        stats: null,
        error: "Unauthorized",
      };
    }

    try {
      const stats = await getRefreshStatistics();
      return {
        success: true,
        stats,
      };
    } catch (error) {
      console.error("Error fetching refresh statistics:", error);
      return {
        success: false,
        stats: null,
        error: "Failed to fetch statistics",
      };
    }
  }),

  /**
   * Manually trigger token refresh job (admin only)
   */
  triggerRefreshJob: protectedProcedure.mutation(async ({ ctx }) => {
    if (ctx.user.role !== "admin") {
      return {
        success: false,
        error: "Unauthorized",
      };
    }

    try {
      console.log(`[Token Refresh] Manual refresh triggered by admin ${ctx.user.id}`);
      await runTokenRefreshJob();
      
      const stats = await getTokenRefreshStats();
      return {
        success: true,
        message: "Token refresh job completed",
        stats,
      };
    } catch (error) {
      console.error("Error running token refresh job:", error);
      return {
        success: false,
        error: "Failed to run token refresh job",
      };
    }
  }),

  /**
   * Get specific OAuth session details
   */
  getSessionDetails: protectedProcedure
    .input(z.object({ sessionId: z.number() }))
    .query(async ({ ctx, input }) => {
      try {
        const session = await getOAuthSessionById(input.sessionId);
        
        if (!session) {
          return {
            success: false,
            session: null,
            error: "Session not found",
          };
        }

        // Only allow users to view their own sessions
        if (session.userId !== ctx.user.id && ctx.user.role !== "admin") {
          return {
            success: false,
            session: null,
            error: "Unauthorized",
          };
        }

        return {
          success: true,
          session: {
            id: session.id,
            provider: session.provider,
            expiresAt: session.expiresAt,
            isActive: session.isActive,
            lastRefreshedAt: session.lastRefreshedAt,
            createdAt: session.createdAt,
          },
        };
      } catch (error) {
        console.error("Error fetching session details:", error);
        return {
          success: false,
          session: null,
          error: "Failed to fetch session details",
        };
      }
    }),

  /**
   * Check if any tokens are expiring soon for current user
   */
  checkExpiringTokens: protectedProcedure
    .input(z.object({ hoursUntilExpiry: z.number().default(24) }))
    .query(async ({ ctx, input }) => {
      try {
        const sessions = await getUserOAuthSessions(ctx.user.id);
        
        if (!sessions) {
          return {
            success: true,
            hasExpiringTokens: false,
            expiringCount: 0,
            expiringTokens: [],
          };
        }

        const now = new Date();
        const expiryThreshold = new Date(
          now.getTime() + input.hoursUntilExpiry * 60 * 60 * 1000
        );

        const expiringTokens = sessions.filter(s => {
          const expiresAt = new Date(s.expiresAt);
          return expiresAt < expiryThreshold && s.isActive === 1;
        });

        return {
          success: true,
          hasExpiringTokens: expiringTokens.length > 0,
          expiringCount: expiringTokens.length,
          expiringTokens: expiringTokens.map(t => ({
            provider: t.provider,
            expiresAt: t.expiresAt,
            hoursUntilExpiry: Math.round(
              (new Date(t.expiresAt).getTime() - now.getTime()) / (60 * 60 * 1000)
            ),
          })),
        };
      } catch (error) {
        console.error("Error checking expiring tokens:", error);
        return {
          success: false,
          hasExpiringTokens: false,
          expiringCount: 0,
          expiringTokens: [],
          error: "Failed to check expiring tokens",
        };
      }
    }),

  /**
   * Get job status and recent activity (admin only)
   */
  getJobStatus: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "admin") {
      return {
        success: false,
        status: null,
        error: "Unauthorized",
      };
    }

    try {
      const stats = await getTokenRefreshStats();
      return {
        success: true,
        status: {
          jobName: "Token Refresh Job",
          schedule: "Every 30 minutes",
          lastRun: new Date().toISOString(),
          statistics: stats,
        },
      };
    } catch (error) {
      console.error("Error fetching job status:", error);
      return {
        success: false,
        status: null,
        error: "Failed to fetch job status",
      };
    }
  }),
});
