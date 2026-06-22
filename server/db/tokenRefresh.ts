import { eq, lt, and, desc } from "drizzle-orm";
import { oauthSessions, credentialStore } from "../../drizzle/schema";
import { getDb } from "../db";

/**
 * OAuth provider refresh token endpoints
 */
const OAUTH_REFRESH_ENDPOINTS: Record<string, string> = {
  google: "https://oauth2.googleapis.com/token",
  github: "https://github.com/login/oauth/access_token",
  stripe: "https://connect.stripe.com/oauth/token",
  twitter: "https://token.twitter.com/2/oauth2/token",
  discord: "https://discord.com/api/oauth2/token",
};

/**
 * Get OAuth sessions that are expiring soon (within 1 hour)
 */
export async function getExpiringOAuthSessions(hoursUntilExpiry: number = 1) {
  const db = await getDb();
  if (!db) return [];
  const expiryThreshold = new Date(Date.now() + hoursUntilExpiry * 60 * 60 * 1000);

  const expiringSessions = await db
    .select()
    .from(oauthSessions)
    .where(
      and(
        lt(oauthSessions.expiresAt, expiryThreshold as any),
        eq(oauthSessions.isActive, 1)
      )
    )
    .orderBy(oauthSessions.expiresAt);

  return expiringSessions;
}

/**
 * Get OAuth session by ID
 */
export async function getOAuthSessionById(sessionId: number) {
  const db = await getDb();
  if (!db) return null;
  const session = await db
    .select()
    .from(oauthSessions)
    .where(eq(oauthSessions.id, sessionId))
    .limit(1);

  return session[0] || null;
}

/**
 * Get credential store entry by ID
 */
export async function getCredentialById(credentialId: number) {
  const db = await getDb();
  if (!db) return null;
  const credential = await db
    .select()
    .from(credentialStore)
    .where(eq(credentialStore.id, credentialId))
    .limit(1);

  return credential[0] || null;
}

/**
 * Refresh Google OAuth token
 */
export async function refreshGoogleToken(
  refreshToken: string,
  clientId: string,
  clientSecret: string
): Promise<{
  accessToken: string;
  expiresIn: number;
  refreshToken?: string;
} | null> {
  try {
    const response = await fetch(OAUTH_REFRESH_ENDPOINTS.google, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }).toString(),
    });

    if (!response.ok) {
      console.error("Google token refresh failed:", response.statusText);
      return null;
    }

    const data = await response.json();
    return {
      accessToken: data.access_token,
      expiresIn: data.expires_in || 3600,
      refreshToken: data.refresh_token || refreshToken,
    };
  } catch (error) {
    console.error("Error refreshing Google token:", error);
    return null;
  }
}

/**
 * Refresh GitHub OAuth token
 */
export async function refreshGitHubToken(
  refreshToken: string,
  clientId: string,
  clientSecret: string
): Promise<{
  accessToken: string;
  expiresIn: number;
  refreshToken?: string;
} | null> {
  try {
    const response = await fetch(OAUTH_REFRESH_ENDPOINTS.github, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }).toString(),
    });

    if (!response.ok) {
      console.error("GitHub token refresh failed:", response.statusText);
      return null;
    }

    const data = await response.json();
    return {
      accessToken: data.access_token,
      expiresIn: data.expires_in || 3600,
      refreshToken: data.refresh_token || refreshToken,
    };
  } catch (error) {
    console.error("Error refreshing GitHub token:", error);
    return null;
  }
}

/**
 * Refresh Stripe OAuth token
 */
export async function refreshStripeToken(
  refreshToken: string,
  clientId: string,
  clientSecret: string
): Promise<{
  accessToken: string;
  expiresIn: number;
  refreshToken?: string;
} | null> {
  try {
    const response = await fetch(OAUTH_REFRESH_ENDPOINTS.stripe, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }).toString(),
    });

    if (!response.ok) {
      console.error("Stripe token refresh failed:", response.statusText);
      return null;
    }

    const data = await response.json();
    return {
      accessToken: data.access_token,
      expiresIn: data.expires_in || 3600,
      refreshToken: data.refresh_token || refreshToken,
    };
  } catch (error) {
    console.error("Error refreshing Stripe token:", error);
    return null;
  }
}

/**
 * Refresh Twitter OAuth token
 */
