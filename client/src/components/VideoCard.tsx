import { Video } from "@/lib/data";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Play } from "lucide-react";
import { useLocation } from "wouter";

interface VideoCardProps {
  video: Video;
  featured?: boolean;
}

export function VideoCard({ video, featured = false }: VideoCardProps) {
  const [, setLocation] = useLocation();

  const handleClick = () => {
    setLocation(`/watch/${video.id}`);
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      onClick={handleClick}
      className={cn(
        "group relative flex flex-col gap-3 cursor-pointer",
        featured ? "col-span-full md:col-span-2 lg:col-span-3" : ""
      )}
    >
      {/* Thumbnail Container */}
      <div className={cn(
        "relative overflow-hidden rounded-sm border border-primary/20 bg-black shadow-lg transition-all duration-500 group-hover:border-primary/60 group-hover:shadow-[0_0_20px_rgba(212,175,55,0.15)]",
        featured ? "aspect-video w-full" : "aspect-video"
      )}>
        <img 
          src={video.thumbnail} 
          alt={video.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
        />
        
        {/* Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-500" />

        {/* Duration Badge */}
        <div className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-1 text-xs font-bold text-primary border border-primary/30 backdrop-blur-sm">
          {video.duration}
        </div>

        {/* Play Icon Overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="rounded-full bg-primary/20 p-4 backdrop-blur-sm border border-primary/50">
            <Play className="h-8 w-8 text-primary fill-primary" />
          </div>
        </div>
      </div>

      {/* Meta Data */}
      <div className="flex gap-3 px-1">
        <div className="h-10 w-10 flex-shrink-0 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
           <span className="text-primary font-serif font-bold text-lg">{video.author[0]}</span>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className={cn(
            "font-serif font-bold leading-tight text-foreground group-hover:text-primary transition-colors duration-300",
            featured ? "text-2xl" : "text-base line-clamp-2"
          )}>
            {video.title}
          </h3>
          <div className="flex flex-col text-xs text-muted-foreground font-light tracking-wide">
            <span className="hover:text-foreground transition-colors">{video.author}</span>
            <span>{video.views} • {video.time}</span>
          </div>
          {featured && (
            <p className="mt-2 text-sm text-muted-foreground line-clamp-2 max-w-2xl">
              {video.description}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
