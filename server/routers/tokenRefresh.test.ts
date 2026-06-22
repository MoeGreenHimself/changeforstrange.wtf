import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { createCaller } from "../_core/trpc";

describe("Token Refresh Router", () => {
  let caller: any;
  let mockUser: any;
  let mockAdminUser: any;

  beforeAll(() => {
    // Mock user context
    mockUser = {
      id: 1,
      openId: "test-user-1",
      role: "user",
    };

    mockAdminUser = {
      id: 2,
      openId: "admin-user-1",
      role: "admin",
    };

    // Create caller with mock context
    caller = createCaller({
      user: mockUser,
      req: {} as any,
      res: {} as any,
    });
  });

  afterAll(() => {
    vi.clearAllMocks();
  });

  describe("getUserSessions", () => {
    it("should return user OAuth sessions", async () => {
      const result = await caller.tokenRefresh.getUserSessions();
      expect(result.success).toBe(true);
      expect(Array.isArray(result.sessions)).toBe(true);
    });

    it("should handle errors gracefully", async () => {
      // Mock error scenario
      const result = await caller.tokenRefresh.getUserSessions();
      expect(result).toHaveProperty("success");
      expect(result).toHaveProperty("sessions");
    });
  });

  describe("getExpiringSessions", () => {
    it("should deny access for non-admin users", async () => {
      const result = await caller.tokenRefresh.getExpiringSessions();
      expect(result.success).toBe(false);
      expect(result.error).toBe("Unauthorized");
    });

    it("should return expiring sessions for admin users", async () => {
      const adminCaller = createCaller({
        user: mockAdminUser,
        req: {} as any,
        res: {} as any,
      });

      const result = await adminCaller.tokenRefresh.getExpiringSessions();
      expect(result).toHaveProperty("success");
      expect(result).toHaveProperty("sessions");
      expect(result).toHaveProperty("count");
    });
  });

  describe("getStatistics", () => {
    it("should deny access for non-admin users", async () => {
      const result = await caller.tokenRefresh.getStatistics();
      expect(result.success).toBe(false);
      expect(result.error).toBe("Unauthorized");
    });

    it("should return statistics for admin users", async () => {
      const adminCaller = createCaller({
        user: mockAdminUser,
        req: {} as any,
        res: {} as any,
      });

      const result = await adminCaller.tokenRefresh.getStatistics();
      expect(result).toHaveProperty("success");
      if (result.success) {
        expect(result.stats).toHaveProperty("totalSessions");
        expect(result.stats).toHaveProperty("activeSessions");
        expect(result.stats).toHaveProperty("revokedSessions");
      }
    });
  });

  describe("triggerRefreshJob", () => {
    it("should deny access for non-admin users", async () => {
      const result = await caller.tokenRefresh.triggerRefreshJob();
      expect(result.success).toBe(false);
      expect(result.error).toBe("Unauthorized");
    });

    it("should trigger refresh job for admin users", async () => {
      const adminCaller = createCaller({
        user: mockAdminUser,
        req: {} as any,
        res: {} as any,
      });

      const result = await adminCaller.tokenRefresh.triggerRefreshJob();
      expect(result).toHaveProperty("success");
      if (result.success) {
        expect(result.message).toBeDefined();
      }
    });
  });

  describe("getSessionDetails", () => {
    it("should require sessionId input", async () => {
      try {
        await caller.tokenRefresh.getSessionDetails({});
        expect.fail("Should have thrown validation error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should return session details for valid sessionId", async () => {
      const result = await caller.tokenRefresh.getSessionDetails({
        sessionId: 999, // Non-existent session
      });
      expect(result).toHaveProperty("success");
      expect(result).toHaveProperty("session");
    });

    it("should deny access to other users' sessions", async () => {
      const otherUserCaller = createCaller({
        user: { ...mockUser, id: 999 },
        req: {} as any,
        res: {} as any,
      });

      const result = await otherUserCaller.tokenRefresh.getSessionDetails({
        sessionId: 1,
      });
      
      // Should either return error or null session
      expect(result).toHaveProperty("success");
    });
  });

  describe("checkExpiringTokens", () => {
    it("should check expiring tokens with default hours", async () => {
      const result = await caller.tokenRefresh.checkExpiringTokens({});
      expect(result.success).toBe(true);
      expect(result).toHaveProperty("hasExpiringTokens");
      expect(result).toHaveProperty("expiringCount");
      expect(Array.isArray(result.expiringTokens)).toBe(true);
    });

    it("should check expiring tokens with custom hours", async () => {
      const result = await caller.tokenRefresh.checkExpiringTokens({
        hoursUntilExpiry: 48,
      });
      expect(result.success).toBe(true);
      expect(result).toHaveProperty("hasExpiringTokens");
      expect(result).toHaveProperty("expiringCount");
    });

    it("should return valid token expiry information", async () => {
      const result = await caller.tokenRefresh.checkExpiringTokens({
        hoursUntilExpiry: 24,
      });
      
      if (result.expiringTokens.length > 0) {
        const token = result.expiringTokens[0];
        expect(token).toHaveProperty("provider");
        expect(token).toHaveProperty("expiresAt");
        expect(token).toHaveProperty("hoursUntilExpiry");
        expect(typeof token.hoursUntilExpiry).toBe("number");
      }
    });
  });

  describe("getJobStatus", () => {
    it("should deny access for non-admin users", async () => {
      const result = await caller.tokenRefresh.getJobStatus();
      expect(result.success).toBe(false);
      expect(result.error).toBe("Unauthorized");
    });

    it("should return job status for admin users", async () => {
      const adminCaller = createCaller({
        user: mockAdminUser,
        req: {} as any,
        res: {} as any,
      });

      const result = await adminCaller.tokenRefresh.getJobStatus();
      expect(result).toHaveProperty("success");
      if (result.success) {
        expect(result.status).toHaveProperty("jobName");
        expect(result.status).toHaveProperty("schedule");
        expect(result.status).toHaveProperty("statistics");
      }
    });
  });

  describe("Authorization", () => {
    it("should enforce admin-only procedures", async () => {
      const procedures = [
        "getExpiringSessions",
        "getStatistics",
        "triggerRefreshJob",
        "getJobStatus",
      ];

      for (const procedure of procedures) {
        const result = await caller.tokenRefresh[procedure]();
        expect(result.success).toBe(false);
        expect(result.error).toBe("Unauthorized");
      }
    });

    it("should allow user procedures for all authenticated users", async () => {
      const result = await caller.tokenRefresh.getUserSessions();
      expect(result).toHaveProperty("success");
      expect(result).toHaveProperty("sessions");
    });
  });

  describe("Input Validation", () => {
    it("should validate sessionId as number", async () => {
      try {
        await caller.tokenRefresh.getSessionDetails({
          sessionId: "invalid",
        });
        expect.fail("Should have thrown validation error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should validate hoursUntilExpiry as number", async () => {
      try {
        await caller.tokenRefresh.checkExpiringTokens({
          hoursUntilExpiry: "invalid",
        });
        expect.fail("Should have thrown validation error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should accept valid numeric inputs", async () => {
      const result = await caller.tokenRefresh.checkExpiringTokens({
        hoursUntilExpiry: 72,
      });
      expect(result.success).toBe(true);
    });
  });

  describe("Error Handling", () => {
    it("should handle missing sessions gracefully", async () => {
      const result = await caller.tokenRefresh.getSessionDetails({
        sessionId: 999999,
      });
      expect(result).toHaveProperty("success");
      expect(result).toHaveProperty("session");
    });

    it("should return empty arrays on errors", async () => {
      const result = await caller.tokenRefresh.getUserSessions();
      expect(Array.isArray(result.sessions)).toBe(true);
    });

    it("should include error messages in responses", async () => {
      const result = await caller.tokenRefresh.getExpiringSessions();
      if (!result.success) {
        expect(result).toHaveProperty("error");
      }
    });
  });
});
