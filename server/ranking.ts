/**
 * PHASE E: Unified Ranking Engine
 * Provides deterministic, weighted scoring for all content types (long-form, shorts, GIFs)
 * Integrates: follow relationships, engagement metrics, trending signals, recency decay, category boost
 */

import { getDb } from './db';
import { videos, videoEngagement, userEngagementHistory, followers, categoryMetrics, contentSimilarity, creatorSimilarity, globalTrafficMetrics } from '../drizzle/schema';
import { eq, and, gte, lt, desc, sql } from 'drizzle-orm';

// Ranking weights (sum = 100)
const RANKING_WEIGHTS = {
  followScore: 0.15,           // 15% - Follow relationships
  likeScore: 0.12,             // 12% - Like/favorite history
  engagementVelocity: 0.15,    // 15% - Trending velocity
  recencyScore: 0.10,          // 10% - Time decay
  categoryScore: 0.12,         // 12% - Category ranking boost
  creatorSimilarity: 0.10,     // 10% - Creator similarity
  contentSimilarity: 0.08,     // 8%  - Content similarity
  globalTraffic: 0.08,         // 8%  - Platform-wide engagement
  watchHistory: 0.10,          // 10% - User watch history
};

interface RankingInput {
  userId: number;
  limit?: number;
  offset?: number;
  categoryId?: number;
  excludeShorts?: boolean;
  excludeLongForm?: boolean;
  sfwOnly?: boolean;
}

interface RankedContent {
  videoId: number;
  title: string;
  creatorId: number;
  categoryId: number;
  score: number;
  components: {
    followScore: number;
    likeScore: number;
    engagementVelocity: number;
    recencyScore: number;
    categoryScore: number;
    creatorSimilarity: number;
    contentSimilarity: number;
    globalTraffic: number;
    watchHistory: number;
  };
}

/**
 * Main ranking function: rankContentForUser
 * Returns deterministically ranked content for a specific user
 */
export async function rankContentForUser(input: RankingInput): Promise<RankedContent[]> {
  const {
    userId,
    limit = 20,
    offset = 0,
    categoryId,
    excludeShorts = false,
    excludeLongForm = false,
    sfwOnly = true,
  } = input;

  try {
    const db = await getDb();
    if (!db) return [];

    // Step 1: Fetch user's follow relationships
    const userFollows = await db
      .select({ followingId: followers.followingId })
      .from(followers)
      .where(eq(followers.followerId, userId));

    const followingIds = userFollows.map((f: any) => f.followingId);

    // Step 2: Fetch candidate videos
    let query = db
      .select({
        id: videos.id,
        title: videos.title,
        creatorId: videos.creatorId,
        categoryId: videos.categoryId,
        viewCount: videos.viewCount,
        createdAt: videos.createdAt,
        engagement: videoEngagement,
        category: categoryMetrics,
      })
      .from(videos)
      .leftJoin(videoEngagement, eq(videos.id, videoEngagement.videoId))
      .leftJoin(categoryMetrics, eq(videos.categoryId, categoryMetrics.categoryId))
      .where(
        and(
          eq(videos.isPublished, 1),
          categoryId ? eq(videos.categoryId, categoryId) : undefined,
          sfwOnly ? sql`videos.id NOT IN (SELECT videoId FROM videoContentRatings WHERE rating = 'nsfw')` : undefined
        )
      );

    const candidates = await query.limit(limit * 3).offset(offset); // Fetch 3x to score and rank

    // Step 3: Calculate ranking scores for each video
    const rankedVideos: RankedContent[] = await Promise.all(
      candidates.map(async (video) => {
        const scores = await calculateVideoScore(
          video.id,
          userId,
          followingIds,
          video.engagement,
          video.category,
          video.creatorId,
          video.createdAt
        );

        return {
          videoId: video.id,
          title: video.title,
          creatorId: video.creatorId,
          categoryId: video.categoryId,
          score: calculateWeightedScore(scores),
          components: scores,
        };
      })
    );

    // Step 4: Sort by score (deterministic with tie-breaker)
    rankedVideos.sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score; // Higher score first
      }
      return a.videoId - b.videoId; // Tie-breaker: lower ID first (deterministic)
    });

    return rankedVideos.slice(0, limit);
  } catch (error) {
    console.error('[Ranking Engine Error]', error);
    // Fallback: return by recency
    const fallbackDb = await getDb();
    if (!fallbackDb) return [];

    return fallbackDb
      .select({
        id: videos.id,
        title: videos.title,
        creatorId: videos.creatorId,
        categoryId: videos.categoryId,
      })
      .from(videos)
      .where(eq(videos.isPublished, 1))
      .orderBy(desc(videos.createdAt))
      .limit(limit)
      .offset(offset)
      .then((results: any) =>
        results.map((v: any) => ({
          videoId: v.id,
          title: v.title,
          creatorId: v.creatorId,
          categoryId: v.categoryId,
          score: 0,
          components: {
            followScore: 0,
            likeScore: 0,
            engagementVelocity: 0,
            recencyScore: 0,
            categoryScore: 0,
            creatorSimilarity: 0,
            contentSimilarity: 0,
            globalTraffic: 0,
            watchHistory: 0,
          },
        }))
      );
  }
}

