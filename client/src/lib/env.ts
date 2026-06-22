/**
 * Safe environment variable access with fallbacks
 * Prevents crashes from missing VITE_* variables
 */

const isBrowser = typeof window !== "undefined";

export const env = {
  // OAuth
  OAUTH_PORTAL_URL: import.meta.env.VITE_OAUTH_PORTAL_URL || "https://oauth.manus.im",
  APP_ID: import.meta.env.VITE_APP_ID || "unknown",
  
  // Analytics
  ANALYTICS_ENDPOINT: import.meta.env.VITE_ANALYTICS_ENDPOINT || "",
  ANALYTICS_WEBSITE_ID: import.meta.env.VITE_ANALYTICS_WEBSITE_ID || "",
  
  // App metadata
  APP_TITLE: import.meta.env.VITE_APP_TITLE || "Jack D. Stranger Presents: Change for Strange",
  APP_LOGO: import.meta.env.VITE_APP_LOGO || "/logo.svg",
  
  // API
  FRONTEND_FORGE_API_URL: import.meta.env.VITE_FRONTEND_FORGE_API_URL || "/api",
  FRONTEND_FORGE_API_KEY: import.meta.env.VITE_FRONTEND_FORGE_API_KEY || "",
};

/**
 * Log missing environment variables in development
 */
export function validateEnv() {
  if (process.env.NODE_ENV === "development" && isBrowser) {
    const missing: string[] = [];
    
    if (!import.meta.env.VITE_OAUTH_PORTAL_URL) missing.push("VITE_OAUTH_PORTAL_URL");
    if (!import.meta.env.VITE_APP_ID) missing.push("VITE_APP_ID");
    
    if (missing.length > 0) {
      console.warn("[Env] Missing variables:", missing);
    }
  }
}
