import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Radio, Copy, Settings } from "lucide-react";
import { OBSSetupGuide } from "@/components/OBSSetupGuide";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

export default function StreamCreator() {
  const { user } = useAuth();
  const [streamTitle, setStreamTitle] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data: streamKey } = trpc.stream.getKey.useQuery();
  const startStreamMutation = trpc.stream.start.useMutation();
  const endStreamMutation = trpc.stream.end.useMutation();
  const rotateKeyMutation = trpc.stream.rotateKey.useMutation();

  const handleStartStream = async () => {
    if (!streamTitle.trim() || !streamKey) return;

    try {
      await startStreamMutation.mutateAsync({
        streamKeyId: streamKey.id,
        title: streamTitle,
      });
      setIsStreaming(true);
    } catch (error) {
      console.error("Failed to start stream:", error);
    }
  };

  const handleEndStream = async () => {
    try {
      await endStreamMutation.mutateAsync();
      setIsStreaming(false);
      setStreamTitle("");
    } catch (error) {
      console.error("Failed to end stream:", error);
    }
  };

  const handleCopyStreamKey = () => {
    if (streamKey?.id) {
      navigator.clipboard.writeText(streamKey.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleRotateKey = async () => {
    try {
      await rotateKeyMutation.mutateAsync();
    } catch (error) {
      console.error("Failed to rotate key:", error);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-serif font-bold text-primary mb-2">
          Stream Creator Dashboard
        </h1>
        <p className="text-muted-foreground mb-8">
          Manage your live streams and connect devices
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Stream Control */}
          <Card className="lg:col-span-2 bg-secondary/50 border-primary/20 p-6">
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  {isStreaming ? "🔴 Live Now" : "Start a Stream"}
                </h2>
              </div>

              {!isStreaming ? (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">
                      Stream Title
                    </label>
                    <Input
                      placeholder="Enter your stream title..."
                      value={streamTitle}
                      onChange={(e) => setStreamTitle(e.target.value)}
                      className="bg-background/50 border-primary/20"
                    />
                  </div>

                  <Button
                    onClick={handleStartStream}
                    disabled={!streamTitle.trim() || startStreamMutation.isPending}
                    className="w-full bg-destructive hover:bg-destructive/90 text-white"
                    size="lg"
                  >
                    <Radio className="h-5 w-5 mr-2 animate-pulse" />
                    {startStreamMutation.isPending ? "Starting..." : "Go Live"}
                  </Button>
                </>
              ) : (
                <Button
                  onClick={handleEndStream}
                  disabled={endStreamMutation.isPending}
                  className="w-full bg-primary/20 hover:bg-primary/30 text-primary border border-primary"
                  size="lg"
                >
                  {endStreamMutation.isPending ? "Ending..." : "End Stream"}
                </Button>
              )}

              {isStreaming && (
                <div className="bg-primary/10 border border-primary/20 rounded p-4">
                  <p className="text-sm text-muted-foreground">
                    Stream Title: <span className="text-foreground font-semibold">{streamTitle}</span>
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Share your stream link with viewers
                  </p>
                </div>
              )}

              {streamKey && <OBSSetupGuide streamKey={streamKey.id} />}
            </div>
          </Card>

          {/* Stream Key & Settings */}
          <Card className="bg-secondary/50 border-primary/20 p-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Stream Settings
              </h3>

              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Stream Key
                </label>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={streamKey?.id || ""}
                    readOnly
                    className="flex-1 px-3 py-2 bg-background/50 border border-primary/20 rounded text-xs font-mono"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCopyStreamKey}
                    className="border-primary/20"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                {copied && (
                  <p className="text-xs text-primary">Copied!</p>
                )}
              </div>

              <Button
                onClick={handleRotateKey}
                variant="outline"
                className="w-full border-primary/20 text-primary hover:bg-primary/10"
                size="sm"
                disabled={rotateKeyMutation.isPending}
              >
                {rotateKeyMutation.isPending ? "Rotating..." : "Rotate Key"}
              </Button>

              <div className="bg-primary/10 border border-primary/20 rounded p-3">
                <p className="text-xs text-muted-foreground">
                  💡 Keep your stream key private. Rotate it if you suspect it's been compromised.
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Links */}
        <Card className="mt-6 bg-secondary/50 border-primary/20 p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Quick Links
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Button variant="outline" className="border-primary/20">
              📊 View Analytics
            </Button>
            <Button variant="outline" className="border-primary/20">
              🎮 Device Settings
            </Button>
            <Button variant="outline" className="border-primary/20">
              💰 Earnings
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
