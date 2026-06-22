import { eq, and, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { users, categories, videos, ageVerifications, notifications, notificationPreferences, userProfiles, userRoles, userVerifications, userWallets, contentPreferences, followers, videoContentRatings, videoMetadata } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: any): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: any = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getCategories() {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
    })
    .from(categories);
}

export async function getVideosByCategory(categoryId: number, limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(videos)
    .where(eq(videos.categoryId, categoryId))
    .limit(limit)
    .offset(offset);
}

export async function searchVideos(query: string, filters?: { categoryId?: number; creatorId?: number }, limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  
  let query_builder = db.select().from(videos);
  
  // Add search filter
  if (query) {
    // Simple text search on title and description
    // In production, consider using full-text search
  }
  
  // Add category filter
  if (filters?.categoryId) {
    query_builder = query_builder.where(eq(videos.categoryId, filters.categoryId)) as any;
  }
  
  // Add creator filter
  if (filters?.creatorId) {
    query_builder = query_builder.where(eq(videos.creatorId, filters.creatorId)) as any;
  }
  
  return await (query_builder as any).limit(limit).offset(offset);
}

export async function getVideoById(videoId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(videos).where(eq(videos.id, videoId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/**
 * Get videos filtered by content rating (SFW/NSFW)
 */
export async function getVideosByContentRating(rating: 'sfw' | 'nsfw' | 'restricted', limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  
  const videoIds = await db
    .select({ videoId: videoContentRatings.videoId })
    .from(videoContentRatings)
    .where(eq(videoContentRatings.rating, rating));
  
  if (videoIds.length === 0) return [];
  
  const ids = videoIds.map(v => v.videoId);
  return await db
    .select()
    .from(videos)
    .where(inArray(videos.id, ids))
    .limit(limit)
    .offset(offset);
}

/**
 * Track video view
 */
export async function trackVideoView(videoId: number, userId?: number) {
  const db = await getDb();
  if (!db) return;
  
  // Increment view count
  const video = await db.select().from(videos).where(eq(videos.id, videoId)).limit(1);
  if (video.length > 0) {
    await db.update(videos)
      .set({ viewCount: (video[0].viewCount || 0) + 1 })
      .where(eq(videos.id, videoId));
  }
}

/**
 * Get video with all metadata and ratings
 */
export async function getVideoWithMetadata(videoId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const video = await db.select().from(videos).where(eq(videos.id, videoId)).limit(1);
  if (!video.length) return undefined;
  
  const metadata = await db.select().from(videoMetadata).where(eq(videoMetadata.videoId, videoId));
  const ratings = await db.select().from(videoContentRatings).where(eq(videoContentRatings.videoId, videoId));
  
  return {
    ...video[0],
    metadata: metadata.length > 0 ? metadata[0] : null,
    contentRating: ratings.length > 0 ? ratings[0].rating : 'sfw',
  };
}

export async function createVideo(video: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(videos).values(video);
}

export async function updateUserAgeVerification(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const updateData: any = { isAgeVerified: true };
  await db.update(users).set(updateData).where(eq(users.id, userId));
}

export async function updateUserCreatorStatus(userId: number, isCreator: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const updateData: any = { isContentCreator: isCreator };
  if (isCreator) {
    updateData.creatorVerifiedAt = new Date();
  } else {
    updateData.creatorVerifiedAt = null;
  }
  await db.update(users).set(updateData).where(eq(users.id, userId));
}

// Notification helpers
export async function createNotification(notification: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(notifications).values(notification);
  return result;
}

export async function getUserNotifications(userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(notifications)
    .where(eq(notifications.userId, userId))
    .limit(limit)
    .offset(offset);
}

export async function markNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(notifications).set({ isRead: 1 }).where(eq(notifications.id, notificationId));
}

export async function deleteNotification(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(notifications).where(eq(notifications.id, notificationId));
}

export async function getUserNotificationPreferences(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(notificationPreferences).where(eq(notificationPreferences.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createNotificationPreferences(userId: number, prefs?: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(notificationPreferences).values({
    userId,
    inAppToasts: 1,
    pushNotifications: 1,
    emailNotifications: 1,
    notificationCenter: 1,
    videoUploadNotifications: 1,
    creatorVerifiedNotifications: 1,
    newFollowerNotifications: 1,
    commentNotifications: 1,
    liveStreamNotifications: 1,
    ...prefs,
  });
}

export async function updateNotificationPreferences(userId: number, prefs: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(notificationPreferences).set(prefs as any).where(eq(notificationPreferences.userId, userId));
}


// ============================================================================
// PHASE 1: USER PROFILES, ROLES, VERIFICATION, WALLETS, PREFERENCES
// ============================================================================

/**
 * Get or create user profile
 */
export async function getOrCreateUserProfile(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  let profile = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId));

  if (!profile.length) {
    await db.insert(userProfiles).values({
      userId,
      bio: "",
      avatar: "",
      banner: "",
      followerCount: 0,
      followingCount: 0,
      totalViews: 0,
    });
    profile = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId));
  }

  return profile[0];
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  userId: number,
  data: any
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(userProfiles)
    .set(data)
    .where(eq(userProfiles.userId, userId));

  return getOrCreateUserProfile(userId);
}

/**
 * Get or create content preferences
 */
export async function getOrCreateContentPreferences(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  let prefs = await db
    .select()
    .from(contentPreferences)
    .where(eq(contentPreferences.userId, userId));

  if (!prefs.length) {
    await db.insert(contentPreferences).values({
      userId,
      sfwOnly: 0,
      blockedCreators: JSON.stringify([]),
      mutedWords: JSON.stringify([]),
      allowNotifications: 1,
    });
    prefs = await db
      .select()
      .from(contentPreferences)
      .where(eq(contentPreferences.userId, userId));
  }

  return prefs[0];
}

/**
 * Update content preferences
 */
export async function updateContentPreferences(
  userId: number,
  data: any
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(contentPreferences)
    .set(data)
    .where(eq(contentPreferences.userId, userId));

  return getOrCreateContentPreferences(userId);
}

/**
 * Follow a user
 */
export async function followUser(followerId: number, followingId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await db
    .select()
    .from(followers)
    .where(
      and(
        eq(followers.followerId, followerId),
        eq(followers.followingId, followingId)
      )
    );

  if (existing.length) {
    return existing[0];
  }

  await db.insert(followers).values({
    followerId,
    followingId,
  });

  const followingProfile = await getOrCreateUserProfile(followingId);
  const followerProfile = await getOrCreateUserProfile(followerId);

  await db
    .update(userProfiles)
    .set({ followerCount: (followingProfile.followerCount || 0) + 1 })
    .where(eq(userProfiles.userId, followingId));

  await db
    .update(userProfiles)
    .set({ followingCount: (followerProfile.followingCount || 0) + 1 })
    .where(eq(userProfiles.userId, followerId));

  return { followerId, followingId };
}

/**
 * Unfollow a user
 */
export async function unfollowUser(followerId: number, followingId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .delete(followers)
    .where(
      and(
        eq(followers.followerId, followerId),
        eq(followers.followingId, followingId)
      )
    );

  const followingProfile = await getOrCreateUserProfile(followingId);
  const followerProfile = await getOrCreateUserProfile(followerId);

  await db
    .update(userProfiles)
    .set({ followerCount: Math.max(0, (followingProfile.followerCount || 1) - 1) })
    .where(eq(userProfiles.userId, followingId));

  await db
    .update(userProfiles)
    .set({ followingCount: Math.max(0, (followerProfile.followingCount || 1) - 1) })
    .where(eq(userProfiles.userId, followerId));

  return { success: true };
}

/**
 * Check if user is following another user
 */
export async function isFollowing(followerId: number, followingId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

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
 * Block creator
 */
export async function blockCreator(userId: number, creatorId: number) {
  const prefs = await getOrCreateContentPreferences(userId);
  const blocked = JSON.parse(prefs.blockedCreators || "[]") as number[];

  if (!blocked.includes(creatorId)) {
    blocked.push(creatorId);
  }

  await updateContentPreferences(userId, {
    blockedCreators: JSON.stringify(blocked),
  });

  return { success: true };
}
