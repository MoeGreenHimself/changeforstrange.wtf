import { logPerformance } from "@/lib/runtime-telemetry";
import { useState } from "react";
import { ThumbsUp, ThumbsDown } from "lucide-react";

export function RecommendationFeedback({ videoId }: { videoId: string }) {
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sendFeedback = (value: "up" | "down") => {
    try {
      setFeedback(value);
      logPerformance("recommendation_feedback", 0);
      setError(null);

      // Reset after 1 second
      setTimeout(() => {
        setFeedback(null);
      }, 1000);
    } catch (e) {
      setError("Failed to send feedback");
      logPerformance("recommendation_feedback_error", 0);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {error && <span className="text-xs text-red-500">{error}</span>}
      <button
        onClick={() => sendFeedback("up")}
        className={`p-2 rounded transition-colors ${
          feedback === "up"
            ? "bg-green-600 text-white"
            : "hover:bg-gray-700 text-gray-400"
        }`}
        title="Thumbs up"
      >
        <ThumbsUp className="w-4 h-4" />
      </button>
      <button
        onClick={() => sendFeedback("down")}
        className={`p-2 rounded transition-colors ${
          feedback === "down"
            ? "bg-red-600 text-white"
            : "hover:bg-gray-700 text-gray-400"
        }`}
        title="Thumbs down"
      >
        <ThumbsDown className="w-4 h-4" />
      </button>
    </div>
  );
}
