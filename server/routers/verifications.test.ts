import { describe, it, expect, beforeEach, vi } from "vitest";
import { getDb } from "../db";
import { creatorVerifications } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

/**
 * Tests for biometric storage and expiration tracking
 */
describe("Verification Biometric Storage & Expiration", () => {
  let db: any;

  beforeEach(async () => {
    db = await getDb();
  });

  describe("Biometric Data Storage", () => {
    it("should store face embedding data with verification", async () => {
      const mockFaceEmbedding = {
        descriptor: [0.1, 0.2, 0.3, 0.4, 0.5],
        confidence: 0.95,
      };

      const mockBiometricData = {
        faceDetected: true,
        landmarks: 68,
        expressions: {
          neutral: 0.8,
          happy: 0.1,
          sad: 0.05,
          angry: 0.05,
        },
        eyesOpen: true,
        livenessScore: 0.92,
      };

      // Insert verification with biometric data
      await db.insert(creatorVerifications).values({
        userId: 1,
        status: "pending",
        idDocumentUrl: "https://example.com/id.jpg",
        idDocumentType: "passport",
        faceEmbedding: JSON.stringify(mockFaceEmbedding),
        biometricData: JSON.stringify(mockBiometricData),
      });

      // Retrieve and verify
      const verification = await db
        .select()
        .from(creatorVerifications)
        .where(eq(creatorVerifications.userId, 1))
        .limit(1);

      expect(verification.length).toBe(1);
      expect(verification[0].faceEmbedding).toBeDefined();
      expect(verification[0].biometricData).toBeDefined();

      const storedEmbedding = JSON.parse(verification[0].faceEmbedding);
      expect(storedEmbedding.confidence).toBe(0.95);

      const storedBiometric = JSON.parse(verification[0].biometricData);
      expect(storedBiometric.livenessScore).toBe(0.92);
      expect(storedBiometric.eyesOpen).toBe(true);
    });

    it("should handle null biometric data for non-biometric verifications", async () => {
      await db.insert(creatorVerifications).values({
        userId: 2,
        status: "pending",
        idDocumentUrl: "https://example.com/id.jpg",
        idDocumentType: "drivers_license",
        faceEmbedding: null,
        biometricData: null,
      });

      const verification = await db
        .select()
        .from(creatorVerifications)
        .where(eq(creatorVerifications.userId, 2))
        .limit(1);

      expect(verification[0].faceEmbedding).toBeNull();
      expect(verification[0].biometricData).toBeNull();
    });
  });

  describe("ID Expiration Date Tracking", () => {
    it("should store and retrieve ID expiration dates", async () => {
      const expirationDate = new Date("2026-12-31");

      await db.insert(creatorVerifications).values({
        userId: 3,
        status: "approved",
        idDocumentUrl: "https://example.com/id.jpg",
        idDocumentType: "passport",
        idExpirationDate: expirationDate.toISOString(),
      });

      const verification = await db
        .select()
        .from(creatorVerifications)
        .where(eq(creatorVerifications.userId, 3))
        .limit(1);

      expect(verification[0].idExpirationDate).toBeDefined();
      const storedDate = new Date(verification[0].idExpirationDate);
      expect(storedDate.getFullYear()).toBe(2026);
      expect(storedDate.getMonth()).toBe(11); // December
    });

    it("should identify verifications expiring within 30 days", async () => {
      const now = new Date();
      const in15Days = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000);
      const in45Days = new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000);

      // Insert two verifications
      await db.insert(creatorVerifications).values({
        userId: 4,
        status: "approved",
        idDocumentUrl: "https://example.com/id1.jpg",
        idDocumentType: "passport",
        idExpirationDate: in15Days.toISOString(),
      });

      await db.insert(creatorVerifications).values({
        userId: 5,
        status: "approved",
        idDocumentUrl: "https://example.com/id2.jpg",
        idDocumentType: "passport",
        idExpirationDate: in45Days.toISOString(),
      });

      // Get all approved verifications
      const allVerifications = await db
        .select()
        .from(creatorVerifications)
        .where(eq(creatorVerifications.status, "approved"));

      // Filter for 30-day window
      const expiringIn30Days = allVerifications.filter((v: any) => {
        if (!v.idExpirationDate) return false;
        const expDate = new Date(v.idExpirationDate);
        const daysUntilExp = Math.floor(
          (expDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        );
        return daysUntilExp <= 30 && daysUntilExp > 0;
      });

      expect(expiringIn30Days.length).toBeGreaterThanOrEqual(1);
      expect(expiringIn30Days.some((v: any) => v.userId === 4)).toBe(true);
      expect(expiringIn30Days.some((v: any) => v.userId === 5)).toBe(false);
    });

    it("should identify expired verifications", async () => {
      const now = new Date();
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      await db.insert(creatorVerifications).values({
        userId: 6,
        status: "approved",
        idDocumentUrl: "https://example.com/id.jpg",
        idDocumentType: "passport",
        idExpirationDate: yesterday.toISOString(),
      });

      const allVerifications = await db
        .select()
        .from(creatorVerifications)
        .where(eq(creatorVerifications.status, "approved"));

      const expiredVerifications = allVerifications.filter((v: any) => {
        if (!v.idExpirationDate) return false;
        const expDate = new Date(v.idExpirationDate);
        return expDate < now;
      });

      expect(expiredVerifications.length).toBeGreaterThanOrEqual(1);
      expect(expiredVerifications.some((v: any) => v.userId === 6)).toBe(true);
    });
  });

  describe("Notification Tracking", () => {
    it("should track last notification sent timestamp", async () => {
      const now = new Date();

      await db.insert(creatorVerifications).values({
        userId: 7,
        status: "approved",
        idDocumentUrl: "https://example.com/id.jpg",
        idDocumentType: "passport",
        lastNotificationSent: now.toISOString(),
        expirationAlertSent: 1,
      });

      const verification = await db
        .select()
        .from(creatorVerifications)
        .where(eq(creatorVerifications.userId, 7))
        .limit(1);

      expect(verification[0].lastNotificationSent).toBeDefined();
      expect(verification[0].expirationAlertSent).toBe(1);
    });

    it("should update notification tracking on subsequent notifications", async () => {
      const firstNotification = new Date("2026-03-20");

      await db.insert(creatorVerifications).values({
        userId: 8,
        status: "approved",
        idDocumentUrl: "https://example.com/id.jpg",
        idDocumentType: "passport",
        lastNotificationSent: firstNotification.toISOString(),
        expirationAlertSent: 1,
      });

      // Update with new notification
      const secondNotification = new Date("2026-03-24");
      await db
        .update(creatorVerifications)
        .set({
          lastNotificationSent: secondNotification.toISOString(),
        })
        .where(eq(creatorVerifications.userId, 8));

      const verification = await db
        .select()
        .from(creatorVerifications)
        .where(eq(creatorVerifications.userId, 8))
        .limit(1);

      const storedDate = new Date(verification[0].lastNotificationSent);
      // Compare dates by ISO string since database may have timezone handling
      expect(storedDate.toISOString().split('T')[0]).toBe(secondNotification.toISOString().split('T')[0]);
    });
  });

  describe("Verification Status with Expiration", () => {
    it("should maintain verification status independently of expiration", async () => {
      const expirationDate = new Date("2025-12-31"); // Expired

      await db.insert(creatorVerifications).values({
        userId: 9,
        status: "approved",
        idDocumentUrl: "https://example.com/id.jpg",
        idDocumentType: "passport",
        idExpirationDate: expirationDate.toISOString(),
      });

      const verification = await db
        .select()
        .from(creatorVerifications)
        .where(eq(creatorVerifications.userId, 9))
        .limit(1);

      // Status should still be approved even if expired
      expect(verification[0].status).toBe("approved");
      expect(verification[0].idExpirationDate).toBeDefined();
    });

    it("should allow rejection of expired verifications", async () => {
      const expirationDate = new Date("2025-12-31");

      await db.insert(creatorVerifications).values({
        userId: 10,
        status: "approved",
        idDocumentUrl: "https://example.com/id.jpg",
        idDocumentType: "passport",
        idExpirationDate: expirationDate.toISOString(),
      });

      // Reject due to expiration
      await db
        .update(creatorVerifications)
        .set({
          status: "rejected",
          rejectionReason: "ID verification expired. Please resubmit with a valid document.",
        })
        .where(eq(creatorVerifications.userId, 10));

      const verification = await db
        .select()
        .from(creatorVerifications)
        .where(eq(creatorVerifications.userId, 10))
        .limit(1);

      expect(verification[0].status).toBe("rejected");
      expect(verification[0].rejectionReason).toContain("expired");
    });
  });
});
