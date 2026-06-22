import { eq, desc, and, asc, sql } from "drizzle-orm";
import { contentModerationQueue, videos, users } from "../../drizzle/schema";
import { getDb } from "../db";

export type ModerationStatus = "pending" | "approved" | "rejected" | "flagged";

/**
 * Add content to moderation queue
 */
export async function addToModerationQueue(
  videoId: number,
  uploadedBy: number,
  contentType: "video" | "short" | "gif",
  reason?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  return await db.insert(contentModerationQueue).values({
    videoId,
    uploadedBy,
    contentType,
    status: "pending",
    reason,
    submittedAt: new Date().toISOString(),
  });
}

/**
 * Get pending moderation items
 */
export async function getPendingModerationItems(limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  return await db
    .select({
      id: contentModerationQueue.id,
      videoId: contentModerationQueue.videoId,
      uploadedBy: contentModerationQueue.uploadedBy,
      contentType: contentModerationQueue.contentType,
      status: contentModerationQueue.status,
      reason: contentModerationQueue.reason,
      submittedAt: contentModerationQueue.submittedAt,
      reviewedAt: contentModerationQueue.reviewedAt,
      reviewedBy: contentModerationQueue.reviewedBy,
      reviewNotes: contentModerationQueue.reviewNotes,
      videoTitle: videos.title,
      uploaderEmail: users.email,
    })
    .from(contentModerationQueue)
    .leftJoin(videos, eq(contentModerationQueue.videoId, videos.id))
    .leftJoin(users, eq(contentModerationQueue.uploadedBy, users.id))
    .where(eq(contentModerationQueue.status, "pending"))
    .orderBy(asc(contentModerationQueue.submittedAt))
    .limit(limit)
    .offset(offset);
}

/**
 * Get all moderation items with filters
 */
export async function getModerationItems(
  status?: ModerationStatus,
  limit = 20,
  offset = 0
) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  const conditions = status ? [eq(contentModerationQueue.status, status)] : [];

  return await db
    .select({
      id: contentModerationQueue.id,
      videoId: contentModerationQueue.videoId,
      uploadedBy: contentModerationQueue.uploadedBy,
      contentType: contentModerationQueue.contentType,
      status: contentModerationQueue.status,
      reason: contentModerationQueue.reason,
      submittedAt: contentModerationQueue.submittedAt,
      reviewedAt: contentModerationQueue.reviewedAt,
      reviewedBy: contentModerationQueue.reviewedBy,
      reviewNotes: contentModerationQueue.reviewNotes,
      videoTitle: videos.title,
      uploaderEmail: users.email,
    })
    .from(contentModerationQueue)
    .leftJoin(videos, eq(contentModerationQueue.videoId, videos.id))
    .leftJoin(users, eq(contentModerationQueue.uploadedBy, users.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(contentModerationQueue.submittedAt))
    .limit(limit)
    .offset(offset);
}

/**
 * Approve content
 */
export async function approveContent(
  queueId: number,
  reviewedBy: number,
  notes?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  // Update moderation queue
  await db
    .update(contentModerationQueue)
    .set({
      status: "approved",
      reviewedBy,
      reviewedAt: new Date().toISOString(),
      reviewNotes: notes,
    })
    .where(eq(contentModerationQueue.id, queueId));

  // Get the video and mark it as visible
  const queueItem = await db
    .select()
    .from(contentModerationQueue)
    .where(eq(contentModerationQueue.id, queueId))
    .limit(1);

  if (queueItem[0]) {
    await db
      .update(videos)
      .set({ isPublished: 1 })
      .where(eq(videos.id, queueItem[0].videoId));
  }

  return { success: true, message: "Content approved" };
}

/**
 * Reject content
 */
export async function rejectContent(
  queueId: number,
  reviewedBy: number,
  reason: string,
  notes?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  // Update moderation queue
  await db
    .update(contentModerationQueue)
    .set({
      status: "rejected",
      reviewedBy,
      reviewedAt: new Date().toISOString(),
      reason,
      reviewNotes: notes,
    })
    .where(eq(contentModerationQueue.id, queueId));

  // Get the video and mark it as hidden
  const queueItem = await db
    .select()
    .from(contentModerationQueue)
    .where(eq(contentModerationQueue.id, queueId))
    .limit(1);

  if (queueItem[0]) {
    await db
      .update(videos)
      .set({ isPublished: 0 })
      .where(eq(videos.id, queueItem[0].videoId));
  }

  return { success: true, message: "Content rejected" };
}

/**
 * Flag content for review
 */
export async function flagContent(
  queueId: number,
  flaggedBy: number,
  reason: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  return await db
    .update(contentModerationQueue)
    .set({
      status: "flagged",
      reviewedBy: flaggedBy,
      reason,
      reviewedAt: new Date().toISOString(),
    })
    .where(eq(contentModerationQueue.id, queueId));
}

/**
 * Get moderation statistics
 */
export async function getModerationStats() {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  const stats = await db
    .select({
      status: contentModerationQueue.status,
      count: sql<number>`COUNT(*)`,
    })
    .from(contentModerationQueue)
    .groupBy(contentModerationQueue.status);

  return stats.reduce(
    (acc: Record<string, number>, item: any) => {
      acc[item.status] = item.count;
      return acc;
    },
    {} as Record<ModerationStatus, number>
  );
}

/**
 * Get moderation queue count by status
 */
export async function getModerationQueueCount(status: ModerationStatus) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  const result = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(contentModerationQueue)
    .where(eq(contentModerationQueue.status, status));

  return result[0]?.count || 0;
}

/**
 * Get content details for moderation review
 */
export async function getContentForReview(queueId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  return await db
    .select({
      id: contentModerationQueue.id,
      videoId: contentModerationQueue.videoId,
      uploadedBy: contentModerationQueue.uploadedBy,
      contentType: contentModerationQueue.contentType,
      status: contentModerationQueue.status,
      reason: contentModerationQueue.reason,
      submittedAt: contentModerationQueue.submittedAt,
      reviewedAt: contentModerationQueue.reviewedAt,
      reviewedBy: contentModerationQueue.reviewedBy,
      reviewNotes: contentModerationQueue.reviewNotes,
      videoTitle: videos.title,
      videoDescription: videos.description,
      uploaderEmail: users.email,
      uploaderName: users.name,
    })
    .from(contentModerationQueue)
    .leftJoin(videos, eq(contentModerationQueue.videoId, videos.id))
    .leftJoin(users, eq(contentModerationQueue.uploadedBy, users.id))
    .where(eq(contentModerationQueue.id, queueId))
    .limit(1);
}

/**
 * Get moderator activity log
 */
export async function getModeratorActivityLog(
  moderatorId: number,
  limit = 50
) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  return await db
    .select({
      id: contentModerationQueue.id,
      videoId: contentModerationQueue.videoId,
      status: contentModerationQueue.status,
      reason: contentModerationQueue.reason,
      reviewedAt: contentModerationQueue.reviewedAt,
      reviewNotes: contentModerationQueue.reviewNotes,
      videoTitle: videos.title,
    })
    .from(contentModerationQueue)
    .leftJoin(videos, eq(contentModerationQueue.videoId, videos.id))
    .where(eq(contentModerationQueue.reviewedBy, moderatorId))
    .orderBy(desc(contentModerationQueue.reviewedAt))
    .limit(limit);
}
