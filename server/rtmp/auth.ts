import { getDb } from "../db";
import { streamKeys } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

/**
 * Authenticate RTMP stream key
 * Called when OBS connects to RTMP server
 */
export async function authenticateStreamKey(streamKey: string): Promise<{
  valid: boolean;
  creatorId?: number;
  streamKeyId?: string;
  qualityTier?: string;
}> {
  try {
    const db = await getDb();
    if (!db) {
      return { valid: false };
    }

    // Find stream key in database
    const result = await db
      .select()
      .from(streamKeys)
      .where(eq(streamKeys.key, streamKey));

    if (result.length === 0) {
      console.warn(`[RTMP Auth] Invalid stream key: ${streamKey.substring(0, 10)}...`);
      return { valid: false };
    }

    const key = result[0];

    // Check if key is revoked
    if (key.revoked === 1) {
      console.warn(`[RTMP Auth] Revoked stream key attempted: ${key.id}`);
      return { valid: false };
    }

    console.log(`[RTMP Auth] Authenticated creator: ${key.creatorId}`);

    return {
      valid: true,
      creatorId: key.creatorId,
      streamKeyId: key.id,
    };
  } catch (error) {
    console.error("[RTMP Auth] Authentication error:", error);
    return { valid: false };
  }
}

/**
 * Log stream start event
 */
export async function logStreamStart(
  creatorId: number,
  streamKeyId: string,
  metadata: {
    bitrate?: number;
    width?: number;
    height?: number;
    fps?: number;
  }
) {
  try {
    console.log(`[RTMP Stream] Started - Creator: ${creatorId}, Key: ${streamKeyId}`, metadata);
    // TODO: Log to database for analytics
  } catch (error) {
    console.error("[RTMP] Error logging stream start:", error);
  }
}

/**
 * Log stream end event
 */
export async function logStreamEnd(
  creatorId: number,
  streamKeyId: string,
  duration: number,
  stats: {
    totalBytes?: number;
    totalFrames?: number;
    avgBitrate?: number;
  }
) {
  try {
    console.log(
      `[RTMP Stream] Ended - Creator: ${creatorId}, Duration: ${duration}ms`,
      stats
    );
    // TODO: Log to database for analytics and update watch hours
  } catch (error) {
    console.error("[RTMP] Error logging stream end:", error);
  }
}

/**
 * Validate stream metadata
 */
export function validateStreamMetadata(metadata: {
  bitrate?: number;
  width?: number;
  height?: number;
  fps?: number;
}): { valid: boolean; reason?: string } {
  const { bitrate = 0, width = 0, height = 0, fps = 0 } = metadata;

  // Validate bitrate (500-10000 kbps)
  if (bitrate < 500 || bitrate > 10000) {
    return {
      valid: false,
      reason: `Bitrate ${bitrate} kbps out of range (500-10000)`,
    };
  }

  // Validate resolution
  const validResolutions = [
    { width: 1920, height: 1080 },
    { width: 1280, height: 720 },
    { width: 854, height: 480 },
    { width: 640, height: 360 },
  ];

  const resolutionValid = validResolutions.some(
    (res) => res.width === width && res.height === height
  );

  if (!resolutionValid) {
    return {
      valid: false,
      reason: `Resolution ${width}x${height} not supported`,
    };
  }

  // Validate FPS (30 or 60)
  if (![30, 60].includes(fps)) {
    return {
      valid: false,
      reason: `FPS ${fps} not supported (use 30 or 60)`,
    };
  }

  return { valid: true };
}
