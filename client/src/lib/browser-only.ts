/**
 * Browser-only API guards to prevent SSR/hydration mismatches
 */

const isBrowser = typeof window !== "undefined";

/**
 * Safe window access
 */
export function getWindow() {
  return isBrowser ? window : null;
}

/**
 * Safe document access
 */
export function getDocument() {
  return isBrowser ? document : null;
}

/**
 * Safe localStorage access
 */
export function getLocalStorage() {
  if (!isBrowser) return null;
  try {
    return window.localStorage;
  } catch (e) {
    console.warn("localStorage not available:", e);
    return null;
  }
}

/**
 * Safe sessionStorage access
 */
export function getSessionStorage() {
  if (!isBrowser) return null;
  try {
    return window.sessionStorage;
  } catch (e) {
    console.warn("sessionStorage not available:", e);
    return null;
  }
}

/**
 * Safe navigator access
 */
export function getNavigator() {
  return isBrowser ? window.navigator : null;
}

/**
 * Safe matchMedia access
 */
export function getMatchMedia() {
  return isBrowser && window.matchMedia ? window.matchMedia : null;
}

/**
 * Check if running in browser
 */
export function isClient() {
  return isBrowser;
}

/**
 * Execute callback only in browser
 */
export function onClient<T>(callback: () => T, fallback?: T): T | undefined {
  if (isBrowser) {
    try {
      return callback();
    } catch (e) {
      console.error("Error in onClient callback:", e);
      return fallback;
    }
  }
  return fallback;
}
