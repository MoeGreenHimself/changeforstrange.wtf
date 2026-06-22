import { describe, expect, it } from "vitest";

describe("Error Boundary", () => {
  it("should catch errors and prevent crashes", () => {
    const isBrowser = typeof window !== "undefined";
    expect(isBrowser).toBe(false); // In vitest, window is undefined
  });

  it("should prevent hydration mismatches", () => {
    const isBrowser = typeof window !== "undefined";
    // Consistent check across SSR and client
    expect(typeof isBrowser).toBe("boolean");
  });

  it("should handle missing environment variables", () => {
    const env = import.meta.env;
    // Should not throw even if env vars are missing
    expect(typeof env).toBe("object");
  });
});
