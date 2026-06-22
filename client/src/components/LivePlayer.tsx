import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heart, Share2, Users, Volume2, VolumeX, Maximize2, Play, Pause } from "lucide-react";
import { toast } from "sonner";

interface LivePlayerProps {
  hlsUrl: string;
  creatorName: string;
  title: string;
  viewers: number;
  onFollow?: () => void;
  onTip?: () => void;
}

export function LivePlayer({
  hlsUrl,
  creatorName,
  title,
  viewers,
  onFollow,
  onTip,
}: LivePlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [volume, setVolume] = useState(1);
  const [quality, setQuality] = useState("auto");

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Check if HLS.js is available
    if ((window as any).Hls) {
      const Hls = (window as any).Hls;

      if (Hls.isSupported()) {
        const hls = new Hls({
          debug: false,
          enableWorker: true,
          lowLatencyMode: true,
        });

        hls.loadSource(hlsUrl);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (isPlaying) {
            video.play().catch(() => {
              // Autoplay might be blocked
              setIsPlaying(false);
            });
          }
        });

        return () => {
          hls.destroy();
        };
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        // Safari native HLS support
        video.src = hlsUrl;
        if (isPlaying) {
          video.play().catch(() => {
            setIsPlaying(false);
          });
        }
      }
    } else {
      // Fallback: try native video element
      video.src = hlsUrl;
      if (isPlaying) {
        video.play().catch(() => {
          setIsPlaying(false);
        });
      }
    }
  }, [hlsUrl, isPlaying]);

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {
          toast.error("Failed to play video");
        });
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleMuteToggle = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
    }
  };

  const handleFullscreen = () => {
    if (videoRef.current) {
      if (!isFullscreen) {
        videoRef.current.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
      setIsFullscreen(!isFullscreen);
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Video Player */}
      <Card className="overflow-hidden bg-black">
        <div className="relative w-full bg-black" style={{ paddingBottom: "56.25%" }}>
          <video
            ref={videoRef}
            className="absolute top-0 left-0 w-full h-full"
            controls={false}
            autoPlay
            muted={isMuted}
            crossOrigin="anonymous"
          />

          {/* Player Controls */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/50 to-transparent p-4 opacity-0 hover:opacity-100 transition-opacity">
            {/* Progress Bar */}
            <div className="mb-3 h-1 bg-gray-600 rounded cursor-pointer hover:h-2 transition-all">
              <div className="h-full bg-red-600 rounded w-1/3"></div>
            </div>

            {/* Control Buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {/* Play/Pause */}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handlePlayPause}
                  className="text-white hover:bg-white/20"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                </Button>

                {/* Volume Control */}
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleMuteToggle}
                    className="text-white hover:bg-white/20"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </Button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="w-20 h-1 bg-gray-600 rounded cursor-pointer"
                  />
                </div>

                {/* Quality Selector */}
                <select
                  value={quality}
                  onChange={(e) => setQuality(e.target.value)}
                  className="px-2 py-1 bg-gray-800 text-white text-xs rounded border border-gray-600"
                >
                  <option value="auto">Auto</option>
                  <option value="1080p">1080p</option>
                  <option value="720p">720p</option>
                  <option value="480p">480p</option>
                </select>
              </div>

              {/* Fullscreen */}
              <Button
                size="sm"
                variant="ghost"
                onClick={handleFullscreen}
                className="text-white hover:bg-white/20"
              >
                <Maximize2 className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Live Badge */}
          <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600 px-3 py-1 rounded-full">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <span className="text-white text-sm font-bold">LIVE</span>
          </div>

          {/* Viewers Count */}
          <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/60 px-3 py-1 rounded-full text-white">
            <Users className="w-4 h-4" />
            <span className="text-sm font-semibold">{viewers.toLocaleString()}</span>
          </div>
        </div>
      </Card>

      {/* Stream Info & Actions */}
      <div className="space-y-4">
        {/* Title and Creator */}
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-2">{title}</h1>
          <p className="text-muted-foreground">Streaming by {creatorName}</p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={onFollow}
            className="flex-1 gap-2 bg-blue-600 hover:bg-blue-700"
          >
            <Heart className="w-4 h-4" />
            Follow
          </Button>
          <Button
            onClick={onTip}
            className="flex-1 gap-2 bg-purple-600 hover:bg-purple-700"
          >
            💰 Send Tip
          </Button>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              toast.success("Stream link copied!");
            }}
          >
            <Share2 className="w-4 h-4" />
            Share
          </Button>
        </div>
      </div>
    </div>
  );
}
