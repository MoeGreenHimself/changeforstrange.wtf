import { useState, useEffect } from "react";
import { logPerformance } from "../lib/runtime-telemetry";
const logRuntimeEvent = logPerformance;
import { FollowButton } from "../components/FollowButton";
import { SocialShare } from "../components/SocialShare";
import { Heart, MessageCircle } from "lucide-react";

type ShortVideo = {
  id: string;
  creatorId: string;
  creatorName: string;
  src: string;
  thumbnail: string;
  createdAt: string;
  duration?: number;
  tags?: string[];
  loop?: boolean;
};

const MOCK_SHORTS: ShortVideo[] = [];

export function ShortsFeed() {
  const [index, setIndex] = useState(0);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const current = MOCK_SHORTS[index];

  const next = () => {
    if (index < MOCK_SHORTS.length - 1) {
      setIndex(index + 1);
      logPerformance("short_swipe", 0);
    }
  };

  const prev = () => {
    if (index > 0) {
      setIndex(index - 1);
      logPerformance("short_swipe", 0);
    }
  };

  const toggleLike = () => {
    if (!current) return;
    const newLiked = new Set(liked);
    if (newLiked.has(current.id)) {
      newLiked.delete(current.id);
    } else {
      newLiked.add(current.id);
    }
    setLiked(newLiked);
    logPerformance("short_like", 0);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handler = (e: WheelEvent) => {
      if (e.deltaY > 0) next();
      else prev();
    };
    window.addEventListener("wheel", handler);
    return () => window.removeEventListener("wheel", handler);
  }, [index]);

  if (!current) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-black text-white">
        <p className="text-lg">No shorts available.</p>
      </div>
    );
  }

  return (
    <div className="h-screen w-full overflow-hidden relative bg-black">
      <video
        key={current.id}
        src={current.src}
        autoPlay
        loop
        muted
        playsInline
        className="w-full h-full object-cover"
        onPlay={() => logPerformance("short_view", 0)}
      />

      {/* Right side engagement actions */}
      <div className="absolute right-4 bottom-20 flex flex-col gap-4 z-10">
        <button
          onClick={toggleLike}
          className={`flex flex-col items-center gap-1 transition-transform hover:scale-110 ${
            liked.has(current.id) ? "text-red-500" : "text-white"
          }`}
          title="Like"
        >
          <Heart className="w-6 h-6" fill={liked.has(current.id) ? "currentColor" : "none"} />
          <span className="text-xs">{liked.has(current.id) ? "Liked" : "Like"}</span>
        </button>

        <button
          className="flex flex-col items-center gap-1 text-white transition-transform hover:scale-110"
          title="Comment (coming soon)"
        >
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs">Comment</span>
        </button>

        <div className="flex flex-col gap-2">
          <SocialShare videoId={current.id} title={current.creatorName} />
        </div>

        <FollowButton creatorId={typeof current.creatorId === 'string' ? parseInt(current.creatorId) : current.creatorId} />
      </div>

      {/* Creator info - left bottom */}
      <div className="absolute left-4 bottom-6 z-10 text-white">
        <h3 className="text-lg font-semibold">{current.creatorName}</h3>
        {current.tags && current.tags.length > 0 && (
          <div className="flex gap-2 mt-2 flex-wrap">
            {current.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-xs bg-white/20 px-2 py-1 rounded">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Navigation hint */}
      <div className="absolute left-1/2 bottom-4 transform -translate-x-1/2 text-white/50 text-xs">
        Scroll to see more
      </div>
    </div>
  );
}
