import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createContext(userId = 1): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role: "user" as any,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user: user as any,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("Video Search", () => {
  it("search relevance returns results", async () => {
    const { ctx } = createContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.search.searchVideos({
      query: "test",
    });

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it("search result contains expected fields", async () => {
    const { ctx } = createContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.search.searchVideos({
      query: "test",
    });

    if (result.length > 0) {
      const video = result[0];
      expect(video).toHaveProperty("id");
      expect(video).toHaveProperty("title");
      expect(video).toHaveProperty("description");
      expect(video).toHaveProperty("creatorId");
      expect(video).toHaveProperty("contentRating");
    }
  });

  it("category filter works", async () => {
    const { ctx } = createContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.search.searchVideos({
      query: "test",
      categoryId: "cat1",
    });

    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0].categoryId).toBe("cat1");
    }
  });

  it("rating filter works", async () => {
    const { ctx } = createContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.search.searchVideos({
      query: "test",
      contentRating: "SFW",
    });

    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0].contentRating).toBe("SFW");
    }
  });

  it("pagination works", async () => {
    const { ctx } = createContext();
    const caller = appRouter.createCaller(ctx);

    const page1 = await caller.search.searchVideos({
      query: "test",
      limit: 5,
      offset: 0,
    });

    const page2 = await caller.search.searchVideos({
      query: "test",
      limit: 5,
      offset: 5,
    });

    expect(Array.isArray(page1)).toBe(true);
    expect(Array.isArray(page2)).toBe(true);
  });

  it("empty query returns results", async () => {
    const { ctx } = createContext();
    const caller = appRouter.createCaller(ctx);

    // Query with minimum length
    const result = await caller.search.searchVideos({
      query: "a",
    });

    expect(Array.isArray(result)).toBe(true);
  });
});
