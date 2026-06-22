import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

interface FollowersListProps {
  creatorId: number;
  limit?: number;
}

export function FollowersList({ creatorId, limit = 10 }: FollowersListProps) {
  const [offset, setOffset] = useState(0);

  const { data, isLoading, error } = trpc.followers.getFollowers.useQuery({
    creatorId,
    limit,
    offset,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500">Failed to load followers</p>
      </div>
    );
  }

  if (!data?.followers || data.followers.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No followers yet</p>
      </div>
    );
  }

  const hasMore = offset + limit < (data.totalCount || 0);

  return (
    <div className="space-y-4">
      <div className="grid gap-4">
        {data.followers.map((follower) => (
          <Card key={follower.id} className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">Follower #{follower.followerId}</p>
                <p className="text-sm text-muted-foreground">
                  Followed on {new Date(follower.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {hasMore && (
        <Button
          variant="outline"
          className="w-full"
          onClick={() => setOffset(offset + limit)}
        >
          Load More
        </Button>
      )}
    </div>
  );
}
