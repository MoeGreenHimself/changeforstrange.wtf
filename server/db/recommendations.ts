/**
 * Get user's viewing history
 */
export async function getUserViewHistory(userId: number) {
  // Placeholder - will be populated with actual DB queries
  return [
    { videoId: 1, watchDurationPercent: 85, viewedAt: new Date(), repeatViews: 1 },
    { videoId: 2, watchDurationPercent: 60, viewedAt: new Date(Date.now() - 86400000), repeatViews: 0 },
  ];
}

/**
 * Get videos by category IDs
 */
export async function getVideosByCategories(categoryIds: number[]) {
  // Placeholder - will be populated with actual DB queries
  return [
    { id: 3, title: "Video 3", creatorId: 1, categories: [1, 2], isPublished: true },
    { id: 4, title: "Video 4", creatorId: 2, categories: [2, 3], isPublished: true },
  ];
}

/**
 * Get all videos by a creator
 */
export async function getVideosByCreator(creatorId: number) {
  // Placeholder - will be populated with actual DB queries
  return [
    { id: 5, title: "Creator Video 1", creatorId, categories: [1], isPublished: true },
    { id: 6, title: "Creator Video 2", creatorId, categories: [1, 2], isPublished: true },
  ];
}

/**
 * Get creators with similar category distributions or audience patterns
 */
export async function getSimilarCreators(creatorId: number, limit = 5) {
  // Placeholder - will be populated with actual DB queries
  return [
    { id: 2, name: "Similar Creator 1", categories: [1, 2] },
    { id: 3, name: "Similar Creator 2", categories: [2, 3] },
  ];
}

/**
 * Calculate category overlap score between two video category sets
 */
export function calculateCategoryOverlapScore(
  videoCategoryIds: number[],
  targetCategoryIds: number[]
): number {
  if (videoCategoryIds.length === 0 || targetCategoryIds.length === 0) return 0;
  
  const overlap = videoCategoryIds.filter(id => targetCategoryIds.includes(id)).length;
  const total = new Set([...videoCategoryIds, ...targetCategoryIds]).size;
  
  return overlap / total;
}

/**
 * Calculate creator match score
 */
export function calculateCreatorMatchScore(
  videoCreatorId: number,
  targetCreatorId: number,
  isSimilarCreator: boolean
): number {
  if (videoCreatorId === targetCreatorId) return 1.0; // Exact match
  if (isSimilarCreator) return 0.6; // Similar creator
  return 0; // No match
}

/**
 * Calculate view history affinity score
 */
export function calculateViewHistoryAffinity(
  userViewHistory: Array<{ videoId: number; watchDurationPercent: number; viewedAt: Date; repeatViews: number }>,
  videoCategoryIds: number[],
  videoCreatorId: number
): number {
  if (userViewHistory.length === 0) return 0;

  let totalAffinity = 0;
  let matchCount = 0;

  for (const viewedVideo of userViewHistory) {
    // This would require fetching the viewed video's metadata
    // For now, use a simple heuristic based on watch duration
    const watchQuality = viewedVideo.watchDurationPercent / 100;
    const recencyBoost = 1 + (viewedVideo.repeatViews * 0.1);
    
    totalAffinity += watchQuality * recencyBoost;
    matchCount++;
  }

  return matchCount > 0 ? Math.min(totalAffinity / matchCount, 1.0) : 0;
}

/**
 * Score a candidate video using the recommendation algorithm
 */
export interface RecommendationCandidate {
  videoId: number;
  title: string;
  creatorId: number;
  categories: number[];
  isPublished: boolean;
}

export interface ScoredRecommendation extends RecommendationCandidate {
  score: number;
  categoryScore: number;
  creatorScore: number;
  historyScore: number;
}

export async function scoreCandidate(
  candidate: RecommendationCandidate,
  targetVideoId: number,
  targetCreatorId: number,
  targetCategories: number[],
  userViewHistory: Array<{ videoId: number; watchDurationPercent: number; viewedAt: Date; repeatViews: number }>,
  similarCreatorIds: number[]
): Promise<ScoredRecommendation> {
  // Calculate individual scores
  const categoryScore = calculateCategoryOverlapScore(candidate.categories, targetCategories);
  const creatorScore = calculateCreatorMatchScore(candidate.creatorId, targetCreatorId, similarCreatorIds.includes(candidate.creatorId));
  const historyScore = calculateViewHistoryAffinity(userViewHistory, candidate.categories, candidate.creatorId);

  // Apply weights: category 0.5, creator 0.3, history 0.2
  const totalScore = (categoryScore * 0.5) + (creatorScore * 0.3) + (historyScore * 0.2);

  return {
    ...candidate,
    score: totalScore,
    categoryScore,
    creatorScore,
    historyScore,
  };
}

/**
 * Deduplicate recommendations by videoId
 */
export function deduplicateRecommendations(
  recommendations: ScoredRecommendation[]
): ScoredRecommendation[] {
  const seen = new Set<number>();
  return recommendations.filter(rec => {
    if (seen.has(rec.videoId)) return false;
    seen.add(rec.videoId);
    return true;
  });
}

/**
 * Paginate recommendations
 */
export function paginateRecommendations(
  recommendations: ScoredRecommendation[],
  limit: number = 20,
  offset: number = 0
): ScoredRecommendation[] {
  return recommendations.slice(offset, offset + limit);
}
