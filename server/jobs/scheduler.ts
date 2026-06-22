/**
 * Scheduled Jobs Manager
 * Manages recurring tasks like expiration checks, notifications, etc.
 */

import { checkAndNotifyExpiringVerifications } from "./verificationExpirationNotifier";

interface ScheduledJob {
  name: string;
  interval: number; // milliseconds
  lastRun: number;
  fn: () => Promise<void>;
}

class JobScheduler {
  private jobs: Map<string, ScheduledJob> = new Map();
  private timers: Map<string, NodeJS.Timeout> = new Map();
  private isRunning = false;

  /**
   * Register a new scheduled job
   */
  registerJob(
    name: string,
    intervalMs: number,
    fn: () => Promise<void>
  ): void {
    this.jobs.set(name, {
      name,
      interval: intervalMs,
      lastRun: 0,
      fn,
    });

    console.log(
      `[JobScheduler] Registered job: ${name} (interval: ${intervalMs}ms)`
    );
  }

  /**
   * Start the scheduler
   */
  start(): void {
    if (this.isRunning) {
      console.warn("[JobScheduler] Scheduler is already running");
      return;
    }

    this.isRunning = true;
    console.log("[JobScheduler] Starting scheduler...");

    // Schedule each job
    this.jobs.forEach((job, jobName) => {
      this.scheduleJob(jobName, job);
    });
  }

  /**
   * Stop the scheduler
   */
  stop(): void {
    if (!this.isRunning) {
      console.warn("[JobScheduler] Scheduler is not running");
      return;
    }

    this.isRunning = false;
    console.log("[JobScheduler] Stopping scheduler...");

    // Clear all timers
    this.timers.forEach((timer, jobName) => {
      clearInterval(timer);
      console.log(`[JobScheduler] Cleared timer for job: ${jobName}`);
    });

    this.timers.clear();
  }

  /**
   * Schedule a single job
   */
  private scheduleJob(jobName: string, job: ScheduledJob): void {
    // Run immediately on first start
    this.executeJob(jobName, job);

    // Then schedule for recurring execution
    const timer = setInterval(() => {
      this.executeJob(jobName, job);
    }, job.interval);

    this.timers.set(jobName, timer);
  }

  /**
   * Execute a job with error handling
   */
  private async executeJob(jobName: string, job: ScheduledJob): Promise<void> {
    try {
      const startTime = Date.now();
      console.log(`[JobScheduler] Starting job: ${jobName}`);

      await job.fn();

      const duration = Date.now() - startTime;
      job.lastRun = Date.now();

      console.log(
        `[JobScheduler] Completed job: ${jobName} (duration: ${duration}ms)`
      );
    } catch (error) {
      console.error(`[JobScheduler] Error in job ${jobName}:`, error);
    }
  }

  /**
   * Get job status
   */
  getStatus(jobName: string): { name: string; lastRun: number } | null {
    const job = this.jobs.get(jobName);
    if (!job) return null;

    return {
      name: job.name,
      lastRun: job.lastRun,
    };
  }

  /**
   * Get all jobs status
   */
  getAllStatus(): Array<{ name: string; lastRun: number }> {
    return Array.from(this.jobs.values()).map((job) => ({
      name: job.name,
      lastRun: job.lastRun,
    }));
  }
}

// Singleton instance
export const jobScheduler = new JobScheduler();

/**
 * Initialize default scheduled jobs
 */
export async function initializeScheduledJobs(): Promise<void> {
  console.log("[JobScheduler] Initializing scheduled jobs...");

  // Register verification expiration check job
  // Runs every 24 hours (86400000 ms)
  jobScheduler.registerJob(
    "verification-expiration-check",
    24 * 60 * 60 * 1000, // 24 hours
    async () => {
      try {
        const result = await checkAndNotifyExpiringVerifications();
        console.log(
          `[VerificationExpirationCheck] Notifications created: ${result?.notificationsCreated || 0}, Updated: ${result?.verificationsUpdated || 0}`
        );
      } catch (error) {
        console.error("[VerificationExpirationCheck] Error:", error);
      }
    }
  );

  // Start the scheduler
  jobScheduler.start();
  console.log("[JobScheduler] Scheduled jobs initialized");
}

/**
 * Shutdown scheduled jobs
 */
export async function shutdownScheduledJobs(): Promise<void> {
  console.log("[JobScheduler] Shutting down scheduled jobs...");
  jobScheduler.stop();
}
