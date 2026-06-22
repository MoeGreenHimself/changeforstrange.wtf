import { getDb } from "../db";
import { verificationQueue } from "../../drizzle/schema";
import { eq, and, lt, desc } from "drizzle-orm";

/**
 * Verification Queue Service
 * Manages async processing of verification requests with priority levels
 */

export type QueuePriority = "urgent" | "normal" | "low";
export type QueueStatus = "pending" | "processing" | "completed" | "failed" | "retry";

export interface QueueItem {
  id: string;
  userId: number;
  verificationId: string;
  priority: QueuePriority;
  status: QueueStatus;
  retryCount: number;
  maxRetries: number;
  error?: string;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}

/**
 * Add verification to queue
 */
export async function addToQueue(
  userId: string,
  verificationId: string,
  priority: QueuePriority = "normal"
): Promise<QueueItem> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const queueId = `queue-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    await db.insert(verificationQueue).values({
      id: queueId,
      userId: Number(userId),
      verificationId,
      priority,
      status: "pending",
      retryCount: 0,
      maxRetries: 3,
      createdAt: new Date().toISOString(),
    });

    return {
      id: queueId,
      userId: Number(userId),
      verificationId,
      priority,
      status: "pending",
      retryCount: 0,
      maxRetries: 3,
      createdAt: new Date(),
    };
  } catch (error) {
    console.error("Error adding to queue:", error);
    throw new Error("Failed to add verification to queue");
  }
}

/**
 * Get next item from queue based on priority
 */
export async function getNextQueueItem(): Promise<QueueItem | null> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    // Get all pending items
    const allPending = await db
      .select()
      .from(verificationQueue)
      .where(eq(verificationQueue.status, "pending"));

    // Sort by priority and creation time in application
    const priorityOrder = { urgent: 3, normal: 2, low: 1 };
    const sorted = allPending.sort((a, b) => {
      const priorityDiff =
        (priorityOrder[b.priority as QueuePriority] || 0) -
        (priorityOrder[a.priority as QueuePriority] || 0);
      if (priorityDiff !== 0) return priorityDiff;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

    const items = sorted.slice(0, 1);

    if (items.length === 0) return null;

    const item = items[0];
    return {
      id: item.id,
      userId: item.userId,
      verificationId: item.verificationId,
      priority: item.priority as QueuePriority,
      status: item.status as QueueStatus,
      retryCount: item.retryCount,
      maxRetries: item.maxRetries,
      error: item.error || undefined,
      createdAt: new Date(item.createdAt),
      startedAt: item.startedAt ? new Date(item.startedAt) : undefined,
      completedAt: item.completedAt ? new Date(item.completedAt) : undefined,
    };
  } catch (error) {
    console.error("Error getting next queue item:", error);
    throw new Error("Failed to get next queue item");
  }
}

/**
 * Update queue item status
 */
export async function updateQueueStatus(
  queueId: string,
  status: QueueStatus,
  error?: string
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    const updateData: any = {
      status,
      updatedAt: new Date().toISOString(),
    };

    if (status === "processing") {
      updateData.startedAt = new Date().toISOString();
    } else if (status === "completed" || status === "failed") {
      updateData.completedAt = new Date().toISOString();
    }

    if (error) {
      updateData.error = error;
    }

    await db
      .update(verificationQueue)
      .set(updateData)
      .where(eq(verificationQueue.id, queueId));
  } catch (error) {
    console.error("Error updating queue status:", error);
    throw new Error("Failed to update queue status");
  }
}

/**
 * Increment retry count
 */
export async function incrementRetryCount(queueId: string): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    const item = await db
      .select()
      .from(verificationQueue)
      .where(eq(verificationQueue.id, queueId))
      .limit(1);

    if (item.length === 0) return false;

    const currentItem = item[0];
    const newRetryCount = currentItem.retryCount + 1;

    if (newRetryCount > currentItem.maxRetries) {
      // Mark as failed
      await updateQueueStatus(queueId, "failed", "Max retries exceeded");
      return false;
    }

    // Reset to pending for retry
      await db
      .update(verificationQueue)
      .set({
        retryCount: newRetryCount,
        status: "retry",
        updatedAt: new Date().toISOString(),
      })
      .where(eq(verificationQueue.id, queueId));

    return true;
  } catch (error) {
    console.error("Error incrementing retry count:", error);
    throw new Error("Failed to increment retry count");
  }
}

/**
 * Get queue statistics
 */
export async function getQueueStats(): Promise<{
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  avgProcessingTime: number;
}> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    const allItems = await db.select().from(verificationQueue);

    const pending = allItems.filter((i) => i.status === "pending").length;
    const processing = allItems.filter((i) => i.status === "processing").length;
    const completed = allItems.filter((i) => i.status === "completed").length;
    const failed = allItems.filter((i) => i.status === "failed").length;

    // Calculate average processing time
    let avgProcessingTime = 0;
    const completedItems = allItems.filter(
      (i) => i.status === "completed" && i.startedAt && i.completedAt
    );

    if (completedItems.length > 0) {
      const totalTime = completedItems.reduce((sum, item) => {
        if (item.startedAt && item.completedAt) {
          return sum + (new Date(item.completedAt).getTime() - new Date(item.startedAt).getTime());
        }
        return sum;
      }, 0);

      avgProcessingTime = totalTime / completedItems.length;
    }

    return {
      pending,
      processing,
      completed,
      failed,
      avgProcessingTime,
    };
  } catch (error) {
    console.error("Error getting queue stats:", error);
    throw new Error("Failed to get queue statistics");
  }
}

/**
 * Get queue items for admin dashboard
 */
export async function getQueueItems(
  status?: QueueStatus,
  limit: number = 50
): Promise<QueueItem[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    let items;
    if (status) {
      items = await db
        .select()
        .from(verificationQueue)
        .where(eq(verificationQueue.status, status));
    } else {
      items = await db.select().from(verificationQueue);
    }

    // Sort by creation time descending
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    items = items.slice(0, limit);

    return items.map((item) => ({
      id: item.id,
      userId: item.userId,
      verificationId: item.verificationId,
      priority: item.priority as QueuePriority,
      status: item.status as QueueStatus,
      retryCount: item.retryCount,
      maxRetries: item.maxRetries,
      error: item.error || undefined,
      createdAt: new Date(item.createdAt),
      startedAt: item.startedAt ? new Date(item.startedAt) : undefined,
      completedAt: item.completedAt ? new Date(item.completedAt) : undefined,
    }));
  } catch (error) {
    console.error("Error getting queue items:", error);
    throw new Error("Failed to get queue items");
  }
}

/**
 * Clean up old completed items (older than 30 days)
 */
export async function cleanupOldQueueItems(): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    // Get all completed items and filter in application
    const allCompleted = await db
      .select()
      .from(verificationQueue)
      .where(eq(verificationQueue.status, "completed"));

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    let deletedCount = 0;

    for (const item of allCompleted) {
      if (item.completedAt && new Date(item.completedAt).getTime() < thirtyDaysAgo.getTime()) {
        await db.delete(verificationQueue).where(eq(verificationQueue.id, item.id));
        deletedCount++;
      }
    }

    return deletedCount;
  } catch (error) {
    console.error("Error cleaning up queue items:", error);
    throw new Error("Failed to cleanup queue items");
  }
}
