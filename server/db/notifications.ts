import { notifications, followers } from "../../drizzle/schema";
import { eq, and, desc, count } from "drizzle-orm";
import { getDb } from "../db";

export type NotificationType = 
  | "video_upload"
  | "creator_verified"
  | "new_follower"
  | "comment"
  | "live_stream"
  | "system"
  | "expiration_30_day_warning"
  | "expiration_7_day_warning"
  | "verification_expired";

/**
 * Create a notification for a user
 */
export async function createNotification(
  userId: number,
  type: NotificationType,
  title: string,
  message: string,
  relatedVideoId?: number,
  relatedUserId?: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  const result = await db.insert(notifications).values({
    userId,
    type,
    title,
    message,
    relatedVideoId,
    relatedUserId,
    isRead: 0,
  });

  return result;
}

/**
 * Get unread notifications for a user
 */
export async function getUnreadNotifications(userId: number, limit: number = 20) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  const result = await db
    .select()
    .from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, 0)))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);

  return result;
}

/**
 * Get all notifications for a user (paginated)
 */
export async function getNotifications(
  userId: number,
  limit: number = 20,
  offset: number = 0
) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  const result = await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit)
    .offset(offset);

  return result;
}

/**
 * Get unread notification count for a user
 */
export async function getUnreadCount(userId: number): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  const result = await db
    .select({ count: count() })
    .from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, 0)));

  return result[0]?.count || 0;
}

/**
 * Mark a notification as read
 */
export async function markAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  await db
    .update(notifications)
    .set({ isRead: 1 })
    .where(eq(notifications.id, notificationId));

  return { success: true };
}

/**
 * Mark all notifications as read for a user
 */
export async function markAllAsRead(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  await db
    .update(notifications)
    .set({ isRead: 1 })
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, 0)));

  return { success: true };
}

/**
 * Delete a notification
 */
export async function deleteNotification(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  await db.delete(notifications).where(eq(notifications.id, notificationId));

  return { success: true };
}

/**
 * Delete all notifications for a user
 */
export async function deleteAllNotifications(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  await db.delete(notifications).where(eq(notifications.userId, userId));

  return { success: true };
}

/**
 * Notify all followers of a creator about a live stream
 */
export async function notifyFollowersLiveStream(
  creatorId: number,
  creatorName: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  // Get all followers of this creator
  const followersList = await db
    .select()
    .from(followers)
    .where(eq(followers.followingId, creatorId));

  // Create notifications for each follower
  const notifications_list = followersList.map((follower: any) => ({
    userId: follower.followerId,
    type: "live_stream" as NotificationType,
    title: `${creatorName} is now live!`,
    message: `${creatorName} just started streaming. Join now!`,
    relatedUserId: creatorId,
    isRead: 0,
  }));

  if (notifications_list.length > 0) {
    await db.insert(notifications).values(notifications_list);
  }

  return { notificationsSent: notifications_list.length };
}

/**
 * Notify all followers of a creator about new content
 */
export async function notifyFollowersNewContent(
  creatorId: number,
  creatorName: string,
  contentType: "video" | "short" | "gif",
  contentTitle: string,
  videoId?: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  // Get all followers of this creator
  const followersList = await db
    .select()
    .from(followers)
    .where(eq(followers.followingId, creatorId));

  // Create notifications for each follower
  const notifications_list = followersList.map((follower: any) => ({
    userId: follower.followerId,
    type: "video_upload" as NotificationType,
    title: `${creatorName} uploaded new ${contentType}!`,
    message: `Check out: ${contentTitle}`,
    relatedVideoId: videoId,
    relatedUserId: creatorId,
    isRead: 0,
  }));

  if (notifications_list.length > 0) {
    await db.insert(notifications).values(notifications_list);
  }

  return { notificationsSent: notifications_list.length };
}
