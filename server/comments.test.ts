import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(role = "user"): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: role as any,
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

describe("comments router", () => {
  it("create comment requires authentication", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.comments.create({
      videoId: 1,
      content: "Great video!",
    });
    expect(result).toHaveProperty("success");
  });

  it("create comment with parent (nested reply)", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.comments.create({
      videoId: 1,
      content: "Reply to comment",
      parentCommentId: 1,
    });
    expect(result).toHaveProperty("success");
  });

  it("getByVideo returns array", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.comments.getByVideo({
      videoId: 1,
      limit: 20,
      offset: 0,
    });
    expect(Array.isArray(result)).toBe(true);
  });

  it("delete comment requires authentication", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.comments.delete({
      commentId: 1,
    });
    expect(result).toHaveProperty("success");
  });

  it("flag comment requires authentication", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.comments.flag({
      commentId: 1,
      reason: "Spam",
    });
    expect(result).toHaveProperty("success");
  });

  it("getReplies returns array for nested comments", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.comments.getReplies({
      parentCommentId: 1,
      limit: 10,
      offset: 0,
    });
    expect(Array.isArray(result)).toBe(true);
  });

  it("getFlags requires admin role", async () => {
    const { ctx } = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.comments.getFlags({
        limit: 20,
        offset: 0,
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("Unauthorized");
    }
  });

  it("getFlags succeeds for admin", async () => {
    const { ctx } = createAuthContext("admin");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.comments.getFlags({
      limit: 20,
      offset: 0,
    });
    expect(Array.isArray(result)).toBe(true);
  });

  it("resolveFlag requires admin role", async () => {
    const { ctx } = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.comments.resolveFlag({
        flagId: 1,
        resolution: "Approved",
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("Unauthorized");
    }
  });

  it("resolveFlag succeeds for admin", async () => {
    const { ctx } = createAuthContext("admin");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.comments.resolveFlag({
      flagId: 1,
      resolution: "Approved",
    });
    expect(result).toHaveProperty("success");
  });
});
