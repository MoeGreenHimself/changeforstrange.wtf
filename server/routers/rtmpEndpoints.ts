import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { RTMP_CONFIG, RTMP_ENDPOINTS } from "../rtmp/config";
import { authenticateStreamKey } from "../rtmp/auth";

export const rtmpEndpointsRouter = router({
  // Get RTMP ingest URL and settings for OBS
  getOBSSettings: protectedProcedure.query(async ({ ctx }) => {
    return {
      rtmpUrl: RTMP_ENDPOINTS.INGEST,
      maxBitrate: RTMP_CONFIG.MAX_BITRATE,
      minBitrate: RTMP_CONFIG.MIN_BITRATE,
      recommendedProfiles: RTMP_CONFIG.TRANSCODING_PROFILES,
      hlsPlaybackUrl: RTMP_ENDPOINTS.HLS_PLAYBACK,
      dashPlaybackUrl: RTMP_ENDPOINTS.DASH_PLAYBACK,
    };
  }),

  // Validate stream key for RTMP connection
  validateKey: publicProcedure
    .input(z.object({
      streamKey: z.string(),
    }))
    .query(async ({ input }) => {
      const result = await authenticateStreamKey(input.streamKey);
      return {
        valid: result.valid,
        creatorId: result.creatorId,
      };
    }),

  // Get recommended OBS settings based on creator tier
  getRecommendedSettings: protectedProcedure.query(async ({ ctx }) => {
    // TODO: Get creator's quality tier from database
    const qualityTier = "720p"; // Default

    const settingsMap: Record<string, any> = {
      "480p": {
        resolution: "854x480",
        fps: 30,
        bitrate: 1500,
        encoder: "x264",
      },
      "720p": {
        resolution: "1280x720",
        fps: 60,
        bitrate: 3500,
        encoder: "x264 or NVIDIA NVENC",
      },
      "1080p": {
        resolution: "1920x1080",
        fps: 60,
        bitrate: 6000,
        encoder: "x264 or NVIDIA NVENC",
      },
    };

    return settingsMap[qualityTier] || settingsMap["720p"];
  }),

  // Get HLS/DASH playback URLs for a stream
  getPlaybackUrls: publicProcedure
    .input(z.object({
      streamId: z.string(),
    }))
    .query(async ({ input }) => {
      return {
        hlsUrl: `${RTMP_ENDPOINTS.HLS_PLAYBACK}/${input.streamId}/index.m3u8`,
        dashUrl: `${RTMP_ENDPOINTS.DASH_PLAYBACK}/${input.streamId}/manifest.mpd`,
      };
    }),

  // Get RTMP server status and health
  getServerStatus: publicProcedure.query(async () => {
    return {
      status: "online",
      maxStreams: RTMP_CONFIG.MAX_STREAMS,
      currentStreams: 0, // TODO: Get from active streams
      rtmpPort: RTMP_CONFIG.PORT,
      domain: RTMP_CONFIG.DOMAIN,
      transcoding: RTMP_CONFIG.ENABLE_TRANSCODING,
      adaptiveBitrate: RTMP_CONFIG.ENABLE_ABR,
    };
  }),
});
