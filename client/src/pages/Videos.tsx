import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Play, Eye, Heart } from "lucide-react";
import { useLocation } from "wouter";

const mockVideos = [
  { id: 1, title: "Mysterious Encounters", creator: "Jack D. Stranger", views: 125000, likes: 8500, thumbnail: "https://via.placeholder.com/300x170?text=Video+1" },
  { id: 2, title: "Strange Phenomena Explained", creator: "Mystery Master", views: 98000, likes: 6200, thumbnail: "https://via.placeholder.com/300x170?text=Video+2" },
  { id: 3, title: "Unexplained Events", creator: "Truth Seeker", views: 156000, likes: 11200, thumbnail: "https://via.placeholder.com/300x170?text=Video+3" },
  { id: 4, title: "Hidden Truths", creator: "Jack D. Stranger", views: 203000, likes: 15600, thumbnail: "https://via.placeholder.com/300x170?text=Video+4" },
  { id: 5, title: "Beyond Reality", creator: "Cosmic Explorer", views: 87000, likes: 5400, thumbnail: "https://via.placeholder.com/300x170?text=Video+5" },
  { id: 6, title: "The Unknown World", creator: "Jack D. Stranger", views: 312000, likes: 22100, thumbnail: "https://via.placeholder.com/300x170?text=Video+6" },
];

export default function Videos() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold text-primary mb-2">Videos</h1>
          <p className="text-muted-foreground">Explore our collection of mysterious and intriguing content</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockVideos.map((video) => (
            <Card 
              key={video.id}
              className="bg-secondary/50 border-primary/20 hover:border-primary/50 transition-all cursor-pointer overflow-hidden group"
              onClick={() => setLocation(`/watch/${video.id}`)}
            >
              <div className="relative overflow-hidden h-40">
                <img 
                  src={video.thumbnail} 
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                  <Play className="h-12 w-12 text-primary opacity-0 group-hover:opacity-100 transition-opacity" fill="currentColor" />
                </div>
              </div>
              
              <div className="p-4">
                <h3 className="font-semibold text-foreground mb-1 line-clamp-2">{video.title}</h3>
                <p className="text-sm text-muted-foreground mb-3">{video.creator}</p>
                
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    <span>{(video.views / 1000).toFixed(0)}K</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Heart className="h-4 w-4" />
                    <span>{(video.likes / 1000).toFixed(1)}K</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
