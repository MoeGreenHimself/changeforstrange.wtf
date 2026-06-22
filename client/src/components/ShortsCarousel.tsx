import { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, Play, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

interface Short {
  id: string;
  title: string;
  thumbnail: string;
  author: string;
  views: string;
  likes: string;
  videoUrl: string;
}

interface ShortsCarouselProps {
  shorts: Short[];
  className?: string;
}

export function ShortsCarousel({ shorts, className }: ShortsCarouselProps) {
  const [, setLocation] = useLocation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [hoverTime, setHoverTime] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const hoverTimerRef = useRef<NodeJS.Timeout | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // 10-second hover auto-play logic
  useEffect(() => {
    if (hoveredIndex !== null && hoverTime >= 10000) {
      setIsAutoPlaying(true);
    }
  }, [hoveredIndex, hoverTime]);

  useEffect(() => {
    if (hoveredIndex !== null) {
      hoverTimerRef.current = setInterval(() => {
        setHoverTime((prev) => prev + 100);
      }, 100);

      return () => {
        if (hoverTimerRef.current) {
          clearInterval(hoverTimerRef.current);
        }
      };
    } else {
      setHoverTime(0);
      setIsAutoPlaying(false);
      if (hoverTimerRef.current) {
        clearInterval(hoverTimerRef.current);
      }
    }
  }, [hoveredIndex]);

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? shorts.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === shorts.length - 1 ? 0 : prev + 1));
  };

  const handleMouseEnter = (index: number) => {
    setHoveredIndex(index);
    setHoverTime(0);
  };

  const handleMouseLeave = () => {
    setHoveredIndex(null);
    setHoverTime(0);
    setIsAutoPlaying(false);
  };

  const visibleShorts = shorts.slice(currentIndex, currentIndex + 6);

  return (
    <div className={cn("space-y-4", className)}>
      <h2 className="text-2xl font-serif font-bold text-foreground tracking-wide border-l-4 border-primary pl-4">
        Shorts
      </h2>

      <div className="relative group">
        {/* Carousel Container */}
        <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
          {visibleShorts.map((short, idx) => {
            const absoluteIndex = currentIndex + idx;
            const isHovered = hoveredIndex === absoluteIndex;

            return (
              <motion.div
                key={short.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="flex-shrink-0 w-32 group/card cursor-pointer"
                onMouseEnter={() => handleMouseEnter(absoluteIndex)}
                onMouseLeave={handleMouseLeave}
                onClick={() => setLocation(`/shorts/${short.id}`)}
              >
                {/* Vertical Short Thumbnail */}
                <div className="relative overflow-hidden rounded-lg border border-primary/20 bg-black shadow-lg transition-all duration-300 group-hover/card:border-primary/60 group-hover/card:shadow-[0_0_20px_rgba(212,175,55,0.15)]">
                  {/* Vertical Video Container */}
                  <div className="relative aspect-[9/16] overflow-hidden bg-black">
                    {/* Thumbnail Image */}
                    <img
                      src={short.thumbnail}
                      alt={short.title}
                      className={cn(
                        "h-full w-full object-cover transition-all duration-300",
                        isHovered && isAutoPlaying ? "opacity-0" : "opacity-100"
                      )}
                    />

                    {/* Preview Video */}
                    {isHovered && isAutoPlaying && (
                      <video
                        ref={videoRef}
                        src={short.videoUrl}
                        autoPlay
                        muted={isMuted}
                        loop
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    )}

                    {/* Play Icon */}
                    {!isAutoPlaying && isHovered && (
                      <div className="absolute inset-0 flex items-center justify-center opacity-100 transition-opacity duration-300">
                        <div className="rounded-full bg-primary/20 p-3 backdrop-blur-sm border border-primary/50">
                          <Play className="h-6 w-6 text-primary fill-primary" />
                        </div>
                      </div>
                    )}

                    {/* Sound Toggle (visible during preview) */}
                    {isHovered && isAutoPlaying && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2 opacity-0 group-hover/card:opacity-100 transition-opacity z-20 bg-black/50 hover:bg-black/70 text-primary"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsMuted(!isMuted);
                        }}
                      >
                        {isMuted ? (
                          <VolumeX className="h-4 w-4" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </Button>
                    )}

                    {/* Hover Progress Indicator */}
                    {isHovered && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary/20">
                        <motion.div
                          className="h-full bg-primary"
                          initial={{ width: "0%" }}
                          animate={{ width: `${Math.min((hoverTime / 10000) * 100, 100)}%` }}
                          transition={{ duration: 0.1 }}
                        />
                      </div>
                    )}

                    {/* Overlay Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300" />
                  </div>

                  {/* Short Info */}
                  <div className="p-2 space-y-1">
                    <h3 className="font-serif font-bold text-foreground line-clamp-2 text-xs group-hover/card:text-primary transition-colors">
                      {short.title}
                    </h3>
                    <div className="text-xs text-muted-foreground space-y-0.5">
                      <p className="hover:text-foreground transition-colors truncate">{short.author}</p>
                      <p>{short.likes} likes</p>
                    </div>
                  </div>
                </div>

                {/* Hover Tooltip */}
                {isHovered && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-full left-0 right-0 mt-2 p-2 bg-black/95 border border-primary/20 rounded-lg z-50 backdrop-blur-sm whitespace-nowrap"
                  >
                    <p className="text-xs text-muted-foreground">
                      {isAutoPlaying
                        ? "🎬 Playing..."
                        : `Hover ${Math.ceil((10000 - hoverTime) / 1000)}s to play`}
                    </p>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Navigation Buttons */}
        {shorts.length > 6 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="absolute -left-12 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-10 text-primary hover:bg-primary/10"
              onClick={handlePrevious}
            >
              <ChevronLeft className="h-6 w-6" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="absolute -right-12 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-10 text-primary hover:bg-primary/10"
              onClick={handleNext}
            >
              <ChevronRight className="h-6 w-6" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
