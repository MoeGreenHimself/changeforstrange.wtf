import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import {
  Heart,
  Flame,
  Sparkles,
  Film,
  Radio,
  Zap,
  Music,
  Gamepad2,
  Microscope,
  BookOpen,
  Users,
  Trophy,
} from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

interface LeftSidebarProps {
  className?: string;
}

export function LeftSidebar({ className }: LeftSidebarProps) {
  const [, setLocation] = useLocation();
  const [activeGenre, setActiveGenre] = useState<string | null>(null);

  const mainItems = [
    { icon: Sparkles, label: "For You", href: "/for-you", id: "for-you" },
    { icon: Heart, label: "Favorites", href: "/favorites", id: "favorites" },
    { icon: Flame, label: "Trending", href: "/trending", id: "trending" },
    { icon: Film, label: "Full Movies", href: "/full-movies", id: "full-movies" },
    { icon: Radio, label: "Live Streams", href: "/live", id: "live" },
    { icon: Zap, label: "Shorts", href: "/shorts", id: "shorts" },
  ];

  const genres = [
    { icon: Music, label: "Music", id: "music" },
    { icon: Gamepad2, label: "Gaming", id: "gaming" },
    { icon: Microscope, label: "Science", id: "science" },
    { icon: BookOpen, label: "Education", id: "education" },
    { icon: Users, label: "Comedy", id: "comedy" },
    { icon: Trophy, label: "Sports", id: "sports" },
  ];

  const handleGenreClick = (genreId: string) => {
    setActiveGenre(genreId);
    setLocation(`/search?category=${genreId}`);
  };

  return (
    <div
      className={cn(
        "hidden lg:flex flex-col w-64 border-r border-primary/10 bg-black/50 backdrop-blur-sm h-screen sticky top-0 overflow-hidden",
        className
      )}
    >
      <ScrollArea className="flex-1 py-4">
        <div className="space-y-6 px-4">
          {/* Main Navigation */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest px-2 mb-3">
              Browse
            </p>
            {mainItems.map((item) => {
              const Icon = item.icon;
              return (
                <Button
                  key={item.id}
                  variant="ghost"
                  className={cn(
                    "w-full justify-start gap-3 px-3 py-2 text-sm font-medium transition-all",
                    activeGenre === item.id
                      ? "text-primary bg-primary/10 border-l-2 border-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-primary/5"
                  )}
                  onClick={() => {
                    setActiveGenre(item.id);
                    setLocation(item.href);
                  }}
                >
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Button>
              );
            })}
          </div>

          {/* Genres Section */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest px-2 mb-3">
              Genres
            </p>
            {genres.map((genre) => {
              const Icon = genre.icon;
              return (
                <Button
                  key={genre.id}
                  variant="ghost"
                  className={cn(
                    "w-full justify-start gap-3 px-3 py-2 text-sm font-medium transition-all",
                    activeGenre === genre.id
                      ? "text-primary bg-primary/10 border-l-2 border-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-primary/5"
                  )}
                  onClick={() => handleGenreClick(genre.id)}
                >
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  <span className="truncate">{genre.label}</span>
                </Button>
              );
            })}
          </div>

          {/* Divider */}
          <div className="h-px bg-primary/10 my-4" />

          {/* Quick Links */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest px-2 mb-3">
              Quick Links
            </p>
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-primary/5"
              onClick={() => setLocation("/about")}
            >
              About
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-primary/5"
              onClick={() => setLocation("/contact")}
            >
              Contact
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-primary/5"
              onClick={() => setLocation("/help")}
            >
              Help & Support
            </Button>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
