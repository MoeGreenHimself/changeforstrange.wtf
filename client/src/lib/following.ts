import { logPerformance } from "./runtime-telemetry";

let following = new Set<string>();

export function isFollowing(creatorId: string): boolean {
  return following.has(creatorId);
}

export function toggleFollow(creatorId: string): boolean {
  try {
    const wasFollowing = following.has(creatorId);
    if (wasFollowing) {
      following.delete(creatorId);
      logPerformance("unfollow", 0);
    } else {
      following.add(creatorId);
      logPerformance("follow", 0);
    }
    return !wasFollowing;
  } catch (e) {
    logPerformance("follow_error", 0);
    return false;
  }
}

export function getFollowing(): string[] {
  try {
    return Array.from(following);
  } catch {
    return [];
  }
}

export function getFollowerCount(creatorId: string): number {
  // Placeholder: would be fetched from server in production
  return 0;
}
