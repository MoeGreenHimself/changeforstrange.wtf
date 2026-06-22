import { getDb } from "../db";
import { eq, inArray } from "drizzle-orm";
import { videoTags } from "../../drizzle/schema";

/**
 * Get or create tags - tags are stored directly in videoTags table
 */
export async function getOrCreateTags(tagNames: string[]) {
  // Tags are stored as strings in videoTags, no separate tags table
  return tagNames.map((name) => ({
    name,
    slug: name.toLowerCase().replace(/\s+/g, "-"),
  }));
}

/**
 * Add tags to a video
 */
export async function addTagsToVideo(
  videoId: number,
  tagNames: string[]
) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  // Remove existing tags
  await db.delete(videoTags).where(eq(videoTags.videoId, videoId));

  // Add new tags
  if (tagNames.length > 0) {
    await db.insert(videoTags).values(
      tagNames.map((tag) => ({
        videoId,
        tag,
      }))
    );
  }
}

/**
 * Get tags for a video
 */
export async function getVideoTags(videoId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  return await db
    .select({
      tag: videoTags.tag,
    })
    .from(videoTags)
    .where(eq(videoTags.videoId, videoId));
}

/**
 * Search videos by tag
 */
export async function searchVideosByTag(
  tagSlug: string,
  limit: number = 20,
  offset: number = 0
) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  // Search for videos with matching tag
  return await db
    .select()
    .from(videoTags)
    .where(eq(videoTags.tag, tagSlug))
    .limit(limit);
}

/**
 * Get popular tags
 */
export async function getPopularTags(limit: number = 20) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  // This would require a more complex query to count tag usage
  // For now, return empty array
  return [];
}

/**
 * Delete unused tags
 */
export async function deleteUnusedTags() {
  // Tags are stored as strings in videoTags, cleanup would require complex queries
  // This is a placeholder for future implementation
  return { success: true };
}

/**
 * Get tag suggestions for autocomplete
 */
export async function getTagSuggestions(
  query: string,
  limit: number = 10
) {
  // This would require a more complex query to search and count tag usage
  // For now, return empty array
  return [];
}
