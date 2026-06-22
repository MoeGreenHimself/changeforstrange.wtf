/**
 * Phase 14: Trending Algorithm with Time-Decay Weighting
 * 
 * Formula: trendingScore = (views * 0.6 + likes * 0.4) * decay
 * Where: decay = 1 / (1 + hoursSinceUpload / 12)
 */

type VideoMetrics = {
  views: number;
  likes: number;
  createdAt: string | number | Date;
};

export function calculateTrendingScore(metrics: VideoMetrics): number {
  const { views, likes, createdAt } = metrics;

  // Calculate hours since upload
  const uploadTime = new Date(createdAt).getTime();
  const now = Date.now();
  const hoursSinceUpload = (now - uploadTime) / (1000 * 60 * 60);

  // Calculate decay factor (1 / (1 + hoursSinceUpload / 12))
  const decay = 1 / (1 + hoursSinceUpload / 12);

  // Calculate trending score
  const score = (views * 0.6 + likes * 0.4) * decay;

  return Math.max(0, score);
}

export function calculateTrustScore(
  followerCount: number = 0,
  isVerified: boolean = false,
  totalLikes: number = 0
): number {
  let score = 0;

  // +1 per 100 followers
  score += Math.floor(followerCount / 100);

  // +5 per verified status
  if (isVerified) {
    score += 5;
  }

  // +1 per 10 likes on videos
  score += Math.floor(totalLikes / 10);

  // Cap at 100
  return Math.min(100, score);
}

export function sortByTrending(
  videos: VideoMetrics[],
  getMetrics: (v: any) => VideoMetrics
): VideoMetrics[] {
  return [...videos].sort((a, b) => {
    const scoreA = calculateTrendingScore(getMetrics(a));
    const scoreB = calculateTrendingScore(getMetrics(b));
    return scoreB - scoreA;
  });
}
