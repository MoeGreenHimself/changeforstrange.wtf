import { router, protectedProcedure, adminProcedure } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { creatorVerifications } from "../../drizzle/schema";
import { eq, desc, and } from "drizzle-orm";
import { storagePut } from "../storage";

export const verificationsRouter = router({
  /**
   * Submit creator verification request with biometric data and expiration tracking
   */
  submitVerification: protectedProcedure
    .input(
      z.object({
        idDocumentData: z.string(), // base64 encoded image
        idDocumentType: z.enum(["passport", "drivers_license", "national_id"]),
        mimeType: z.string().default("image/jpeg"),
        idExpirationDate: z.string().optional(), // ISO date string from OCR
        faceEmbedding: z.any().optional(), // Face descriptor vector from face-api.js
        biometricData: z.any().optional(), // Complete biometric verification data
      })
    )
    .mutation(async ({ input, ctx }: any) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        // Check if verification already exists
        const existing = await db
          .select()
          .from(creatorVerifications)
          .where(eq(creatorVerifications.userId, ctx.user.id))
          .limit(1);

        if (existing.length > 0 && existing[0].status === "pending") {
          throw new Error("You already have a pending verification request");
        }

        // Convert base64 to buffer
        const buffer = Buffer.from(
          input.idDocumentData.split(",")[1] || input.idDocumentData,
          "base64"
        );

        // Upload to S3
        const timestamp = Date.now();
        const fileKey = `verifications/${ctx.user.id}/id-${timestamp}`;
        const { url } = await storagePut(fileKey, buffer, input.mimeType);

        // Create verification record with biometric data
        await db.insert(creatorVerifications).values({
          userId: ctx.user.id,
          idDocumentUrl: url,
          idDocumentType: input.idDocumentType,
          idExpirationDate: input.idExpirationDate ? new Date(input.idExpirationDate).toISOString() : null,
          faceEmbedding: input.faceEmbedding ? JSON.stringify(input.faceEmbedding) : null,
          biometricData: input.biometricData ? JSON.stringify(input.biometricData) : null,
          status: "pending",
        });

        return {
          success: true,
          message: "Verification request submitted. Our team will review it shortly.",
          expirationDate: input.idExpirationDate || null,
        };
      } catch (error) {
        console.error("Error submitting verification:", error);
        throw new Error(
          error instanceof Error ? error.message : "Failed to submit verification"
        );
      }
    }),

  /**
   * Get current user's verification status (protected)
   */
  getMyVerificationStatus: protectedProcedure.query(async ({ ctx }: any) => {
    try {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const verification = await db
        .select()
        .from(creatorVerifications)
        .where(eq(creatorVerifications.userId, ctx.user.id))
        .limit(1);

      if (verification.length === 0) {
        return {
          status: "not_submitted",
          verified: false,
        };
      }

      const v = verification[0];
      return {
        status: v.status,
        verified: v.status === "approved",
        submittedAt: v.submittedAt,
        reviewedAt: v.reviewedAt,
        rejectionReason: v.rejectionReason,
        idExpirationDate: v.idExpirationDate,
        expirationAlertSent: v.expirationAlertSent,
      };
    } catch (error) {
      console.error("Error getting verification status:", error);
      throw new Error("Failed to get verification status");
    }
  }),

  /**
   * Get pending verifications (admin only)
   */
  getPendingVerifications: adminProcedure.query(async ({ ctx }: any) => {
    try {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const verifications = await db
        .select()
        .from(creatorVerifications)
        .where(eq(creatorVerifications.status, "pending"))
        .orderBy(desc(creatorVerifications.submittedAt))
        .limit(50);

      return verifications;
    } catch (error) {
      console.error("Error getting pending verifications:", error);
      throw new Error("Failed to get pending verifications");
    }
  }),

  /**
   * Approve creator verification (admin only)
   */
  approveVerification: adminProcedure
    .input(
      z.object({
        verificationId: z.number(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }: any) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db
          .update(creatorVerifications)
          .set({
            status: "approved",
            verifiedByAdminId: ctx.user.id,
            reviewedAt: new Date().toISOString(),
            verificationNotes: input.notes,
          })
          .where(eq(creatorVerifications.id, input.verificationId));

        return { success: true, message: "Verification approved" };
      } catch (error) {
        console.error("Error approving verification:", error);
        throw new Error("Failed to approve verification");
      }
    }),

  /**
   * Reject creator verification (admin only)
   */
  rejectVerification: adminProcedure
    .input(
      z.object({
        verificationId: z.number(),
        rejectionReason: z.string(),
      })
    )
    .mutation(async ({ input, ctx }: any) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db
          .update(creatorVerifications)
          .set({
            status: "rejected",
            verifiedByAdminId: ctx.user.id,
            reviewedAt: new Date().toISOString(),
            rejectionReason: input.rejectionReason,
          })
          .where(eq(creatorVerifications.id, input.verificationId));

        return { success: true, message: "Verification rejected" };
      } catch (error) {
        console.error("Error rejecting verification:", error);
        throw new Error("Failed to reject verification");
      }
    }),

  /**
   * Check for expiring verifications and send notifications
   * Returns list of verifications expiring within specified days
   */
  checkExpiringVerifications: adminProcedure
    .input(
      z.object({
        daysBeforeExpiration: z.number().default(30), // Check for IDs expiring within N days
      })
    )
    .query(async ({ input }: any) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const now = new Date();
        const expirationThreshold = new Date(now.getTime() + input.daysBeforeExpiration * 24 * 60 * 60 * 1000);

        // Find approved verifications with expiration dates
        const allVerifications = await db
          .select()
          .from(creatorVerifications)
          .where(eq(creatorVerifications.status, "approved"))
          .orderBy(creatorVerifications.idExpirationDate);

        // Filter in application for date comparisons
        const expiringVerifications = allVerifications.filter((v) => {
          if (!v.idExpirationDate) return false;
          const expDate = new Date(v.idExpirationDate);
          return expDate > now && expDate <= expirationThreshold;
        });

        return {
          count: expiringVerifications.length,
          verifications: expiringVerifications,
        };
      } catch (error) {
        console.error("Error checking expiring verifications:", error);
        throw new Error("Failed to check expiring verifications");
      }
    }),

  /**
   * Get verifications that have already expired
   */
  getExpiredVerifications: adminProcedure.query(async ({ ctx }: any) => {
    try {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const now = new Date();

      // Get all approved verifications and filter in application
      const allVerifications = await db
        .select()
        .from(creatorVerifications)
        .where(eq(creatorVerifications.status, "approved"))
        .orderBy(desc(creatorVerifications.idExpirationDate));

      const expiredVerifications = allVerifications.filter((v) => {
        if (!v.idExpirationDate) return false;
        const expDate = new Date(v.idExpirationDate);
        return expDate < now;
      });

      return {
        count: expiredVerifications.length,
        verifications: expiredVerifications,
      };
    } catch (error) {
      console.error("Error getting expired verifications:", error);
      throw new Error("Failed to get expired verifications");
    }
  }),

  /**
   * Mark expiration notification as sent for a verification
   */
  markNotificationSent: adminProcedure
    .input(
      z.object({
        verificationId: z.number(),
        alertType: z.enum(["30_day_warning", "7_day_warning", "expired"]),
      })
    )
    .mutation(async ({ input }: any) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db
          .update(creatorVerifications)
          .set({
            lastNotificationSent: new Date().toISOString(),
            expirationAlertSent: 1,
          })
          .where(eq(creatorVerifications.id, input.verificationId));

        return {
          success: true,
          message: `${input.alertType} notification marked as sent`,
        };
      } catch (error) {
        console.error("Error marking notification as sent:", error);
        throw new Error("Failed to mark notification as sent");
      }
    }),

  /**
   * Get verification with biometric data (for admin review)
   */
  getVerificationDetails: adminProcedure
    .input(z.object({ verificationId: z.number() }))
    .query(async ({ input }: any) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const verification = await db
          .select()
          .from(creatorVerifications)
          .where(eq(creatorVerifications.id, input.verificationId))
          .limit(1);

        if (verification.length === 0) {
          throw new Error("Verification not found");
        }

        const v = verification[0];
        return {
          ...v,
          faceEmbedding: v.faceEmbedding ? JSON.parse(v.faceEmbedding as string) : null,
          biometricData: v.biometricData ? JSON.parse(v.biometricData as string) : null,
        };
      } catch (error) {
        console.error("Error getting verification details:", error);
        throw new Error("Failed to get verification details");
      }
    }),
});

// Note: Advanced face matching is implemented client-side with face-api.js
// The BiometricVerification component performs the matching directly in the browser
// This ensures faster processing and better privacy (no image data sent to server)
