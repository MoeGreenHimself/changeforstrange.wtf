import { randomBytes } from "crypto";
import { getDb } from "../db";
import { streamKeys, liveStreams, creatorQualityTiers } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

/**
 * Generate a new stream key
 */
export function generateStreamKey(): string {
  return randomBytes(32).toString("hex");
}

/**
 * Get or create stream key for creator
 */
export async function getOrCreateStreamKey(creatorId: number) {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // Check if creator already has an active stream key
    const existing = await db
      .select()
      .from(streamKeys)
      .where(and(eq(streamKeys.creatorId, creatorId), eq(streamKeys.revoked, 0)))
      .limit(1);

    if (existing.length > 0) {
      return existing[0];
    }

    // Create new stream key
    const newKey = {
      id: `key_${creatorId}_${Date.now()}`,
      creatorId,
      key: generateStreamKey(),
      revoked: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      revokedAt: null,
    };

    await db.insert(streamKeys).values(newKey);
    return newKey;
  } catch (error) {
    console.error("Error in getOrCreateStreamKey:", error);
    throw error;
  }
}

/**
 * Rotate stream key (revoke old, create new)
 */
export async function rotateStreamKey(creatorId: number) {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // Revoke old key
    const oldKey = await db
      .select()
      .from(streamKeys)
      .where(and(eq(streamKeys.creatorId, creatorId), eq(streamKeys.revoked, 0)))
      .limit(1);

    if (oldKey.length > 0) {
      await db
        .update(streamKeys)
        .set({
          revoked: 1,
          revokedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
        .where(eq(streamKeys.id, oldKey[0].id));
    }

    // Create new key
    const newKey = {
      id: `key_${creatorId}_${Date.now()}`,
      creatorId,
      key: generateStreamKey(),
      revoked: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      revokedAt: null,
    };

    await db.insert(streamKeys).values(newKey);
    return newKey;
  } catch (error) {
    console.error("Error in rotateStreamKey:", error);
    throw error;
  }
}

/**
 * Validate stream key
 */
export async function validateStreamKey(key: string) {
  try {
    const db = await getDb();
    if (!db) {
      return {
        valid: false,
        creatorId: null,
        revoked: false,
      };
    }

    const result = await db
      .select()
      .from(streamKeys)
      .where(eq(streamKeys.key, key))
      .limit(1);

    if (result.length === 0) {
      return {
        valid: false,
        creatorId: null,
        revoked: false,
      };
    }

    const streamKey = result[0];
    return {
      valid: true,
      creatorId: streamKey.creatorId,
      revoked: streamKey.revoked === 1,
    };
  } catch (error) {
    console.error("Error in validateStreamKey:", error);
    return {
      valid: false,
      creatorId: null,
      revoked: false,
    };
  }
}

/**
 * Start live stream
 */
export async function startLiveStream(
  creatorId: number,
  streamKeyId: string,
  title: string
) {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const streamId = `stream_${creatorId}_${Date.now()}`;
    const now = new Date().toISOString();

    const newStream = {
      id: streamId,
      creatorId,
      streamKeyId,
      title,
      isLive: 1,
      startedAt: now,
      endedAt: null,
      currentQuality: "720p",
      bitrates: JSON.stringify(["1080p", "720p", "480p", "360p"]),
      thumbnailUrl: null,
      createdAt: now,
      updatedAt: now,
    };

    await db.insert(liveStreams).values(newStream);

    return {
      id: streamId,
      creatorId,
      streamKeyId,
      title,
      isLive: true,
      startedAt: new Date(now),
      currentQuality: "720p",
      bitrates: ["1080p", "720p", "480p", "360p"],
    };
  } catch (error) {
    console.error("Error in startLiveStream:", error);
    throw error;
  }
}

/**
 * End live stream
 */
