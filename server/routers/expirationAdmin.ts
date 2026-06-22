import { router, adminProcedure } from "../_core/trpc";
import { z } from "zod";
import {
  checkAndNotifyExpiringVerifications,
  getVerificationExpirationSummary,
  invalidateExpiredVerifications,
} from "../jobs/verificationExpirationNotifier";

/**
 * Admin procedures for managing verification expiration
 * These procedures allow admins to manually trigger expiration checks
 * and view expiration status summaries
 */
export const expirationAdminRouter = router({
  /**
   * Manually trigger expiration notification check
   * Checks for verifications expiring within 30 days and creates notifications
   */
  triggerExpirationCheck: adminProcedure.mutation(async () => {
    try {
      const result = await checkAndNotifyExpiringVerifications();
      return {
        message: "Expiration check completed",
        ...result,
      };
    } catch (error) {
      console.error("Error triggering expiration check:", error);
      throw new Error(
        error instanceof Error ? error.message : "Failed to trigger expiration check"
      );
    }
  }),

  /**
   * Get summary of verification expiration status
   * Returns counts of expired, expiring soon, and healthy verifications
   */
  getExpirationSummary: adminProcedure.query(async () => {
    try {
      const summary = await getVerificationExpirationSummary();
      return summary;
    } catch (error) {
      console.error("Error getting expiration summary:", error);
      throw new Error(
        error instanceof Error ? error.message : "Failed to get expiration summary"
      );
    }
  }),

  /**
   * Manually invalidate all expired verifications
   * Changes status from 'approved' to 'rejected' for expired documents
   */
  invalidateExpired: adminProcedure.mutation(async () => {
    try {
      const result = await invalidateExpiredVerifications();
      return {
        message: "Expired verifications invalidated",
        ...result,
      };
    } catch (error) {
      console.error("Error invalidating expired verifications:", error);
      throw new Error(
        error instanceof Error ? error.message : "Failed to invalidate expired verifications"
      );
    }
  }),
});
