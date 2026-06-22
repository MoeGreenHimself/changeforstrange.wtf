import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { LiveChat } from './LiveChat';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Settings,
  MessageSquare,
  Share2,
  Heart,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface VideoPlayerProps {
  videoId: string;
  title: string;
  creator: string;
  creatorId: string;
  duration: number;
  thumbnail: string;
  isLive?: boolean;
}

export function VideoPlayerWithChat({
  videoId,
  title,
  creator,
  creatorId,
  duration,
  thumbnail,
  isLive = false,
}: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(100);
  const [currentTime, setCurrentTime] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showChatSidebar, setShowChatSidebar] = useState(true);
  const [chatPosition, setChatPosition] = useState<'right' | 'bottom'>('right');
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseInt(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume / 100;
    }
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseInt(e.target.value);
    setCurrentTime(newTime);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div
      ref={containerRef}
      className={`bg-black text-white flex flex-col ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}
    >
      {/* Video Container */}
      <div className="flex flex-1 gap-4 p-4">
        {/* Main Video Area */}
        <div className={`flex-1 flex flex-col ${chatPosition === 'right' && showChatSidebar ? 'min-w-0' : ''}`}>
          {/* Video Player */}
          <div className="relative bg-black rounded-lg overflow-hidden flex-1 group">
            <video
              ref={videoRef}
              src={`/videos/${videoId}.mp4`}
              poster={thumbnail}
              className="w-full h-full object-cover"
            />

            {/* Live Badge */}
            {isLive && (
              <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600 px-3 py-1 rounded-full text-sm font-bold">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                LIVE
              </div>
            )}

            {/* Play Button Overlay */}
            {!isPlaying && (
              <button
                onClick={handlePlayPause}
                className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/50 transition-colors"
              >
                <Play className="w-16 h-16 text-white fill-white" />
              </button>
            )}

            {/* Controls */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/50 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity">
              {/* Progress Bar */}
              <div className="mb-4">
                <input
                  type="range"
                  min="0"
                  max={duration}
                  value={currentTime}
                  onChange={handleTimeChange}
                  className="w-full h-1 bg-gray-700 rounded-full cursor-pointer accent-yellow-500"
                />
              </div>

              {/* Control Buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {/* Play/Pause */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handlePlayPause}
                    className="hover:bg-white/20"
                  >
                    {isPlaying ? (
                      <Pause className="w-5 h-5" />
                    ) : (
                      <Play className="w-5 h-5 fill-white" />
                    )}
                  </Button>

                  {/* Volume */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setIsMuted(!isMuted)}
                      className="hover:bg-white/20"
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX className="w-5 h-5" />
                      ) : (
                        <Volume2 className="w-5 h-5" />
                      )}
                    </Button>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={isMuted ? 0 : volume}
                      onChange={handleVolumeChange}
                      className="w-20 h-1 bg-gray-700 rounded-full cursor-pointer accent-yellow-500"
                    />
                  </div>

                  {/* Time Display */}
                  <span className="text-sm ml-2">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Chat Toggle */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowChatSidebar(!showChatSidebar)}
                    className="hover:bg-white/20"
                  >
                    <MessageSquare className="w-5 h-5" />
                  </Button>

                  {/* Settings */}
                  <Button variant="ghost" size="icon" className="hover:bg-white/20">
                    <Settings className="w-5 h-5" />
                  </Button>

                  {/* Fullscreen */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleFullscreen}
                    className="hover:bg-white/20"
                  >
                    {isFullscreen ? (
                      <Minimize className="w-5 h-5" />
                    ) : (
                      <Maximize className="w-5 h-5" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Video Info */}
          <div className="mt-4 space-y-3">
            <h1 className="text-2xl font-bold">{title}</h1>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=48&h=48&fit=crop"
                  alt={creator}
                  className="w-12 h-12 rounded-full"
                />
                <div>
                  <p className="font-bold">{creator}</p>
                  <p className="text-sm text-gray-400">342K subscribers</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold">
                  Subscribe
                </Button>

                <Button variant="outline" className="border-gray-700" size="icon">
                  <Heart className="w-5 h-5" />
                </Button>

                <Button variant="outline" className="border-gray-700" size="icon">
                  <Share2 className="w-5 h-5" />
                </Button>

                <Button variant="outline" className="border-gray-700" size="icon">
                  <MoreVertical className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Video Stats */}
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span>1.2M views</span>
              <span>•</span>
              <span>2 days ago</span>
              <span>•</span>
              <span>4.8K likes</span>
            </div>

            {/* Description */}
            <div className="bg-gray-900 rounded-lg p-4">
              <p className="text-sm line-clamp-3">
                This is an amazing video about the latest trends in content creation. Don't forget to like and subscribe for more!
              </p>
              <button className="text-yellow-500 text-sm font-bold mt-2 hover:text-yellow-400">
                Show more
              </button>
            </div>
          </div>
        </div>

        {/* Chat Sidebar */}
        {showChatSidebar && chatPosition === 'right' && (
          <div className="w-80 flex-shrink-0">
            <LiveChat creatorId={creatorId} />
          </div>
        )}
      </div>

      {/* Chat Bottom (Mobile Layout) */}
      {showChatSidebar && chatPosition === 'bottom' && (
        <div className="h-64 border-t border-gray-800">
          <LiveChat creatorId={creatorId} />
        </div>
      )}

      {/* Recommendations */}
      <div className="border-t border-gray-800 p-4">
        <h2 className="font-bold mb-4">Recommended Videos</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="cursor-pointer group">
              <div className="relative bg-gray-800 rounded-lg overflow-hidden mb-2 aspect-video">
                <img
                  src={`https://images.unsplash.com/photo-${1500000000000 + i * 1000000}?w=320&h=180&fit=crop`}
                  alt={`Video ${i}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                <span className="absolute bottom-2 right-2 bg-black/80 px-2 py-1 rounded text-xs">
                  12:34
                </span>
              </div>
              <h3 className="font-bold text-sm line-clamp-2 group-hover:text-yellow-400">
                Amazing Video Title {i}
              </h3>
              <p className="text-xs text-gray-400">Creator Name</p>
              <p className="text-xs text-gray-500">1.2M views • 2 days ago</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
