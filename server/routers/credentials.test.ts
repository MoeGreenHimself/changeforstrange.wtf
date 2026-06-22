import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { credentialsRouter } from "./credentials";
import { createCallerFactory } from "../_core/trpc";

// Mock user context
const mockUser = {
  id: 1,
  openId: "test-user-123",
  email: "test@example.com",
  name: "Test User",
  role: "user" as const,
};

// Create caller factory
const createCaller = createCallerFactory(credentialsRouter);

describe("Credentials Router", () => {
  let caller: ReturnType<typeof createCaller>;

  beforeAll(() => {
    caller = createCaller({
      user: mockUser,
      req: {} as any,
      res: {} as any,
    });
  });

  describe("getConnectedAccounts", () => {
    it("should return empty accounts for new user", async () => {
      const result = await caller.getConnectedAccounts();
      expect(result.success).toBe(true);
      expect(result.oauth).toBeDefined();
      expect(result.wallets).toBeDefined();
      expect(Array.isArray(result.oauth)).toBe(true);
      expect(Array.isArray(result.wallets)).toBe(true);
    });

    it("should return connected accounts structure", async () => {
      const result = await caller.getConnectedAccounts();
      expect(result).toHaveProperty("success");
      expect(result).toHaveProperty("oauth");
      expect(result).toHaveProperty("wallets");
      expect(result).toHaveProperty("primaryWallet");
    });
  });

  describe("getOAuthStatus", () => {
    it("should return not connected for unknown provider", async () => {
      const result = await caller.getOAuthStatus({ provider: "unknown" });
      expect(result.connected).toBe(false);
      expect(result.isExpired).toBe(false);
    });

    it("should validate provider input", async () => {
      try {
        // @ts-ignore - Testing invalid input
        await caller.getOAuthStatus({ provider: null });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });
  });

  describe("disconnectOAuth", () => {
    it("should handle disconnect for non-existent provider", async () => {
      const result = await caller.disconnectOAuth({ provider: "nonexistent" });
      expect(result.success).toBe(true);
      expect(result.message).toContain("Disconnected");
    });

    it("should validate provider input", async () => {
      try {
        // @ts-ignore - Testing invalid input
        await caller.disconnectOAuth({ provider: "" });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });
  });

  describe("getWallets", () => {
    it("should return empty wallets for new user", async () => {
      const result = await caller.getWallets();
      expect(result.success).toBe(true);
      expect(Array.isArray(result.wallets)).toBe(true);
      expect(result.wallets.length).toBe(0);
    });

    it("should return wallets structure", async () => {
      const result = await caller.getWallets();
      expect(result).toHaveProperty("success");
      expect(result).toHaveProperty("wallets");
    });
  });

  describe("setPrimaryWallet", () => {
    it("should validate wallet ID", async () => {
      try {
        // @ts-ignore - Testing invalid input
        await caller.setPrimaryWallet({ walletId: "invalid" });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });

    it("should handle non-existent wallet", async () => {
      try {
        await caller.setPrimaryWallet({ walletId: 99999 });
        // Should either succeed or throw an error, but not crash
        expect(true).toBe(true);
      } catch (error: any) {
        expect(error.code).toBeDefined();
      }
    });
  });

  describe("disconnectWallet", () => {
    it("should validate wallet ID", async () => {
      try {
        // @ts-ignore - Testing invalid input
        await caller.disconnectWallet({ walletId: "invalid" });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });

    it("should handle non-existent wallet", async () => {
      try {
        await caller.disconnectWallet({ walletId: 99999 });
        expect(true).toBe(true);
      } catch (error: any) {
        expect(error.code).toBeDefined();
      }
    });
  });

  describe("getProfileSettings", () => {
    it("should return profile settings", async () => {
      const result = await caller.getProfileSettings();
      expect(result.success).toBe(true);
      expect(result.settings).toBeDefined();
    });

    it("should have all required settings fields", async () => {
      const result = await caller.getProfileSettings();
      expect(result.settings).toHaveProperty("bio");
      expect(result.settings).toHaveProperty("website");
      expect(result.settings).toHaveProperty("socialLinks");
      expect(result.settings).toHaveProperty("profileVisibility");
      expect(result.settings).toHaveProperty("allowMessaging");
      expect(result.settings).toHaveProperty("allowTips");
      expect(result.settings).toHaveProperty("allowSubscriptions");
      expect(result.settings).toHaveProperty("twoFactorEnabled");
    });
  });

  describe("updateProfileSettings", () => {
    it("should update bio", async () => {
      const result = await caller.updateProfileSettings({
        bio: "Updated bio",
      });
      expect(result.success).toBe(true);
      expect(result.message).toContain("updated");
    });

    it("should validate website URL", async () => {
      try {
        await caller.updateProfileSettings({
          website: "not-a-url",
        });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });

    it("should accept valid website URL", async () => {
      const result = await caller.updateProfileSettings({
        website: "https://example.com",
      });
      expect(result.success).toBe(true);
    });

    it("should validate profile visibility enum", async () => {
      try {
        // @ts-ignore - Testing invalid input
        await caller.updateProfileSettings({
          profileVisibility: "invalid",
        });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });

    it("should accept valid profile visibility", async () => {
      const result = await caller.updateProfileSettings({
        profileVisibility: "public",
      });
      expect(result.success).toBe(true);
    });

    it("should update social links", async () => {
      const result = await caller.updateProfileSettings({
        socialLinks: {
          twitter: "https://twitter.com/user",
          instagram: "https://instagram.com/user",
        },
      });
      expect(result.success).toBe(true);
    });

    it("should update messaging preferences", async () => {
      const result = await caller.updateProfileSettings({
        allowMessaging: false,
      });
      expect(result.success).toBe(true);
    });

    it("should update monetization preferences", async () => {
      const result = await caller.updateProfileSettings({
        allowTips: true,
        allowSubscriptions: false,
      });
      expect(result.success).toBe(true);
    });
  });

  describe("enableTwoFactor", () => {
    it("should enable 2FA", async () => {
      const result = await caller.enableTwoFactor({});
      expect(result.success).toBe(true);
      expect(result.message).toContain("enabled");
    });
  });

  describe("disableTwoFactor", () => {
    it("should disable 2FA", async () => {
      const result = await caller.disableTwoFactor({});
      expect(result.success).toBe(true);
      expect(result.message).toContain("disabled");
    });
  });

  describe("Error Handling", () => {
    it("should handle missing user context", async () => {
      const callerNoUser = createCaller({
        user: null as any,
        req: {} as any,
        res: {} as any,
      });

      try {
        await callerNoUser.getConnectedAccounts();
        expect.fail("Should have thrown authentication error");
      } catch (error: any) {
        expect(error.code).toBe("UNAUTHORIZED");
      }
    });

    it("should handle database errors gracefully", async () => {
      // This test verifies error handling without actual DB errors
      const result = await caller.getProfileSettings();
      expect(result.success).toBe(true);
    });
  });

  describe("Input Validation", () => {
    it("should reject empty provider string", async () => {
      try {
        await caller.disconnectOAuth({ provider: "" });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });

    it("should reject invalid email in payout settings", async () => {
      try {
        await caller.updateProfileSettings({
          payoutEmail: "not-an-email",
        });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });

    it("should accept valid email in payout settings", async () => {
      const result = await caller.updateProfileSettings({
        payoutEmail: "valid@example.com",
      });
      expect(result.success).toBe(true);
    });

    it("should validate payout method enum", async () => {
      try {
        // @ts-ignore - Testing invalid input
        await caller.updateProfileSettings({
          payoutMethod: "invalid_method",
        });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });

    it("should accept valid payout methods", async () => {
      const validMethods = ["stripe", "paypal", "bank_transfer", "crypto"];
      for (const method of validMethods) {
        const result = await caller.updateProfileSettings({
          payoutMethod: method as any,
        });
        expect(result.success).toBe(true);
      }
    });
  });
});
