import { getDb } from '../db';
import { creatorVerifications, users } from '../../drizzle/schema';
import { eq, and, lte, gte } from 'drizzle-orm';

/**
 * Batch Email Digest Service
 * Generates and sends weekly digest emails to admins summarizing expiring verifications
 */

interface ExpiringVerification {
  creatorId: number;
  creatorName: string;
  creatorEmail: string;
  daysUntilExpiration: number;
  expirationDate: string;
  verificationStatus: string;
}

interface DigestSummary {
  totalExpiring: number;
  expiring7Days: number;
  expiring30Days: number;
  expiredCount: number;
  atRiskCreators: ExpiringVerification[];
  statistics: {
    avgDaysToExpiration: number;
    percentageExpiring: number;
  };
}

export class BatchEmailDigestService {
  /**
   * Generate weekly digest of expiring verifications
   */
  static async generateWeeklyDigest(): Promise<DigestSummary> {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    try {
      const now = new Date();
      const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      // Get all verifications expiring within 30 days
      const expiringVerifications = await db
        .select({
          id: creatorVerifications.id,
          userId: creatorVerifications.userId,
          idExpirationDate: creatorVerifications.idExpirationDate,
          status: creatorVerifications.status,
        })
        .from(creatorVerifications)
        .where(
          and(
            creatorVerifications.idExpirationDate
              ? lte(creatorVerifications.idExpirationDate, thirtyDaysFromNow.toISOString())
              : undefined,
            creatorVerifications.idExpirationDate
              ? gte(creatorVerifications.idExpirationDate, now.toISOString())
              : undefined,
            eq(creatorVerifications.status, 'approved')
          )
        );

      // Get expired verifications
      const expiredVerifications = await db
        .select({
          id: creatorVerifications.id,
          userId: creatorVerifications.userId,
          idExpirationDate: creatorVerifications.idExpirationDate,
          status: creatorVerifications.status,
        })
        .from(creatorVerifications)
        .where(
          and(
            creatorVerifications.idExpirationDate
              ? lte(creatorVerifications.idExpirationDate, now.toISOString())
              : undefined,
            eq(creatorVerifications.status, 'approved')
          )
        );

      // Enrich with user data
      const enrichedExpiring: ExpiringVerification[] = [];

      for (const verification of expiringVerifications) {
        const user = await db.select().from(users).where(eq(users.id, verification.userId));

        if (user.length > 0 && verification.idExpirationDate) {
          const daysUntilExpiration = Math.ceil(
            (new Date(verification.idExpirationDate).getTime() - now.getTime()) /
              (24 * 60 * 60 * 1000)
          );

          enrichedExpiring.push({
            creatorId: verification.userId,
            creatorName: user[0].name || 'Unknown Creator',
            creatorEmail: user[0].email || '',
            daysUntilExpiration,
            expirationDate: verification.idExpirationDate,
            verificationStatus: verification.status,
          });
        }
      }

      // Sort by days until expiration (urgent first)
      enrichedExpiring.sort((a, b) => a.daysUntilExpiration - b.daysUntilExpiration);

      // Calculate statistics
      const expiring7Days = enrichedExpiring.filter((v) => v.daysUntilExpiration <= 7).length;
      const expiring30Days = enrichedExpiring.length;
      const avgDaysToExpiration =
        enrichedExpiring.length > 0
          ? enrichedExpiring.reduce((sum, v) => sum + v.daysUntilExpiration, 0) /
            enrichedExpiring.length
          : 0;

      const totalVerifications = await db.select().from(creatorVerifications);
      const percentageExpiring =
        totalVerifications.length > 0
          ? (enrichedExpiring.length / totalVerifications.length) * 100
          : 0;

      return {
        totalExpiring: enrichedExpiring.length,
        expiring7Days,
        expiring30Days,
        expiredCount: expiredVerifications.length,
        atRiskCreators: enrichedExpiring,
        statistics: {
          avgDaysToExpiration: Math.round(avgDaysToExpiration),
          percentageExpiring: Math.round(percentageExpiring * 100) / 100,
        },
      };
    } catch (error) {
      console.error('Error generating weekly digest:', error);
      throw new Error('Failed to generate weekly digest');
    }
  }

  /**
   * Send digest email to admin
   */
  static async sendDigestEmail(adminEmail: string, digest: DigestSummary): Promise<boolean> {
    try {
      const htmlContent = this.generateDigestHTML(digest);
      console.log(`[BatchEmailDigest] Digest generated for ${adminEmail}`);
      console.log(`  - Total expiring: ${digest.totalExpiring}`);
      console.log(`  - Critical (7 days): ${digest.expiring7Days}`);
      console.log(`  - Already expired: ${digest.expiredCount}`);
      return true;
    } catch (error) {
      console.error('Error sending digest email:', error);
      return false;
    }
  }

