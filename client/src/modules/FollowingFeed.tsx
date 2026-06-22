import { useMemo } from "react";
import { getFollowing } from "@/lib/following";
import { logPerformance } from "@/lib/runtime-telemetry";

type Video = {
  id: string;
  title: string;
  creatorId: string;
  creatorName: string;
  createdAt: string;
  views: number;
};

const MOCK_VIDEOS: Video[] = [];

export function FollowingFeed() {
  const following = useMemo(() => getFollowing(), []);

  const videos = useMemo(() => {
    try {
      const set = new Set(following);
      const list = MOCK_VIDEOS.filter((v) => set.has(v.creatorId));
      list.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      logPerformance("following_feed_load", 0);
      return list;
    } catch (e) {
      logPerformance("following_feed_error", 0);
      return [];
    }
  }, [following]);

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Following Feed</h1>

        {following.length === 0 ? (
          <div className="bg-gray-800 p-12 rounded-lg text-center">
            <p className="text-gray-400 text-lg mb-4">
              You're not following anyone yet.
            </p>
            <p className="text-gray-500 text-sm">
              Start following creators to see their latest videos here.
            </p>
          </div>
        ) : videos.length === 0 ? (
          <div className="bg-gray-800 p-12 rounded-lg text-center">
            <p className="text-gray-400 text-lg mb-4">
              No recent videos from creators you follow.
            </p>
            <p className="text-gray-500 text-sm">
              Check back soon for new content from your followed creators.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((v) => (
              <div
                key={v.id}
                className="bg-gray-800 p-4 rounded-lg hover:bg-gray-700 transition-colors"
              >
                <h3 className="font-semibold text-lg mb-2 truncate">{v.title}</h3>
                <p className="text-sm text-gray-400 mb-3">by {v.creatorName}</p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{v.views.toLocaleString()} views</span>
                  <span>
                    {new Date(v.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
