import { useMemo } from "react";
import { calculateTrendingScore } from "@/lib/trending";
import { TrendingUp } from "lucide-react";

type Video = {
  id: string;
  title: string;
  thumbnail?: string;
  views: number;
  likes: number;
  createdAt: string | number | Date;
  creatorName: string;
};

type TrendingVideosProps = {
  videos: Video[];
  limit?: number;
};

export function TrendingVideos({ videos, limit = 10 }: TrendingVideosProps) {
  const trendingVideos = useMemo(() => {
    const scored = videos.map((v) => ({
      ...v,
      trendingScore: calculateTrendingScore({
        views: v.views,
        likes: v.likes,
        createdAt: v.createdAt,
      }),
    }));

    return scored.sort((a, b) => b.trendingScore - a.trendingScore).slice(0, limit);
  }, [videos, limit]);

  if (trendingVideos.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No trending videos available.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold flex items-center gap-2">
        <TrendingUp className="w-6 h-6" />
        Trending Now
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {trendingVideos.map((video, index) => (
          <div
            key={video.id}
            className="bg-card text-card-foreground rounded-lg overflow-hidden border border-border hover:border-primary/50 transition-colors cursor-pointer"
          >
            {/* Thumbnail */}
            <div className="relative aspect-video bg-muted">
              {video.thumbnail && (
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className="w-full h-full object-cover"
                />
              )}
              {/* Rank Badge */}
              <div className="absolute top-2 left-2 bg-primary text-primary-foreground px-2 py-1 rounded text-sm font-bold">
                #{index + 1}
              </div>
              {/* Trending Score Badge */}
              <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs font-semibold">
                Score: {video.trendingScore.toFixed(0)}
              </div>
            </div>

            {/* Info */}
            <div className="p-3">
              <h3 className="font-semibold line-clamp-2 mb-2">{video.title}</h3>
              <p className="text-sm text-muted-foreground mb-2">{video.creatorName}</p>

              {/* Stats */}
              <div className="flex gap-4 text-xs text-muted-foreground">
                <span>{video.views.toLocaleString()} views</span>
                <span>{video.likes.toLocaleString()} likes</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
