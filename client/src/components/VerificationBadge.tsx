import { CheckCircle2, Star, Award, Zap } from "lucide-react";

type VerificationBadgeProps = {
  isVerified?: boolean;
  followerCount?: number;
  trustScore?: number;
  size?: "sm" | "md" | "lg";
};

export function VerificationBadge({
  isVerified = false,
  followerCount = 0,
  trustScore = 0,
  size = "md",
}: VerificationBadgeProps) {
  // Determine milestone badge
  const getMilestoneBadge = () => {
    if (followerCount >= 100000) return { icon: Award, label: "100k", color: "text-yellow-500" };
    if (followerCount >= 10000) return { icon: Star, label: "10k", color: "text-blue-500" };
    if (followerCount >= 1000) return { icon: Zap, label: "1k", color: "text-purple-500" };
    return null;
  };

  // Determine trust score color
  const getTrustColor = () => {
    if (trustScore >= 80) return "text-green-500";
    if (trustScore >= 50) return "text-blue-500";
    if (trustScore >= 20) return "text-yellow-500";
    return "text-gray-500";
  };

  const sizeMap = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  };

  const milestone = getMilestoneBadge();
  const trustColor = getTrustColor();

  return (
    <div className="flex items-center gap-1">
      {isVerified && (
        <div title="Verified Creator">
          <CheckCircle2 className={`${sizeMap[size]} text-blue-500`} />
        </div>
      )}

      {milestone && (
        <div title={`${milestone.label} Followers`}>
          <milestone.icon className={`${sizeMap[size]} ${milestone.color}`} />
        </div>
      )}

      {trustScore > 0 && (
        <div
          title={`Trust Score: ${trustScore}/100`}
          className={`text-xs font-semibold ${trustColor}`}
        >
          {trustScore}
        </div>
      )}
    </div>
  );
}
