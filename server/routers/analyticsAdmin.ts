import { router, adminProcedure } from '../_core/trpc';
import { getDb } from '../db';
import { creatorVerifications } from '../../drizzle/schema';
import { eq, and, gte, lte } from 'drizzle-orm';
import { getQueueStats, getQueueItems } from '../services/verificationQueueService';

/**
 * Analytics Router for Admin Dashboard
 * Provides verification analytics and queue statistics
 */

export const analyticsAdminRouter = router({
  /**
   * Get verification analytics data
   */
  getVerificationAnalytics: adminProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    try {
      // Get all verifications
      const allVerifications = await db.select().from(creatorVerifications);

      // Calculate statistics
      const totalVerifications = allVerifications.length;
      const successfulVerifications = allVerifications.filter(
        (v) => v.status === 'approved'
      ).length;
      const failedVerifications = allVerifications.filter(
        (v) => v.status === 'rejected'
      ).length;
      const spoofingDetected = allVerifications.filter((v) => v.biometricData && typeof v.biometricData === 'string' && v.biometricData.includes('spoofing')).length;

      // Calculate average processing time
      let totalProcessingTime = 0;
      let processedCount = 0;

      for (const v of allVerifications) {
        if (v.createdAt && v.updatedAt) {
          const processingTime =
            new Date(v.updatedAt).getTime() - new Date(v.createdAt).getTime();
          totalProcessingTime += processingTime;
          processedCount++;
        }
      }

      const avgProcessingTime = processedCount > 0 ? totalProcessingTime / processedCount : 0;

      // Calculate match score distribution
      const matchScoreDistribution = [
        {
          range: '0-25%',
          count: allVerifications.filter((v) => (v.faceEmbedding ? 0.25 : 0) < 0.25).length,
        },
        {
          range: '25-50%',
          count: allVerifications.filter((v) => (v.faceEmbedding ? 0.5 : 0) >= 0.25 && (v.faceEmbedding ? 0.5 : 0) < 0.5)
            .length,
        },
        {
          range: '50-75%',
          count: allVerifications.filter((v) => (v.faceEmbedding ? 0.75 : 0) >= 0.5 && (v.faceEmbedding ? 0.75 : 0) < 0.75)
            .length,
        },
        {
          range: '75-90%',
          count: allVerifications.filter((v) => (v.faceEmbedding ? 0.85 : 0) >= 0.75 && (v.faceEmbedding ? 0.85 : 0) < 0.9)
            .length,
        },
        {
          range: '90-100%',
          count: allVerifications.filter((v) => (v.faceEmbedding ? 0.95 : 0) >= 0.9).length,
        },
      ];

      // Calculate rates
      const spoofingDetectionRate = totalVerifications > 0 ? (spoofingDetected / totalVerifications) * 100 : 0;
      const livenessPassRate = totalVerifications > 0 ? (successfulVerifications / totalVerifications) * 100 : 0;

      // Generate daily trend (last 7 days)
      const dailyTrend = [];
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

      for (let i = 0; i < 7; i++) {
        const dayDate = new Date();
        dayDate.setDate(dayDate.getDate() - (6 - i));

        const dayStart = new Date(dayDate);
        dayStart.setHours(0, 0, 0, 0);

        const dayEnd = new Date(dayDate);
        dayEnd.setHours(23, 59, 59, 999);

        const dayVerifications = allVerifications.filter((v) => {
          const verDate = new Date(v.createdAt);
          return verDate >= dayStart && verDate <= dayEnd;
        });

        dailyTrend.push({
          date: days[i],
          successful: dayVerifications.filter((v) => v.status === 'approved').length,
          failed: dayVerifications.filter((v) => v.status === 'rejected').length,
          spoofing: dayVerifications.filter((v) => v.biometricData && typeof v.biometricData === 'string' && v.biometricData.includes('spoofing')).length,
        });
      }

      // Get queue statistics
      const queueStats = await getQueueStats();

      return {
        totalVerifications,
        successfulVerifications,
        failedVerifications,
        spoofingDetected,
        avgProcessingTime,
        matchScoreDistribution,
        spoofingDetectionRate,
        livenessPassRate,
        queueStats,
        dailyTrend,
      };
    } catch (error) {
      console.error('Error fetching verification analytics:', error);
      throw new Error('Failed to fetch verification analytics');
    }
  }),

  /**
   * Get queue items for admin dashboard
   */
  getQueueItems: adminProcedure
    .input((val: any) => ({
      status: val.status as string | undefined,
      limit: val.limit as number | undefined,
    }))
    .query(async ({ input }) => {
      try {
        const items = await getQueueItems(input.status as any, input.limit || 50);
        return items;
      } catch (error) {
        console.error('Error fetching queue items:', error);
        throw new Error('Failed to fetch queue items');
      }
    }),

  /**
   * Get verification details for a specific creator
   */
  getCreatorVerificationDetails: adminProcedure
    .input((val: any) => ({
      userId: val.userId as number,
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      try {
        const verifications = await db
          .select()
          .from(creatorVerifications)
          .where(eq(creatorVerifications.userId, input.userId));

        return verifications.map((v) => ({
          id: v.id,
          userId: v.userId,
          status: v.status,
          isSpoofing: v.biometricData && typeof v.biometricData === 'string' ? v.biometricData.includes('spoofing') : false,
          idExpirationDate: v.idExpirationDate,
          createdAt: v.createdAt,
          updatedAt: v.updatedAt,
          expirationAlertSent: v.expirationAlertSent,
          lastNotificationSent: v.lastNotificationSent,
        }));
      } catch (error) {
        console.error('Error fetching creator verification details:', error);
        throw new Error('Failed to fetch creator verification details');
      }
    }),

  /**
   * Get verification statistics by status
   */
  getVerificationStatsByStatus: adminProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    try {
      const allVerifications = await db.select().from(creatorVerifications);

      const statsByStatus = {
        approved: allVerifications.filter((v) => v.status === 'approved').length,
        rejected: allVerifications.filter((v) => v.status === 'rejected').length,
        pending: allVerifications.filter((v) => v.status === 'pending').length,
        expired: allVerifications.filter((v) => {
          if (!v.idExpirationDate) return false;
          return new Date(v.idExpirationDate) < new Date();
        }).length,
      };

      return statsByStatus;
    } catch (error) {
      console.error('Error fetching verification stats by status:', error);
      throw new Error('Failed to fetch verification stats');
    }
  }),
});
