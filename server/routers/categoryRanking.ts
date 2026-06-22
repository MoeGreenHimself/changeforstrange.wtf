import { publicProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { categories } from "../../drizzle/schema";

// Simple in-memory cache with 5-10 minute TTL
const CACHE_TTL = 7 * 60 * 1000; // 7 minutes
let cachedCategories: any[] | null = null;
let cacheTimestamp = 0;

export const categoryRankingRouter = router({
  /**
   * Get all categories
   * Includes 5-10 minute caching to reduce database load
   * Returns: id, name, slug, description
   */
  getRankedCategories: publicProcedure.query(async () => {
    const now = Date.now();

    // Return cached result if still valid
    if (cachedCategories && now - cacheTimestamp < CACHE_TTL) {
      return cachedCategories;
    }

    const db = await getDb();
    if (!db) {
      // Return cached data if DB fails, even if expired
      return cachedCategories || [];
    }

    try {
      const result = await db
        .select({
          id: categories.id,
          name: categories.name,
          slug: categories.slug,
          description: categories.description,
        })
        .from(categories);

      // Update cache
      cachedCategories = result;
      cacheTimestamp = now;

      return result;
    } catch (error) {
      console.error("Error fetching ranked categories:", error);
      // Return cached data if query fails
      return cachedCategories || [];
    }
  }),
});
