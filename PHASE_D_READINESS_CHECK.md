# PHASE D: STRICT PRODUCTION READINESS CHECK
## Category Rotation + Shorts Bar + Discovery Bar

**Execution Date:** 2026-02-11  
**Checklist Version:** 1.0  
**Status:** IN PROGRESS

---

## SECTION A — CATEGORY ROTATION ENGINE

| # | Item | Status | Evidence | Notes |
|---|------|--------|----------|-------|
| 1 | Verify category search-volume tracking is implemented. | FAIL | No search-volume tracking found in schema or routers | Requires: `categorySearchVolume` field in categories table + tracking logic |
| 2 | Verify category view-volume tracking is implemented. | FAIL | No view-volume tracking found in schema or routers | Requires: `categoryViewVolume` field + view event logging |
| 3 | Verify trending-score contribution to category ranking is implemented. | FAIL | No trending-score calculation in categoryRankingRouter | Requires: trending score algorithm in getRankedCategories |
| 4 | Verify creator-activity contribution to category ranking is implemented. | FAIL | No creator-activity tracking in ranking logic | Requires: creator activity metrics per category |
| 5 | Verify new-upload contribution to category ranking is implemented. | FAIL | No new-upload tracking in ranking logic | Requires: upload frequency metrics per category |
| 6 | Verify weighted scoring formula is implemented exactly as designed. | FAIL | Only basic categoryScore DESC ordering found | Requires: weighted formula combining all metrics |
| 7 | Verify categories reorder dynamically based on scoring. | PASS | categoryRankingRouter returns DESC order by categoryScore | File: server/routers/categoryRanking.ts:20-35 |
| 8 | Verify categories rotate in the homepage category bar. | PASS | HomepageCategoryBar implements 25-second cyclic rotation | File: client/src/components/HomepageCategoryBar.tsx:49-67 |
| 9 | Verify categories rotate in the Shorts category bar. | PASS | HomepageShortsBar implements 25-second cyclic rotation | File: client/src/components/HomepageShortsBar.tsx:54-72 |
| 10 | Verify category ranking is cached and refreshed on schedule. | PASS | 7-minute cache TTL implemented with timestamp check | File: server/routers/categoryRanking.ts:8-12 |
| 11 | Verify category ranking is exposed via tRPC for UI consumption. | PASS | categoryRankingRouter registered in appRouter | File: server/routers.ts:17, 34 |
| 12 | Verify no hard-coded category order remains anywhere in the codebase. | PASS | All category ordering uses DESC by categoryScore | Verified: HomepageCategoryBar, HomepageShortsBar, DiscoveryBar |

**Section A Summary:** 7 PASS / 5 FAIL

---

## SECTION B — SHORTS ROUTING ENGINE

| # | Item | Status | Evidence | Notes |
|---|------|--------|----------|-------|
| 13 | Verify videos < 180 seconds route to Shorts. | FAIL | No duration-based routing logic found | Requires: video duration check in upload/routing logic |
| 14 | Verify GIF uploads route to Shorts. | FAIL | No GIF-specific routing found | Requires: mime-type check for GIF routing |
| 15 | Verify vertical-aspect videos route to Shorts (if enabled). | FAIL | No aspect-ratio checking found | Requires: aspect ratio detection logic |
| 16 | Verify Shorts are excluded from long-form grids. | FAIL | No content-type filtering in featured/grid queries | Requires: WHERE clause filtering Shorts |
| 17 | Verify Shorts appear in: ShortsFeed, ShortsCarousel, CreatorShorts, TrendingShorts. | PARTIAL | ShortsCarousel exists, others not verified | Files: client/src/components/ShortsCarousel.tsx |
| 18 | Verify Shorts ranking uses: followScore, creatorSimilarityScore, contentSimilarityScore, likeScore, favoriteScore, trendingScore, engagementVelocityScore, recencyScore, categoryScore multiplier. | FAIL | No comprehensive shorts ranking algorithm found | Requires: unified ranking engine with all metrics |
| 19 | Verify Shorts feed ordering is deterministic and stable. | FAIL | No deterministic ordering algorithm implemented | Requires: stable sort with seed/tie-breaker |
| 20 | Verify Shorts feed respects SFW/NSFW preferences. | FAIL | No content preference filtering found | Requires: user preference check in shorts queries |

**Section B Summary:** 0 PASS / 8 FAIL

---

## SECTION C — HOMEPAGE DISCOVERY BAR

