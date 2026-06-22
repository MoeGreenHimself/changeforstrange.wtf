import { useState, useMemo } from "react";
import { logPerformance } from "../lib/runtime-telemetry";
import { logSearchEvent } from "../lib/search-analytics";
import { Search } from "lucide-react";

type Video = {
  id: string;
  title: string;
  description: string;
  category: string;
  rating: "SFW" | "NSFW";
  views: number;
  createdAt: string;
  trendingScore?: number;
};

const MOCK_VIDEOS: Video[] = [];

type SortOption = "trending" | "newest" | "views";

export function SearchPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [rating, setRating] = useState<"all" | "SFW" | "NSFW">("all");
  const [sort, setSort] = useState<SortOption>("trending");

  const results = useMemo(() => {
    let list = [...MOCK_VIDEOS];

    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          v.description.toLowerCase().includes(q)
      );
    }

    if (category !== "all") {
      list = list.filter((v) => v.category === category);
    }

    if (rating !== "all") {
      list = list.filter((v) => v.rating === rating);
    }

    if (sort === "trending") {
      list.sort((a, b) => (b.trendingScore ?? 0) - (a.trendingScore ?? 0));
    } else if (sort === "newest") {
      list.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } else if (sort === "views") {
      list.sort((a, b) => b.views - a.views);
    }

    return list;
  }, [query, category, rating, sort]);

  const onSearchChange = (value: string) => {
    setQuery(value);
    logPerformance("search_query", 0);
    if (value.trim()) {
      logSearchEvent({ type: "search_query", query: value });
    }
  };

  const onFilterChange = (
    field: "category" | "rating" | "sort",
    value: string
  ) => {
    if (field === "category") setCategory(value);
    if (field === "rating") setRating(value as any);
    if (field === "sort") setSort(value as SortOption);
    logPerformance("search_filter_change", 0);
    logSearchEvent({ type: "search_filter_change", filter: `${field}:${value}` });
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Search Videos</h1>

        {/* Search Bar */}
        <div className="bg-gray-800 p-6 rounded-lg mb-8">
          <div className="flex items-center gap-3 bg-gray-700 px-4 py-3 rounded">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search videos, creators, descriptions..."
              value={query}
              onChange={(e) => onSearchChange(e.target.value)}
              className="flex-1 bg-transparent text-white outline-none"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="bg-gray-800 p-6 rounded-lg mb-8">
          <h2 className="text-lg font-semibold mb-4">Filters</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <select
                value={category}
                onChange={(e) => onFilterChange("category", e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600"
              >
                <option value="all">All categories</option>
                <option value="music">Music</option>
                <option value="gaming">Gaming</option>
                <option value="talk">Talk</option>
                <option value="education">Education</option>
                <option value="lifestyle">Lifestyle</option>
              </select>
            </div>

            {/* Rating Filter */}
            <div>
              <label className="block text-sm font-medium mb-2">Rating</label>
              <select
                value={rating}
                onChange={(e) => onFilterChange("rating", e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600"
              >
                <option value="all">All</option>
                <option value="SFW">SFW</option>
                <option value="NSFW">NSFW</option>
              </select>
            </div>

            {/* Sort Filter */}
            <div>
              <label className="block text-sm font-medium mb-2">Sort By</label>
              <select
                value={sort}
                onChange={(e) => onFilterChange("sort", e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600"
              >
                <option value="trending">Trending</option>
                <option value="newest">Newest</option>
                <option value="views">Most Viewed</option>
              </select>
            </div>

            {/* Results Count */}
            <div className="flex items-end">
              <div className="text-sm text-gray-400">
                {results.length} result{results.length !== 1 ? "s" : ""} found
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        {results.length === 0 ? (
          <div className="bg-gray-800 p-12 rounded-lg text-center">
            <p className="text-gray-400 text-lg">
              No results found. Try adjusting your search or filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((v) => (
              <div
                key={v.id}
                className="bg-gray-800 p-4 rounded-lg hover:bg-gray-700 transition-colors cursor-pointer"
                onClick={() => logSearchEvent({ type: "search_result_click", query, resultId: v.id })}
              >
                <h3 className="font-semibold text-lg mb-2 truncate">{v.title}</h3>
                <p className="text-sm text-gray-400 mb-3 line-clamp-2">
                  {v.description}
                </p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span className="bg-gray-700 px-2 py-1 rounded">
                    {v.category}
                  </span>
                  <span>{v.views.toLocaleString()} views</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
