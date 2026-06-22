import { describe, expect, it, beforeEach } from "vitest";
import { getModuleRegistry } from "@/lib/module-registry";
import { getTelemetrySummary, logModuleLoad, clearTelemetry } from "@/lib/runtime-telemetry";
import { getPersonaProfile } from "@/contexts/PersonaContext";

describe("Phase 10: Adaptive Intelligence & Modular Expansion", () => {
  beforeEach(() => {
    clearTelemetry();
  });

  describe("Module Registry", () => {
    it("should register a module", () => {
      const registry = getModuleRegistry();
      registry.registerModule({
        name: "test-module",
        version: "1.0.0",
        enabled: true,
      });

      const module = registry.getModule("test-module");
      expect(module).toBeDefined();
      expect(module?.name).toBe("test-module");
    });

    it("should prevent duplicate module registration", () => {
      const registry = getModuleRegistry();
      registry.registerModule({
        name: "duplicate-test",
        version: "1.0.0",
        enabled: true,
      });

      registry.registerModule({
        name: "duplicate-test",
        version: "2.0.0",
        enabled: true,
      });

      const module = registry.getModule("duplicate-test");
      expect(module?.version).toBe("1.0.0");
    });

    it("should enable/disable modules dynamically", () => {
      const registry = getModuleRegistry();
      registry.registerModule({
        name: "toggle-test",
        version: "1.0.0",
        enabled: true,
      });

      registry.setModuleEnabled("toggle-test", false);
      const module = registry.getModule("toggle-test");
      expect(module?.enabled).toBe(false);
    });

    it("should track loaded modules", async () => {
      const registry = getModuleRegistry();
      registry.registerModule({
        name: "load-test",
        version: "1.0.0",
        enabled: true,
      });

      await registry.loadModule("load-test");
      const loaded = registry.getLoadedModules();
      expect(loaded).toContain("load-test");
    });

    it("should handle module load failures gracefully", async () => {
      const registry = getModuleRegistry();
      registry.registerModule({
        name: "fail-test",
        version: "1.0.0",
        enabled: true,
        onLoad: async () => {
          throw new Error("Load failed");
        },
      });

      const result = await registry.loadModule("fail-test");
      expect(result).toBe(false);
      expect(registry.getFailedModules()).toContain("fail-test");
    });
  });

  describe("Runtime Telemetry", () => {
    it("should log module load events", () => {
      logModuleLoad("test-module", true);
      const summary = getTelemetrySummary();
      expect(summary["module_load"]).toBe(1);
    });

    it("should track multiple events", () => {
      logModuleLoad("module-1", true);
      logModuleLoad("module-2", false);
      const summary = getTelemetrySummary();
      expect(summary["module_load"]).toBe(2);
    });

    it("should never crash on telemetry errors", () => {
      expect(() => {
        logModuleLoad("test", true);
        logModuleLoad("test2", false);
      }).not.toThrow();
    });
  });

  describe("Persona Adaptation", () => {
    it("should provide Jack persona profile", () => {
      const profile = getPersonaProfile("Jack");
      expect(profile.tone).toBe("dry");
      expect(profile.errorFlavor).toContain("anomaly");
    });

    it("should provide Stranger persona profile", () => {
      const profile = getPersonaProfile("Stranger");
      expect(profile.tone).toBe("weird");
      expect(profile.errorFlavor).toContain("Reality");
    });

    it("should fallback to Default persona", () => {
      const profile = getPersonaProfile("NonExistent");
      expect(profile.tone).toBe("professional");
    });

    it("should have consistent persona profiles", () => {
      const jack = getPersonaProfile("Jack");
      const stranger = getPersonaProfile("Stranger");
      expect(jack.errorFlavor).toBeDefined();
      expect(stranger.errorFlavor).toBeDefined();
    });
  });

  describe("Safe Dynamic Import", () => {
    it("should handle import failures gracefully", async () => {
      const { safeDynamicImport } = await import("@/lib/safe-dynamic-import");
      const result = await safeDynamicImport("/nonexistent/module.js", {
        fallback: { default: () => null },
        retries: 0,
      });

      expect(result).toBeDefined();
    });
  });
});
