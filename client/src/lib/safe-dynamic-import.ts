/**
 * Safe dynamic import with retry logic and fallback support
 * Prevents module load failures from crashing the OS
 */

export interface SafeDynamicImportOptions {
  retries?: number;
  fallback?: any;
  onError?: (error: Error, context: ImportErrorContext) => void;
  moduleName?: string;
}

export interface ImportErrorContext {
  attempt: number;
  moduleName: string;
  path: string;
}

/**
 * Safely import a module with automatic retry and fallback
 */
export async function safeDynamicImport(
  path: string,
  options: SafeDynamicImportOptions = {}
): Promise<any> {
  const {
    retries = 1,
    fallback = null,
    onError = () => {},
    moduleName = "unknown-module",
  } = options;

  let attempt = 0;
  while (attempt <= retries) {
    try {
      const mod = await import(path);
      if (attempt > 0) {
        console.log(
          `[JackDStrangerOS] Successfully loaded ${moduleName} on attempt ${attempt + 1}`
        );
      }
      return mod;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      console.warn(
        `[JackDStrangerOS] Failed to load ${moduleName} (attempt ${attempt + 1})`,
        error
      );
      onError(error, { attempt, moduleName, path });
      attempt += 1;
    }
  }

  console.warn(
    `[JackDStrangerOS] Falling back for module: ${moduleName} after ${retries + 1} attempts`
  );
  return fallback;
}

/**
 * Create a lazy-loaded component that never crashes
 */
export function createSafeAsyncComponent(
  importFn: () => Promise<{ default: React.ComponentType<any> }>,
  options: SafeDynamicImportOptions = {}
) {
  return async () => {
    const mod = await safeDynamicImport(
      "[dynamic]",
      {
        ...options,
        fallback: { default: () => null },
      }
    );
    return mod;
  };
}
