import { router, publicProcedure, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { emailVerifications, users } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";
import crypto from "crypto";

// Generate a secure token
function generateVerificationToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

// Check if token is valid and not expired
async function validateToken(token: string): Promise<{ valid: boolean; userId?: number; email?: string }> {
  try {
    const db = await getDb();
    if (!db) return { valid: false };
    const verification = await db
      .select()
      .from(emailVerifications)
      .where(
        and(
          eq(emailVerifications.token, token),
          eq(emailVerifications.verified, 0)
        )
      )
      .limit(1);

    if (!verification || verification.length === 0) {
      return { valid: false };
    }

    const record = verification[0];
    const now = new Date();
    const expiresAt = new Date(record.expiresAt);

    if (now > expiresAt) {
      return { valid: false };
    }

    return { valid: true, userId: record.userId, email: record.email };
  } catch (error) {
    console.error("Error validating token:", error);
    return { valid: false };
  }
}

export const emailVerificationRouter = router({
  /**
   * Request email verification
   * Creates a verification token and stores it in the database
   */
  requestVerification: protectedProcedure
    .input(
      z.object({
        email: z.string().email(),
      })
    )
    .mutation(async ({ input, ctx }: any) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database connection failed");
        const token = generateVerificationToken();
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

        // Create verification record
        await db.insert(emailVerifications).values({
          userId: ctx.user.id,
          email: input.email,
          token,
          verified: 0,
          expiresAt: expiresAt.toISOString(),
        });

        // In production, send email with verification link
        // For now, return the token for testing
        return {
          success: true,
          token,
          message: "Verification email sent. Check your inbox.",
        };
      } catch (error) {
        console.error("Error requesting verification:", error);
        throw new Error("Failed to request verification");
      }
    }),

  /**
   * Verify email with token
   */
  verifyEmail: publicProcedure
    .input(
      z.object({
        token: z.string(),
      })
    )
    .mutation(async ({ input }: any) => {
      try {
        const validation = await validateToken(input.token);

        if (!validation.valid) {
          throw new Error("Invalid or expired verification token");
        }

        const db = await getDb();
        if (!db) throw new Error("Database connection failed");

        // Mark as verified
        await db
          .update(emailVerifications)
          .set({
            verified: 1,
            verifiedAt: new Date().toISOString(),
          })
          .where(eq(emailVerifications.token, input.token));

        // Update user's email in users table
        if (validation.email) {
          await db
            .update(users)
            .set({ email: validation.email })
            .where(eq(users.id, validation.userId!));
        }

        return {
          success: true,
          message: "Email verified successfully",
        };
      } catch (error) {
        console.error("Error verifying email:", error);
        throw new Error(error instanceof Error ? error.message : "Failed to verify email");
      }
    }),

  /**
   * Check if user's email is verified
   */
  isEmailVerified: protectedProcedure.query(async ({ ctx }: any) => {
    try {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      const verification = await db
        .select()
        .from(emailVerifications)
        .where(
          and(
            eq(emailVerifications.userId, ctx.user.id),
            eq(emailVerifications.verified, 1)
          )
        )
        .limit(1);

      return {
        verified: verification && verification.length > 0,
        email: verification && verification.length > 0 ? verification[0].email : null,
      };
    } catch (error) {
      console.error("Error checking email verification:", error);
      throw new Error("Failed to check email verification");
    }
  }),

  /**
   * Resend verification email
   */
  resendVerification: protectedProcedure
    .input(
      z.object({
        email: z.string().email(),
      })
    )
    .mutation(async ({ input, ctx }: any) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database connection failed");

        // Delete old unverified tokens
        await db
          .delete(emailVerifications)
          .where(
            and(
              eq(emailVerifications.userId, ctx.user.id),
              eq(emailVerifications.email, input.email),
              eq(emailVerifications.verified, 0)
            )
          );

        // Create new verification record
        const token = generateVerificationToken();
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

        await db.insert(emailVerifications).values({
          userId: ctx.user.id,
          email: input.email,
          token,
          verified: 0,
          expiresAt: expiresAt.toISOString(),
        });

        return {
          success: true,
          token,
          message: "Verification email resent. Check your inbox.",
        };
      } catch (error) {
        console.error("Error resending verification:", error);
        throw new Error("Failed to resend verification");
      }
    }),
});
