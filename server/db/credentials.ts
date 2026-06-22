import { getDb } from "../db";
import { credentialStore, oauthSessions, connectedWallets, creatorProfileSettings } from "../../drizzle/schema";
import { eq, and, lt, desc } from "drizzle-orm";
import crypto from "crypto";

// Encryption utilities
const ENCRYPTION_KEY = process.env.CREDENTIAL_ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex');
const ALGORITHM = 'aes-256-gcm';

function encryptCredential(value: string): { encrypted: string; iv: string; authTag: string } {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY, 'hex'), iv);
  
  let encrypted = cipher.update(value, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  return {
    encrypted,
    iv: iv.toString('hex'),
    authTag: authTag.toString('hex'),
  };
}

function decryptCredential(encrypted: string, iv: string, authTag: string): string {
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    Buffer.from(ENCRYPTION_KEY, 'hex'),
    Buffer.from(iv, 'hex')
  );
  
  decipher.setAuthTag(Buffer.from(authTag, 'hex'));
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

/**
 * Store a credential (OAuth token, wallet key, API key, etc.)
 */
export async function storeCredential(
  userId: number,
  credentialType: 'oauth_token' | 'wallet_key' | 'api_key' | 'refresh_token',
  provider: string,
  value: string,
  expiresAt?: Date,
  metadata?: Record<string, any>
) {
  const { encrypted, iv, authTag } = encryptCredential(value);
  const encryptedValue = JSON.stringify({ encrypted, iv, authTag });
  
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const result = await db.insert(credentialStore).values({
    userId,
    credentialType,
    provider,
    encryptedValue,
    encryptionAlgorithm: ALGORITHM,
    expiresAt: expiresAt ? expiresAt.toISOString() : null,
    isActive: 1,
    metadata: metadata ? JSON.stringify(metadata) : null,
  }).onDuplicateKeyUpdate({
    set: {
      encryptedValue,
      expiresAt: expiresAt ? expiresAt.toISOString() : null,
      metadata: metadata ? JSON.stringify(metadata) : null,
      updatedAt: new Date().toISOString(),
    },
  });
  
  return result;
}

/**
 * Retrieve a credential
 */
export async function getCredential(userId: number, provider: string, credentialType?: string) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const query = db.select().from(credentialStore).where(
    and(
      eq(credentialStore.userId, userId),
      eq(credentialStore.provider, provider),
      credentialType ? eq(credentialStore.credentialType, credentialType as any) : undefined,
      eq(credentialStore.isActive, 1)
    )
  );
  
  const result = await query;
  
  if (!result.length) return null;
  
  const cred = result[0] as typeof result[0];
  const { encrypted, iv, authTag } = JSON.parse(cred.encryptedValue);
  const decryptedValue = decryptCredential(encrypted, iv, authTag);
  
  return {
    ...cred,
    value: decryptedValue,
    metadata: cred.metadata ? JSON.parse(cred.metadata as string) : null,
  };
}

/**
 * Get all credentials for a user
 */
export async function getUserCredentials(userId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const results = await db.select().from(credentialStore).where(
    and(
      eq(credentialStore.userId, userId),
      eq(credentialStore.isActive, 1)
    )
  );
  
  return results.map((cred: typeof results[0]) => {
    const { encrypted, iv, authTag } = JSON.parse(cred.encryptedValue);
    const decryptedValue = decryptCredential(encrypted, iv, authTag);
    
    return {
      ...cred,
      value: decryptedValue,
      metadata: cred.metadata ? JSON.parse(cred.metadata as string) : null,
    };
  });
}

/**
 * Delete a credential
 */
export async function deleteCredential(userId: number, provider: string) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  return await db.update(credentialStore)
    .set({ isActive: 0, updatedAt: new Date().toISOString() })
    .where(
      and(
        eq(credentialStore.userId, userId),
        eq(credentialStore.provider, provider)
      )
    );
}

/**
 * Store OAuth session
 */
export async function storeOAuthSession(
  userId: number,
  provider: string,
  accessToken: string,
  refreshToken: string | null,
  expiresIn: number,
  scope: string,
  idToken?: string
) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const expiresAt = new Date(Date.now() + expiresIn * 1000);
  
  return await db.insert(oauthSessions).values({
    userId,
    provider,
    accessToken,
    refreshToken,
    expiresIn,
    expiresAt: expiresAt.toISOString(),
    scope,
    idToken: idToken || null,
    isActive: 1,
  }).onDuplicateKeyUpdate({
    set: {
      accessToken,
      refreshToken,
      expiresIn,
      expiresAt: expiresAt.toISOString(),
      scope,
      idToken: idToken || null,
      updatedAt: new Date().toISOString(),
    },
  });
}

/**
 * Get OAuth session
 */
export async function getOAuthSession(userId: number, provider: string) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const result = await db.select().from(oauthSessions).where(
    and(
      eq(oauthSessions.userId, userId),
      eq(oauthSessions.provider, provider),
      eq(oauthSessions.isActive, 1)
    )
  );
  
  return result[0] || null;
}

