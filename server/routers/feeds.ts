/**
 * PHASE E: Feed Routers
 * Featured, Newest, Suggested feeds with proper ranking and filtering
 */

import { publicProcedure, protectedProcedure } from '../_core/trpc';
import { router } from '../_core/trpc';
import { z } from 'zod';
import { getDb } from '../db';
import { videos, videoEngagement, categoryMetrics, featuredContent, videoContentRatings } from '../../drizzle/schema';
import { eq, and, desc, gte, sql } from 'drizzle-orm';
import { rankContentForUser } from '../ranking';
import { getShortsbyCategory } from '../shorts';

export const feedsRouter = router({
  /**
   * Featured Feed: Admin-curated + trending + verified creators
   */
  getFeatured: publicProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        offset: z.number().min(0).default(0),
        categoryId: z.number().optional(),
        sfwOnly: z.boolean().default(true),
      })
    )
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) return [];

        const { limit, offset, categoryId, sfwOnly } = input;

        // Get featured content (admin-curated)
        const featured = await db
          .select({
            videoId: videos.id,
            title: videos.title,
            description: videos.description,
            videoUrl: videos.videoUrl,
            thumbnailUrl: videos.thumbnailUrl,
            viewCount: videos.viewCount,
            creatorId: videos.creatorId,
            categoryId: videos.categoryId,
            createdAt: videos.createdAt,
            engagement: videoEngagement,
          })
          .from(featuredContent)
          .leftJoin(videos, eq(featuredContent.videoId, videos.id))
          .leftJoin(videoEngagement, eq(videos.id, videoEngagement.videoId))
          .where(
            and(
              eq(featuredContent.isActive, 1),
              gte(featuredContent.endDate, new Date().toISOString()),
              categoryId ? eq(videos.categoryId, categoryId) : undefined,
              sfwOnly ? sql`videos.id NOT IN (SELECT videoId FROM videoContentRatings WHERE rating = 'nsfw')` : undefined
            )
          )
          .orderBy(desc(featuredContent.displayOrder))
          .limit(limit)
          .offset(offset);

        return featured;
      } catch (error) {
        console.error('[Featured Feed Error]', error);
        return [];
      }
    }),

  /**
   * Newest Feed: Pure chronological ordering
   */
  getNewest: publicProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        offset: z.number().min(0).default(0),
        categoryId: z.number().optional(),
        sfwOnly: z.boolean().default(true),
      })
    )
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) return [];

        const { limit, offset, categoryId, sfwOnly } = input;

        const newest = await db
          .select({
            videoId: videos.id,
            title: videos.title,
            description: videos.description,
            videoUrl: videos.videoUrl,
            thumbnailUrl: videos.thumbnailUrl,
            viewCount: videos.viewCount,
            creatorId: videos.creatorId,
            categoryId: videos.categoryId,
            createdAt: videos.createdAt,
            engagement: videoEngagement,
          })
          .from(videos)
          .leftJoin(videoEngagement, eq(videos.id, videoEngagement.videoId))
          .where(
            and(
              eq(videos.isPublished, 1),
              categoryId ? eq(videos.categoryId, categoryId) : undefined,
              sfwOnly ? sql`videos.id NOT IN (SELECT videoId FROM videoContentRatings WHERE rating = 'nsfw')` : undefined
            )
          )
          .orderBy(desc(videos.createdAt))
          .limit(limit)
          .offset(offset);

        return newest;
      } catch (error) {
        console.error('[Newest Feed Error]', error);
        return [];
      }
    }),

  /**
   * Suggested Feed: Personalized ranking for authenticated users
   */
  getSuggested: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        offset: z.number().min(0).default(0),
        categoryId: z.number().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      try {
        if (!ctx.user?.id) {
          throw new Error('User not authenticated');
        }

        const { limit, offset, categoryId } = input;

        // Use unified ranking engine
        const ranked = await rankContentForUser({
          userId: ctx.user.id,
          limit,
          offset,
          categoryId,
          sfwOnly: true,
        });

        return ranked;
      } catch (error) {
        console.error('[Suggested Feed Error]', error);
        return [];
      }
    }),

  /**
   * Category-specific Shorts Feed
   */
  getCategoryShortsBy: publicProcedure
    .input(
      z.object({
        categoryId: z.number(),
        limit: z.number().min(1).max(50).default(20),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ input }) => {
      try {
        const { categoryId, limit, offset } = input;
        return await getShortsbyCategory(categoryId, limit, offset);
      } catch (error) {
        console.error('[Category Shorts Feed Error]', error);
        return [];
      }
    }),

  /**
   * Trending Feed: Highest engagement velocity
   */
  getTrending: publicProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        offset: z.number().min(0).default(0),
        categoryId: z.number().optional(),
        timeframe: z.enum(['1h', '24h', '7d', '30d']).default('24h'),
      })
    )
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) return [];

        const { limit, offset, categoryId, timeframe } = input;

        // Calculate time threshold
        const now = new Date();
        const thresholds: Record<string, Date> = {
          '1h': new Date(now.getTime() - 1 * 60 * 60 * 1000),
          '24h': new Date(now.getTime() - 24 * 60 * 60 * 1000),
          '7d': new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
          '30d': new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
        };

        const trending = await db
          .select({
            videoId: videos.id,
            title: videos.title,
            description: videos.description,
            videoUrl: videos.videoUrl,
            thumbnailUrl: videos.thumbnailUrl,
            viewCount: videos.viewCount,
            creatorId: videos.creatorId,
            categoryId: videos.categoryId,
            createdAt: videos.createdAt,
            engagement: videoEngagement,
          })
          .from(videos)
          .leftJoin(videoEngagement, eq(videos.id, videoEngagement.videoId))
          .where(
            and(
              eq(videos.isPublished, 1),
              gte(videos.createdAt, thresholds[timeframe].toISOString()),
              categoryId ? eq(videos.categoryId, categoryId) : undefined
            )
          )
          .orderBy(desc(videoEngagement.engagementVelocity))
          .limit(limit)
          .offset(offset);

        return trending;
      } catch (error) {
        console.error('[Trending Feed Error]', error);
        return [];
      }
    }),
});
