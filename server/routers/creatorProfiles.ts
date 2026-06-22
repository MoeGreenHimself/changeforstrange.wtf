import { router, protectedProcedure, adminProcedure } from '../_core/trpc';
import { z } from 'zod';
import { getDb } from '../db';
import { userProfiles, userRoles, userVerifications } from '../../drizzle/schema';
import { eq, and } from 'drizzle-orm';

export const creatorProfilesRouter = router({
  /**
   * Get creator profile by user ID
   */
  getProfile: protectedProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      try {
        const profile = await db
          .select()
          .from(userProfiles)
          .where(eq(userProfiles.userId, input.userId));

        return profile[0] || null;
      } catch (error) {
        console.error('Error fetching creator profile:', error);
        throw new Error('Failed to fetch creator profile');
      }
    }),

  /**
   * Update creator profile
   */
  updateProfile: protectedProcedure
    .input(
      z.object({
        userId: z.number(),
        bio: z.string().optional(),
        avatar: z.string().optional(),
        banner: z.string().optional(),
        website: z.string().optional(),
        twitter: z.string().optional(),
        instagram: z.string().optional(),
        tiktok: z.string().optional(),
        youtube: z.string().optional(),
        themeColor: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      // Verify user is updating their own profile
      if (ctx.user?.id !== input.userId && ctx.user?.role !== 'admin') {
        throw new Error('Unauthorized');
      }

      try {
        const updateData: any = {};
        if (input.bio !== undefined) updateData.bio = input.bio;
        if (input.avatar !== undefined) updateData.avatar = input.avatar;
        if (input.banner !== undefined) updateData.banner = input.banner;
        if (input.website !== undefined) updateData.website = input.website;
        if (input.twitter !== undefined) updateData.twitter = input.twitter;
        if (input.instagram !== undefined) updateData.instagram = input.instagram;
        if (input.tiktok !== undefined) updateData.tiktok = input.tiktok;
        if (input.youtube !== undefined) updateData.youtube = input.youtube;
        if (input.themeColor !== undefined) updateData.themeColor = input.themeColor;

        await db
          .update(userProfiles)
          .set(updateData)
          .where(eq(userProfiles.userId, input.userId));

        console.log(`[CreatorProfiles] Updated profile for user ${input.userId}`);
        return { success: true };
      } catch (error) {
        console.error('Error updating creator profile:', error);
        throw new Error('Failed to update creator profile');
      }
    }),

  /**
   * Get all verified creators (admin only)
   */
  getAllVerifiedCreators: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    try {
      const creators = await db
        .select({
          userId: userRoles.userId,
          role: userRoles.creatorRole,
          profile: userProfiles,
        })
        .from(userRoles)
        .innerJoin(userProfiles, eq(userRoles.userId, userProfiles.userId))
        .where(eq(userRoles.creatorRole, 'verified_creator'));

      return creators;
    } catch (error) {
      console.error('Error fetching verified creators:', error);
      throw new Error('Failed to fetch verified creators');
    }
  }),

  /**
   * Promote user to creator
   */
  promoteToCreator: adminProcedure
    .input(z.object({ userId: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      try {
        await db
          .update(userRoles)
          .set({ creatorRole: 'creator' })
          .where(eq(userRoles.userId, input.userId));

        console.log(`[CreatorProfiles] Promoted user ${input.userId} to creator`);
        return { success: true };
      } catch (error) {
        console.error('Error promoting user to creator:', error);
        throw new Error('Failed to promote user to creator');
      }
    }),

  /**
   * Verify creator (admin only)
   */
  verifyCreator: adminProcedure
    .input(z.object({ userId: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      try {
        await db
          .update(userRoles)
          .set({ creatorRole: 'verified_creator' })
          .where(eq(userRoles.userId, input.userId));

        console.log(`[CreatorProfiles] Verified creator ${input.userId}`);
        return { success: true };
      } catch (error) {
        console.error('Error verifying creator:', error);
        throw new Error('Failed to verify creator');
      }
    }),

  /**
   * Get creator verification status
   */
  getVerificationStatus: protectedProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      try {
        const verification = await db
          .select()
          .from(userVerifications)
          .where(eq(userVerifications.userId, input.userId));

        const role = await db
          .select()
          .from(userRoles)
          .where(eq(userRoles.userId, input.userId));

        return {
          verification: verification[0] || null,
          role: role[0] || null,
        };
      } catch (error) {
        console.error('Error fetching verification status:', error);
        throw new Error('Failed to fetch verification status');
      }
    }),

  /**
   * Get creator content upload capabilities
   */
  getContentCapabilities: protectedProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      try {
        const role = await db
          .select()
          .from(userRoles)
          .where(eq(userRoles.userId, input.userId));

        const userRole = role[0]?.creatorRole;

        // Determine content capabilities based on role
        const capabilities = {
          canUploadContent: userRole === 'creator' || userRole === 'verified_creator',
          canStream: userRole === 'verified_creator',
          canMintNFT: userRole === 'verified_creator',
          canCollaborate: userRole === 'verified_creator',
          canEarn: userRole === 'verified_creator',
          role: userRole,
        };

        return capabilities;
      } catch (error) {
        console.error('Error fetching content capabilities:', error);
        throw new Error('Failed to fetch content capabilities');
      }
    }),
});
