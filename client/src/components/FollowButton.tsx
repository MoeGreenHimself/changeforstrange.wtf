import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2, UserPlus, UserCheck } from "lucide-react";
import { toast } from "sonner";

interface FollowButtonProps {
  creatorId: number;
  onFollowChange?: (isFollowing: boolean) => void;
}

export function FollowButton({ creatorId, onFollowChange }: FollowButtonProps) {
  const { user } = useAuth();
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);

  // Query to check if user is following
  const isFollowingQuery = trpc.followers.isFollowing.useQuery(
    { creatorId },
    { enabled: !!user && user.id !== creatorId }
  );

  // Query to get follower count
  const followerCountQuery = trpc.followers.getFollowerCount.useQuery({
    creatorId,
  });

  // Mutations
  const followMutation = trpc.followers.follow.useMutation();
  const unfollowMutation = trpc.followers.unfollow.useMutation();

  // Update local state when queries complete
  useEffect(() => {
    if (isFollowingQuery.data !== undefined) {
      setIsFollowing(isFollowingQuery.data.isFollowing);
    }
  }, [isFollowingQuery.data]);

  useEffect(() => {
    if (followerCountQuery.data) {
      setFollowerCount(followerCountQuery.data.count);
    }
  }, [followerCountQuery.data]);

  const handleFollow = async () => {
    if (!user) {
      toast.error("Please log in to follow creators");
      return;
    }

    try {
      if (isFollowing) {
        const result = await unfollowMutation.mutateAsync({ creatorId });
        setIsFollowing(false);
        setFollowerCount(result.followerCount);
        onFollowChange?.(false);
        toast.success("Unfollowed creator");
      } else {
        const result = await followMutation.mutateAsync({ creatorId });
        setIsFollowing(true);
        setFollowerCount(result.followerCount);
        onFollowChange?.(true);
        toast.success("Following creator");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update follow status"
      );
    }
  };

  // Don't show follow button for own profile
  if (user?.id === creatorId) {
    return null;
  }

  const isLoading =
    isFollowingQuery.isLoading ||
    followerCountQuery.isLoading ||
    followMutation.isPending ||
    unfollowMutation.isPending;

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        onClick={handleFollow}
        disabled={isLoading}
        variant={isFollowing ? "outline" : "default"}
        className="w-full"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            {isFollowing ? "Unfollowing..." : "Following..."}
          </>
        ) : isFollowing ? (
          <>
            <UserCheck className="w-4 h-4 mr-2" />
            Following
          </>
        ) : (
          <>
            <UserPlus className="w-4 h-4 mr-2" />
            Follow
          </>
        )}
      </Button>
      <p className="text-sm text-muted-foreground">
        {followerCount.toLocaleString()} followers
      </p>
    </div>
  );
}
