import { followers } from "../../drizzle/schema";
import { eq, and, count } from "drizzle-orm";
import { getDb } from "../db";

/**
 * Follow a creator
 */
export async function followCreator(followerId: number, followingId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  // Check if already following
  const existing = await db
    .select()
    .from(followers)
    .where(
      and(
        eq(followers.followerId, followerId),
        eq(followers.followingId, followingId)
      )
    );

  if (existing.length > 0) {
    throw new Error("Already following this creator");
  }

  // Prevent self-following
  if (followerId === followingId) {
    throw new Error("Cannot follow yourself");
  }

  await db.insert(followers).values({
    followerId,
    followingId,
  });

  return { success: true };
}

/**
 * Unfollow a creator
 */
export async function unfollowCreator(followerId: number, followingId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  await db
    .delete(followers)
    .where(
      and(
        eq(followers.followerId, followerId),
        eq(followers.followingId, followingId)
      )
    );

  return { success: true };
}

/**
 * Get follower count for a creator
 */
export async function getFollowerCount(creatorId: number): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  const result = await db
    .select({ count: count() })
    .from(followers)
    .where(eq(followers.followingId, creatorId));

  return result[0]?.count || 0;
}

/**
 * Get following count for a user
 */
export async function getFollowingCount(userId: number): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  const result = await db
    .select({ count: count() })
    .from(followers)
    .where(eq(followers.followerId, userId));

  return result[0]?.count || 0;
}

/**
 * Check if a user is following a creator
 */
export async function isFollowing(
  followerId: number,
  followingId: number
): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  const result = await db
    .select()
    .from(followers)
    .where(
      and(
        eq(followers.followerId, followerId),
        eq(followers.followingId, followingId)
      )
    );

  return result.length > 0;
}

/**
 * Get list of followers for a creator
 */
export async function getFollowers(
  creatorId: number,
  limit: number = 20,
  offset: number = 0
) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  const result = await db
    .select({
      id: followers.id,
      followerId: followers.followerId,
      createdAt: followers.createdAt,
    })
    .from(followers)
    .where(eq(followers.followingId, creatorId))
    .limit(limit)
    .offset(offset);

  return result;
}

/**
 * Get list of creators a user is following
 */
export async function getFollowing(
  userId: number,
  limit: number = 20,
  offset: number = 0
) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  const result = await db
    .select({
      id: followers.id,
      followingId: followers.followingId,
      createdAt: followers.createdAt,
    })
    .from(followers)
    .where(eq(followers.followerId, userId))
    .limit(limit)
    .offset(offset);

  return result;
}
