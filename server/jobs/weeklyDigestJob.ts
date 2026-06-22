import { BatchEmailDigestService } from '../services/batchEmailDigestService';

/**
 * Weekly Digest Job
 * Runs every Monday at 9:00 AM to send admin digest of expiring verifications
 */

export async function runWeeklyDigestJob() {
  try {
    console.log('[WeeklyDigestJob] Starting weekly digest generation...');

    // Generate digest
    const digest = await BatchEmailDigestService.generateWeeklyDigest();

    // Only send if there are expiring verifications
    if (digest.totalExpiring > 0) {
      console.log(`[WeeklyDigestJob] Generated digest with ${digest.totalExpiring} expiring creators`);

      // In production, send to admin email(s)
      // For now, we'll just log the digest
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@changstrng.com';

      const emailSent = await BatchEmailDigestService.sendDigestEmail(adminEmail, digest);

      if (emailSent) {
        console.log(`[WeeklyDigestJob] Digest sent successfully to ${adminEmail}`);
      } else {
        console.error(`[WeeklyDigestJob] Failed to send digest to ${adminEmail}`);
      }
    } else {
      console.log('[WeeklyDigestJob] No expiring verifications to report');
    }

    console.log('[WeeklyDigestJob] Weekly digest job completed');
  } catch (error) {
    console.error('[WeeklyDigestJob] Error running weekly digest job:', error);
  }
}

/**
 * Get next Monday 9 AM for cron schedule
 */
export function getWeeklyDigestCronExpression(): string {
  // Monday at 9:00 AM UTC
  // Format: second minute hour day-of-month month day-of-week
  return '0 0 9 * * 1'; // Every Monday at 9:00 AM
}