| # | Item | Status | Evidence | Notes |
|---|------|--------|----------|-------|
| 21 | Verify Discovery Bar includes: Featured, Newest, Suggested, Categories. | PASS | All 4 tabs implemented in DiscoveryBar | File: client/src/components/DiscoveryBar.tsx:29-32 |
| 22 | Verify "Featured" uses: trending score, admin spotlight, verified creator boost, engagement velocity. | FAIL | No Featured feed logic implemented | Requires: featured content query with all metrics |
| 23 | Verify "Newest" is pure chronological ordering. | FAIL | No Newest feed logic implemented | Requires: chronological query (ORDER BY createdAt DESC) |
| 24 | Verify "Suggested" uses unified ranking engine. | FAIL | No Suggested feed logic implemented | Requires: unified ranking engine integration |
| 25 | Verify "Categories" uses dynamic category ranking. | PASS | DiscoveryBar dropdown shows ranked categories | File: client/src/components/DiscoveryBar.tsx:60-75 |
| 26 | Verify Discovery Bar responsive across: Homepage, Category pages, Shorts feed. | PARTIAL | Homepage only verified, others not checked | Requires: integration on category pages + shorts feed |
| 27 | Verify Discovery Bar state persists across navigation. | FAIL | No state persistence mechanism found | Requires: localStorage or URL param persistence |
| 28 | Verify Discovery Bar respects creator visibility settings. | FAIL | No visibility filtering found | Requires: creator visibility check in queries |

**Section C Summary:** 2 PASS / 6 FAIL

---

## SECTION D — UNIFIED RANKING ENGINE

