import { useLocation, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heart, Share2, Flag, MoreVertical } from "lucide-react";
import { useState } from "react";

export default function Watch() {
  const [, params] = useRoute("/watch/:id");
  const [liked, setLiked] = useState(false);
  const videoId = params?.id || "1";

  // Mock video data - in production this would come from tRPC
  const video = {
    id: videoId,
    title: "The Alchemy of Transformation",
    creator: "Jack D. Stranger",
    creatorId: 1,
    views: 15420,
    likes: 892,
    uploadedAt: "2 weeks ago",
    description: "Explore the mysterious transformation of matter and consciousness in this exclusive presentation.",
    videoUrl: "https://example.com/video.mp4",
    thumbnailUrl: "/featured-thumb.jpg",
    category: "Alchemy",
    tags: ["transformation", "alchemy", "consciousness"],
  };

  const relatedVideos = [
    { id: 2, title: "Sacred Geometry Revealed", creator: "Curator X", views: 8234, thumbnail: "/featured-thumb.jpg" },
    { id: 3, title: "The Hidden Symbols", creator: "Mystic Lens", views: 12450, thumbnail: "/featured-thumb.jpg" },
    { id: 4, title: "Dimensional Shifts", creator: "Reality Explorer", views: 5678, thumbnail: "/featured-thumb.jpg" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Video Section */}
          <div className="lg:col-span-2">
            {/* Video Player */}
            <div className="bg-black rounded-lg overflow-hidden mb-6 aspect-video flex items-center justify-center border border-primary/20">
              <div className="text-center">
                <div className="text-6xl mb-4">▶</div>
                <p className="text-muted-foreground">Video Player</p>
                <p className="text-sm text-muted-foreground mt-2">{video.videoUrl}</p>
              </div>
            </div>

            {/* Video Title and Stats */}
            <Card className="bg-card/50 border-primary/10 p-6 mb-6">
              <h1 className="text-3xl font-serif font-bold text-primary mb-4">{video.title}</h1>
              
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-6 border-b border-primary/10">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/20 border border-primary/50" />
                  <div>
                    <p className="font-semibold text-foreground">{video.creator}</p>
                    <p className="text-sm text-muted-foreground">{video.uploadedAt}</p>
                  </div>
                </div>
                <Button variant="default" className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Subscribe
                </Button>
              </div>

              {/* Stats */}
              <div className="flex flex-wrap gap-6 mb-6">
                <div>
                  <p className="text-sm text-muted-foreground">Views</p>
                  <p className="text-xl font-semibold text-foreground">{video.views.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Likes</p>
                  <p className="text-xl font-semibold text-foreground">{video.likes.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Category</p>
                  <p className="text-xl font-semibold text-foreground">{video.category}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setLiked(!liked)}
                  className={liked ? "bg-primary/10 border-primary text-primary" : ""}
                >
                  <Heart className="h-4 w-4 mr-2" fill={liked ? "currentColor" : "none"} />
                  {liked ? "Liked" : "Like"}
                </Button>
                <Button variant="outline" size="sm">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
                <Button variant="outline" size="sm">
                  <Flag className="h-4 w-4 mr-2" />
                  Report
                </Button>
                <Button variant="outline" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </Card>

            {/* Description */}
            <Card className="bg-card/50 border-primary/10 p-6">
              <h3 className="font-semibold text-foreground mb-3">About</h3>
              <p className="text-muted-foreground leading-relaxed">{video.description}</p>
              
              {video.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {video.tags.map((tag) => (
                    <span key={tag} className="px-3 py-1 bg-primary/10 text-primary text-sm rounded-full border border-primary/20">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Sidebar - Related Videos */}
          <div className="lg:col-span-1">
            <h3 className="font-serif font-bold text-primary mb-4 text-lg">Related Videos</h3>
            <div className="space-y-4">
              {relatedVideos.map((vid) => (
                <Card key={vid.id} className="bg-card/50 border-primary/10 overflow-hidden hover:border-primary/40 transition-colors cursor-pointer">
                  <div className="aspect-video bg-black/50 flex items-center justify-center">
                    <div className="text-2xl">▶</div>
                  </div>
                  <div className="p-3">
                    <p className="font-semibold text-foreground text-sm line-clamp-2">{vid.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{vid.creator}</p>
                    <p className="text-xs text-muted-foreground">{vid.views.toLocaleString()} views</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