/**
 * Calculate individual scoring components for a video
 */
async function calculateVideoScore(
  videoId: number,
  userId: number,
  followingIds: number[],
  engagement: any,
  category: any,
  creatorId: number,
  createdAt: string
): Promise<RankedContent['components']> {
  // 1. Follow Score: boost if creator is followed
  const followScore = followingIds.includes(creatorId) ? 1.0 : 0.0;

  // 2. Like Score: based on engagement metrics
  const likeCount = engagement?.likeCount || 0;
  const favoriteCount = engagement?.favoriteCount || 0;
  const likeScore = Math.min((likeCount + favoriteCount) / 100, 1.0); // Normalize to 0-1

  // 3. Engagement Velocity: trending indicator
  const engagementVelocity = (engagement?.engagementVelocity || 0) / 100; // Normalize

  // 4. Recency Score: time decay (newer = higher)
  const ageHours = (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60);
  const recencyScore = Math.max(1.0 - ageHours / (30 * 24), 0.1); // Decay over 30 days

  // 5. Category Score: from category metrics
  const categoryScore = (category?.trendingScore || 0) / 100; // Normalize

  // 6. Creator Similarity: based on shared followers/categories
  const creatorSim = await getCreatorSimilarity(userId, creatorId);
  const creatorSimilarity = creatorSim / 100; // Normalize

  // 7. Content Similarity: based on tags/category
  const contentSim = await getContentSimilarity(videoId, userId);
  const contentSimilarity = contentSim / 100; // Normalize

  // 8. Global Traffic: platform-wide engagement
  const globalTraffic = await getGlobalTrafficScore();

  // 9. Watch History: boost if user watches similar content
  const watchHistory = await getUserWatchHistoryScore(userId, videoId);

  return {
    followScore,
    likeScore,
    engagementVelocity,
    recencyScore,
    categoryScore,
    creatorSimilarity,
    contentSimilarity,
    globalTraffic,
    watchHistory,
  };
}

/**
 * Calculate weighted final score
 */
function calculateWeightedScore(components: RankedContent['components']): number {
  return (
    components.followScore * RANKING_WEIGHTS.followScore +
    components.likeScore * RANKING_WEIGHTS.likeScore +
    components.engagementVelocity * RANKING_WEIGHTS.engagementVelocity +
    components.recencyScore * RANKING_WEIGHTS.recencyScore +
    components.categoryScore * RANKING_WEIGHTS.categoryScore +
    components.creatorSimilarity * RANKING_WEIGHTS.creatorSimilarity +
    components.contentSimilarity * RANKING_WEIGHTS.contentSimilarity +
    components.globalTraffic * RANKING_WEIGHTS.globalTraffic +
    components.watchHistory * RANKING_WEIGHTS.watchHistory
  );
}

/**
 * Get creator similarity score (0-100)
 */
async function getCreatorSimilarity(userId: number, creatorId: number): Promise<number> {
  try {
    const db = await getDb();
    if (!db) return 0;

    // Check if user follows creators similar to this one
    const userFollows = await db
      .select({ followingId: followers.followingId })
      .from(followers)
      .where(eq(followers.followerId, userId))
      .limit(50);

    const followingIds = userFollows.map((f: any) => f.followingId);

    // Count shared followers
    const sharedFollowers = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(followers)
      .where(
        and(
          eq(followers.followingId, creatorId),
          sql`${followers.followerId} IN (${sql.join(followingIds)})`
        )
      );

    return Math.min((sharedFollowers[0]?.count || 0) * 2, 100);
  } catch {
    return 0;
  }
}

