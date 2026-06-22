import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heart, Share2, MessageCircle, Users, Play } from "lucide-react";

interface UserProfile {
  id: number;
  userId: number;
  bio: string;
  avatar: string;
  banner: string;
  website: string;
  twitter: string;
  instagram: string;
  tiktok: string;
  youtube: string;
  followerCount: number;
  followingCount: number;
  totalViews: number;
}

export default function Profile() {
  const { userId } = useParams<{ userId: string }>();
  const [, setLocation] = useLocation();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch profile data
    if (userId) {
      setLoading(false);
      // Mock profile data for now
      setProfile({
        id: 1,
        userId: parseInt(userId),
        bio: "Content creator exploring the strange and mysterious",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
        banner: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&h=400&fit=crop",
        website: "https://example.com",
        twitter: "jackdstranger",
        instagram: "jackdstranger",
        tiktok: "jackdstranger",
        youtube: "jackdstranger",
        followerCount: 1250,
        followingCount: 342,
        totalViews: 125000,
      });
    }
  }, [userId]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!profile) {
    return <div className="flex items-center justify-center min-h-screen">Profile not found</div>;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Banner */}
      <div
        className="h-64 bg-cover bg-center"
        style={{ backgroundImage: `url(${profile.banner})` }}
      />

      {/* Profile Header */}
      <div className="container mx-auto px-4 -mt-24 relative z-10 mb-8">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          {/* Avatar */}
          <img
            src={profile.avatar}
            alt="Avatar"
            className="w-32 h-32 rounded-full border-4 border-background shadow-lg"
          />

          {/* Profile Info */}
          <div className="flex-1 pt-4">
            <h1 className="text-3xl font-bold mb-2">Creator Name</h1>
            <p className="text-muted-foreground mb-4 max-w-2xl">{profile.bio}</p>

            {/* Stats */}
            <div className="flex gap-8 mb-6 text-sm">
              <div>
                <div className="font-bold text-lg">{profile.followerCount.toLocaleString()}</div>
                <div className="text-muted-foreground">Followers</div>
              </div>
              <div>
                <div className="font-bold text-lg">{profile.followingCount.toLocaleString()}</div>
                <div className="text-muted-foreground">Following</div>
              </div>
              <div>
                <div className="font-bold text-lg">{profile.totalViews.toLocaleString()}</div>
                <div className="text-muted-foreground">Total Views</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 flex-wrap">
              <Button
                variant={isFollowing ? "outline" : "default"}
                onClick={() => setIsFollowing(!isFollowing)}
              >
                {isFollowing ? "Following" : "Follow"}
              </Button>
              <Button variant="outline" size="icon">
                <MessageCircle className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="icon">
                <Share2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content Tabs */}
      <div className="container mx-auto px-4">
        <Tabs defaultValue="videos" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="videos">Videos</TabsTrigger>
            <TabsTrigger value="streams">Streams</TabsTrigger>
            <TabsTrigger value="collections">Collections</TabsTrigger>
            <TabsTrigger value="about">About</TabsTrigger>
          </TabsList>

          <TabsContent value="videos" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="overflow-hidden cursor-pointer hover:opacity-80 transition">
                  <div className="aspect-video bg-muted flex items-center justify-center">
                    <Play className="w-12 h-12 text-muted-foreground" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold truncate">Video Title {i}</h3>
                    <p className="text-sm text-muted-foreground">1.2K views • 2 days ago</p>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="streams" className="space-y-6">
            <Card className="p-8 text-center">
              <p className="text-muted-foreground mb-4">No active streams</p>
              <Button>Start Streaming</Button>
            </Card>
          </TabsContent>

          <TabsContent value="collections" className="space-y-6">
            <Card className="p-8 text-center">
              <p className="text-muted-foreground mb-4">No collections yet</p>
              <Button>Create Collection</Button>
            </Card>
          </TabsContent>

          <TabsContent value="about" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">About</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Bio</label>
                  <p className="text-muted-foreground">{profile.bio}</p>
                </div>
                {profile.website && (
                  <div>
                    <label className="text-sm font-medium">Website</label>
                    <a href={profile.website} className="text-primary hover:underline">
                      {profile.website}
                    </a>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium">Social Links</label>
                  <div className="flex gap-3 mt-2">
                    {profile.twitter && (
                      <a href={`https://twitter.com/${profile.twitter}`} className="text-primary hover:underline">
                        Twitter
                      </a>
                    )}
                    {profile.instagram && (
                      <a href={`https://instagram.com/${profile.instagram}`} className="text-primary hover:underline">
                        Instagram
                      </a>
                    )}
                    {profile.tiktok && (
                      <a href={`https://tiktok.com/@${profile.tiktok}`} className="text-primary hover:underline">
                        TikTok
                      </a>
                    )}
                    {profile.youtube && (
                      <a href={`https://youtube.com/@${profile.youtube}`} className="text-primary hover:underline">
                        YouTube
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
