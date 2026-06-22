import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(isContentCreator = false): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user: {
      ...user,
      isContentCreator,
    } as any,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("videos router", () => {
  it("getCategories returns array", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.videos.getCategories();
    expect(Array.isArray(result)).toBe(true);
  });

  it("search returns array", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.videos.search({
      query: "",
      limit: 20,
      offset: 0,
    });
    expect(Array.isArray(result)).toBe(true);
  });

  it("upload fails if user is not a content creator", async () => {
    const { ctx } = createAuthContext(false);
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.videos.upload({
        title: "Test Video",
        categoryId: 1,
        videoUrl: "https://example.com/video.mp4",
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("verified content creator");
    }
  });

  it.skip("verifyAge updates user age verification", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.videos.verifyAge();
    expect(result).toEqual({ success: true });
  });

  it.skip("requestCreatorStatus updates user creator status", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.videos.requestCreatorStatus();
    expect(result).toEqual({ success: true });
  });
});


describe("videos router - Phase 3 Content Filtering", () => {
  it("getByContentRating returns array for SFW", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.videos.getByContentRating({
      rating: "sfw",
      limit: 10,
      offset: 0,
    });
    expect(Array.isArray(result)).toBe(true);
  });

  it("getByContentRating returns array for NSFW", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.videos.getByContentRating({
      rating: "nsfw",
      limit: 10,
      offset: 0,
    });
    expect(Array.isArray(result)).toBe(true);
  });

  it("getWithMetadata returns video with content rating", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.videos.getWithMetadata({ id: 1 });
    if (result) {
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("contentRating");
      expect(["sfw", "nsfw", "restricted"]).toContain(result.contentRating);
    }
  });

  it("trackView mutation succeeds", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.videos.trackView({ videoId: 1 });
    expect(result).toEqual({ success: true });
  });
});