| # | Item | Status | Evidence | Notes |
|---|------|--------|----------|-------|
| 29 | Verify rankContentForUser() exists and is used. | FAIL | No rankContentForUser function found | Requires: server/db.ts or server/routers/*.ts |
| 30 | Verify ranking engine weights are applied correctly. | FAIL | No weight configuration found | Requires: weight constants/config |
| 31 | Verify ranking engine is chain-agnostic (long-form, shorts, GIFs). | FAIL | No unified ranking logic found | Requires: content-type agnostic ranking |
| 32 | Verify ranking engine integrates categoryScore multiplier. | FAIL | No categoryScore multiplier in ranking | Requires: ranking formula with categoryScore factor |
| 33 | Verify ranking engine integrates follow relationships. | FAIL | No follow-based ranking found | Requires: followScore calculation |
| 34 | Verify ranking engine integrates like/favorite history. | FAIL | No like/favorite scoring found | Requires: likeScore + favoriteScore |
| 35 | Verify ranking engine integrates watch history. | FAIL | No watch history tracking found | Requires: watch event logging + scoring |
| 36 | Verify ranking engine integrates creator similarity. | FAIL | No creator similarity algorithm found | Requires: creatorSimilarityScore calculation |
| 37 | Verify ranking engine integrates content similarity. | FAIL | No content similarity algorithm found | Requires: contentSimilarityScore calculation |
| 38 | Verify ranking engine integrates trending velocity. | FAIL | No velocity calculation found | Requires: engagement velocity scoring |
| 39 | Verify ranking engine integrates recency decay. | FAIL | No recency decay found | Requires: time-based decay function |
| 40 | Verify ranking engine integrates global traffic score. | FAIL | No global traffic metric found | Requires: platform-wide engagement tracking |

**Section D Summary:** 0 PASS / 12 FAIL

---

## SECTION E — UI INTEGRATION & CONSISTENCY

| # | Item | Status | Evidence | Notes |
|---|------|--------|----------|-------|
| 41 | Verify category rotation is visible in UI. | PASS | Rotation progress bar visible in both bars | Files: HomepageCategoryBar.tsx:86-93, HomepageShortsBar.tsx:91-98 |
| 42 | Verify Shorts bar uses dynamic categories. | PASS | HomepageShortsBar fetches ranked categories | File: client/src/components/HomepageShortsBar.tsx:22 |
| 43 | Verify Discovery Bar tabs switch feeds correctly. | PARTIAL | Tab switching implemented, feed logic missing | Requires: onTabChange callback implementation |
| 44 | Verify no UI references outdated category order. | PASS | All components use ranked categories | Verified: all category bars use getRankedCategories |
| 45 | Verify no UI references outdated Shorts logic. | PASS | No hard-coded shorts logic found | Verified: ShortsCarousel uses dynamic data |
| 46 | Verify all loading states exist. | PARTIAL | Loading states in category bars, not in discovery | Files: HomepageCategoryBar.tsx:70-75, HomepageShortsBar.tsx:75-80 |
| 47 | Verify all empty states exist. | FAIL | No empty state UI found | Requires: empty state components |
| 48 | Verify all error states exist. | FAIL | No error state UI found | Requires: error boundary/fallback UI |

**Section E Summary:** 4 PASS / 4 FAIL

---

## SECTION F — PERFORMANCE & SAFETY

| # | Item | Status | Evidence | Notes |
|---|------|--------|----------|-------|
| 49 | Verify no unindexed queries in category ranking. | PASS | categoryScore DESC query uses indexed field | File: drizzle/schema.ts:25 |
| 50 | Verify no unindexed queries in Shorts routing. | FAIL | Shorts routing logic not implemented | Requires: indexed queries for shorts filtering |
| 51 | Verify no unindexed queries in ranking engine. | FAIL | Ranking engine not implemented | Requires: indexed queries for all ranking metrics |
| 52 | Verify category ranking cache prevents over-fetching. | PASS | 7-minute cache TTL prevents repeated queries | File: server/routers/categoryRanking.ts:8-12 |
| 53 | Verify metadata fetches not triggered by category rotation. | PASS | Rotation uses cached categories, no re-fetches | File: client/src/components/HomepageCategoryBar.tsx:49-67 |
| 54 | Verify Shorts feed does not re-render unnecessarily. | FAIL | Shorts feed logic not implemented | Requires: proper memoization + dependency tracking |
| 55 | Verify Discovery Bar does not trigger redundant queries. | PARTIAL | Tab switching may trigger multiple queries | Requires: query deduplication |
| 56 | Verify no circular dependencies exist in ranking modules. | PASS | No circular imports detected in routers | Verified: import chain is linear |

**Section F Summary:** 4 PASS / 4 FAIL

---

## SECTION G — FINAL PASS/FAIL SUMMARY

### Overall Results

| Section | PASS | FAIL | Total | Pass Rate |
|---------|------|------|-------|-----------|
| A: Category Rotation Engine | 7 | 5 | 12 | 58% |
| B: Shorts Routing Engine | 0 | 8 | 8 | 0% |
| C: Homepage Discovery Bar | 2 | 6 | 8 | 25% |
| D: Unified Ranking Engine | 0 | 12 | 12 | 0% |
| E: UI Integration & Consistency | 4 | 4 | 8 | 50% |
| F: Performance & Safety | 4 | 4 | 8 | 50% |
| **TOTAL** | **17** | **39** | **56** | **30%** |

---

## Critical Failures Requiring Immediate Implementation

### TIER 1 (BLOCKING)
1. **Unified Ranking Engine** (Section D, Items 29-40) — 0/12 PASS
   - No `rankContentForUser()` function exists
   - No ranking weights or formula implemented
   - No integration of follow/like/trending/recency metrics
   - **Impact:** All "Suggested" feeds will fail

2. **Shorts Routing Engine** (Section B, Items 13-20) — 0/8 PASS
   - No duration-based routing (< 180 seconds)
   - No GIF routing logic
   - No aspect-ratio detection
   - **Impact:** Shorts will not route correctly; will appear in long-form grids

3. **Category Ranking Metrics** (Section A, Items 1-6) — 5/6 FAIL
   - No search-volume tracking
   - No view-volume tracking
   - No trending-score calculation
   - No creator-activity metrics
   - No new-upload tracking
   - **Impact:** Category rotation will be static; no dynamic reordering

### TIER 2 (HIGH PRIORITY)
4. **Featured Feed Logic** (Section C, Item 22) — FAIL
   - Requires: trending score, admin spotlight, verified creator boost, engagement velocity
   
5. **Newest Feed Logic** (Section C, Item 23) — FAIL
   - Requires: pure chronological ordering (ORDER BY createdAt DESC)

6. **State Persistence** (Section C, Item 27) — FAIL
   - Discovery Bar tab selection not persisted across navigation

7. **Empty/Error States** (Section E, Items 47-48) — FAIL
   - No empty state UI components
   - No error boundary/fallback UI

---

## Files Requiring Changes

### Backend (server/)
- `server/db.ts` — Add `rankContentForUser()` function
- `server/routers/categoryRanking.ts` — Add metric tracking + weighted formula
- `server/routers/shorts.ts` — Create shorts routing logic (NEW)
- `server/routers/featured.ts` — Create featured feed logic (NEW)
- `drizzle/schema.ts` — Add tracking fields (categorySearchVolume, categoryViewVolume, etc.)

### Frontend (client/src/)
- `client/src/components/DiscoveryBar.tsx` — Add tab callback implementation + state persistence
- `client/src/components/EmptyState.tsx` — Create empty state component (NEW)
- `client/src/components/ErrorBoundary.tsx` — Create error boundary (NEW)
- `client/src/pages/Home.tsx` — Wire Discovery Bar to feed queries

---

## Recommendations

### Immediate Next Steps
1. **Implement Unified Ranking Engine** — This is the foundation for all content discovery
2. **Implement Shorts Routing** — Critical for content organization
3. **Add Tracking Metrics** — Required for dynamic category rotation
4. **Implement Feed Queries** — Featured, Newest, Suggested feeds

### Timeline
- **TIER 1 (Blocking):** 2-3 days
- **TIER 2 (High Priority):** 1-2 days
- **Total:** 3-5 days to production readiness

---

## Conclusion

**OVERALL STATUS: 30% PRODUCTION READY**

The Category Rotation UI, Shorts Bar, and Discovery Bar components are structurally complete and rendering correctly. However, the backend ranking engine, shorts routing logic, and feed queries are not yet implemented. The platform cannot proceed to production without completing TIER 1 items.

**Next Phase:** Implement Unified Ranking Engine + Shorts Routing + Feed Queries

---

**Report Generated:** 2026-02-11 12:57 UTC  
**Checklist Version:** 1.0  
**Status:** COMPLETE (17/56 PASS)