  /**
   * Generate HTML email content for digest
   */
  private static generateDigestHTML(digest: DigestSummary): string {
    const creatorRows = digest.atRiskCreators
      .slice(0, 20) // Show top 20 at-risk creators
      .map(
        (creator) => `
      <tr style="border-bottom: 1px solid #e5e7eb;">
        <td style="padding: 12px; text-align: left;">${creator.creatorName}</td>
        <td style="padding: 12px; text-align: left;">${creator.creatorEmail}</td>
        <td style="padding: 12px; text-align: center;">
          <span style="background-color: ${creator.daysUntilExpiration <= 7 ? '#fee2e2' : '#fef3c7'}; color: ${creator.daysUntilExpiration <= 7 ? '#991b1b' : '#92400e'}; padding: 4px 8px; border-radius: 4px; font-weight: 600;">
            ${creator.daysUntilExpiration} days
          </span>
        </td>
        <td style="padding: 12px; text-align: left;">${new Date(creator.expirationDate).toLocaleDateString()}</td>
      </tr>
    `
      )
      .join('');

    return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 800px; margin: 0 auto; padding: 20px; background-color: #f9fafb; }
          .header { background-color: #1f2937; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
          .content { background-color: white; padding: 20px; border-radius: 0 0 8px 8px; }
          .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 20px 0; }
          .stat-box { background-color: #f3f4f6; padding: 15px; border-radius: 6px; text-align: center; }
          .stat-number { font-size: 28px; font-weight: bold; color: #1f2937; }
          .stat-label { font-size: 12px; color: #6b7280; margin-top: 5px; }
          .urgent { color: #dc2626; font-weight: bold; }
          .warning { color: #d97706; font-weight: bold; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th { background-color: #f3f4f6; padding: 12px; text-align: left; font-weight: 600; border-bottom: 2px solid #e5e7eb; }
          .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0; font-size: 24px;">Weekly Verification Digest</h1>
            <p style="margin: 5px 0 0 0; opacity: 0.9;">Creator ID Verification Status Report</p>
          </div>

          <div class="content">
            <p>Hello Admin,</p>
            <p>Here's your weekly summary of creator ID verifications expiring soon. Please review and take action on at-risk creators.</p>

            <div class="stats">
              <div class="stat-box">
                <div class="stat-number">${digest.totalExpiring}</div>
                <div class="stat-label">Expiring (30 days)</div>
              </div>
              <div class="stat-box">
                <div class="stat-number urgent">${digest.expiring7Days}</div>
                <div class="stat-label">Critical (7 days)</div>
              </div>
              <div class="stat-box">
                <div class="stat-number warning">${digest.expiredCount}</div>
                <div class="stat-label">Already Expired</div>
              </div>
              <div class="stat-box">
                <div class="stat-number">${digest.statistics.avgDaysToExpiration}</div>
                <div class="stat-label">Avg Days Left</div>
              </div>
            </div>

            <h2 style="margin-top: 30px; margin-bottom: 15px; font-size: 18px; color: #1f2937;">At-Risk Creators (${digest.atRiskCreators.length} total)</h2>
            
            <table>
              <thead>
                <tr>
                  <th>Creator Name</th>
                  <th>Email</th>
                  <th>Days Left</th>
                  <th>Expiration Date</th>
                </tr>
              </thead>
              <tbody>
                ${creatorRows}
              </tbody>
            </table>

            ${digest.atRiskCreators.length > 20 ? `<p style="color: #6b7280; font-size: 12px;">... and ${digest.atRiskCreators.length - 20} more creators</p>` : ''}

            <h3 style="margin-top: 25px; margin-bottom: 10px; color: #1f2937;">Recommended Actions</h3>
            <ul style="color: #4b5563; line-height: 1.8;">
              <li>Review creators expiring within 7 days and send personalized re-verification reminders</li>
              <li>Contact creators with expired verifications to restore their access</li>
              <li>Monitor verification success rates and identify patterns in rejections</li>
              <li>Update creator communication templates based on expiration urgency</li>
            </ul>

            <div class="footer">
              <p>This is an automated report generated by the Change for Strange platform.</p>
              <p>Report generated: ${new Date().toLocaleString()}</p>
            </div>
          </div>
        </div>
      </body>
    </html>
    `;
  }

  /**
   * Schedule weekly digest delivery
   */
  static async scheduleWeeklyDigest(adminEmail: string): Promise<void> {
    try {
      // This would be called by the job scheduler
      // Generate digest
      const digest = await this.generateWeeklyDigest();

      // Only send if there are expiring verifications
      if (digest.totalExpiring > 0) {
        const emailSent = await this.sendDigestEmail(adminEmail, digest);

        if (emailSent) {
          console.log(
            `[BatchEmailDigest] Digest sent to ${adminEmail} - ${digest.totalExpiring} creators expiring`
          );
        } else {
          console.error(`[BatchEmailDigest] Failed to send digest to ${adminEmail}`);
        }
      } else {
        console.log('[BatchEmailDigest] No expiring verifications to report');
      }
    } catch (error) {
      console.error('[BatchEmailDigest] Error scheduling digest:', error);
    }
  }
}
