import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logPerformance } from "@/lib/runtime-telemetry";

type SubscriptionGateProps = {
  isSubscribed: boolean;
  creatorName: string;
  onSubscribeClick: () => void;
  children: React.ReactNode;
};

export function SubscriptionGate({
  isSubscribed,
  creatorName,
  onSubscribeClick,
  children,
}: SubscriptionGateProps) {
  if (isSubscribed) {
    return <>{children}</>;
  }

  const handleSubscribeClick = () => {
    logPerformance("short_subscribe_attempt", 0);
    onSubscribeClick();
  };

  return (
    <div className="relative">
      {/* Blurred Content */}
      <div className="blur-sm pointer-events-none">{children}</div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center rounded-lg">
        <Lock className="w-8 h-8 text-white mb-3" />
        <h3 className="text-white font-semibold mb-2">Subscribers Only</h3>
        <p className="text-white/80 text-sm text-center mb-4 px-4">
          Subscribe to {creatorName} to unlock this exclusive short
        </p>
        <Button onClick={handleSubscribeClick} className="bg-primary hover:bg-primary/90">
          Subscribe Now
        </Button>
      </div>
    </div>
  );
}