export async function refreshTwitterToken(
  refreshToken: string,
  clientId: string,
  clientSecret: string
): Promise<{
  accessToken: string;
  expiresIn: number;
  refreshToken?: string;
} | null> {
  try {
    const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const response = await fetch(OAUTH_REFRESH_ENDPOINTS.twitter, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }).toString(),
    });

    if (!response.ok) {
      console.error("Twitter token refresh failed:", response.statusText);
      return null;
    }

    const data = await response.json();
    return {
      accessToken: data.access_token,
      expiresIn: data.expires_in || 7200,
      refreshToken: data.refresh_token || refreshToken,
    };
  } catch (error) {
    console.error("Error refreshing Twitter token:", error);
    return null;
  }
}

/**
 * Refresh Discord OAuth token
 */
export async function refreshDiscordToken(
  refreshToken: string,
  clientId: string,
  clientSecret: string
): Promise<{
  accessToken: string;
  expiresIn: number;
  refreshToken?: string;
} | null> {
  try {
    const response = await fetch(OAUTH_REFRESH_ENDPOINTS.discord, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }).toString(),
    });

    if (!response.ok) {
      console.error("Discord token refresh failed:", response.statusText);
      return null;
    }

    const data = await response.json();
    return {
      accessToken: data.access_token,
      expiresIn: data.expires_in || 604800,
      refreshToken: data.refresh_token || refreshToken,
    };
  } catch (error) {
    console.error("Error refreshing Discord token:", error);
    return null;
  }
}

/**
 * Update OAuth session with new token
 */
export async function updateOAuthToken(
  sessionId: number,
  newAccessToken: string,
  newRefreshToken: string,
  expiresInSeconds: number
) {
  const db = await getDb();
  if (!db) return null;
  const newExpiryDate = new Date(Date.now() + expiresInSeconds * 1000);

  const result = await db
    .update(oauthSessions)
    .set({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      expiresAt: newExpiryDate.toISOString(),
      lastRefreshedAt: new Date().toISOString(),
    })
    .where(eq(oauthSessions.id, sessionId));

  return result;
}

/**
 * Increment refresh attempt counter
 */
export async function incrementRefreshAttempt(sessionId: number) {
  const db = await getDb();
  if (!db) return null;
  const session = await getOAuthSessionById(sessionId);

  if (!session) return null;

  // Mark as inactive after multiple failed attempts
  const result = await db
    .update(oauthSessions)
    .set({
      isActive: 0,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(oauthSessions.id, sessionId));

  return result;
}

/**
 * Mark OAuth session as revoked
 */
export async function revokeOAuthSession(sessionId: number, reason: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .update(oauthSessions)
    .set({
      isActive: 0,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(oauthSessions.id, sessionId));

  return result;
}

/**
 * Get refresh token from credential store
 */
export async function getRefreshTokenFromCredentials(
  provider: string,
  userId: number
): Promise<{
  refreshToken: string;
  clientId: string;
  clientSecret: string;
} | null> {
  const db = await getDb();
  if (!db) return null;
  const credential = await db
    .select()
    .from(credentialStore)
    .where(
      and(
        eq(credentialStore.userId, userId),
        eq(credentialStore.credentialType, "refresh_token" as any),
        eq(credentialStore.provider, provider)
      )
    )
    .limit(1);

  if (!credential[0]) return null;

  try {
    const decrypted = JSON.parse(credential[0].encryptedValue);
    return {
      refreshToken: decrypted.refreshToken,
      clientId: decrypted.clientId,
      clientSecret: decrypted.clientSecret,
    };
  } catch {
    return null;
  }
}

/**
 * Get all OAuth sessions for a user
 */
export async function getUserOAuthSessions(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const sessions = await db
    .select()
    .from(oauthSessions)
    .where(eq(oauthSessions.userId, userId))
    .orderBy(desc(oauthSessions.createdAt));

  return sessions;
}

/**
 * Get refresh statistics
 */
export async function getRefreshStatistics() {
  const db = await getDb();
  if (!db) return { totalSessions: 0, activeSessions: 0, revokedSessions: 0, expiringSoon: 0, failedRefreshAttempts: 0 };
  const sessions = await db.select().from(oauthSessions);

  const stats = {
    totalSessions: sessions.length,
    activeSessions: sessions.filter((s: any) => !s.isRevoked).length,
    revokedSessions: sessions.filter((s: any) => s.isRevoked).length,
    expiringSoon: sessions.filter((s: any) => {
      const expiryThreshold = new Date(Date.now() + 60 * 60 * 1000);
      return s.expiresAt < expiryThreshold && !s.isRevoked;
    }).length,
    failedRefreshAttempts: sessions.reduce((sum: number, s: any) => sum + (s.refreshAttempts || 0), 0),
  };

  return stats;
}
