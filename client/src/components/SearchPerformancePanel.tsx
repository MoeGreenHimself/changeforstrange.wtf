import { useState, useMemo } from "react";
import { getSearchPerformance } from "@/lib/search-analytics";
import { Download, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

type TimeRange = "7d" | "30d" | "90d" | "all";

export function SearchPerformancePanel() {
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

  const exportJSON = () => {
    const data = JSON.stringify(performance, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `search-performance-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Search Performance
        </h3>
        <Button onClick={exportJSON} variant="outline" size="sm">
          <Download className="w-4 h-4 mr-2" />
          Export JSON
        </Button>
      </div>

      {/* Time Range Selector */}
      <div className="flex gap-2">
        {(["7d", "30d", "90d", "all"] as TimeRange[]).map((range) => (
          <button
            key={range}
            onClick={() => setTimeRange(range)}
            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
              timeRange === range
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {range === "all" ? "All Time" : range.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Performance Table */}
      {performance.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No search data available for this period.
        </div>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th className="px-4 py-2 text-left font-semibold">Search Term</th>
                <th className="px-4 py-2 text-right font-semibold">Click-Throughs</th>
                <th className="px-4 py-2 text-right font-semibold">Last Searched</th>
              </tr>
            </thead>
            <tbody>
              {performance.map((metric) => (
                <tr key={metric.searchTerm} className="border-b border-border hover:bg-muted/50">
                  <td className="px-4 py-3 font-medium">{metric.searchTerm}</td>
                  <td className="px-4 py-3 text-right">{metric.clickCount}</td>
                  <td className="px-4 py-3 text-right text-muted-foreground text-xs">
                    {new Date(metric.lastSearched).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Summary Stats */}
      {performance.length > 0 && (
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="bg-muted rounded-lg p-4">
            <p className="text-sm text-muted-foreground">Total Search Terms</p>
            <p className="text-2xl font-bold">{performance.length}</p>
          </div>
          <div className="bg-muted rounded-lg p-4">
            <p className="text-sm text-muted-foreground">Total Click-Throughs</p>
            <p className="text-2xl font-bold">
              {performance.reduce((sum, m) => sum + m.clickCount, 0)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
