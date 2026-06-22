import { describe, it, expect, vi, beforeEach } from "vitest";
import { analyticsRouter } from "./analytics";
import * as analyticsDb from "../db/analytics";

// Mock the analytics database module
vi.mock("../db/analytics", () => ({
  getTopSearchTermsByClicks: vi.fn(),
  getSearchTermMetrics: vi.fn(),
  getSearchTermTrends: vi.fn(),
  getDailySearchPerformance: vi.fn(),
  getSearchPerformanceSummary: vi.fn(),
  getSearchTermsForVideo: vi.fn(),
  compareSearchTerms: vi.fn(),
  trackSearchImpression: vi.fn(),
  trackSearchClick: vi.fn(),
}));

// Mock context
const mockContext = {
  user: {
    id: 1,
    name: "Test Creator",
    email: "creator@test.com",
    role: "user" as const,
  },
  req: {} as any,
  res: {} as any,
};

describe("Analytics Router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getTopSearchTerms", () => {
    it("should return top search terms by clicks", async () => {
      const mockTerms = [
        { searchTerm: "gaming", totalClicks: 150, totalImpressions: 1000, ctr: 15.0, avgPosition: 2.5, uniqueUsers: 100 },
        { searchTerm: "streaming", totalClicks: 120, totalImpressions: 900, ctr: 13.33, avgPosition: 3.0, uniqueUsers: 85 },
      ];

      vi.mocked(analyticsDb.getTopSearchTermsByClicks).mockResolvedValue(mockTerms);

      const caller = analyticsRouter.createCaller(mockContext);
      const result = await caller.getTopSearchTerms({ limit: 20, offset: 0 });

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockTerms);
      expect(result.count).toBe(2);
      expect(analyticsDb.getTopSearchTermsByClicks).toHaveBeenCalledWith(1, 20, 0);
    });

    it("should handle empty results", async () => {
      vi.mocked(analyticsDb.getTopSearchTermsByClicks).mockResolvedValue([]);

      const caller = analyticsRouter.createCaller(mockContext);
      const result = await caller.getTopSearchTerms({ limit: 20, offset: 0 });

      expect(result.success).toBe(true);
      expect(result.data).toEqual([]);
      expect(result.count).toBe(0);
    });

    it("should require authentication", async () => {
      const caller = analyticsRouter.createCaller({ ...mockContext, user: null });

      await expect(caller.getTopSearchTerms({ limit: 20, offset: 0 })).rejects.toThrow();
    });
  });

  describe("getSearchTermMetrics", () => {
    it("should return metrics for a specific search term", async () => {
      const mockMetrics = {
        searchTerm: "gaming",
        totalClicks: 150,
        totalImpressions: 1000,
        ctr: 15.0,
        avgPosition: 2.5,
        uniqueUsers: 100,
        topVideoId: 42,
        lastUpdated: "2024-01-15T10:30:00Z",
      };

      vi.mocked(analyticsDb.getSearchTermMetrics).mockResolvedValue(mockMetrics);

      const caller = analyticsRouter.createCaller(mockContext);
      const result = await caller.getSearchTermMetrics({ searchTerm: "gaming" });

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockMetrics);
      expect(analyticsDb.getSearchTermMetrics).toHaveBeenCalledWith(1, "gaming");
    });

    it("should handle non-existent search term", async () => {
      vi.mocked(analyticsDb.getSearchTermMetrics).mockResolvedValue(null);

      const caller = analyticsRouter.createCaller(mockContext);
      const result = await caller.getSearchTermMetrics({ searchTerm: "nonexistent" });

      expect(result.success).toBe(true);
      expect(result.data).toBeNull();
    });
  });

  describe("getSearchTermTrends", () => {
    it("should return trends for a search term over time", async () => {
      const mockTrends = [
        { date: "2024-01-10", impressions: 100, clicks: 15, ctr: 15.0, uniqueUsers: 10 },
        { date: "2024-01-11", impressions: 120, clicks: 18, ctr: 15.0, uniqueUsers: 12 },
        { date: "2024-01-12", impressions: 150, clicks: 22, ctr: 14.67, uniqueUsers: 15 },
      ];

      vi.mocked(analyticsDb.getSearchTermTrends).mockResolvedValue(mockTrends);

      const caller = analyticsRouter.createCaller(mockContext);
      const result = await caller.getSearchTermTrends({
        searchTerm: "gaming",
        startDate: "2024-01-10",
        endDate: "2024-01-12",
      });

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockTrends);
      expect(result.count).toBe(3);
      expect(analyticsDb.getSearchTermTrends).toHaveBeenCalledWith(1, "gaming", "2024-01-10", "2024-01-12");
    });
  });

  describe("getDailyPerformance", () => {
    it("should return daily performance metrics", async () => {
      const mockDaily = [
        { date: "2024-01-15", totalImpressions: 500, totalClicks: 75, ctr: 15.0, uniqueSearchTerms: 20, uniqueUsers: 50, topSearchTerm: "gaming" },
        { date: "2024-01-16", totalImpressions: 600, totalClicks: 90, ctr: 15.0, uniqueSearchTerms: 25, uniqueUsers: 60, topSearchTerm: "streaming" },
      ];

      vi.mocked(analyticsDb.getDailySearchPerformance).mockResolvedValue(mockDaily);

      const caller = analyticsRouter.createCaller(mockContext);
      const result = await caller.getDailyPerformance({});

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockDaily);
      expect(result.count).toBe(2);
    });
  });

  describe("getPerformanceSummary", () => {
    it("should return overall performance summary", async () => {
      const mockSummary = {
        totalImpressions: 15000,
        totalClicks: 2250,
        avgCTR: 15.0,
        activeDays: 30,
        totalUniqueUsers: 1500,
        uniqueSearchTerms: 150,
      };

      vi.mocked(analyticsDb.getSearchPerformanceSummary).mockResolvedValue(mockSummary);

      const caller = analyticsRouter.createCaller(mockContext);
      const result = await caller.getPerformanceSummary({ days: 30 });

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockSummary);
      expect(analyticsDb.getSearchPerformanceSummary).toHaveBeenCalledWith(1, 30);
    });

    it("should support different time ranges", async () => {
      const mockSummary = { totalImpressions: 5000, totalClicks: 750, avgCTR: 15.0, activeDays: 7, totalUniqueUsers: 500, uniqueSearchTerms: 50 };

      vi.mocked(analyticsDb.getSearchPerformanceSummary).mockResolvedValue(mockSummary);

      const caller = analyticsRouter.createCaller(mockContext);
      await caller.getPerformanceSummary({ days: 7 });

      expect(analyticsDb.getSearchPerformanceSummary).toHaveBeenCalledWith(1, 7);
    });
  });

  describe("getSearchTermsForVideo", () => {
    it("should return search terms driving traffic to a specific video", async () => {
      const mockTerms = [
        { searchTerm: "gaming", clicks: 50, impressions: 200, uniqueUsers: 30 },
        { searchTerm: "streaming", clicks: 35, impressions: 150, uniqueUsers: 20 },
      ];

      vi.mocked(analyticsDb.getSearchTermsForVideo).mockResolvedValue(mockTerms);

      const caller = analyticsRouter.createCaller(mockContext);
      const result = await caller.getSearchTermsForVideo({ videoId: 42, limit: 10 });

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockTerms);
      expect(result.count).toBe(2);
      expect(analyticsDb.getSearchTermsForVideo).toHaveBeenCalledWith(1, 42, 10);
    });
  });

  describe("compareSearchTerms", () => {
    it("should compare performance of multiple search terms", async () => {
      const mockComparison = [
        { searchTerm: "gaming", totalClicks: 150, totalImpressions: 1000, ctr: 15.0, avgPosition: 2.5, uniqueUsers: 100 },
        { searchTerm: "streaming", totalClicks: 120, totalImpressions: 900, ctr: 13.33, avgPosition: 3.0, uniqueUsers: 85 },
        { searchTerm: "esports", totalClicks: 90, totalImpressions: 800, ctr: 11.25, avgPosition: 3.5, uniqueUsers: 70 },
      ];

      vi.mocked(analyticsDb.compareSearchTerms).mockResolvedValue(mockComparison);

      const caller = analyticsRouter.createCaller(mockContext);
      const result = await caller.compareSearchTerms({ searchTerms: ["gaming", "streaming", "esports"] });

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockComparison);
      expect(result.count).toBe(3);
      expect(analyticsDb.compareSearchTerms).toHaveBeenCalledWith(1, ["gaming", "streaming", "esports"]);
    });

    it("should require at least 2 search terms", async () => {
      const caller = analyticsRouter.createCaller(mockContext);

      await expect(caller.compareSearchTerms({ searchTerms: ["gaming"] })).rejects.toThrow();
    });

    it("should limit to 10 search terms maximum", async () => {
      const caller = analyticsRouter.createCaller(mockContext);
      const terms = Array.from({ length: 11 }, (_, i) => `term${i}`);

      await expect(caller.compareSearchTerms({ searchTerms: terms })).rejects.toThrow();
    });
  });

  describe("trackImpression", () => {
    it("should track a search impression", async () => {
      vi.mocked(analyticsDb.trackSearchImpression).mockResolvedValue(undefined);

      const caller = analyticsRouter.createCaller(mockContext);
      const result = await caller.trackImpression({
        creatorId: 1,
        videoId: 42,
        searchTerm: "gaming",
        position: 1,
        sessionId: "session-123",
        userId: 100,
      });

      expect(result.success).toBe(true);
      expect(result.message).toBe("Impression tracked successfully");
      expect(analyticsDb.trackSearchImpression).toHaveBeenCalledWith(1, 42, "gaming", 1, "session-123", 100);
    });

    it("should work without optional parameters", async () => {
      vi.mocked(analyticsDb.trackSearchImpression).mockResolvedValue(undefined);

      const caller = analyticsRouter.createCaller(mockContext);
      const result = await caller.trackImpression({
        creatorId: 1,
        videoId: 42,
        searchTerm: "gaming",
        position: 1,
      });

      expect(result.success).toBe(true);
      expect(analyticsDb.trackSearchImpression).toHaveBeenCalledWith(1, 42, "gaming", 1, undefined, undefined);
    });
  });

  describe("trackClick", () => {
    it("should track a search click", async () => {
      vi.mocked(analyticsDb.trackSearchClick).mockResolvedValue(undefined);

      const caller = analyticsRouter.createCaller(mockContext);
      const result = await caller.trackClick({
        creatorId: 1,
        videoId: 42,
        searchTerm: "gaming",
        sessionId: "session-123",
        userId: 100,
      });

      expect(result.success).toBe(true);
      expect(result.message).toBe("Click tracked successfully");
      expect(analyticsDb.trackSearchClick).toHaveBeenCalledWith(1, 42, "gaming", "session-123", 100);
    });

    it("should work without optional parameters", async () => {
      vi.mocked(analyticsDb.trackSearchClick).mockResolvedValue(undefined);

      const caller = analyticsRouter.createCaller(mockContext);
      const result = await caller.trackClick({
        creatorId: 1,
        videoId: 42,
        searchTerm: "gaming",
      });

      expect(result.success).toBe(true);
      expect(analyticsDb.trackSearchClick).toHaveBeenCalledWith(1, 42, "gaming", undefined, undefined);
    });
  });

  describe("Error Handling", () => {
    it("should handle database errors gracefully", async () => {
      vi.mocked(analyticsDb.getTopSearchTermsByClicks).mockRejectedValue(new Error("Database connection failed"));

      const caller = analyticsRouter.createCaller(mockContext);

      await expect(caller.getTopSearchTerms({ limit: 20, offset: 0 })).rejects.toThrow("Failed to fetch top search terms");
    });

    it("should validate input parameters", async () => {
      const caller = analyticsRouter.createCaller(mockContext);

      // Invalid limit (too high)
      await expect(caller.getTopSearchTerms({ limit: 101, offset: 0 })).rejects.toThrow();

      // Invalid offset (negative)
      await expect(caller.getTopSearchTerms({ limit: 20, offset: -1 })).rejects.toThrow();

      // Invalid search term (empty)
      await expect(caller.getSearchTermMetrics({ searchTerm: "" })).rejects.toThrow();
    });
  });
});
