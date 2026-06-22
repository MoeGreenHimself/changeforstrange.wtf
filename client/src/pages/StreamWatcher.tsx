import { useState } from "react";
import { useLocation } from "wouter";
import { StreamViewer } from "@/components/StreamViewer";
import { LiveChatBox } from "@/components/LiveChatBox";
import { DeviceControlPanel } from "@/components/DeviceControlPanel";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heart, Share2, Bell } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

interface StreamWatcherProps {
  streamId: string;
}

export default function StreamWatcher({ streamId }: StreamWatcherProps) {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [isPrivateMode, setIsPrivateMode] = useState(false);
  const [tipAmount, setTipAmount] = useState(100);

  const { data: streamStatus } = trpc.stream.status.useQuery({ creatorId: 1 });
  const { data: sessionStatus } = trpc.streamSession.getSessionStatus.useQuery({
    streamId,
  });

  const sendTipMutation = trpc.monetization.tips.send.useMutation();
  const togglePrivateMutation = trpc.streamSession.togglePrivateMode.useMutation();

  const handleSendTip = async () => {
    try {
      await sendTipMutation.mutateAsync({
        toCreatorId: 1, // Creator ID from stream
        amount: tipAmount,
        message: "Great stream!",
      });
      setTipAmount(100);
    } catch (error) {
      console.error("Failed to send tip:", error);
    }
  };

  const handleTogglePrivateMode = async () => {
    try {
      await togglePrivateMutation.mutateAsync({
        streamId,
        isPrivate: !isPrivateMode,
        privateUserId: user?.id,
      });
      setIsPrivateMode(!isPrivateMode);
    } catch (error) {
      console.error("Failed to toggle private mode:", error);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Stream */}
          <div className="lg:col-span-2 space-y-4">
            <StreamViewer
              streamId={streamId}
              creatorName="Jack D. Stranger"
              viewerCount={1234}
              isLive={streamStatus?.isLive || false}
              currentQuality={streamStatus?.currentQuality}
            />

            {/* Stream Info */}
            <Card className="bg-secondary/50 border-primary/20 p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">
                    Live Stream Title
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Jack D. Stranger • 1,234 watching
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="border-primary/20">
                    <Bell className="h-4 w-4 mr-2" />
                    Follow
                  </Button>
                  <Button size="sm" variant="outline" className="border-primary/20">
                    <Share2 className="h-4 w-4 mr-2" />
                    Share
                  </Button>
                </div>
              </div>
            </Card>

            {/* Device Control (if applicable) */}
            {sessionStatus?.isPrivate && (
              <DeviceControlPanel streamId={streamId} creatorOnly={false} />
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Tipping */}
            <Card className="bg-secondary/50 border-primary/20 p-4">
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <Heart className="h-5 w-5 text-destructive" />
                Send a Tip
              </h3>
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {[50, 100, 500].map((amount) => (
                    <Button
                      key={amount}
                      variant={tipAmount === amount ? "default" : "outline"}
                      size="sm"
                      onClick={() => setTipAmount(amount)}
                      className={
                        tipAmount === amount
                          ? "bg-primary"
                          : "border-primary/20"
                      }
                    >
                      {amount}
                    </Button>
                  ))}
                </div>
                <Button
                  onClick={handleSendTip}
                  disabled={sendTipMutation.isPending}
                  className="w-full bg-primary hover:bg-primary/90"
                >
                  {sendTipMutation.isPending ? "Sending..." : `Send ${tipAmount} Cock Coins`}
                </Button>
              </div>
            </Card>

            {/* Chat */}
            <LiveChatBox streamId={streamId} isPrivate={isPrivateMode} />
          </div>
        </div>
      </div>
    </div>
  );
}
