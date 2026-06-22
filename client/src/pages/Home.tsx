import { Button } from "@/components/ui/button";
import { Sparkles, User, Loader2 } from "lucide-react";
import { getLoginUrl } from "@/const";
import { LeftSidebar } from "@/components/LeftSidebar";
import { ShortsCarousel } from "@/components/ShortsCarousel";
import { HomepageCategoryBar } from "@/components/HomepageCategoryBar";
import { HomepageShortsBar } from "@/components/HomepageShortsBar";
import { DiscoveryBar } from "@/components/DiscoveryBar";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Home() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  // Query real videos from database
  const { data: videosData, isLoading: videosLoading } = trpc.videos.search.useQuery(
    { query: "", limit: 20, offset: 0 },
    { enabled: true }
  );

  // Query videos by content rating (featured)
  const { data: featuredData, isLoading: featuredLoading } = trpc.videos.getByContentRating.useQuery(
    { rating: "nsfw", limit: 6, offset: 0 },
    { enabled: true }
  );

  const videos = Array.isArray(videosData) ? videosData : (videosData as any)?.results || (videosData as any)?.videos || [];
  const featured = Array.isArray(featuredData) ? featuredData : (featuredData as any)?.videos || [];
  const isLoading = videosLoading || featuredLoading || authLoading;

  // Fallback mock data if no real videos exist
  const mockVideos = [
    {
      id: "1",
      title: "Hot adult content",
      author: "Adult Creator",
      creatorType: "Adult Creator",
      likes: "45K",
      views: "45K",
      thumbnail: "https://images.unsplash.com/photo-1611339555312-e607c04352fa?w=400&h=300&fit=crop",
      videoUrl: "https://example.com/video1.mp4",
    },
    {
      id: "2",
      title: "Exclusive adult entertainment",
      author: "Content Creator",
      creatorType: "Content Creator",
      likes: "32K",
      views: "32K",
      thumbnail: "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=400&h=300&fit=crop",
      videoUrl: "https://example.com/video2.mp4",
    },
    {
      id: "3",
      title: "Behind the scenes adult content",
      author: "Studio Creator",
      creatorType: "Studio Creator",
      likes: "78K",
      views: "78K",
      thumbnail: "https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=400&h=300&fit=crop",
      videoUrl: "https://example.com/video3.mp4",
    },
    {
      id: "4",
      title: "Exclusive content",
      author: "Premium Adult Creator",
      creatorType: "Premium Adult Creator",
      likes: "120K",
      views: "120K",
      thumbnail: "https://images.unsplash.com/photo-1535016120754-fd58615602f0?w=400&h=300&fit=crop",
      videoUrl: "https://example.com/video4.mp4",
    },
    {
      id: "5",
      title: "Premium adult content",
      author: "Adult Creator",
      creatorType: "Adult Creator",
      likes: "92K",
      views: "92K",
      thumbnail: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=400&h=300&fit=crop",
      videoUrl: "https://example.com/video5.mp4",
    },
    {
      id: "6",
      title: "Viral moment",
      author: "Popular Creator",
      creatorType: "Popular Creator",
      likes: "156K",
      views: "156K",
      thumbnail: "https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=400&h=300&fit=crop",
      videoUrl: "https://example.com/video6.mp4",
    },
  ];

  const displayVideos = videos.length > 0 ? videos : mockVideos;
  const displayFeatured = featured.length > 0 ? featured : mockVideos.slice(0, 3);

  const handleBecomCreator = () => {
    if (isAuthenticated) {
      setLocation('/profile/setup');
    } else {
      window.location.href = getLoginUrl();
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Left Sidebar */}
      <LeftSidebar />

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {/* Category Bar */}
        <HomepageCategoryBar />

        {/* Shorts Bar */}
        <HomepageShortsBar />

        {/* Discovery Bar */}
        <DiscoveryBar />

        <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-12">
          {/* Call-to-Action Buttons */}
          <div className="flex gap-4 justify-center mb-8">
            <Button
              onClick={handleBecomCreator}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold gap-2 px-6 py-3"
            >
              <Sparkles className="w-5 h-5" />
              {isAuthenticated ? "Become a Creator" : "Sign Up for Free"}
            </Button>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          )}

          {/* Shorts Carousel */}
          {!isLoading && displayVideos.length > 0 && (
            <ShortsCarousel shorts={displayVideos} />
          )}

          {/* Featured Section */}
          {!isLoading && (
            <section className="space-y-6">
              <h2 className="text-2xl font-serif font-bold text-primary tracking-wider border-l-4 border-primary pl-4">
                Featured Content
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayFeatured.map((video: any) => (
                  <div
                    key={video.id}
                    onClick={() => setLocation(`/watch/${video.id}`)}
                    className="cursor-pointer group"
                  >
                    {/* Thumbnail */}
                    <div className="relative mb-3 overflow-hidden rounded-lg border border-primary/20 group-hover:border-primary/50 transition-colors">
                      <img
                        src={video.thumbnail || "https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=400&h=300&fit=crop"}
                        alt={video.title}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    {/* Video Info */}
                    <div>
                      <h3 className="font-bold text-foreground mb-1 line-clamp-2 group-hover:text-primary transition-colors">
                        {video.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-1">
                        {video.creator?.name || video.creatorName || video.author || "Unknown Creator"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {video.views || video.viewCount || "0"} views
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Latest Videos Section */}
          {!isLoading && displayVideos.length > 0 && (
            <section className="space-y-6">
              <h2 className="text-2xl font-serif font-bold text-primary tracking-wider border-l-4 border-primary pl-4">
                Latest Videos
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayVideos.slice(0, 6).map((video: any) => (
                  <div
                    key={video.id}
                    onClick={() => setLocation(`/watch/${video.id}`)}
                    className="cursor-pointer group"
                  >
                    {/* Thumbnail */}
                    <div className="relative mb-3 overflow-hidden rounded-lg border border-primary/20 group-hover:border-primary/50 transition-colors">
                      <img
                        src={video.thumbnail || "https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=400&h=300&fit=crop"}
                        alt={video.title}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    {/* Video Info */}
                    <div>
                      <h3 className="font-bold text-foreground mb-1 line-clamp-2 group-hover:text-primary transition-colors">
                        {video.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-1">
                        {video.creator?.name || video.creatorName || video.author || "Unknown Creator"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {video.views || video.viewCount || "0"} views
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Empty State */}
          {!isLoading && displayVideos.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No videos available yet. Be the first to upload!</p>
              <Button
                onClick={handleBecomCreator}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold gap-2"
              >
                <Sparkles className="w-5 h-5" />
                Start Creating
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
