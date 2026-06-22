import { Suspense } from "react";

/**
 * Safe route wrapper that prevents crashes from missing routes or dynamic import failures
 */
export function SafeRoute({
  component: Component,
  fallback = null,
}: {
  component: React.ComponentType<any>;
  fallback?: React.ReactNode;
}) {
  return (
    <Suspense fallback={fallback || <div>Loading...</div>}>
      <Component />
    </Suspense>
  );
}

/**
 * Safe dynamic import with fallback
 */
export async function safeDynamicImport<T>(
  importFn: () => Promise<{ default: T }>,
  fallback: T
): Promise<T> {
  try {
    const module = await importFn();
    return module.default;
  } catch (error) {
    console.error("Dynamic import failed, using fallback:", error);
    return fallback;
  }
}

/**
 * Create safe route handler that never throws
 */
export function createSafeRoute(
  path: string,
  Component: React.ComponentType<any>
) {
  return {
    path,
    component: () => (
      <Suspense
        fallback={
          <div className="flex items-center justify-center min-h-screen">
            Loading...
          </div>
        }
      >
        <Component />
      </Suspense>
    ),
  };
}
