import { useState, useMemo } from "react";
import { getSearchPerformance } from "@/lib/search-analytics";
import { BarChart3, TrendingUp } from "lucide-react";

type TimeRange = "7d" | "30d" | "90d" | "all";

export function SearchAnalyticsCharts() {
  const [timeRange, setTimeRange] = useState<TimeRange>("30d");

  const timeRangeMs = useMemo(() => {
    switch (timeRange) {
      case "7d":
        return 7 * 24 * 60 * 60 * 1000;
      case "30d":
        return 30 * 24 * 60 * 60 * 1000;
      case "90d":
        return 90 * 24 * 60 * 60 * 1000;
      case "all":
        return Infinity;
    }
  }, [timeRange]);

  const performance = useMemo(() => {
    return getSearchPerformance(timeRangeMs);
  }, [timeRangeMs]);

  // Calculate metrics
  const totalSearches = performance.length;
  const totalClicks = performance.reduce((sum, m) => sum + m.clickCount, 0);
  const avgCTR = totalSearches > 0 ? (totalClicks / totalSearches).toFixed(2) : "0.00";

  // Get top 5 search terms
  const topSearchTerms = performance.slice(0, 5);

  // Calculate CTR trend (mock data for visualization)
  const ctrTrend = performance.slice(0, 10).map((m) => ({
    term: m.searchTerm.substring(0, 8),
    ctr: m.clickCount > 0 ? ((m.clickCount / 1) * 100).toFixed(0) : "0",
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <BarChart3 className="w-6 h-6" />
          Search Analytics
        </h2>
      </div>

      {/* Time Range Selector */}
      <div className="flex gap-2">
        {(["7d", "30d", "90d", "all"] as TimeRange[]).map((range) => (
          <button
            key={range}
            onClick={() => setTimeRange(range)}
            className={`px-4 py-2 rounded font-medium transition-colors ${
              timeRange === range
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {range === "all" ? "All Time" : range.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-muted rounded-lg p-4">
          <p className="text-sm text-muted-foreground mb-1">Total Searches</p>
          <p className="text-3xl font-bold">{totalSearches}</p>
        </div>
        <div className="bg-muted rounded-lg p-4">
          <p className="text-sm text-muted-foreground mb-1">Total Clicks</p>
          <p className="text-3xl font-bold">{totalClicks}</p>
        </div>
        <div className="bg-muted rounded-lg p-4">
          <p className="text-sm text-muted-foreground mb-1">Avg CTR</p>
          <p className="text-3xl font-bold">{avgCTR}</p>
        </div>
      </div>

      {/* Top Search Terms Chart */}
      {topSearchTerms.length > 0 ? (
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Top Search Terms
          </h3>
          <div className="space-y-3">
            {topSearchTerms.map((metric, idx) => {
              const maxClicks = Math.max(...topSearchTerms.map((m) => m.clickCount));
              const percentage = maxClicks > 0 ? (metric.clickCount / maxClicks) * 100 : 0;

              return (
                <div key={metric.searchTerm}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{metric.searchTerm}</span>
                    <span className="text-xs text-muted-foreground">
                      {metric.clickCount} clicks
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary rounded-full h-2 transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-lg p-6 text-center">
          <p className="text-muted-foreground">No search data available for this period.</p>
        </div>
      )}

      {/* CTR Trend Chart */}
      {ctrTrend.length > 0 ? (
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Click-Through Rate Trends</h3>
          <div className="space-y-3">
            {ctrTrend.map((item, idx) => (
              <div key={idx}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">{item.term}</span>
                  <span className="text-xs text-muted-foreground">{item.ctr}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-accent rounded-full h-2 transition-all"
                    style={{ width: `${Math.min(100, parseInt(item.ctr) || 0)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-lg p-6 text-center">
          <p className="text-muted-foreground">No CTR data available for this period.</p>
        </div>
      )}
    </div>
  );
}
