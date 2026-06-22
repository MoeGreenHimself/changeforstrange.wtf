import { describe, expect, it } from "vitest";
import { env } from "@/lib/env";

describe("Environment Variable Resilience", () => {
  it("should have default values for all env vars", () => {
    expect(env.APP_TITLE).toBeDefined();
    expect(typeof env.APP_TITLE).toBe("string");
  });

  it("should have fallback for OAUTH_PORTAL_URL", () => {
    expect(env.OAUTH_PORTAL_URL).toBeDefined();
    expect(typeof env.OAUTH_PORTAL_URL).toBe("string");
  });

  it("should have fallback for APP_ID", () => {
    expect(env.APP_ID).toBeDefined();
    expect(typeof env.APP_ID).toBe("string");
  });

  it("should have fallback for APP_LOGO", () => {
    expect(env.APP_LOGO).toBeDefined();
    expect(typeof env.APP_LOGO).toBe("string");
  });

  it("should have fallback for ANALYTICS_ENDPOINT", () => {
    expect(env.ANALYTICS_ENDPOINT).toBeDefined();
    expect(typeof env.ANALYTICS_ENDPOINT).toBe("string");
  });

  it("should have fallback for API URLs", () => {
    expect(env.FRONTEND_FORGE_API_URL).toBeDefined();
    expect(typeof env.FRONTEND_FORGE_API_URL).toBe("string");
  });

  it("should never crash from missing env vars", () => {
    expect(() => {
      // Accessing all env vars should not throw
      Object.values(env).forEach((v) => {
        expect(typeof v).toBe("string");
      });
    }).not.toThrow();
  });
});
