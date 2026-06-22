import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Copy, Eye, EyeOff, AlertCircle, CheckCircle, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

export default function GoLive() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [showStreamKey, setShowStreamKey] = useState(false);
  const [streamTitle, setStreamTitle] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(1);
  const [isStarting, setIsStarting] = useState(false);

  // Get stream key using existing router
  const { data: streamKeyData, isLoading: streamKeyLoading, refetch: refetchStreamKey } = trpc.stream.getKey.useQuery();
  const rotateKeyMutation = trpc.stream.rotateKey.useMutation();
  const startStreamMutation = trpc.stream.start.useMutation();

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="p-8 max-w-md w-full">
          <p className="text-center text-muted-foreground">Please log in to go live</p>
          <Button
            onClick={() => setLocation("/")}
            className="w-full mt-4"
          >
            Go Home
          </Button>
        </Card>
      </div>
    );
  }

  const streamKey = streamKeyData?.key || "";
  const RTMP_SERVER = "rtmp://changstrng-afigqft5.manus.space/live";
  const HLS_URL = `https://changstrng-afigqft5.manus.space/hls/${user.id}.m3u8`;

  const handleCopyStreamKey = () => {
    if (streamKey) {
      navigator.clipboard.writeText(streamKey);
      toast.success("Stream key copied to clipboard!");
    }
  };

  const handleCopyRTMPUrl = () => {
    navigator.clipboard.writeText(RTMP_SERVER);
    toast.success("RTMP URL copied to clipboard!");
  };

  const handleRotateKey = async () => {
    try {
      await rotateKeyMutation.mutateAsync();
      await refetchStreamKey();
      toast.success("Stream key rotated successfully!");
    } catch (error) {
      toast.error("Failed to rotate stream key");
      console.error(error);
    }
  };

  const handleStartStream = async () => {
    if (!streamTitle.trim()) {
      toast.error("Please enter a stream title");
      return;
    }

    if (!streamKeyData?.id) {
      toast.error("Stream key not loaded");
      return;
    }

    setIsStarting(true);
    try {
      await startStreamMutation.mutateAsync({
        streamKeyId: streamKeyData.id,
        title: streamTitle,
      });

      toast.success("Live stream started!");
      setLocation("/live");
    } catch (error) {
      toast.error("Failed to start stream");
      console.error(error);
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Go Live</h1>
          <p className="text-muted-foreground">Stream your content to STRANGE using OBS Studio</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Stream Setup */}
          <div className="lg:col-span-2 space-y-6">
            {/* Stream Information */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Stream Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Stream Title *</label>
                  <Input
                    placeholder="What are you streaming about?"
                    value={streamTitle}
                    onChange={(e) => setStreamTitle(e.target.value)}
                    maxLength={255}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {streamTitle.length}/255
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium">Category</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value={1}>Gaming</option>
                    <option value={2}>Music</option>
                    <option value={3}>Creative</option>
                    <option value={4}>Just Chatting</option>
                    <option value={5}>Other</option>
                  </select>
                </div>
              </div>
            </Card>

            {/* OBS Studio Setup */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">OBS Studio Setup</h2>
              <div className="space-y-4">
                {/* RTMP Server */}
                <div>
                  <label className="text-sm font-medium mb-2 block">RTMP Server</label>
                  <div className="flex gap-2">
                    <code className="flex-1 px-3 py-2 bg-muted rounded text-sm font-mono text-foreground break-all">
                      {RTMP_SERVER}
                    </code>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCopyRTMPUrl}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Stream Key */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Stream Key</label>
                  <div className="flex gap-2">
                    <div className="flex-1 px-3 py-2 bg-muted rounded text-sm font-mono text-foreground flex items-center justify-between">
                      {streamKeyLoading ? (
                        "Loading..."
                      ) : showStreamKey ? (
                        <code className="break-all">{streamKey}</code>
                      ) : (
                        <code>••••••••••••••••••••••••</code>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowStreamKey(!showStreamKey)}
                      disabled={streamKeyLoading}
                    >
                      {showStreamKey ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCopyStreamKey}
                      disabled={streamKeyLoading}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    ⚠️ Keep your stream key private. Never share it publicly.
                  </p>
                </div>

                {/* Rotate Key Button */}
                <Button
                  variant="outline"
                  onClick={handleRotateKey}
                  disabled={streamKeyLoading || rotateKeyMutation.isPending}
                  className="w-full gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  {rotateKeyMutation.isPending ? "Rotating..." : "Rotate Stream Key"}
                </Button>

                {/* OBS Settings */}
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-400 mb-2">Recommended OBS Settings</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm text-foreground">
                    <div>
                      <p className="text-muted-foreground">Video Bitrate</p>
                      <p className="font-mono">3500-6000 Kbps</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Audio Bitrate</p>
                      <p className="font-mono">128-192 Kbps</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Resolution</p>
                      <p className="font-mono">1920x1080 or 1280x720</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">FPS</p>
                      <p className="font-mono">30 or 60</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Setup Instructions */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Setup Instructions</h2>
              <ol className="space-y-3 text-sm text-foreground">
                <li className="flex gap-3">
                  <span className="font-bold text-primary min-w-fit">1.</span>
                  <span>Open OBS Studio and go to Settings → Stream</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-primary min-w-fit">2.</span>
                  <span>Select "Custom" as the service</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-primary min-w-fit">3.</span>
                  <span>Paste the RTMP Server URL above into the "Server" field</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-primary min-w-fit">4.</span>
                  <span>Paste your Stream Key above into the "Stream Key" field</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-primary min-w-fit">5.</span>
                  <span>Enter your stream title below and click "Start Streaming"</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-primary min-w-fit">6.</span>
                  <span>Click "Start Streaming" in OBS to begin broadcasting</span>
                </li>
              </ol>
            </Card>
          </div>

          {/* Right Column - Quick Actions */}
          <div className="space-y-6">
            {/* Start Stream Card */}
            <Card className="p-6 bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/30">
              <h3 className="text-lg font-bold mb-4">Ready to Stream?</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Make sure OBS is configured with the settings above, then click the button to start your live stream.
              </p>
              <Button
                onClick={handleStartStream}
                disabled={isStarting || !streamTitle.trim() || streamKeyLoading}
                className="w-full bg-red-600 hover:bg-red-700 gap-2"
              >
                {isStarting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Starting Stream...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Start Streaming
                  </>
                )}
              </Button>
            </Card>

            {/* Tips Card */}
            <Card className="p-6 bg-amber-500/10 border-amber-500/30">
              <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                Tips for Success
              </h3>
              <ul className="space-y-2 text-sm text-foreground">
                <li>✓ Test your internet connection first</li>
                <li>✓ Use a stable upload speed (5+ Mbps)</li>
                <li>✓ Write a clear stream title</li>
                <li>✓ Choose the right category</li>
                <li>✓ Engage with your viewers in chat</li>
                <li>✓ Keep bitrate between 3500-6000 kbps</li>
              </ul>
            </Card>

            {/* RTMP Server Status */}
            <Card className="p-6 bg-green-500/10 border-green-500/30">
              <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                Server Status
              </h3>
              <div className="space-y-2 text-sm text-foreground">
                <p>
                  <span className="text-muted-foreground">RTMP Ingest:</span>
                  <br />
                  <code className="text-xs bg-muted px-2 py-1 rounded">{RTMP_SERVER}</code>
                </p>
                <p>
                  <span className="text-muted-foreground">HLS Playback:</span>
                  <br />
                  <code className="text-xs bg-muted px-2 py-1 rounded break-all">{HLS_URL}</code>
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
