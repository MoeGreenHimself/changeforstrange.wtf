import { useState } from "react";
import { logPerformance } from "../lib/runtime-telemetry";

type TimeRange = "7d" | "30d" | "90d" | "all";

type AnalyticsSummary = {
  views: number;
  watchTimeMinutes: number;
  likes: number;
  comments: number;
  revenue: number;
};

const EMPTY_SUMMARY: AnalyticsSummary = {
  views: 0,
  watchTimeMinutes: 0,
  likes: 0,
  comments: 0,
  revenue: 0,
};

export function CreatorAnalyticsDashboard() {
  const [range, setRange] = useState<TimeRange>("7d");
  const [summary] = useState<AnalyticsSummary>(EMPTY_SUMMARY);

  const exportData = () => {
    try {
      const isBrowser = typeof window !== "undefined";
      if (!isBrowser) return;

      const blob = new Blob(
        [JSON.stringify({ range, summary }, null, 2)],
        { type: "application/json" }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `analytics-${range}.json`;
      a.click();
      URL.revokeObjectURL(url);
      logPerformance("analytics_export", 0);
    } catch (e) {
      logPerformance("analytics_export_error", 0);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Creator Analytics</h1>

      <div className="mb-6 flex items-center gap-4">
        <label className="font-semibold">Time Range:</label>
        <select
          value={range}
          onChange={(e) => setRange(e.target.value as TimeRange)}
          className="px-4 py-2 bg-gray-800 text-white rounded border border-gray-600"
        >
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
          <option value="all">All time</option>
        </select>
        <button
          onClick={exportData}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Export JSON
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="p-4 bg-gray-800 rounded">
          <p className="text-gray-400 text-sm">Views</p>
          <p className="text-3xl font-bold">{summary.views}</p>
        </div>
        <div className="p-4 bg-gray-800 rounded">
          <p className="text-gray-400 text-sm">Watch Time (minutes)</p>
          <p className="text-3xl font-bold">{summary.watchTimeMinutes}</p>
        </div>
        <div className="p-4 bg-gray-800 rounded">
          <p className="text-gray-400 text-sm">Likes</p>
          <p className="text-3xl font-bold">{summary.likes}</p>
        </div>
        <div className="p-4 bg-gray-800 rounded">
          <p className="text-gray-400 text-sm">Comments</p>
          <p className="text-3xl font-bold">{summary.comments}</p>
        </div>
        <div className="p-4 bg-gray-800 rounded">
          <p className="text-gray-400 text-sm">Revenue</p>
          <p className="text-3xl font-bold">${summary.revenue.toFixed(2)}</p>
        </div>
      </div>

      <p className="text-gray-400 italic">
        If data is unavailable, metrics will appear as zero but the dashboard
        will remain stable.
      </p>
    </div>
  );
}
