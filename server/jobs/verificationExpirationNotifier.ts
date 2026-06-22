/**
 * Verification Expiration Notifier
 * Scheduled job to check for expiring/expired ID documents and send notifications
 * Run this job daily to monitor creator verification expiration dates
 */

import { getDb } from "../db";
import { creatorVerifications, notifications, userProfiles, users } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import {
  sendExpirationWarningEmail,
  sendUrgentExpirationWarningEmail,
  sendVerificationExpiredEmail,
} from "../services/emailNotificationService";

interface NotificationPayload {
  userId: number;
  type: "expiration_30_day_warning" | "expiration_7_day_warning" | "verification_expired";
  title: string;
  message: string;
  verificationId: number;
}

/**
 * Check for verifications expiring within 30 days and send notifications
 */
export async function checkAndNotifyExpiringVerifications() {
  try {
    const db = await getDb();
    if (!db) {
      console.error("Database not available");
      return;
    }

    const now = new Date();

    // Get all approved verifications with expiration dates
    const allVerifications = await db
      .select()
      .from(creatorVerifications)
      .where(eq(creatorVerifications.status, "approved"));

    const notificationsToCreate: NotificationPayload[] = [];
    const verificationsToUpdate: Array<{ id: number; lastNotificationSent: string }> = [];

    for (const verification of allVerifications) {
      if (!verification.idExpirationDate) continue;

      const expirationDate = new Date(verification.idExpirationDate);
      const daysDifference = Math.floor((expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      // Check if already expired
      if (expirationDate < now) {
        // Verification has expired
        notificationsToCreate.push({
          userId: verification.userId,
          type: "verification_expired",
          title: "ID Verification Expired",
          message: `Your ID verification expired on ${expirationDate.toLocaleDateString()}. Please upload a new document to continue as a creator.`,
          verificationId: verification.id,
        });

        verificationsToUpdate.push({
          id: verification.id,
          lastNotificationSent: new Date().toISOString(),
        });

        // Send email notification
        const user = await db
          .select()
          .from(users)
          .where(eq(users.id, verification.userId))
          .limit(1);

        if (user.length > 0 && user[0].email) {
          await sendVerificationExpiredEmail(
            user[0].email,
            user[0].name || "Creator",
            expirationDate.toLocaleDateString()
          );
        }
      }
      // Check for 7-day warning (if not already sent)
      else if (daysDifference <= 7 && daysDifference > 0) {
        const lastNotification = verification.lastNotificationSent ? new Date(verification.lastNotificationSent) : null;
        const daysSinceLastNotification = lastNotification
          ? Math.floor((now.getTime() - lastNotification.getTime()) / (1000 * 60 * 60 * 24))
          : 999;

        // Only send if last notification was more than 3 days ago
        if (daysSinceLastNotification > 3) {
          notificationsToCreate.push({
            userId: verification.userId,
            type: "expiration_7_day_warning",
            title: "ID Verification Expiring Soon",
            message: `Your ID verification will expire in ${daysDifference} days (${expirationDate.toLocaleDateString()}). Please prepare to renew your verification.`,
            verificationId: verification.id,
          });

          verificationsToUpdate.push({
            id: verification.id,
            lastNotificationSent: new Date().toISOString(),
          });

          // Send email notification
          const user = await db
            .select()
            .from(users)
            .where(eq(users.id, verification.userId))
            .limit(1);

          if (user.length > 0 && user[0].email) {
            await sendUrgentExpirationWarningEmail(
              user[0].email,
              user[0].name || "Creator",
              expirationDate.toLocaleDateString(),
              daysDifference
            );
          }
        }
      }
      // Check for 30-day warning (if not already sent and not in 7-day window)
      else if (daysDifference <= 30 && daysDifference > 7) {
        const lastNotification = verification.lastNotificationSent ? new Date(verification.lastNotificationSent) : null;
        const daysSinceLastNotification = lastNotification
          ? Math.floor((now.getTime() - lastNotification.getTime()) / (1000 * 60 * 60 * 24))
          : 999;

        // Only send if last notification was more than 7 days ago
        if (daysSinceLastNotification > 7) {
          notificationsToCreate.push({
            userId: verification.userId,
            type: "expiration_30_day_warning",
            title: "ID Verification Expiring in 30 Days",
            message: `Your ID verification will expire in ${daysDifference} days (${expirationDate.toLocaleDateString()}). Plan ahead to renew your verification.`,
            verificationId: verification.id,
          });

          verificationsToUpdate.push({
            id: verification.id,
            lastNotificationSent: new Date().toISOString(),
          });

          // Send email notification
          const user = await db
            .select()
            .from(users)
            .where(eq(users.id, verification.userId))
            .limit(1);

          if (user.length > 0 && user[0].email) {
            await sendExpirationWarningEmail(
              user[0].email,
              user[0].name || "Creator",
              expirationDate.toLocaleDateString(),
              daysDifference
            );
          }
        }
      }
    }

    // Create notifications in database
    if (notificationsToCreate.length > 0) {
      for (const notif of notificationsToCreate) {
        await db.insert(notifications).values({
          userId: notif.userId,
          type: notif.type as any,
          title: notif.title,
          message: notif.message,
          createdAt: new Date().toISOString(),
        });
      }

      console.log(`Created ${notificationsToCreate.length} expiration notifications`);
    }

    // Update last notification sent timestamps
    if (verificationsToUpdate.length > 0) {
      for (const update of verificationsToUpdate) {
        await db
          .update(creatorVerifications)
          .set({
            lastNotificationSent: update.lastNotificationSent,
          })
          .where(eq(creatorVerifications.id, update.id));
      }

      console.log(`Updated ${verificationsToUpdate.length} verification notification timestamps`);
    }

    return {
      success: true,
      notificationsCreated: notificationsToCreate.length,
      verificationsUpdated: verificationsToUpdate.length,
    };
  } catch (error) {
    console.error("Error in checkAndNotifyExpiringVerifications:", error);
    throw error;
  }
}

/**
 * Get summary of verification expiration status
 */
export async function getVerificationExpirationSummary() {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    const now = new Date();

    const allVerifications = await db
      .select()
      .from(creatorVerifications)
      .where(eq(creatorVerifications.status, "approved"));

    let expired = 0;
    let expiringIn7Days = 0;
    let expiringIn30Days = 0;
    let healthy = 0;

    for (const v of allVerifications) {
      if (!v.idExpirationDate) {
        healthy++;
        continue;
      }

      const expDate = new Date(v.idExpirationDate);
      const daysDiff = Math.floor((expDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      if (expDate < now) {
        expired++;
      } else if (daysDiff <= 7) {
        expiringIn7Days++;
      } else if (daysDiff <= 30) {
        expiringIn30Days++;
      } else {
        healthy++;
      }
    }

    return {
      total: allVerifications.length,
      expired,
      expiringIn7Days,
      expiringIn30Days,
      healthy,
    };
  } catch (error) {
    console.error("Error getting verification expiration summary:", error);
    throw error;
  }
}

/**
 * Invalidate expired verifications by changing status
 * This prevents expired creators from continuing to stream/upload
 */
export async function invalidateExpiredVerifications() {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    const now = new Date();
    const allVerifications = await db
      .select()
      .from(creatorVerifications)
      .where(eq(creatorVerifications.status, "approved"));

    let invalidatedCount = 0;

    for (const v of allVerifications) {
      if (!v.idExpirationDate) continue;

      const expDate = new Date(v.idExpirationDate);
      if (expDate < now) {
        // Mark as expired by changing status
        await db
          .update(creatorVerifications)
          .set({
            status: "rejected",
            rejectionReason: "ID verification expired. Please resubmit with a valid document.",
          })
          .where(eq(creatorVerifications.id, v.id));

        invalidatedCount++;
      }
    }

    console.log(`Invalidated ${invalidatedCount} expired verifications`);
    return { success: true, invalidatedCount };
  } catch (error) {
    console.error("Error invalidating expired verifications:", error);
    throw error;
  }
}
