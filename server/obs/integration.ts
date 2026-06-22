import { getDb } from "../db";
import { streamingProfiles, streamKeys } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import { Server as SocketIOServer } from "socket.io";

/**
 * OBS Studio Integration
 * Handles RTMP stream ingest, quality management, and real-time updates
 */

export interface OBSStreamMetadata {
  streamKey: string;
  bitrate: number;
  width: number;
  height: number;
  fps: number;
  encoder: string;
  audioCodec: string;
  videoCodec: string;
}

export interface StreamQualityTier {
  name: string;
  bitrate: number;
  resolution: string;
  fps: number;
}

// Quality tiers based on creator watch hours
const QUALITY_TIERS: Record<string, StreamQualityTier> = {
  new: { name: "480p", bitrate: 1500, resolution: "854x480", fps: 30 },
  bronze: { name: "720p", bitrate: 3500, resolution: "1280x720", fps: 60 },
  silver: { name: "1080p", bitrate: 6000, resolution: "1920x1080", fps: 60 },
  gold: { name: "4K", bitrate: 10000, resolution: "3840x2160", fps: 60 },
};

/**
 * Authenticate OBS stream connection
 */
export async function authenticateOBSStream(
  streamKey: string
): Promise<{
  valid: boolean;
  creatorId?: number;
  qualityTier?: string;
  error?: string;
}> {
  try {
    const db = await getDb();
    if (!db) {
      return { valid: false, error: "Database connection failed" };
    }

    // Find stream key
    const result = await db
      .select()
      .from(streamKeys)
      .where(eq(streamKeys.key, streamKey));

    if (!result.length) {
      console.warn(`[OBS Auth] Invalid stream key: ${streamKey.substring(0, 10)}...`);
      return { valid: false, error: "Invalid stream key" };
    }

    const key = result[0];

    // Check if revoked
    if (key.revoked === 1) {
      return { valid: false, error: "Stream key is revoked" };
    }

    // Determine quality tier based on creator watch hours
    const qualityTier = await getCreatorQualityTier(key.creatorId);

    console.log(
      `[OBS Auth] Authenticated creator ${key.creatorId} with quality tier: ${qualityTier}`
    );

    return {
      valid: true,
      creatorId: key.creatorId,
      qualityTier,
    };
  } catch (error) {
    console.error("[OBS Auth] Error:", error);
    return { valid: false, error: "Authentication failed" };
  }
}

/**
 * Get creator's quality tier based on watch hours
 */
async function getCreatorQualityTier(creatorId: number): Promise<string> {
  try {
    const db = await getDb();
    if (!db) return "new";

    // TODO: Get creator's total watch hours from database
    // For now, return default tier
    const watchHours = 0; // Placeholder

    if (watchHours >= 500) return "gold";
    if (watchHours >= 100) return "silver";
    if (watchHours >= 10) return "bronze";
    return "new";
  } catch (error) {
    console.error("[OBS Quality Tier] Error:", error);
    return "new";
  }
}

/**
 * Validate OBS stream metadata
 */
