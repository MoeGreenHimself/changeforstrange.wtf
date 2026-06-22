import { describe, expect, it } from "vitest";
import {
  isClient,
  onClient,
  getWindow,
  getDocument,
  getLocalStorage,
  getSessionStorage,
} from "@/lib/browser-only";

describe("Browser-Only API Guards", () => {
  it("should detect non-browser environment", () => {
    expect(isClient()).toBe(false); // In vitest, window is undefined
  });

  it("should return null for window in non-browser", () => {
    expect(getWindow()).toBeNull();
  });

  it("should return null for document in non-browser", () => {
    expect(getDocument()).toBeNull();
  });

  it("should return null for localStorage in non-browser", () => {
    expect(getLocalStorage()).toBeNull();
  });

  it("should return null for sessionStorage in non-browser", () => {
    expect(getSessionStorage()).toBeNull();
  });

  it("should handle onClient callback safely", () => {
    const result = onClient(
      () => {
        throw new Error("This should not crash");
      },
      "fallback"
    );

    expect(result).toBe("fallback");
  });

  it("should return fallback when not in client", () => {
    const result = onClient(() => "client-value", "fallback");
    expect(result).toBe("fallback");
  });
});
