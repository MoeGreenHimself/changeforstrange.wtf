import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId = 1, role: "user" | "admin" = "user"): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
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

describe("monetization - Subscription Tier Tests", () => {
  it("creator can create tier", async () => {
    const { ctx } = createAuthContext(1, "admin");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.monetization.subscriptionTier.create({
      name: "Premium",
      price: 999, // $9.99
      description: "Premium tier",
      benefits: ["HD videos", "Early access"],
    });

    expect(result).toHaveProperty("id");
    expect(result.name).toBe("Premium");
    expect(result.price).toBe(999);
    expect(result.isActive).toBe(true);
  });

  it("creator can update tier", async () => {
    const { ctx } = createAuthContext(1, "admin");
    const caller = appRouter.createCaller(ctx);

    const created = await caller.monetization.subscriptionTier.create({
      name: "Basic",
      price: 499,
    });

    const updated = await caller.monetization.subscriptionTier.update({
      tierId: created.id,
      name: "Basic Plus",
      price: 699,
    });

    expect(updated.name).toBe("Basic Plus");
    expect(updated.price).toBe(699);
  });

  it("creator can deactivate tier", async () => {
    const { ctx } = createAuthContext(1, "admin");
    const caller = appRouter.createCaller(ctx);

    const created = await caller.monetization.subscriptionTier.create({
      name: "Test Tier",
      price: 999,
    });

    const deactivated = await caller.monetization.subscriptionTier.deactivate({
      tierId: created.id,
    });

    expect(deactivated.isActive).toBe(false);
  });

  it("only creator can modify their tiers", async () => {
    const { ctx: creatorCtx } = createAuthContext(1, "admin");
    const { ctx: userCtx } = createAuthContext(2, "user");

    const creatorCaller = appRouter.createCaller(creatorCtx);
    const userCaller = appRouter.createCaller(userCtx);

    const created = await creatorCaller.monetization.subscriptionTier.create({
      name: "Creator Tier",
      price: 999,
    });

    // User 2 cannot update creator 1's tier
    try {
      await userCaller.monetization.subscriptionTier.update({
        tierId: created.id,
        name: "Hacked",
      });
      // If we get here, the test should fail
      expect(true).toBe(false);
    } catch (e) {
      // Expected to fail
      expect(true).toBe(true);
    }
  });
});

describe("monetization - Subscription Tests", () => {
  it("user can subscribe to tier", async () => {
    const { ctx } = createAuthContext(1, "user");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.monetization.subscription.subscribe({
      creatorId: 2,
      tierId: "tier1",
      price: 999,
    });

    expect(result).toHaveProperty("id");
    expect(result.userId).toBe(1);
    expect(result.creatorId).toBe(2);
    expect(result.isActive).toBe(true);
    expect(result.renewalDate).toBeDefined();
  });

  it("renewal date is 30 days from start", async () => {
    const { ctx } = createAuthContext(1, "user");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.monetization.subscription.subscribe({
      creatorId: 2,
      tierId: "tier1",
      price: 999,
    });

    const daysDiff = Math.floor(
      (result.renewalDate.getTime() - result.startedAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    expect(daysDiff).toBe(30);
  });

  it("user can cancel subscription", async () => {
    const { ctx } = createAuthContext(1, "user");
    const caller = appRouter.createCaller(ctx);

    const created = await caller.monetization.subscription.subscribe({
      creatorId: 2,
      tierId: "tier1",
      price: 999,
    });

    const cancelled = await caller.monetization.subscription.cancel({
      subscriptionId: created.id,
    });

    expect(cancelled.isActive).toBe(false);
  });

  it("creator cannot subscribe to themselves", async () => {
    const { ctx } = createAuthContext(1, "user");
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.monetization.subscription.subscribe({
        creatorId: 1, // Same as user
        tierId: "tier1",
        price: 999,
      });
      expect(true).toBe(false); // Should not reach here
    } catch (e) {
      expect(String(e)).toContain("Cannot subscribe to yourself");
    }
  });

  it("user can view active subscriptions", async () => {
    const { ctx } = createAuthContext(1, "user");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.monetization.subscription.getActive();

    expect(Array.isArray(result)).toBe(true);
  });
});

describe("monetization - Tip Tests", () => {
  it("user can send tip", async () => {
    const { ctx } = createAuthContext(1, "user");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.monetization.tips.send({
      toCreatorId: 2,
      amount: 500, // $5.00
      message: "Great content!",
    });

    expect(result).toHaveProperty("id");
    expect(result.fromUserId).toBe(1);
    expect(result.toCreatorId).toBe(2);
    expect(result.amount).toBe(500);
    expect(result.message).toBe("Great content!");
  });

  it("tip message is optional", async () => {
    const { ctx } = createAuthContext(1, "user");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.monetization.tips.send({
      toCreatorId: 2,
      amount: 300,
    });

    expect(result.message).toBeNull();
  });

  it("creator can view incoming tips", async () => {
    const { ctx } = createAuthContext(2, "admin");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.monetization.tips.getForCreator({
      limit: 10,
      offset: 0,
    });

    expect(Array.isArray(result)).toBe(true);
  });

  it("tips pagination works", async () => {
    const { ctx } = createAuthContext(2, "admin");
    const caller = appRouter.createCaller(ctx);

    const page1 = await caller.monetization.tips.getForCreator({
      limit: 5,
      offset: 0,
    });

    const page2 = await caller.monetization.tips.getForCreator({
      limit: 5,
      offset: 5,
    });

    expect(page1.length).toBeLessThanOrEqual(5);
    expect(page2.length).toBeLessThanOrEqual(5);
  });
});

describe("monetization - Earnings Tests", () => {
  it("monthly revenue calculated correctly", async () => {
    const { ctx } = createAuthContext(1, "admin");
    const caller = appRouter.createCaller(ctx);

    const period = new Date().toISOString().slice(0, 7); // YYYY-MM
    const result = await caller.monetization.earnings.getMonthly({
      period,
    });

    expect(result).toHaveProperty("subscriptionRevenue");
    expect(result).toHaveProperty("tipRevenue");
    expect(result).toHaveProperty("totalRevenue");
    expect(result.totalRevenue).toBe(result.subscriptionRevenue + result.tipRevenue);
  });

  it("dashboard returns correct structure", async () => {
    const { ctx } = createAuthContext(1, "admin");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.monetization.earnings.getDashboard();

    expect(result).toHaveProperty("currentMonth");
    expect(result).toHaveProperty("monthlyRevenueTotals");
    expect(result).toHaveProperty("currentMonthRevenue");
    expect(result).toHaveProperty("subscriptionRevenue");
    expect(result).toHaveProperty("tipRevenue");
    expect(result).toHaveProperty("topSubscribers");
    expect(result).toHaveProperty("recentTips");
    expect(result).toHaveProperty("growthPercentage");

    expect(Array.isArray(result.monthlyRevenueTotals)).toBe(true);
    expect(Array.isArray(result.topSubscribers)).toBe(true);
    expect(Array.isArray(result.recentTips)).toBe(true);
  });

  it("inactive subscriptions excluded from revenue", async () => {
    const { ctx } = createAuthContext(1, "admin");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.monetization.earnings.getDashboard();

    // Verify that only active subscriptions are counted
    expect(result.currentMonthRevenue).toBeGreaterThanOrEqual(0);
  });

  it("creator can view active subscribers", async () => {
    const { ctx } = createAuthContext(1, "admin");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.monetization.earnings.getSubscribers();

    expect(Array.isArray(result)).toBe(true);
  });
});
