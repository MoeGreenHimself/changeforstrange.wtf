import { router, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import * as credentialsDb from "../db/credentials";
import { TRPCError } from "@trpc/server";

export const credentialsRouter = router({
  /**
   * Get all connected accounts (OAuth + wallets) for current user
   */
  getConnectedAccounts: protectedProcedure.query(async ({ ctx }) => {
    try {
      const credentials = await credentialsDb.getUserCredentials(ctx.user.id);
      const wallets = await credentialsDb.getUserWallets(ctx.user.id);
      const primaryWallet = await credentialsDb.getPrimaryWallet(ctx.user.id);

      const oauthProviders = credentials.filter(c => c.credentialType === 'oauth_token');
      const apiKeys = credentials.filter(c => c.credentialType === 'api_key');

      return {
        success: true,
        oauth: oauthProviders.map(c => ({
          id: c.id,
          provider: c.provider,
          connectedAt: c.createdAt,
          expiresAt: c.expiresAt,
          isExpired: c.expiresAt ? new Date(c.expiresAt) < new Date() : false,
          scopes: c.metadata?.scopes || [],
        })),
        wallets: wallets.map(w => ({
          id: w.id,
          address: w.walletAddress,
          chain: w.chain,
          walletType: w.walletType,
          displayName: w.displayName,
          balance: w.balance,
          isVerified: w.isVerified === 1,
          isPrimary: w.isPrimary === 1,
          connectedAt: w.connectedAt,
        })),
        primaryWallet: primaryWallet ? {
          id: primaryWallet.id,
          address: primaryWallet.walletAddress,
          chain: primaryWallet.chain,
        } : null,
      };
    } catch (error) {
      console.error('Error fetching connected accounts:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch connected accounts',
      });
    }
  }),

  /**
   * Get OAuth session status for a provider
   */
  getOAuthStatus: protectedProcedure
    .input(z.object({ provider: z.string() }))
    .query(async ({ ctx, input }) => {
      try {
        const session = await credentialsDb.getOAuthSession(ctx.user.id, input.provider);
        if (!session) {
          return { connected: false, isExpired: false };
        }

        const isExpired = new Date(session.expiresAt) < new Date();
        return {
          connected: true,
          isExpired,
          expiresAt: session.expiresAt,
          scope: session.scope,
        };
      } catch (error) {
        console.error('Error checking OAuth status:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to check OAuth status',
        });
      }
    }),

  /**
   * Disconnect an OAuth provider
   */
  disconnectOAuth: protectedProcedure
    .input(z.object({ provider: z.string() }))
    .mutation(async ({ ctx, input }) => {
      try {
        await credentialsDb.deleteCredential(ctx.user.id, input.provider);
        return {
          success: true,
          message: `Disconnected from ${input.provider}`,
        };
      } catch (error) {
        console.error('Error disconnecting OAuth:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to disconnect OAuth provider',
        });
      }
    }),

  /**
   * Get all connected wallets
   */
  getWallets: protectedProcedure.query(async ({ ctx }) => {
    try {
      const wallets = await credentialsDb.getUserWallets(ctx.user.id);
      return {
        success: true,
        wallets: wallets.map(w => ({
          id: w.id,
          address: w.walletAddress,
          chain: w.chain,
          walletType: w.walletType,
          displayName: w.displayName,
          balance: w.balance,
          isVerified: w.isVerified === 1,
          isPrimary: w.isPrimary === 1,
          connectedAt: w.connectedAt,
          disconnectedAt: w.disconnectedAt,
        })),
      };
    } catch (error) {
      console.error('Error fetching wallets:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch wallets',
      });
    }
  }),

  /**
   * Set primary wallet
   */
  setPrimaryWallet: protectedProcedure
    .input(z.object({ walletId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        await credentialsDb.setPrimaryWallet(ctx.user.id, input.walletId);
        return {
          success: true,
          message: 'Primary wallet updated',
        };
      } catch (error) {
        console.error('Error setting primary wallet:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to set primary wallet',
        });
      }
    }),

  /**
   * Disconnect a wallet
   */
  disconnectWallet: protectedProcedure
    .input(z.object({ walletId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        await credentialsDb.disconnectWallet(ctx.user.id, input.walletId);
        return {
          success: true,
          message: 'Wallet disconnected',
        };
      } catch (error) {
        console.error('Error disconnecting wallet:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to disconnect wallet',
        });
      }
    }),

  /**
   * Get creator profile settings
   */
  getProfileSettings: protectedProcedure.query(async ({ ctx }) => {
    try {
      const settings = await credentialsDb.getCreatorProfileSettings(ctx.user.id);
      return {
        success: true,
        settings: {
          bio: settings.bio,
          website: settings.website,
          socialLinks: (settings.socialLinks || {}) as Record<string, string>,
          profileVisibility: settings.profileVisibility,
          allowMessaging: settings.allowMessaging === 1,
          allowTips: settings.allowTips === 1,
          allowSubscriptions: settings.allowSubscriptions === 1,
          twoFactorEnabled: settings.twoFactorEnabled === 1,
        },
      };
    } catch (error) {
      console.error('Error fetching profile settings:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch profile settings',
      });
    }
  }),

  /**
   * Update creator profile settings
   */
  updateProfileSettings: protectedProcedure
    .input(z.object({
      bio: z.string().optional(),
      website: z.string().url().optional(),
      socialLinks: z.record(z.string(), z.string()).optional(),
      profileVisibility: z.enum(['public', 'private', 'followers_only']).optional(),
      allowMessaging: z.boolean().optional(),
      allowTips: z.boolean().optional(),
      allowSubscriptions: z.boolean().optional(),
      payoutMethod: z.enum(['stripe', 'paypal', 'bank_transfer', 'crypto']).optional(),
      payoutEmail: z.string().email().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        await credentialsDb.updateCreatorProfileSettings(ctx.user.id, {
          bio: input.bio,
          website: input.website,
          socialLinks: (input.socialLinks || {}) as Record<string, string>,
          profileVisibility: input.profileVisibility as 'public' | 'private' | 'followers_only' | undefined,
          allowMessaging: input.allowMessaging,
          allowTips: input.allowTips,
          allowSubscriptions: input.allowSubscriptions,
          payoutMethod: input.payoutMethod,
          payoutEmail: input.payoutEmail,
        });

        return {
          success: true,
          message: 'Profile settings updated',
        };
      } catch (error) {
        console.error('Error updating profile settings:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update profile settings',
        });
      }
    }),

  /**
   * Enable two-factor authentication
   */
  enableTwoFactor: protectedProcedure
    .input(z.object({}))
    .mutation(async ({ ctx }) => {
    try {
      await credentialsDb.enableTwoFactor(ctx.user.id);
      return {
        success: true,
        message: 'Two-factor authentication enabled',
      };
    } catch (error) {
      console.error('Error enabling 2FA:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to enable two-factor authentication',
      });
    }
  }),

  /**
   * Disable two-factor authentication
   */
  disableTwoFactor: protectedProcedure
    .input(z.object({}))
    .mutation(async ({ ctx }) => {
    try {
      await credentialsDb.disableTwoFactor(ctx.user.id);
      return {
        success: true,
        message: 'Two-factor authentication disabled',
      };
    } catch (error) {
      console.error('Error disabling 2FA:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to disable two-factor authentication',
      });
    }
  }),
});
