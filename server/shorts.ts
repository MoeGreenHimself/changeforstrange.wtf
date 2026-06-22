/**
 * PHASE E: Shorts Routing Engine
 * Routes content based on: duration (< 180s), GIF detection, aspect ratio (vertical)
 * Excludes shorts from long-form grids; includes shorts in dedicated feeds
 */

import { getDb } from './db';
import { videos, videoProperties, videoMetadata } from '../drizzle/schema';
import { eq, and, lt, gte, desc } from 'drizzle-orm';

interface ShortsRoutingInput {
  videoId: number;
  duration: number;
  mimeType: string;
  width: number;
  height: number;
}

interface ShortsRoutingResult {
  isShort: boolean;
  isGif: boolean;
  isVertical: boolean;
  aspectRatio: string;
  reason: string;
}

/**
 * Determine if content should route to Shorts
 */
export async function routeContentToShorts(input: ShortsRoutingInput): Promise<ShortsRoutingResult> {
  const { videoId, duration, mimeType, width, height } = input;
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  // Calculate aspect ratio
  const aspectRatio = (width / height).toFixed(2);
  const isVertical = width < height; // Vertical if width < height

  // Check if GIF
  const isGif = mimeType.toLowerCase().includes('gif');

  // Check if short duration (< 180 seconds = 3 minutes)
  const isShortDuration = duration < 180;

  // Determine if this is a short
  const isShort = isGif || isShortDuration || isVertical;

  let reason = '';
  if (isGif) reason = 'GIF content';
  else if (isShortDuration) reason = `Duration ${duration}s < 180s`;
  else if (isVertical) reason = `Vertical aspect ratio ${aspectRatio}`;

  // Store routing decision
  await storeVideoProperties(videoId, duration, aspectRatio, mimeType, isShort, isGif, isVertical);

  return {
    isShort,
    isGif,
    isVertical,
    aspectRatio,
    reason,
  };
}

/**
 * Store video properties for future queries
 */
async function storeVideoProperties(
  videoId: number,
  duration: number,
  aspectRatio: string,
  mimeType: string,
  isShort: boolean,
  isGif: boolean,
  isVertical: boolean
): Promise<void> {
  try {
    const db = await getDb();
    if (!db) return;

    await db
      .insert(videoProperties)
      .values({
        videoId,
        duration,
        aspectRatio,
        mimeType,
        isShort: isShort ? 1 : 0,
        isGif: isGif ? 1 : 0,
        isVertical: isVertical ? 1 : 0,
      })
      .onDuplicateKeyUpdate({
        set: {
          duration,
          aspectRatio,
          mimeType,
          isShort: isShort ? 1 : 0,
          isGif: isGif ? 1 : 0,
          isVertical: isVertical ? 1 : 0,
        },
      });
  } catch (error) {
    console.error('[Store Video Properties Error]', error);
  }
}

/**
 * Get all shorts for a creator
 */
export async function getCreatorShorts(creatorId: number, limit = 20, offset = 0) {
  try {
    const db = await getDb();
    if (!db) return [];
    return await db
      .select({
        id: videos.id,
        title: videos.title,
        description: videos.description,
        videoUrl: videos.videoUrl,
        thumbnailUrl: videos.thumbnailUrl,
        viewCount: videos.viewCount,
        createdAt: videos.createdAt,
        properties: videoProperties,
      })
      .from(videos)
      .leftJoin(videoProperties, eq(videos.id, videoProperties.videoId))
      .where(
        and(
          eq(videos.creatorId, creatorId),
          eq(videos.isPublished, 1),
          eq(videoProperties.isShort, 1)
        )
      )
      .orderBy(desc(videos.createdAt))
      .limit(limit)
      .offset(offset);
  } catch (error) {
    console.error('[Get Creator Shorts Error]', error);
    return [];
  }
}

/**
 * Get trending shorts (high engagement velocity)
 */
export async function getTrendingShorts(limit = 20, offset = 0) {
  try {
    const db = await getDb();
    if (!db) return [];
    return await db
      .select({
        id: videos.id,
        title: videos.title,
        description: videos.description,
        videoUrl: videos.videoUrl,
        thumbnailUrl: videos.thumbnailUrl,
        viewCount: videos.viewCount,
        createdAt: videos.createdAt,
        properties: videoProperties,
      })
      .from(videos)
      .leftJoin(videoProperties, eq(videos.id, videoProperties.videoId))
      .where(
        and(
          eq(videos.isPublished, 1),
          eq(videoProperties.isShort, 1)
        )
      )
      .orderBy(desc(videos.viewCount)) // Trending by views
      .limit(limit)
      .offset(offset);
  } catch (error) {
    console.error('[Get Trending Shorts Error]', error);
    return [];
  }
}

/**
 * Get shorts by category
 */
export async function getShortsbyCategory(categoryId: number, limit = 20, offset = 0) {
  try {
    const db = await getDb();
    if (!db) return [];
    return await db
      .select({
        id: videos.id,
        title: videos.title,
        description: videos.description,
        videoUrl: videos.videoUrl,
        thumbnailUrl: videos.thumbnailUrl,
        viewCount: videos.viewCount,
        createdAt: videos.createdAt,
        properties: videoProperties,
      })
      .from(videos)
      .leftJoin(videoProperties, eq(videos.id, videoProperties.videoId))
      .where(
        and(
          eq(videos.categoryId, categoryId),
          eq(videos.isPublished, 1),
          eq(videoProperties.isShort, 1)
        )
      )
      .orderBy(desc(videos.createdAt))
      .limit(limit)
      .offset(offset);
  } catch (error) {
    console.error('[Get Shorts by Category Error]', error);
    return [];
  }
}

/**
 * Get GIF content
 */
export async function getGifContent(limit = 20, offset = 0) {
  try {
    const db = await getDb();
    if (!db) return [];
    return await db
      .select({
        id: videos.id,
        title: videos.title,
        description: videos.description,
        videoUrl: videos.videoUrl,
        thumbnailUrl: videos.thumbnailUrl,
        viewCount: videos.viewCount,
        createdAt: videos.createdAt,
        properties: videoProperties,
      })
      .from(videos)
      .leftJoin(videoProperties, eq(videos.id, videoProperties.videoId))
      .where(
        and(
          eq(videos.isPublished, 1),
          eq(videoProperties.isGif, 1)
        )
      )
      .orderBy(desc(videos.createdAt))
      .limit(limit)
      .offset(offset);
  } catch (error) {
    console.error('[Get GIF Content Error]', error);
    return [];
  }
}

/**
 * Get vertical-aspect content
 */
export async function getVerticalContent(limit = 20, offset = 0) {
  try {
    const db = await getDb();
    if (!db) return [];
    return await db
      .select({
        id: videos.id,
        title: videos.title,
        description: videos.description,
        videoUrl: videos.videoUrl,
        thumbnailUrl: videos.thumbnailUrl,
        viewCount: videos.viewCount,
        createdAt: videos.createdAt,
        properties: videoProperties,
      })
      .from(videos)
      .leftJoin(videoProperties, eq(videos.id, videoProperties.videoId))
      .where(
        and(
          eq(videos.isPublished, 1),
          eq(videoProperties.isVertical, 1)
        )
      )
      .orderBy(desc(videos.createdAt))
      .limit(limit)
      .offset(offset);
  } catch (error) {
    console.error('[Get Vertical Content Error]', error);
    return [];
  }
}
