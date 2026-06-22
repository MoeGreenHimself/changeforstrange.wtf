import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import {
  authenticateOBSStream,
  startOBSStream,
  endOBSStream,
  getOBSConfig,
  validateOBSMetadata,
  type OBSStreamMetadata,
} from "../obs/integration";

export const obsStreamingRouter = router({
  // Get OBS configuration for creator
  getConfig: protectedProcedure.query(async ({ ctx }) => {
    const config = await getOBSConfig(ctx.user.id);
    return config;
  }),

  // Validate OBS stream metadata
  validateMetadata: publicProcedure
    .input(
      z.object({
        bitrate: z.number().min(500).max(10000),
        width: z.number(),
        height: z.number(),
        fps: z.number(),
        encoder: z.string(),
        audioCodec: z.string(),
        videoCodec: z.string(),
      })
    )
    .query(async ({ input }) => {
      const validation = validateOBSMetadata(input as OBSStreamMetadata);
      return validation;
    }),

  // Authenticate OBS stream connection
  authenticate: publicProcedure
    .input(z.object({ streamKey: z.string() }))
    .query(async ({ input }) => {
      const result = await authenticateOBSStream(input.streamKey);
      return {
        valid: result.valid,
        creatorId: result.creatorId,
        qualityTier: result.qualityTier,
        error: result.error,
      };
    }),

  // Start OBS stream
  start: protectedProcedure
    .input(
      z.object({
        streamKey: z.string(),
        bitrate: z.number(),
        width: z.number(),
        height: z.number(),
        fps: z.number(),
        encoder: z.string(),
        audioCodec: z.string(),
        videoCodec: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const metadata: OBSStreamMetadata = {
        streamKey: input.streamKey,
        bitrate: input.bitrate,
        width: input.width,
        height: input.height,
        fps: input.fps,
        encoder: input.encoder,
        audioCodec: input.audioCodec,
        videoCodec: input.videoCodec,
      };

      const result = await startOBSStream(ctx.user.id, input.streamKey, metadata);
      return result;
    }),

  // End OBS stream
  end: protectedProcedure
    .input(
      z.object({
        streamId: z.string(),
        duration: z.number().optional(),
        totalBytes: z.number().optional(),
        totalFrames: z.number().optional(),
        avgBitrate: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const result = await endOBSStream(input.streamId, {
        duration: input.duration,
        totalBytes: input.totalBytes,
        totalFrames: input.totalFrames,
        avgBitrate: input.avgBitrate,
      });
      return result;
    }),

  // Get RTMP ingest URL
  getRTMPUrl: protectedProcedure.query(async () => {
    return {
      rtmpUrl: process.env.RTMP_URL || "rtmp://change-for-strange.manus.space/live",
      rtmpPort: process.env.RTMP_PORT || 1935,
      hlsUrl: process.env.HLS_URL || "https://change-for-strange.manus.space/hls",
      dashUrl: process.env.DASH_URL || "https://change-for-strange.manus.space/dash",
    };
  }),

  // Get recommended OBS settings based on quality tier
  getRecommendedSettings: protectedProcedure.query(async ({ ctx }) => {
    const config = await getOBSConfig(ctx.user.id);
    return {
      qualityTier: config.qualityTier,
      recommendedSettings: config.recommendedSettings,
      maxBitrate: config.maxBitrate,
      minBitrate: config.minBitrate,
      encoderOptions: {
        h264: {
          preset: "veryfast",
          profile: "high",
          level: "4.2",
        },
        h265: {
          preset: "fast",
          profile: "main",
        },
        vp9: {
          cpuUsed: 5,
          deadline: "realtime",
        },
      },
    };
  }),

  // Get stream health metrics
  getStreamHealth: protectedProcedure
    .input(z.object({ streamId: z.string().optional() }))
    .query(async ({ ctx }) => {
      // TODO: Get actual stream metrics from database
      return {
        status: "healthy",
        bitrate: 3500,
        fps: 60,
        latency: 2000, // milliseconds
        droppedFrames: 0,
        bandwidth: "good",
        recommendations: [],
      };
    }),
});