/**
 * Get content similarity score (0-100)
 */
async function getContentSimilarity(videoId: number, userId: number): Promise<number> {
  try {
    const db = await getDb();
    if (!db) return 0;

    // Get user's watch history
    const watchHistory = await db
      .select({ videoId: userEngagementHistory.videoId })
      .from(userEngagementHistory)
      .where(
        and(
          eq(userEngagementHistory.userId, userId),
          eq(userEngagementHistory.eventType, 'watch_complete')
        )
      )
      .limit(20);

    const watchedVideoIds = watchHistory.map((w: any) => w.videoId);

    if (watchedVideoIds.length === 0) return 0;

    // Check similarity with watched videos
    const similarities = await db
      .select({ similarityScore: contentSimilarity.similarityScore })
      .from(contentSimilarity)
      .where(
        and(
          eq(contentSimilarity.videoId1, videoId),
          sql`${contentSimilarity.videoId2} IN (${sql.join(watchedVideoIds)})`
        )
      );

    const avgSimilarity = similarities.reduce((sum: number, s: any) => sum + Number(s.similarityScore), 0) / Math.max(similarities.length, 1);
    return Math.min(avgSimilarity, 100);
  } catch {
    return 0;
  }
}

/**
 * Get global traffic score (0-1)
 */
async function getGlobalTrafficScore(): Promise<number> {
  try {
    const db = await getDb();
    if (!db) return 0.5;

    const today = new Date().toISOString().split('T')[0];
    const metrics = await db
      .select({ totalEngagements: globalTrafficMetrics.totalEngagements })
      .from(globalTrafficMetrics)
      .where(eq(globalTrafficMetrics.date, today))
      .limit(1);

    // Normalize: higher traffic = higher boost (max 100 engagements = 1.0)
    return Math.min((metrics[0]?.totalEngagements || 0) / 100, 1.0);
  } catch {
    return 0.5; // Default mid-range
  }
}

/**
 * Get user watch history score (0-1)
 */
async function getUserWatchHistoryScore(userId: number, videoId: number): Promise<number> {
  try {
    const db = await getDb();
    if (!db) return 0;

    const watchEvent = await db
      .select({ watchPercentage: userEngagementHistory.watchPercentage })
      .from(userEngagementHistory)
      .where(
        and(
          eq(userEngagementHistory.userId, userId),
          eq(userEngagementHistory.videoId, videoId),
          eq(userEngagementHistory.eventType, 'watch_complete')
        )
      )
      .limit(1);

    if (watchEvent.length === 0) return 0;

    // Return normalized watch percentage
    return Number(watchEvent[0]?.watchPercentage || 0) / 100;
  } catch {
    return 0;
  }
}

/**
 * Update category metrics (called periodically)
 */
export async function updateCategoryMetrics(categoryId: number): Promise<void> {
  try {
    const db = await getDb();
    if (!db) return;

    // Calculate metrics for category
    const categoryVideos = await db
      .select({
        viewCount: videos.viewCount,
        engagement: videoEngagement,
      })
      .from(videos)
      .leftJoin(videoEngagement, eq(videos.id, videoEngagement.videoId))
      .where(eq(videos.categoryId, categoryId));

    const totalViews = categoryVideos.reduce((sum: number, v: any) => sum + (v.viewCount || 0), 0);
    const totalEngagements = categoryVideos.reduce(
      (sum: number, v: any) => sum + ((v.engagement?.likeCount || 0) + (v.engagement?.commentCount || 0)),
      0
    );

    const trendingScore = Math.min((totalEngagements / Math.max(categoryVideos.length, 1)) * 10, 100);

    // Update or insert metrics
    await db
      .insert(categoryMetrics)
      .values({
        categoryId,
        viewVolume: totalViews,
        trendingScore: trendingScore.toString(),
      })
      .onDuplicateKeyUpdate({
        set: {
          viewVolume: totalViews,
          trendingScore: trendingScore.toString(),
        },
      });
  } catch (error) {
    console.error('[Category Metrics Update Error]', error);
  }
}
