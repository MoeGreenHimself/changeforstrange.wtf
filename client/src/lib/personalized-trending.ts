/**
 * Phase 15: Personalized Trending Algorithm
 * 
 * Enhances base trending score with user preference weighting
 * Formula: baseTrendingScore * (1 + categoryAffinity * 0.3) * (1 + followingBoost * 0.2) * (sfwMatch ? 1.1 : 0.9)
 */

type PersonalizationInputs = {
  baseTrendingScore: number;
  categoryAffinity?: number; // 0-1 (based on likes, watch time, feedback)
  isFollowingCreator?: boolean;
  userSfwPreference: "SFW" | "NSFW" | "all";
  contentRating: "SFW" | "NSFW";
};

export function calculatePersonalizedTrendingScore(inputs: PersonalizationInputs): number {
  const {
    baseTrendingScore,
    categoryAffinity = 0,
    isFollowingCreator = false,
    userSfwPreference,
    contentRating,
  } = inputs;

  // Base score (from Phase 14)
  let score = baseTrendingScore;

  // Apply category affinity boost (+30% max)
  const affinityBoost = Math.min(1, categoryAffinity || 0);
  score *= 1 + affinityBoost * 0.3;

  // Apply following boost (+20% if followed)
  const followingBoost = isFollowingCreator ? 1 : 0;
  score *= 1 + followingBoost * 0.2;

  // Apply SFW/NSFW match boost/penalty
  const sfwMatch =
    userSfwPreference === "all" ||
    (userSfwPreference === "SFW" && contentRating === "SFW") ||
    (userSfwPreference === "NSFW" && contentRating === "NSFW");

  score *= sfwMatch ? 1.1 : 0.9;

  return Math.max(0, score);
}

export function sortByPersonalizedTrending(
  videos: any[],
  getInputs: (v: any) => PersonalizationInputs
): any[] {
  return [...videos].sort((a, b) => {
    const scoreA = calculatePersonalizedTrendingScore(getInputs(a));
    const scoreB = calculatePersonalizedTrendingScore(getInputs(b));
    return scoreB - scoreA;
  });
}

export function getPersonalizedRecommendations(
  videos: any[],
  userPreferences: {
    categoryAffinities: Record<string, number>;
    followedCreators: Set<string>;
    sfwPreference: "SFW" | "NSFW" | "all";
  },
  limit: number = 10
): any[] {
  const scored = videos.map((v) => ({
    ...v,
    personalizedScore: calculatePersonalizedTrendingScore({
      baseTrendingScore: v.trendingScore || 0,
      categoryAffinity: userPreferences.categoryAffinities[v.category] || 0,
      isFollowingCreator: userPreferences.followedCreators.has(v.creatorId),
      userSfwPreference: userPreferences.sfwPreference,
      contentRating: v.rating,
    }),
  }));

  return scored.sort((a, b) => b.personalizedScore - a.personalizedScore).slice(0, limit);
}