export function validateOBSMetadata(metadata: OBSStreamMetadata): {
  valid: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Validate bitrate
  if (metadata.bitrate < 500 || metadata.bitrate > 10000) {
    errors.push(`Bitrate ${metadata.bitrate} kbps out of range (500-10000)`);
  }

  // Validate resolution
  const validResolutions = ["854x480", "1280x720", "1920x1080", "3840x2160"];
  if (!validResolutions.includes(`${metadata.width}x${metadata.height}`)) {
    warnings.push(`Resolution ${metadata.width}x${metadata.height} not standard`);
  }

  // Validate FPS
  if (![30, 60].includes(metadata.fps)) {
    warnings.push(`FPS ${metadata.fps} not optimal (use 30 or 60)`);
  }

  // Validate codecs
  if (!["h264", "h265", "vp9"].includes(metadata.videoCodec.toLowerCase())) {
    warnings.push(`Video codec ${metadata.videoCodec} may not be optimal`);
  }

  if (!["aac", "opus", "mp3"].includes(metadata.audioCodec.toLowerCase())) {
    warnings.push(`Audio codec ${metadata.audioCodec} may not be optimal`);
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Start OBS stream
 */
export async function startOBSStream(
  creatorId: number,
  streamKey: string,
  metadata: OBSStreamMetadata,
  io?: SocketIOServer
): Promise<{
  success: boolean;
  streamId?: string;
  qualityTier?: string;
  error?: string;
}> {
  try {
    const db = await getDb();
    if (!db) {
      return { success: false, error: "Database connection failed" };
    }

    // Validate metadata
    const validation = validateOBSMetadata(metadata);
    if (!validation.valid) {
      return { success: false, error: validation.errors.join(", ") };
    }

    // Get quality tier
    const qualityTier = await getCreatorQualityTier(creatorId);

    // Create streaming profile record
    const result = await db.insert(streamingProfiles).values({
      userId: creatorId,
      platform: "OBS Studio",
      username: `creator_${creatorId}`,
      streamUrl: `rtmp://change-for-strange.manus.space/live/${streamKey}`,
      embedUrl: null,
      isActive: 1,
      verifiedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const streamId = result[0].insertId.toString();

    console.log(
      `[OBS Stream] Started stream ${streamId} for creator ${creatorId} with quality ${qualityTier}`
    );

    // Broadcast stream started event
    if (io) {
      io.emit("stream-started", {
        streamId,
        creatorId,
        qualityTier,
        metadata,
        timestamp: new Date().toISOString(),
      });
    }

    return {
      success: true,
      streamId,
      qualityTier,
    };
  } catch (error) {
    console.error("[OBS Stream Start] Error:", error);
    return { success: false, error: "Failed to start stream" };
  }
}

/**
 * End OBS stream
 */
export async function endOBSStream(
  streamId: string,
  stats: {
    totalBytes?: number;
    totalFrames?: number;
    avgBitrate?: number;
    duration?: number;
  },
  io?: SocketIOServer
): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const db = await getDb();
    if (!db) {
      return { success: false, error: "Database connection failed" };
    }

    // Update streaming profile record
    await db
      .update(streamingProfiles)
      .set({
        isActive: 0,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(streamingProfiles.id, parseInt(streamId)));

    console.log(`[OBS Stream] Ended stream ${streamId}`, stats);

    // Broadcast stream ended event
    if (io) {
      io.emit("stream-ended", {
        streamId,
        stats,
        timestamp: new Date().toISOString(),
      });
    }

    return { success: true };
  } catch (error) {
    console.error("[OBS Stream End] Error:", error);
    return { success: false, error: "Failed to end stream" };
  }
}

/**
 * Get OBS configuration for creator
 */
export async function getOBSConfig(creatorId: number): Promise<{
  rtmpUrl: string;
  streamKey: string;
  qualityTier: string;
  recommendedSettings: StreamQualityTier;
  maxBitrate: number;
  minBitrate: number;
}> {
  const qualityTier = await getCreatorQualityTier(creatorId);
  const tier = QUALITY_TIERS[qualityTier] || QUALITY_TIERS.new;

  const db = await getDb();
  let streamKey = "";

  if (db) {
    const keys = await db
      .select()
      .from(streamKeys)
      .where(eq(streamKeys.creatorId, creatorId));
    if (keys.length > 0) {
      streamKey = keys[0].key;
    }
  }

  return {
    rtmpUrl: process.env.RTMP_URL || "rtmp://change-for-strange.manus.space/live",
    streamKey,
    qualityTier,
    recommendedSettings: tier,
    maxBitrate: 10000,
    minBitrate: 500,
  };
}

/**
 * Update stream quality based on network conditions
 */
export function getAdaptiveQuality(
  currentBitrate: number,
  targetBitrate: number,
  qualityTier: string
): {
  recommendedQuality: string;
  recommendedBitrate: number;
  shouldDownscale: boolean;
} {
  const tier = QUALITY_TIERS[qualityTier] || QUALITY_TIERS.new;

  if (currentBitrate < targetBitrate * 0.8) {
    // Network degradation - downscale
    return {
      recommendedQuality: "480p",
      recommendedBitrate: 1500,
      shouldDownscale: true,
    };
  }

  if (currentBitrate > targetBitrate * 1.2) {
    // Network improvement - upscale if allowed by tier
    return {
      recommendedQuality: tier.name,
      recommendedBitrate: tier.bitrate,
      shouldDownscale: false,
    };
  }

  return {
    recommendedQuality: tier.name,
    recommendedBitrate: tier.bitrate,
    shouldDownscale: false,
  };
}
