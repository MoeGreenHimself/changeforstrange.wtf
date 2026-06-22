/**
 * Sandbox-safe runtime telemetry
 * Logs internal events without sending data externally
 * Never requires network access or external services
 */

export interface RuntimeEvent {
  type: string;
  payload: Record<string, any>;
  timestamp: number;
}

class RuntimeTelemetry {
  private events: RuntimeEvent[] = [];
  private maxEvents = 500; // Prevent unbounded memory growth

  /**
   * Log a runtime event
   */
  logEvent(type: string, payload: Record<string, any> = {}): void {
    try {
      const event: RuntimeEvent = {
        type,
        payload,
        timestamp: Date.now(),
      };

      this.events.push(event);

      // Keep only recent events
      if (this.events.length > this.maxEvents) {
        this.events = this.events.slice(-this.maxEvents);
      }

      // Log to console in development
      if (process.env.NODE_ENV === "development") {
        console.debug(`[RuntimeTelemetry] ${type}`, payload);
      }
    } catch (error) {
      // Never crash on telemetry
      console.error("Telemetry logging failed:", error);
    }
  }

  /**
   * Get all recorded events
   */
  getEvents(): RuntimeEvent[] {
    return [...this.events];
  }

  /**
   * Get events by type
   */
  getEventsByType(type: string): RuntimeEvent[] {
    return this.events.filter((e) => e.type === type);
  }

  /**
   * Clear all events
   */
  clear(): void {
    this.events = [];
  }

  /**
   * Get event summary (for debugging)
   */
  getSummary(): Record<string, number> {
    const summary: Record<string, number> = {};
    for (const event of this.events) {
      summary[event.type] = (summary[event.type] ?? 0) + 1;
    }
    return summary;
  }
}

// Singleton instance
const telemetry = new RuntimeTelemetry();

/**
 * Log module load event
 */
export function logModuleLoad(moduleName: string, success: boolean): void {
  telemetry.logEvent("module_load", { moduleName, success });
}

/**
 * Log route navigation
 */
export function logNavigation(route: string): void {
  telemetry.logEvent("navigation", { route });
}

/**
 * Log error boundary trigger
 */
export function logErrorBoundary(error: Error, componentStack?: string): void {
  telemetry.logEvent("error_boundary", {
    message: error.message,
    stack: error.stack,
    componentStack,
  });
}

/**
 * Log hydration mismatch
 */
export function logHydrationMismatch(details: string): void {
  telemetry.logEvent("hydration_mismatch", { details });
}

/**
 * Log SSR inconsistency
 */
export function logSSRInconsistency(details: string): void {
  telemetry.logEvent("ssr_inconsistency", { details });
}

/**
 * Log performance metric
 */
export function logPerformance(metric: string, duration: number): void {
  telemetry.logEvent("performance", { metric, duration });
}

/**
 * Get all telemetry events
 */
export function getTelemetryEvents(): RuntimeEvent[] {
  return telemetry.getEvents();
}

/**
 * Get telemetry summary
 */
export function getTelemetrySummary(): Record<string, number> {
  return telemetry.getSummary();
}

/**
 * Clear telemetry (for testing or cleanup)
 */
export function clearTelemetry(): void {
  telemetry.clear();
}
