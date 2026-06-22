import React, { createContext, useContext, useState, useCallback, useMemo, ReactNode } from "react";

export interface RuntimeMetrics {
  navigationCount: number;
  errorBoundaryTriggers: number;
  moduleLoadFailures: number;
  hydrationMismatches: number;
  lastNavigation?: string;
  lastError?: Error;
}

export interface RuntimeContextType {
  metrics: RuntimeMetrics;
  recordNavigation: (route: string) => void;
  recordError: (error: Error) => void;
  recordModuleFailure: (moduleName: string) => void;
  recordHydrationMismatch: () => void;
  getMetrics: () => RuntimeMetrics;
  isSSR: boolean;
  environment: "ssr" | "client";
}

const RuntimeContext = createContext<RuntimeContextType | null>(null);

const isBrowser = typeof window !== "undefined";

interface RuntimeProviderProps {
  children: ReactNode;
}

/**
 * Runtime context provider for tracking OS state and metrics
 * Never blocks rendering, SSR-safe, hydration-safe
 */
export function RuntimeProvider({ children }: RuntimeProviderProps) {
  const [metrics, setMetrics] = useState<RuntimeMetrics>({
    navigationCount: 0,
    errorBoundaryTriggers: 0,
    moduleLoadFailures: 0,
    hydrationMismatches: 0,
  });

  const recordNavigation = useCallback((route: string) => {
    setMetrics((prev) => ({
      ...prev,
      navigationCount: prev.navigationCount + 1,
      lastNavigation: route,
    }));
  }, []);

  const recordError = useCallback((error: Error) => {
    setMetrics((prev) => ({
      ...prev,
      errorBoundaryTriggers: prev.errorBoundaryTriggers + 1,
      lastError: error,
    }));
  }, []);

  const recordModuleFailure = useCallback((moduleName: string) => {
    setMetrics((prev) => ({
      ...prev,
      moduleLoadFailures: prev.moduleLoadFailures + 1,
    }));
  }, []);

  const recordHydrationMismatch = useCallback(() => {
    setMetrics((prev) => ({
      ...prev,
      hydrationMismatches: prev.hydrationMismatches + 1,
    }));
  }, []);

  const getMetrics = useCallback(() => ({ ...metrics }), [metrics]);

  const value: RuntimeContextType = useMemo(
    () => ({
      metrics,
      recordNavigation,
      recordError,
      recordModuleFailure,
      recordHydrationMismatch,
      getMetrics,
      isSSR: !isBrowser,
      environment: isBrowser ? "client" : "ssr",
    }),
    [metrics, recordNavigation, recordError, recordModuleFailure, recordHydrationMismatch, getMetrics]
  );

  return (
    <RuntimeContext.Provider value={value}>
      {children}
    </RuntimeContext.Provider>
  );
}

/**
 * Hook to access runtime context
 */
export function useRuntime(): RuntimeContextType {
  const context = useContext(RuntimeContext);
  if (!context) {
    return {
      metrics: {
        navigationCount: 0,
        errorBoundaryTriggers: 0,
        moduleLoadFailures: 0,
        hydrationMismatches: 0,
      },
      recordNavigation: () => {},
      recordError: () => {},
      recordModuleFailure: () => {},
      recordHydrationMismatch: () => {},
      getMetrics: () => ({
        navigationCount: 0,
        errorBoundaryTriggers: 0,
        moduleLoadFailures: 0,
        hydrationMismatches: 0,
      }),
      isSSR: !isBrowser,
      environment: isBrowser ? "client" : "ssr",
    };
  }
  return context;
}
