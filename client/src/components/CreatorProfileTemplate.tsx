import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Plus, Trash2, Edit2, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useFileUpload } from "@/hooks/useFileUpload";
import { toast } from "sonner";

interface CreatorProfileTemplateProps {
  creatorId?: number;
  isOwnProfile?: boolean;
}

export function CreatorProfileTemplate({ creatorId, isOwnProfile = false }: CreatorProfileTemplateProps) {
  const [activeTab, setActiveTab] = useState("gallery");
  const [isEditing, setIsEditing] = useState(false);
  const { uploading, error, uploadAvatar, uploadBanner, uploadGalleryImage } = useFileUpload();

  const profileQuery = trpc.creatorProfileContent.getProfile.useQuery();
  const galleryQuery = trpc.creatorProfileContent.getGallery.useQuery({
    creatorId,
    limit: 20,
  });
  const shortsQuery = trpc.creatorProfileContent.getShorts.useQuery({
    creatorId,
    limit: 20,
  });
  const videosQuery = trpc.creatorProfileContent.getLongFormVideos.useQuery({
    creatorId,
    limit: 20,
  });
  const gifsQuery = trpc.creatorProfileContent.getGifs.useQuery({
    creatorId,
    limit: 20,
  });

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await uploadAvatar(file);
      toast.success("Avatar uploaded successfully!");
      profileQuery.refetch();
    } catch (err) {
      toast.error(error || "Failed to upload avatar");
    }
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await uploadBanner(file);
      toast.success("Banner uploaded successfully!");
      profileQuery.refetch();
    } catch (err) {
      toast.error(error || "Failed to upload banner");
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await uploadGalleryImage(file);
      toast.success("Image added to gallery!");
      galleryQuery.refetch();
    } catch (err) {
      toast.error(error || "Failed to upload image");
    }
  };

  if (profileQuery.isLoading) {
    return <div className="flex justify-center items-center h-screen">Loading profile...</div>;
  }

  const profile = profileQuery.data;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Banner Section */}
      <div className="relative h-64 bg-gradient-to-r from-primary to-primary/50">
        {isOwnProfile && (
          <Button
            variant="secondary"
            size="sm"
            className="absolute top-4 right-4"
            onClick={() => setIsEditing(!isEditing)}
          >
            <Edit2 className="w-4 h-4 mr-2" />
            {isEditing ? "Done" : "Edit"}
          </Button>
        )}
        {isEditing && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleBannerUpload}
                disabled={uploading}
                className="hidden"
              />
              <Button
                variant="default"
                className="flex items-center gap-2"
                disabled={uploading}
                asChild
              >
                <span>
                  {uploading ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Upload className="w-4 h-4 mr-2" />
                  )}
                  {uploading ? "Uploading..." : "Upload Banner"}
                </span>
              </Button>
            </label>
          </div>
        )}
      </div>

      {/* Profile Header */}
      <div className="max-w-6xl mx-auto px-4 -mt-20 relative z-10">
        <div className="flex gap-6 items-end mb-8">
          {/* Avatar */}
          <div className="relative">
            <div className="w-40 h-40 rounded-full bg-gradient-to-br from-primary to-primary/50 border-4 border-background flex items-center justify-center text-4xl font-bold overflow-hidden">
              {profile?.username?.charAt(0).toUpperCase() || "C"}
            </div>
            {isEditing && (
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  disabled={uploading}
                  className="hidden"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  className="absolute bottom-0 right-0 rounded-full"
                  disabled={uploading}
                  asChild
                >
                  <span>
                    {uploading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                  </span>
                </Button>
              </label>
            )}
          </div>

          {/* Profile Info */}
          <div className="flex-1 pb-4">
            <h1 className="text-4xl font-bold mb-2">{profile?.username}</h1>
            <p className="text-muted-foreground mb-4">Verified Creator</p>
            <div className="flex gap-4">
              <div>
                <p className="text-2xl font-bold">1.2K</p>
                <p className="text-sm text-muted-foreground">Followers</p>
              </div>
              <div>
                <p className="text-2xl font-bold">45.8K</p>
                <p className="text-sm text-muted-foreground">Views</p>
              </div>
              <div>
                <p className="text-2xl font-bold">892</p>
                <p className="text-sm text-muted-foreground">Likes</p>
              </div>
            </div>
          </div>

          {!isOwnProfile && (
            <Button size="lg" className="mb-4">
              Follow
            </Button>
          )}
        </div>
      </div>

      {/* Content Tabs */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="gallery">Gallery</TabsTrigger>
            <TabsTrigger value="shorts">Shorts</TabsTrigger>
            <TabsTrigger value="videos">Videos</TabsTrigger>
            <TabsTrigger value="gifs">GIFs</TabsTrigger>
          </TabsList>

          {/* Gallery Tab */}
          <TabsContent value="gallery" className="space-y-6">
            {isEditing && (
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleGalleryUpload}
                  disabled={uploading}
                  className="hidden"
                  multiple
                />
                <Button
                  className="w-full"
                  variant="outline"
                  disabled={uploading}
                  asChild
                >
                  <span>
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Image to Gallery
                      </>
                    )}
                  </span>
                </Button>
              </label>
            )}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {galleryQuery.data?.images?.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <p className="text-muted-foreground">No gallery items yet</p>
                </div>
              ) : (
                galleryQuery.data?.images?.map((image: any) => (
                  <Card key={image.id} className="relative group overflow-hidden cursor-pointer">
                    <img
                      src={image.url}
                      alt={image.title}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
                    />
                    {isEditing && (
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Shorts Tab */}
          <TabsContent value="shorts" className="space-y-6">
            {isEditing && (
              <Button className="w-full" variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Upload Short
              </Button>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {shortsQuery.data?.shorts?.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <p className="text-muted-foreground">No shorts yet</p>
                </div>
              ) : (
                shortsQuery.data?.shorts?.map((short: any) => (
                  <Card key={short.id} className="relative group overflow-hidden">
                    <video
                      src={short.url}
                      className="w-full h-64 object-cover group-hover:scale-105 transition-transform"
                      controls
                    />
                    {isEditing && (
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Videos Tab */}
          <TabsContent value="videos" className="space-y-6">
            {isEditing && (
              <Button className="w-full" variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Upload Video
              </Button>
            )}
            <div className="space-y-4">
              {videosQuery.data?.videos?.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No videos yet</p>
                </div>
              ) : (
                videosQuery.data?.videos?.map((video: any) => (
                  <Card key={video.id} className="p-4 flex gap-4 group">
                    <div className="w-48 h-28 rounded overflow-hidden flex-shrink-0">
                      <video
                        src={video.url}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-2">{video.title}</h3>
                      <p className="text-sm text-muted-foreground mb-4">{video.description}</p>
                      <div className="flex gap-2">
                        <span className="text-xs bg-secondary px-2 py-1 rounded">
                          {Math.floor((video.duration || 0) / 60)}m {(video.duration || 0) % 60}s
                        </span>
                        {isEditing && (
                          <Button
                            variant="destructive"
                            size="sm"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* GIFs Tab */}
          <TabsContent value="gifs" className="space-y-6">
            {isEditing && (
              <Button className="w-full" variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Upload GIF
              </Button>
            )}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {gifsQuery.data?.gifs?.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <p className="text-muted-foreground">No GIFs yet</p>
                </div>
              ) : (
                gifsQuery.data?.gifs?.map((gif: any) => (
                  <Card key={gif.id} className="relative group overflow-hidden cursor-pointer">
                    <img
                      src={gif.url}
                      alt={gif.title}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
                    />
                    {isEditing && (
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
