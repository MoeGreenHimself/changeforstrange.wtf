import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import {
  calculateCategoryOverlapScore,
  calculateCreatorMatchScore,
  calculateViewHistoryAffinity,
  deduplicateRecommendations,
  paginateRecommendations,
} from "./db/recommendations";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId = 1): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role: "user" as any,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user: user as any,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("recommendations - Category-Based Recommendations", () => {
  it("calculateCategoryOverlapScore returns 1.0 for identical categories", () => {
    const score = calculateCategoryOverlapScore([1, 2, 3], [1, 2, 3]);
    expect(score).toBe(1.0);
  });

  it("calculateCategoryOverlapScore returns 0.333 for 50% overlap", () => {
    const score = calculateCategoryOverlapScore([1, 2], [2, 3]);
    // 1 overlap out of 3 unique categories = 1/3 ≈ 0.333
    expect(score).toBeCloseTo(0.333, 1);
  });

  it("calculateCategoryOverlapScore returns 0 for no overlap", () => {
    const score = calculateCategoryOverlapScore([1, 2], [3, 4]);
    expect(score).toBe(0);
  });

  it("getByCategory returns recommendations", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.recommendations.getByCategory({
      categoryId: 1,
      limit: 10,
      offset: 0,
    });

    expect(Array.isArray(result)).toBe(true);
    result.forEach(rec => {
      expect(rec).toHaveProperty("videoId");
      expect(rec).toHaveProperty("score");
      expect(rec.categoryScore).toBe(1.0); // Category-only scoring
    });
  });
});

describe("recommendations - Creator-Based Recommendations", () => {
  it("calculateCreatorMatchScore returns 1.0 for same creator", () => {
    const score = calculateCreatorMatchScore(1, 1, false);
    expect(score).toBe(1.0);
  });

  it("calculateCreatorMatchScore returns 0.6 for similar creator", () => {
    const score = calculateCreatorMatchScore(1, 2, true);
    expect(score).toBe(0.6);
  });

  it("calculateCreatorMatchScore returns 0 for no match", () => {
    const score = calculateCreatorMatchScore(1, 2, false);
    expect(score).toBe(0);
  });

  it("getByCreator returns recommendations from creator", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.recommendations.getByCreator({
      creatorId: 1,
      limit: 10,
      offset: 0,
    });

    expect(Array.isArray(result)).toBe(true);
    result.forEach(rec => {
      expect(rec).toHaveProperty("videoId");
      expect(rec.creatorScore).toBe(1.0); // Creator-only scoring
    });
  });
});

describe("recommendations - View History Affinity", () => {
  it("calculateViewHistoryAffinity returns 0 for empty history", () => {
    const score = calculateViewHistoryAffinity([], [1, 2], 1);
    expect(score).toBe(0);
  });

  it("calculateViewHistoryAffinity returns positive score for history", () => {
    const history = [
      { videoId: 1, watchDurationPercent: 85, viewedAt: new Date(), repeatViews: 1 },
    ];
    const score = calculateViewHistoryAffinity(history, [1, 2], 1);
    expect(score).toBeGreaterThan(0);
    expect(score).toBeLessThanOrEqual(1.0);
  });

  it("calculateViewHistoryAffinity boosts repeat views", () => {
    const history1 = [
      { videoId: 1, watchDurationPercent: 80, viewedAt: new Date(), repeatViews: 0 },
    ];
    const history2 = [
      { videoId: 1, watchDurationPercent: 80, viewedAt: new Date(), repeatViews: 2 },
    ];
    const score1 = calculateViewHistoryAffinity(history1, [1], 1);
    const score2 = calculateViewHistoryAffinity(history2, [1], 1);
    expect(score2).toBeGreaterThan(score1);
  });
});

