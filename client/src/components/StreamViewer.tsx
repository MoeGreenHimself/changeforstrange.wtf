import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Volume2, VolumeX, Maximize2, Settings } from "lucide-react";

interface StreamViewerProps {
  streamId: string;
  creatorName: string;
  viewerCount: number;
  isLive: boolean;
  currentQuality?: string;
  onQualityChange?: (quality: string) => void;
}

export function StreamViewer({
  streamId,
  creatorName,
  viewerCount,
  isLive,
  currentQuality = "720p",
  onQualityChange,
}: StreamViewerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [quality, setQuality] = useState(currentQuality);

  useEffect(() => {
    // Initialize video stream
    // This will be replaced with actual WebRTC/HLS implementation
    if (videoRef.current) {
      // Placeholder for stream initialization
      console.log("Initializing stream:", streamId);
    }
  }, [streamId]);

  const handleQualityChange = (newQuality: string) => {
    setQuality(newQuality);
    onQualityChange?.(newQuality);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      videoRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <Card className="bg-black border-primary/20 overflow-hidden">
      <div className="relative bg-black aspect-video">
        <video
          ref={videoRef}
          className="w-full h-full object-contain"
          controls={false}
          muted={isMuted}
        />

        {/* Live Badge */}
        {isLive && (
          <div className="absolute top-4 left-4 bg-destructive text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-2">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            LIVE
          </div>
        )}

        {/* Viewer Count */}
        <div className="absolute top-4 right-4 bg-black/80 text-white px-3 py-1 rounded-full text-sm">
          👥 {viewerCount.toLocaleString()} watching
        </div>

        {/* Quality Indicator */}
        <div className="absolute bottom-4 left-4 bg-black/80 text-white px-2 py-1 rounded text-xs font-mono">
          {quality}
        </div>

        {/* Controls */}
        <div className="absolute bottom-4 right-4 flex gap-2">
          <Button
            size="sm"
            variant="ghost"
            className="text-white hover:bg-white/20"
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </Button>

          <Button
            size="sm"
            variant="ghost"
            className="text-white hover:bg-white/20"
            onClick={() => {
              /* Quality selector */
            }}
          >
            <Settings className="h-4 w-4" />
          </Button>

          <Button
            size="sm"
            variant="ghost"
            className="text-white hover:bg-white/20"
            onClick={toggleFullscreen}
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Stream Info */}
      <div className="p-4 bg-secondary/50">
        <h3 className="font-semibold text-foreground">{creatorName}</h3>
        <p className="text-sm text-muted-foreground">Live Stream</p>
      </div>
    </Card>
  );
}
