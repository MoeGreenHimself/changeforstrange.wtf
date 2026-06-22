import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import {
  followCreator,
  unfollowCreator,
  getFollowerCount,
  getFollowingCount,
  isFollowing,
  getFollowers,
  getFollowing,
} from "../db/followers";

export const followersRouter = router({
  // Follow a creator
  follow: protectedProcedure
    .input(z.object({ creatorId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      try {
        await followCreator(ctx.user.id, input.creatorId);
        const followerCount = await getFollowerCount(input.creatorId);
        return { success: true, followerCount };
      } catch (error) {
        throw new Error(
          `Failed to follow creator: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      }
    }),

  // Unfollow a creator
  unfollow: protectedProcedure
    .input(z.object({ creatorId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      try {
        await unfollowCreator(ctx.user.id, input.creatorId);
        const followerCount = await getFollowerCount(input.creatorId);
        return { success: true, followerCount };
      } catch (error) {
        throw new Error(
          `Failed to unfollow creator: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      }
    }),

  // Get follower count for a creator
  getFollowerCount: publicProcedure
    .input(z.object({ creatorId: z.number() }))
    .query(async ({ input }) => {
      try {
        const count = await getFollowerCount(input.creatorId);
        return { count };
      } catch (error) {
        throw new Error(
          `Failed to get follower count: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      }
    }),

  // Get following count for a user
  getFollowingCount: publicProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      try {
        const count = await getFollowingCount(input.userId);
        return { count };
      } catch (error) {
        throw new Error(
          `Failed to get following count: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      }
    }),

  // Check if user is following a creator
  isFollowing: protectedProcedure
    .input(z.object({ creatorId: z.number() }))
    .query(async ({ input, ctx }) => {
      try {
        const following = await isFollowing(ctx.user.id, input.creatorId);
        return { isFollowing: following };
      } catch (error) {
        throw new Error(
          `Failed to check following status: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      }
    }),

  // Get followers of a creator (paginated)
  getFollowers: publicProcedure
    .input(
      z.object({
        creatorId: z.number(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      try {
        const followers = await getFollowers(
          input.creatorId,
          input.limit,
          input.offset
        );
        const totalCount = await getFollowerCount(input.creatorId);
        return { followers, totalCount };
      } catch (error) {
        throw new Error(
          `Failed to get followers: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      }
    }),

  // Get creators a user is following (paginated)
  getFollowing: publicProcedure
    .input(
      z.object({
        userId: z.number(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      try {
        const following = await getFollowing(
          input.userId,
          input.limit,
          input.offset
        );
        const totalCount = await getFollowingCount(input.userId);
        return { following, totalCount };
      } catch (error) {
        throw new Error(
          `Failed to get following: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      }
    }),
});
