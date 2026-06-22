import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  followCreator,
  unfollowCreator,
  getFollowerCount,
  getFollowingCount,
  isFollowing,
} from "../db/followers";

describe("Followers Router", () => {
  const testFollowerId = 1;
  const testCreatorId = 2;

  beforeEach(async () => {
    // Clean up before each test
    try {
      await unfollowCreator(testFollowerId, testCreatorId);
    } catch {
      // Ignore if not following
    }
  });

  afterEach(async () => {
    // Clean up after each test
    try {
      await unfollowCreator(testFollowerId, testCreatorId);
    } catch {
      // Ignore if not following
    }
  });

  it("should follow a creator", async () => {
    const result = await followCreator(testFollowerId, testCreatorId);
    expect(result.success).toBe(true);

    const following = await isFollowing(testFollowerId, testCreatorId);
    expect(following).toBe(true);
  });

  it("should not allow duplicate follows", async () => {
    await followCreator(testFollowerId, testCreatorId);
    
    try {
      await followCreator(testFollowerId, testCreatorId);
      expect.fail("Should have thrown an error");
    } catch (error) {
      expect((error as Error).message).toContain("Already following");
    }
  });

  it("should not allow self-following", async () => {
    try {
      await followCreator(testFollowerId, testFollowerId);
      expect.fail("Should have thrown an error");
    } catch (error) {
      expect((error as Error).message).toContain("Cannot follow yourself");
    }
  });

  it("should unfollow a creator", async () => {
    await followCreator(testFollowerId, testCreatorId);
    const result = await unfollowCreator(testFollowerId, testCreatorId);
    expect(result.success).toBe(true);

    const following = await isFollowing(testFollowerId, testCreatorId);
    expect(following).toBe(false);
  });

  it("should get follower count", async () => {
    await followCreator(testFollowerId, testCreatorId);
    const count = await getFollowerCount(testCreatorId);
    expect(count).toBeGreaterThan(0);
  });

  it("should get following count", async () => {
    await followCreator(testFollowerId, testCreatorId);
    const count = await getFollowingCount(testFollowerId);
    expect(count).toBeGreaterThan(0);
  });

  it("should check if following", async () => {
    let following = await isFollowing(testFollowerId, testCreatorId);
    expect(following).toBe(false);

    await followCreator(testFollowerId, testCreatorId);
    following = await isFollowing(testFollowerId, testCreatorId);
    expect(following).toBe(true);
  });
});