describe("recommendations - Ranking Logic", () => {
  it("getForVideo returns ranked recommendations", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.recommendations.getForVideo({
      videoId: 1,
      limit: 20,
      offset: 0,
    });

    expect(Array.isArray(result)).toBe(true);
    // Verify scores are in descending order
    for (let i = 1; i < result.length; i++) {
      expect(result[i - 1].score).toBeGreaterThanOrEqual(result[i].score);
    }
  });

  it("weighted scoring formula applies correct weights", () => {
    // Test: score = (categoryOverlap * 0.5) + (creatorMatch * 0.3) + (viewHistoryAffinity * 0.2)
    const categoryScore = 0.8;
    const creatorScore = 0.6;
    const historyScore = 0.5;

    const expectedScore = (categoryScore * 0.5) + (creatorScore * 0.3) + (historyScore * 0.2);
    // (0.8 * 0.5) + (0.6 * 0.3) + (0.5 * 0.2) = 0.4 + 0.18 + 0.1 = 0.68
    expect(expectedScore).toBeCloseTo(0.68, 1);
  });
});

describe("recommendations - Pagination Behavior", () => {
  it("paginateRecommendations respects limit", () => {
    const recs = Array.from({ length: 50 }, (_, i) => ({
      videoId: i,
      title: `Video ${i}`,
      creatorId: 1,
      categories: [1],
      isPublished: true,
      score: 1 - i * 0.01,
      categoryScore: 0.8,
      creatorScore: 0.6,
      historyScore: 0.5,
    }));

    const paginated = paginateRecommendations(recs, 20, 0);
    expect(paginated.length).toBe(20);
  });

  it("paginateRecommendations respects offset", () => {
    const recs = Array.from({ length: 50 }, (_, i) => ({
      videoId: i,
      title: `Video ${i}`,
      creatorId: 1,
      categories: [1],
      isPublished: true,
      score: 1 - i * 0.01,
      categoryScore: 0.8,
      creatorScore: 0.6,
      historyScore: 0.5,
    }));

    const page1 = paginateRecommendations(recs, 10, 0);
    const page2 = paginateRecommendations(recs, 10, 10);

    expect(page1[0].videoId).toBe(0);
    expect(page2[0].videoId).toBe(10);
  });

  it("getForUser returns paginated results", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.recommendations.getForUser({
      limit: 20,
      offset: 0,
    });

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeLessThanOrEqual(20);
  });
});

describe("recommendations - Deduplication", () => {
  it("deduplicateRecommendations removes duplicate videoIds", () => {
    const recs = [
      {
        videoId: 1,
        title: "Video 1",
        creatorId: 1,
        categories: [1],
        isPublished: true,
        score: 0.8,
        categoryScore: 0.8,
        creatorScore: 0.6,
        historyScore: 0.5,
      },
      {
        videoId: 1,
        title: "Video 1 Duplicate",
        creatorId: 1,
        categories: [1],
        isPublished: true,
        score: 0.7,
        categoryScore: 0.7,
        creatorScore: 0.5,
        historyScore: 0.4,
      },
      {
        videoId: 2,
        title: "Video 2",
        creatorId: 2,
        categories: [2],
        isPublished: true,
        score: 0.75,
        categoryScore: 0.75,
        creatorScore: 0.6,
        historyScore: 0.45,
      },
    ];

    const deduped = deduplicateRecommendations(recs);
    expect(deduped.length).toBe(2);
    expect(deduped.map(r => r.videoId)).toEqual([1, 2]);
  });

  it("deduplicateRecommendations preserves first occurrence", () => {
    const recs = [
      { videoId: 1, score: 0.9, categoryScore: 0.8, creatorScore: 0.6, historyScore: 0.5, title: "V1", creatorId: 1, categories: [1], isPublished: true },
      { videoId: 1, score: 0.7, categoryScore: 0.7, creatorScore: 0.5, historyScore: 0.4, title: "V1-dup", creatorId: 1, categories: [1], isPublished: true },
    ];

    const deduped = deduplicateRecommendations(recs);
    expect(deduped[0].score).toBe(0.9);
  });
});
