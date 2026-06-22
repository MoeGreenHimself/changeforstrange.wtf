import { describe, it, expect, beforeEach, vi } from "vitest";
import { jobScheduler } from "./scheduler";

describe("Job Scheduler", () => {
  beforeEach(() => {
    // Stop any running jobs before each test
    jobScheduler.stop();
  });

  describe("Job Registration", () => {
    it("should register a new job", () => {
      const mockFn = vi.fn();
      jobScheduler.registerJob("test-job", 1000, mockFn);

      const status = jobScheduler.getStatus("test-job");
      expect(status).not.toBeNull();
      expect(status?.name).toBe("test-job");
    });

    it("should register multiple jobs", () => {
      const mockFn1 = vi.fn();
      const mockFn2 = vi.fn();

      jobScheduler.registerJob("job-1", 1000, mockFn1);
      jobScheduler.registerJob("job-2", 2000, mockFn2);

      const allStatus = jobScheduler.getAllStatus();
      expect(allStatus.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe("Job Execution", () => {
    it("should execute a job immediately on start", async () => {
      const mockFn = vi.fn().mockResolvedValue(undefined);
      jobScheduler.registerJob("immediate-job", 10000, mockFn);

      jobScheduler.start();

      // Wait a bit for the job to execute
      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(mockFn).toHaveBeenCalled();

      jobScheduler.stop();
    });

    it("should handle job errors gracefully", async () => {
      const mockFn = vi.fn().mockRejectedValue(new Error("Test error"));
      jobScheduler.registerJob("error-job", 10000, mockFn);

      jobScheduler.start();

      // Wait a bit for the job to execute
      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(mockFn).toHaveBeenCalled();

      jobScheduler.stop();
    });
  });

  describe("Scheduler Lifecycle", () => {
    it("should start and stop the scheduler", () => {
      const mockFn = vi.fn().mockResolvedValue(undefined);
      jobScheduler.registerJob("lifecycle-job", 1000, mockFn);

      jobScheduler.start();
      expect(jobScheduler.getStatus("lifecycle-job")).not.toBeNull();

      jobScheduler.stop();
      // After stopping, jobs should still be registered but not executing
      expect(jobScheduler.getStatus("lifecycle-job")).not.toBeNull();
    });

    it("should not allow starting twice", () => {
      const mockFn = vi.fn().mockResolvedValue(undefined);
      jobScheduler.registerJob("double-start-job", 1000, mockFn);

      jobScheduler.start();
      jobScheduler.start(); // Should log warning but not crash

      jobScheduler.stop();
    });

    it("should not allow stopping twice", () => {
      const mockFn = vi.fn().mockResolvedValue(undefined);
      jobScheduler.registerJob("double-stop-job", 1000, mockFn);

      jobScheduler.start();
      jobScheduler.stop();
      jobScheduler.stop(); // Should log warning but not crash
    });
  });

  describe("Job Status Tracking", () => {
    it("should track last run time", async () => {
      const mockFn = vi.fn().mockResolvedValue(undefined);
      jobScheduler.registerJob("status-job", 10000, mockFn);

      const statusBefore = jobScheduler.getStatus("status-job");
      expect(statusBefore?.lastRun).toBe(0);

      jobScheduler.start();

      // Wait for job execution
      await new Promise((resolve) => setTimeout(resolve, 100));

      const statusAfter = jobScheduler.getStatus("status-job");
      expect(statusAfter?.lastRun).toBeGreaterThan(0);

      jobScheduler.stop();
    });

    it("should return null for non-existent job", () => {
      const status = jobScheduler.getStatus("non-existent-job");
      expect(status).toBeNull();
    });
  });
});
