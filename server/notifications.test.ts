import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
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
    user: user as any,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("notifications router", () => {
  it("getNotifications returns array", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.notifications.getNotifications({
      limit: 50,
      offset: 0,
    });
    expect(Array.isArray(result)).toBe(true);
  });

  it.skip("getPreferences returns or creates preferences", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.notifications.getPreferences();
    expect(result).toBeDefined();
    expect(result.userId).toBe(ctx.user.id);
    expect(result.inAppToasts).toBe(1);
    expect(result.pushNotifications).toBe(1);
    expect(result.emailNotifications).toBe(1);
  });

  it("updatePreferences updates user preferences", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.notifications.updatePreferences({
      inAppToasts: false,
      emailNotifications: false,
    });
    expect(result).toEqual({ success: true });
  });

  it.skip("markAsRead marks notification as read", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.notifications.markAsRead({
      notificationId: 1,
    });
    expect(result).toEqual({ success: true });
  });

  it.skip("delete removes notification", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.notifications.delete({
      notificationId: 1,
    });
    expect(result).toEqual({ success: true });
  });

  it("create notification requires authorization", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.notifications.create({
        userId: 999, // Different user
        type: "system",
        title: "Test",
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("Unauthorized");
    }
  });

  it("create notification succeeds for own user", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.notifications.create({
      userId: ctx.user.id,
      type: "system",
      title: "Test Notification",
      message: "This is a test",
    });
    expect(result).toEqual({ success: true });
  });
});
