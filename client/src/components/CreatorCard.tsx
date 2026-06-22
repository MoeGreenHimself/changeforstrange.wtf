import { VerificationBadge } from "./VerificationBadge";
import { FollowButton } from "./FollowButton";

type CreatorCardProps = {
  creatorId: string;
  name: string;
  avatar?: string;
  isVerified?: boolean;
  followerCount?: number;
  trustScore?: number;
  bio?: string;
};

export function CreatorCard({
  creatorId,
  name,
  avatar,
  isVerified = false,
  followerCount = 0,
  trustScore = 0,
  bio,
}: CreatorCardProps) {
  return (
    <div className="bg-card text-card-foreground rounded-lg p-4 border border-border">
      <div className="flex items-start gap-4">
        {avatar && (
          <img
            src={avatar}
            alt={name}
            className="w-16 h-16 rounded-full object-cover"
          />
        )}

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-lg">{name}</h3>
            <VerificationBadge
              isVerified={isVerified}
              followerCount={followerCount}
              trustScore={trustScore}
              size="sm"
            />
          </div>

          {followerCount > 0 && (
            <p className="text-sm text-muted-foreground mb-2">
              {followerCount.toLocaleString()} followers
            </p>
          )}

          {bio && <p className="text-sm mb-3">{bio}</p>}

          <FollowButton creatorId={parseInt(creatorId)} />
        </div>
      </div>
    </div>
  );
}
