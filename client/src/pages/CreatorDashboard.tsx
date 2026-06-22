import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VideoUploader } from "@/components/VideoUploader";
import { BarChart3, Video, Radio, TrendingUp, DollarSign, Settings } from "lucide-react";
import { toast } from "sonner";

export default function CreatorDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch creator data
  const { data: creatorData } = trpc.profiles.getProfile.useQuery(
    { userId: user?.id || 0 },
    { enabled: !!user?.id }
  );

  const { data: videosData } = trpc.videos.search.useQuery(
    { query: "", limit: 50 },
    { enabled: !!user?.id }
  );

  const { data: analyticsData } = trpc.analytics.getPerformanceSummary.useQuery(
    { days: 30 },
    { enabled: !!user?.id }
  );

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="p-8 max-w-md w-full">
          <p className="text-center text-muted-foreground">Please log in to access creator dashboard</p>
          <Button
            onClick={() => setLocation("/")}
            className="w-full mt-4"
          >
            Go Home
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Creator Dashboard</h1>
              <p className="text-muted-foreground mt-1">Manage your content and analytics</p>
            </div>
            <Button
              onClick={() => setLocation("/creator/settings")}
              variant="outline"
              className="gap-2"
            >
              <Settings className="w-4 h-4" />
              Settings
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="videos" className="gap-2">
              <Video className="w-4 h-4" />
              <span className="hidden sm:inline">Videos</span>
            </TabsTrigger>
            <TabsTrigger value="streams" className="gap-2">
              <Radio className="w-4 h-4" />
              <span className="hidden sm:inline">Streams</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2">
              <TrendingUp className="w-4 h-4" />
              <span className="hidden sm:inline">Analytics</span>
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Stats Cards */}
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Views</p>
                    <p className="text-3xl font-bold text-foreground mt-2">
                      {(analyticsData?.data?.totalImpressions || 0).toLocaleString()}
                    </p>
                  </div>
                  <BarChart3 className="w-8 h-8 text-primary opacity-50" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Clicks</p>
                    <p className="text-3xl font-bold text-foreground mt-2">
                      {(analyticsData?.data?.totalClicks || 0).toLocaleString()}
                    </p>
                  </div>
                  <Video className="w-8 h-8 text-blue-500 opacity-50" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">CTR</p>
                    <p className="text-3xl font-bold text-foreground mt-2">
                      {((analyticsData?.data?.ctr || 0) * 100).toFixed(2)}%
                    </p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-500 opacity-50" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Earnings</p>
                    <p className="text-3xl font-bold text-foreground mt-2">
                      ${(analyticsData?.data?.earnings || 0).toFixed(2)}
                    </p>
                  </div>
                  <DollarSign className="w-8 h-8 text-yellow-500 opacity-50" />
                </div>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Button
                  onClick={() => setLocation("/go-live")}
                  className="gap-2 bg-red-600 hover:bg-red-700"
                >
                  <Radio className="w-4 h-4" />
                  Go Live
                </Button>
                <Button
                  onClick={() => setActiveTab("videos")}
                  variant="outline"
                  className="gap-2"
                >
                  <Video className="w-4 h-4" />
                  Upload Video
                </Button>
                <Button
                  onClick={() => setLocation("/creator/analytics/search")}
                  variant="outline"
                  className="gap-2"
                >
                  <TrendingUp className="w-4 h-4" />
                  View Analytics
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* Videos Tab */}
          <TabsContent value="videos" className="space-y-6 mt-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Upload New Video</h3>
              <VideoUploader
                onUploadComplete={(videoId) => {
                  toast.success(`Video uploaded! ID: ${videoId}`);
                }}
              />
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Your Videos</h3>
              {videosData && videosData.length > 0 ? (
                <div className="space-y-3">
                  {videosData.map((video: any) => (
                    <div
                      key={video.id}
                      className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{video.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {video.viewCount} views • {new Date(video.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm">
                        Edit
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  No videos uploaded yet. Upload your first video above!
                </p>
              )}
            </Card>
          </TabsContent>

          {/* Streams Tab */}
          <TabsContent value="streams" className="space-y-6 mt-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Live Streams</h3>
              <div className="text-center py-8">
                <Radio className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-muted-foreground mb-4">No active streams</p>
                <Button
                  onClick={() => setLocation("/go-live")}
                  className="gap-2 bg-red-600 hover:bg-red-700"
                >
                  <Radio className="w-4 h-4" />
                  Start Streaming Now
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6 mt-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Search Performance Analytics</h3>
              <p className="text-muted-foreground mb-4">
                Track which search terms are driving traffic to your content
              </p>
              <Button
                onClick={() => setLocation("/creator/analytics/search")}
                className="gap-2"
              >
                <TrendingUp className="w-4 h-4" />
                View Detailed Analytics
              </Button>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="p-6">
                <h4 className="font-semibold mb-3">Top Search Terms</h4>
                <p className="text-sm text-muted-foreground">
                  Coming soon: View your top performing search terms
                </p>
              </Card>

              <Card className="p-6">
                <h4 className="font-semibold mb-3">Trending Keywords</h4>
                <p className="text-sm text-muted-foreground">
                  Coming soon: Discover trending keywords in your category
                </p>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
