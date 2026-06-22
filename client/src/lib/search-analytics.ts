/**
 * Phase 14: Advanced Search Analytics for Creators
 * 
 * Tracks search queries, filter changes, and result clicks
 * Provides analytics for creator dashboard
 */

export type SearchAnalyticsEvent = {
  type: "search_query" | "search_filter_change" | "search_result_click";
  query?: string;
  filter?: string;
  resultId?: string;
  timestamp: number;
};

export type SearchPerformanceMetrics = {
  searchTerm: string;
  clickCount: number;
  lastSearched: number;
};

// In-memory storage for search analytics (in real app, would be backend)
const searchAnalytics: SearchAnalyticsEvent[] = [];
const performanceCache = new Map<string, SearchPerformanceMetrics>();

export function logSearchEvent(event: Omit<SearchAnalyticsEvent, "timestamp">) {
  const fullEvent: SearchAnalyticsEvent = {
    ...event,
    timestamp: Date.now(),
  };

  searchAnalytics.push(fullEvent);

  // Update performance metrics
  if (event.type === "search_query" && event.query) {
    const existing = performanceCache.get(event.query) || {
      searchTerm: event.query,
      clickCount: 0,
      lastSearched: Date.now(),
    };
    existing.lastSearched = Date.now();
    performanceCache.set(event.query, existing);
  }

  if (event.type === "search_result_click" && event.query) {
    const existing = performanceCache.get(event.query);
    if (existing) {
      existing.clickCount += 1;
      performanceCache.set(event.query, existing);
    }
  }
}

export function getSearchPerformance(
  timeRangeMs: number = 30 * 24 * 60 * 60 * 1000 // 30 days default
): SearchPerformanceMetrics[] {
  const cutoffTime = Date.now() - timeRangeMs;

  const recentEvents = searchAnalytics.filter((e) => e.timestamp >= cutoffTime);

  // Group by search term
  const termMetrics = new Map<string, SearchPerformanceMetrics>();

  recentEvents.forEach((event) => {
    if (event.query) {
      const existing = termMetrics.get(event.query) || {
        searchTerm: event.query,
        clickCount: 0,
        lastSearched: Date.now(),
      };

      if (event.type === "search_result_click") {
        existing.clickCount += 1;
      }
      existing.lastSearched = Math.max(existing.lastSearched, event.timestamp);

      termMetrics.set(event.query, existing);
    }
  });

  return Array.from(termMetrics.values()).sort((a, b) => b.clickCount - a.clickCount);
}

export function clearSearchAnalytics() {
  searchAnalytics.length = 0;
  performanceCache.clear();
}