export async function endLiveStream(creatorId: number) {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const now = new Date().toISOString();

    // Find active stream for creator
    const activeStream = await db
      .select()
      .from(liveStreams)
      .where(and(eq(liveStreams.creatorId, creatorId), eq(liveStreams.isLive, 1)))
      .limit(1);

    if (activeStream.length === 0) {
      throw new Error("No active stream found for this creator");
    }

    // Update stream to end
    await db
      .update(liveStreams)
      .set({
        isLive: 0,
        endedAt: now,
        updatedAt: now,
      })
      .where(eq(liveStreams.id, activeStream[0].id));

    return {
      success: true,
      endedAt: new Date(now),
    };
  } catch (error) {
    console.error("Error in endLiveStream:", error);
    throw error;
  }
}

/**
 * Get stream status
 */
export async function getStreamStatus(creatorId: number) {
  try {
    const db = await getDb();
    if (!db) {
      return {
        isLive: false,
        currentQuality: "720p",
        bitrates: ["1080p", "720p", "480p", "360p"],
        thumbnail: null,
        creatorId,
      };
    }

    const stream = await db
      .select()
      .from(liveStreams)
      .where(and(eq(liveStreams.creatorId, creatorId), eq(liveStreams.isLive, 1)))
      .limit(1);

    if (stream.length === 0) {
      return {
        isLive: false,
        currentQuality: "720p",
        bitrates: ["1080p", "720p", "480p", "360p"],
        thumbnail: null,
        creatorId,
      };
    }

    const s = stream[0];
    return {
      isLive: s.isLive === 1,
      currentQuality: s.currentQuality || "720p",
      bitrates: s.bitrates ? JSON.parse(s.bitrates) : ["1080p", "720p", "480p", "360p"],
      thumbnail: s.thumbnailUrl,
      creatorId,
    };
  } catch (error) {
    console.error("Error in getStreamStatus:", error);
    return {
      isLive: false,
      currentQuality: "720p",
      bitrates: ["1080p", "720p", "480p", "360p"],
      thumbnail: null,
      creatorId,
    };
  }
}

/**
 * Get creator's current quality tier based on watch hours
 */
export async function getCreatorQualityTier(creatorId: number) {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const tier = await db
      .select()
      .from(creatorQualityTiers)
      .where(eq(creatorQualityTiers.creatorId, creatorId))
      .limit(1);

    if (tier.length === 0) {
      // Create default tier for new creator
      const newTier = {
        creatorId,
        totalWatchHours: 0,
        currentQualityTier: "480p" as const,
        qualityUnlockedAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await db.insert(creatorQualityTiers).values(newTier);
      return newTier;
    }

    return tier[0];
  } catch (error) {
    console.error("Error in getCreatorQualityTier:", error);
    throw error;
  }
}

/**
 * Update creator's watch hours and quality tier
 */
export async function updateCreatorWatchHours(
  creatorId: number,
  addHours: number
) {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const tier = await getCreatorQualityTier(creatorId);
    const newWatchHours = (tier.totalWatchHours || 0) + addHours;

    // Determine new quality tier based on watch hours
    let newQualityTier = "480p";
    if (newWatchHours >= 500) {
      newQualityTier = "1080p";
    } else if (newWatchHours >= 100) {
      newQualityTier = "720p";
    }

    const now = new Date().toISOString();
    const qualityChanged = newQualityTier !== tier.currentQualityTier;

    await db
      .update(creatorQualityTiers)
      .set({
        totalWatchHours: newWatchHours,
        currentQualityTier: newQualityTier as any,
        qualityUnlockedAt: qualityChanged ? now : tier.qualityUnlockedAt,
        updatedAt: now,
      })
      .where(eq(creatorQualityTiers.creatorId, creatorId));

    return {
      totalWatchHours: newWatchHours,
      currentQualityTier: newQualityTier,
      qualityChanged,
    };
  } catch (error) {
    console.error("Error in updateCreatorWatchHours:", error);
    throw error;
  }
}