/**
 * Check if OAuth token is expired
 */
export async function isOAuthTokenExpired(userId: number, provider: string): Promise<boolean> {
  const session = await getOAuthSession(userId, provider);
  if (!session) return true;
  
  return new Date() > new Date(session.expiresAt);
}

/**
 * Get expired OAuth sessions (for refresh job)
 */
export async function getExpiredOAuthSessions() {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const now = new Date().toISOString();
  return await db.select().from(oauthSessions).where(
    and(
      lt(oauthSessions.expiresAt, now),
      eq(oauthSessions.isActive, 1)
    )
  );
}

/**
 * Connect wallet
 */
export async function connectWallet(
  userId: number,
  walletAddress: string,
  chain: string,
  walletType: string,
  displayName?: string,
  verificationSignature?: string
) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  return await db.insert(connectedWallets).values({
    userId,
    walletAddress,
    chain: chain as any,
    walletType: walletType as any,
    displayName: displayName || walletAddress.slice(0, 10) + '...',
    isVerified: verificationSignature ? 1 : 0,
    verificationSignature: verificationSignature || null,
    isPrimary: 0,
    isActive: 1,
  });
}

/**
 * Get user's connected wallets
 */
export async function getUserWallets(userId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  return await db.select().from(connectedWallets).where(
    and(
      eq(connectedWallets.userId, userId),
      eq(connectedWallets.isActive, 1)
    )
  ).orderBy(desc(connectedWallets.isPrimary));
}

/**
 * Get primary wallet
 */
export async function getPrimaryWallet(userId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const result = await db.select().from(connectedWallets).where(
    and(
      eq(connectedWallets.userId, userId),
      eq(connectedWallets.isPrimary, 1),
      eq(connectedWallets.isActive, 1)
    )
  );
  
  return result[0] || null;
}

/**
 * Set primary wallet
 */
export async function setPrimaryWallet(userId: number, walletId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  // Unset all other primary wallets
  await db.update(connectedWallets)
    .set({ isPrimary: 0 })
    .where(eq(connectedWallets.userId, userId));
  
  // Set this one as primary
  return await db.update(connectedWallets)
    .set({ isPrimary: 1 })
    .where(eq(connectedWallets.id, walletId));
}

/**
 * Disconnect wallet
 */
export async function disconnectWallet(userId: number, walletId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  return await db.update(connectedWallets)
    .set({ isActive: 0, disconnectedAt: new Date().toISOString() })
    .where(
      and(
        eq(connectedWallets.id, walletId),
        eq(connectedWallets.userId, userId)
      )
    );
}

/**
 * Get or create creator profile settings
 */
export async function getCreatorProfileSettings(userId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const result = await db.select().from(creatorProfileSettings).where(
    eq(creatorProfileSettings.userId, userId)
  );
  
  if (result.length) {
    return {
      ...result[0],
      socialLinks: result[0].socialLinks ? JSON.parse(result[0].socialLinks as string) : {},
      notificationPreferences: result[0].notificationPreferences ? JSON.parse(result[0].notificationPreferences as string) : {},
    };
  }
  
  // Create default settings
  const newSettings = await db.insert(creatorProfileSettings).values({
    userId,
    bio: null,
    website: null,
    socialLinks: JSON.stringify({}),
    profileVisibility: 'public',
    allowMessaging: 1,
    allowTips: 1,
    allowSubscriptions: 1,
    twoFactorEnabled: 0,
    notificationPreferences: JSON.stringify({}),
  });
  
  return {
    userId,
    bio: null,
    website: null,
    socialLinks: {},
    profileVisibility: 'public',
    allowMessaging: 1,
    allowTips: 1,
    allowSubscriptions: 1,
    twoFactorEnabled: 0,
    notificationPreferences: {},
  };
}

/**
 * Update creator profile settings
 */
export async function updateCreatorProfileSettings(
  userId: number,
  updates: {
    bio?: string;
    website?: string;
    socialLinks?: Record<string, string>;
    profileVisibility?: 'public' | 'private' | 'followers_only';
    allowMessaging?: boolean;
    allowTips?: boolean;
    allowSubscriptions?: boolean;
    payoutMethod?: string;
    payoutEmail?: string;
  }
) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const data: any = {
    ...updates,
    socialLinks: updates.socialLinks ? JSON.stringify(updates.socialLinks) : undefined,
  };
  
  return await db.update(creatorProfileSettings)
    .set(data)
    .where(eq(creatorProfileSettings.userId, userId));
}

/**
 * Enable two-factor authentication
 */
export async function enableTwoFactor(userId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  return await db.update(creatorProfileSettings)
    .set({ twoFactorEnabled: 1 })
    .where(eq(creatorProfileSettings.userId, userId));
}

/**
 * Disable two-factor authentication
 */
export async function disableTwoFactor(userId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  return await db.update(creatorProfileSettings)
    .set({ twoFactorEnabled: 0 })
    .where(eq(creatorProfileSettings.userId, userId));
}
