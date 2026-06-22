import { router, publicProcedure, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { eq } from "drizzle-orm";
import crypto from "crypto";

// Stream key generation
function generateStreamKey(): string {
  return crypto.randomBytes(24).toString("hex");
}

export const streamingRouter = router({
  /**
   * Get creator's stream key (protected)
   */
  getStreamKey: protectedProcedure.query(async ({ ctx }: any) => {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    try {
      // For now, generate a stream key based on user ID
      // In production, you'd store this in a database table
      const streamKey = `${ctx.user.id}-${generateStreamKey()}`;
      
      return {
        streamKey,
        rtmpUrl: `rtmp://changstrng-afigqft5.manus.space/live`,
        hlsUrl: `https://changstrng-afigqft5.manus.space/live/${ctx.user.id}.m3u8`,
        creatorId: ctx.user.id,
      };
    } catch (error) {
      console.error("Error getting stream key:", error);
      throw new Error("Failed to get stream key");
    }
  }),

  /**
   * Generate new stream key (protected)
   */
  generateNewStreamKey: protectedProcedure.mutation(async ({ ctx }: any) => {
    try {
      const streamKey = `${ctx.user.id}-${generateStreamKey()}`;
      
      return {
        streamKey,
        rtmpUrl: `rtmp://changstrng-afigqft5.manus.space/live`,
        hlsUrl: `https://changstrng-afigqft5.manus.space/live/${ctx.user.id}.m3u8`,
        creatorId: ctx.user.id,
      };
    } catch (error) {
      console.error("Error generating stream key:", error);
      throw new Error("Failed to generate stream key");
    }
  }),

  /**
   * Start live stream (protected)
   */
  startLiveStream: protectedProcedure
    .input(z.object({
      title: z.string().min(1).max(255),
      description: z.string().optional(),
      categoryId: z.number(),
      thumbnail: z.string().url().optional(),
    }))
    .mutation(async ({ input, ctx }: any) => {
      try {
        return {
          success: true,
          streamId: `${ctx.user.id}-${Date.now()}`,
          title: input.title,
          description: input.description,
          categoryId: input.categoryId,
          startedAt: new Date().toISOString(),
          status: "live",
        };
      } catch (error) {
        console.error("Error starting live stream:", error);
        throw new Error("Failed to start live stream");
      }
    }),

  /**
   * End live stream (protected)
   */
  endLiveStream: protectedProcedure
    .input(z.object({
      streamId: z.string(),
    }))
    .mutation(async ({ input, ctx }: any) => {
      try {
        return {
          success: true,
          streamId: input.streamId,
          endedAt: new Date().toISOString(),
          status: "ended",
        };
      } catch (error) {
        console.error("Error ending live stream:", error);
        throw new Error("Failed to end live stream");
      }
    }),

  /**
   * Get active live streams (public)
   */
  getLiveStreams: publicProcedure
    .input(z.object({
      limit: z.number().default(20),
      offset: z.number().default(0),
    }))
    .query(async ({ input }: any) => {
      try {
        // Mock live streams data
        // In production, query from database
        return {
          streams: [
            {
              id: "1",
              creatorId: 1,
              creatorName: "Creator One",
              title: "Live Stream Title",
              description: "Stream description",
              thumbnail: "https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=400&h=300&fit=crop",
              viewers: 1250,
              startedAt: new Date(Date.now() - 3600000).toISOString(),
              categoryId: 1,
              hlsUrl: "https://changstrng-afigqft5.manus.space/live/1.m3u8",
            },
          ],
          total: 1,
          limit: input.limit,
          offset: input.offset,
        };
      } catch (error) {
        console.error("Error getting live streams:", error);
        throw new Error("Failed to get live streams");
      }
    }),

  /**
   * Get stream status (public)
   */
  getStreamStatus: publicProcedure
    .input(z.object({
      creatorId: z.number(),
    }))
    .query(async ({ input }: any) => {
      try {
        return {
          creatorId: input.creatorId,
          isLive: false,
          viewers: 0,
          startedAt: null,
          hlsUrl: `https://changstrng-afigqft5.manus.space/live/${input.creatorId}.m3u8`,
        };
      } catch (error) {
        console.error("Error getting stream status:", error);
        throw new Error("Failed to get stream status");
      }
    }),

  /**
   * Get OBS Studio setup info (protected)
   */
  getOBSSetupInfo: protectedProcedure.query(async ({ ctx }: any) => {
    try {
      const streamKey = `${ctx.user.id}-${generateStreamKey()}`;
      
      return {
        rtmpServer: "rtmp://changstrng-afigqft5.manus.space/live",
        streamKey: streamKey,
        obsSettings: {
          service: "Custom",
          server: "rtmp://changstrng-afigqft5.manus.space/live",
          streamKey: streamKey,
          useAuthentication: false,
          recommendedSettings: {
            videoBitrate: "6000 Kbps",
            audioBitrate: "192 Kbps",
            resolution: "1920x1080",
            fps: 60,
          },
        },
      };
    } catch (error) {
      console.error("Error getting OBS setup info:", error);
      throw new Error("Failed to get OBS setup info");
    }
  }),
});
