import { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

interface Video {
  id: string;
  title: string;
  thumbnail: string;
  author: string;
  duration: string;
  views: string;
  preview?: string;
}

interface VideoCarouselProps {
  title: string;
  videos: Video[];
  className?: string;
}

export function VideoCarousel({ title, videos, className }: VideoCarouselProps) {
  const [, setLocation] = useLocation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [hoverTime, setHoverTime] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const hoverTimerRef = useRef<NodeJS.Timeout | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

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
    setCurrentIndex((prev) => (prev === 0 ? videos.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === videos.length - 1 ? 0 : prev + 1));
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

  const visibleVideos = videos.slice(currentIndex, currentIndex + 5);

  return (
    <div className={cn("space-y-4", className)}>
      <h2 className="text-2xl font-serif font-bold text-foreground tracking-wide border-l-4 border-primary pl-4">
        {title}
      </h2>

      <div className="relative group">
        {/* Carousel Container */}
        <div
          ref={scrollContainerRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide pb-2"
        >
          {visibleVideos.map((video, idx) => {
            const absoluteIndex = currentIndex + idx;
            const isHovered = hoveredIndex === absoluteIndex;

            return (
              <motion.div
                key={video.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="flex-shrink-0 w-48 group/card cursor-pointer"
                onMouseEnter={() => handleMouseEnter(absoluteIndex)}
                onMouseLeave={handleMouseLeave}
                onClick={() => setLocation(`/watch/${video.id}`)}
              >
                {/* Video Thumbnail */}
                <div className="relative overflow-hidden rounded-lg border border-primary/20 bg-black shadow-lg transition-all duration-300 group-hover/card:border-primary/60 group-hover/card:shadow-[0_0_20px_rgba(212,175,55,0.15)]">
                  {/* Thumbnail Image */}
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className={cn(
                        "h-full w-full object-cover transition-all duration-300",
                        isHovered ? "scale-110 opacity-50" : "opacity-100"
                      )}
                    />

                    {/* Preview Video or Play Icon */}
                    {isHovered && isAutoPlaying && video.preview ? (
                      <video
                        src={video.preview}
                        autoPlay
                        muted
                        loop
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-opacity duration-300">
                        <div className="rounded-full bg-primary/20 p-4 backdrop-blur-sm border border-primary/50">
                          <Play className="h-8 w-8 text-primary fill-primary" />
                        </div>
                      </div>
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

                    {/* Duration Badge */}
                    <div className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-1 text-xs font-bold text-primary border border-primary/30 backdrop-blur-sm">
                      {video.duration}
                    </div>
                  </div>

                  {/* Video Info */}
                  <div className="p-3 space-y-2">
                    <h3 className="font-serif font-bold text-foreground line-clamp-2 text-sm group-hover/card:text-primary transition-colors">
                      {video.title}
                    </h3>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p className="hover:text-foreground transition-colors">{video.author}</p>
                      <p>{video.views}</p>
                    </div>
                  </div>
                </div>

                {/* Hover Tooltip */}
                {isHovered && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-full left-0 right-0 mt-2 p-3 bg-black/95 border border-primary/20 rounded-lg z-50 backdrop-blur-sm"
                  >
                    <p className="text-xs text-muted-foreground">
                      {isAutoPlaying
                        ? "🎬 Preview playing..."
                        : `Hover for ${Math.ceil((10000 - hoverTime) / 1000)}s to preview`}
                    </p>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Navigation Buttons */}
        {videos.length > 5 && (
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
