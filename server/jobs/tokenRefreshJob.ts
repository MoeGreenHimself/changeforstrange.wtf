import * as cron from "node-cron";
import {
  getExpiringOAuthSessions,
  getRefreshTokenFromCredentials,
  updateOAuthToken,
  incrementRefreshAttempt,
  revokeOAuthSession,
  getRefreshStatistics,
  refreshGoogleToken,
  refreshGitHubToken,
  refreshStripeToken,
  refreshTwitterToken,
  refreshDiscordToken,
} from "../db/tokenRefresh";

interface TokenRefreshResult {
  sessionId: number;
  provider: string;
  success: boolean;
  error?: string;
  newExpiresAt?: string;
}

/**
 * Refresh token for a specific provider
 */
async function refreshTokenForProvider(
  provider: string,
  refreshToken: string,
  clientId: string,
  clientSecret: string
): Promise<{
  accessToken: string;
  expiresIn: number;
  refreshToken?: string;
} | null> {
  switch (provider) {
    case "google":
      return await refreshGoogleToken(refreshToken, clientId, clientSecret);
    case "github":
      return await refreshGitHubToken(refreshToken, clientId, clientSecret);
    case "stripe":
      return await refreshStripeToken(refreshToken, clientId, clientSecret);
    case "twitter":
      return await refreshTwitterToken(refreshToken, clientId, clientSecret);
    case "discord":
      return await refreshDiscordToken(refreshToken, clientId, clientSecret);
    default:
      console.warn(`Unknown OAuth provider: ${provider}`);
      return null;
  }
}

/**
 * Process a single OAuth session refresh
 */
async function processSessionRefresh(session: any): Promise<TokenRefreshResult> {
  const result: TokenRefreshResult = {
    sessionId: session.id,
    provider: session.provider,
    success: false,
  };

  try {
    // Get refresh token from credential store
    const credentials = await getRefreshTokenFromCredentials(
      session.provider,
      session.userId
    );

    if (!credentials) {
      result.error = "No refresh token found";
      await incrementRefreshAttempt(session.id);
      return result;
    }

    // Refresh the token with the provider
    const newToken = await refreshTokenForProvider(
      session.provider,
      credentials.refreshToken,
      credentials.clientId,
      credentials.clientSecret
    );

    if (!newToken) {
      result.error = "Token refresh failed from provider";
      await incrementRefreshAttempt(session.id);
      return result;
    }

    // Update the session with new token
    await updateOAuthToken(
      session.id,
      newToken.accessToken,
      newToken.refreshToken || credentials.refreshToken,
      newToken.expiresIn
    );

    result.success = true;
    result.newExpiresAt = new Date(
      Date.now() + newToken.expiresIn * 1000
    ).toISOString();

    console.log(
      `[Token Refresh] Successfully refreshed ${session.provider} token for user ${session.userId}`
    );
  } catch (error) {
    result.error = error instanceof Error ? error.message : "Unknown error";
    await incrementRefreshAttempt(session.id);
    console.error(
      `[Token Refresh] Error refreshing ${session.provider} token:`,
      error
    );
  }

  return result;
}

/**
 * Main token refresh job
 */
export async function runTokenRefreshJob(): Promise<void> {
  console.log("[Token Refresh Job] Starting token refresh process...");

  try {
    // Get all sessions expiring within 1 hour
    const expiringSessions = await getExpiringOAuthSessions(1);

    if (expiringSessions.length === 0) {
      console.log("[Token Refresh Job] No expiring tokens found");
      return;
    }

    console.log(
      `[Token Refresh Job] Found ${expiringSessions.length} expiring tokens`
    );

    // Process each session
    const results: TokenRefreshResult[] = [];
    for (const session of expiringSessions) {
      const result = await processSessionRefresh(session);
      results.push(result);
    }

    // Log summary
    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;

    console.log(
      `[Token Refresh Job] Completed: ${successful} successful, ${failed} failed`
    );

    // Log failed refreshes
    results.filter(r => !r.success).forEach(r => {
      console.warn(
        `[Token Refresh Job] Failed to refresh ${r.provider} (Session ${r.sessionId}): ${r.error}`
      );
    });
  } catch (error) {
    console.error("[Token Refresh Job] Unexpected error:", error);
  }
}

/**
 * Get job statistics
 */
export async function getTokenRefreshStats() {
  return await getRefreshStatistics();
}

/**
 * Schedule the token refresh job
 * Runs every 30 minutes
 */
export function scheduleTokenRefreshJob() {
  console.log("[Token Refresh] Scheduling token refresh job to run every 30 minutes");

  // Run every 30 minutes
  const task = cron.schedule("*/30 * * * *", async () => {
    await runTokenRefreshJob();
  });

  return task;
}

/**
 * Schedule the token refresh job with custom interval
 */
export function scheduleTokenRefreshJobWithInterval(
  intervalMinutes: number
) {
  const cronExpression = `*/${intervalMinutes} * * * *`;
  console.log(
    `[Token Refresh] Scheduling token refresh job every ${intervalMinutes} minutes`
  );

  const task = cron.schedule(cronExpression, async () => {
    await runTokenRefreshJob();
  });

  return task;
}

/**
 * Manual token refresh for testing
 */
export async function manualTokenRefresh(sessionId: number): Promise<TokenRefreshResult> {
  console.log(`[Token Refresh] Manual refresh requested for session ${sessionId}`);
  // Implementation would fetch the session and call processSessionRefresh
  return {
    sessionId,
    provider: "unknown",
    success: false,
    error: "Not implemented",
  };
}
