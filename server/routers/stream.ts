import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { 
  getOrCreateStreamKey, 
  rotateStreamKey, 
  validateStreamKey, 
  startLiveStream, 
  endLiveStream, 
  getStreamStatus 
} from "../db/stream";

export const streamRouter = router({
  // Get current stream key (auto-generate if none exists)
  getKey: protectedProcedure.query(async ({ ctx }) => {
    const streamKey = await getOrCreateStreamKey(ctx.user.id);
    return {
      id: streamKey.id,
      key: streamKey.key,
      creatorId: streamKey.creatorId,
      createdAt: streamKey.createdAt,
      revoked: streamKey.revoked,
    };
  }),

  // Rotate stream key (revoke old, create new)
  rotateKey: protectedProcedure.mutation(async ({ ctx }) => {
    const newKey = await rotateStreamKey(ctx.user.id);
    return {
      id: newKey.id,
      creatorId: newKey.creatorId,
      key: newKey.key,
      createdAt: newKey.createdAt,
      revoked: newKey.revoked,
    };
  }),

  // Start live stream
  start: protectedProcedure
    .input(z.object({
      streamKeyId: z.string(),
      title: z.string().min(1).max(255),
    }))
    .mutation(async ({ input, ctx }) => {
      // Validate stream key
      const validation = await validateStreamKey(input.streamKeyId);
      if (!validation.valid || validation.revoked) {
        throw new Error("Invalid or revoked stream key");
      }

      if (validation.creatorId !== ctx.user.id) {
        throw new Error("Stream key does not belong to this creator");
      }

      const stream = await startLiveStream(ctx.user.id, input.streamKeyId, input.title);
      return {
        id: stream.id,
        isLive: stream.isLive,
        startedAt: stream.startedAt,
        currentQuality: stream.currentQuality,
        bitrates: stream.bitrates,
      };
    }),

  // End live stream
  end: protectedProcedure.mutation(async ({ ctx }) => {
    const result = await endLiveStream(ctx.user.id);
    return {
      success: result.success,
      endedAt: result.endedAt,
    };
  }),

  // Get stream status (public)
  status: publicProcedure
    .input(z.object({
      creatorId: z.number(),
    }))
    .query(async ({ input }) => {
      const status = await getStreamStatus(input.creatorId);
      return {
        isLive: status.isLive,
        currentQuality: status.currentQuality,
        bitrates: status.bitrates,
        thumbnail: status.thumbnail,
        creatorId: status.creatorId,
      };
    }),

  // Validate stream key (internal use)
  validateKey: publicProcedure
    .input(z.object({
      key: z.string(),
    }))
    .query(async ({ input }) => {
      const validation = await validateStreamKey(input.key);
      return {
        valid: validation.valid,
        creatorId: validation.creatorId,
        revoked: validation.revoked,
      };
    }),
});
