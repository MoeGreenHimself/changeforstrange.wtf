import { useState } from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { ProfileEditor } from "@/components/ProfileEditor";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Settings() {
  const { user } = useAuth();
  const { data: profile } = trpc.profiles.getProfile.useQuery(
    { userId: user?.id || 0 },
    { enabled: !!user?.id }
  );

  const [profileState, setProfile] = useState({
    bio: "Content creator exploring the strange and mysterious",
    avatar: "",
    banner: "",
    website: "https://example.com",
    twitter: "jackdstranger",
    instagram: "jackdstranger",
    tiktok: "jackdstranger",
    youtube: "jackdstranger",
  });

  const [notifications, setNotifications] = useState({
    inAppToasts: true,
    pushNotifications: true,
    emailNotifications: false,
    notificationCenter: true,
    videoUploadNotifications: true,
    creatorVerifiedNotifications: true,
    newFollowerNotifications: true,
    commentNotifications: true,
    liveStreamNotifications: true,
  });

  const [preferences, setPreferences] = useState({
    sfwOnly: false,
  });

  const handleProfileChange = (field: string, value: string) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleProfileSaved = () => {
    toast.success("Profile updated successfully");
  };

  const handleNotificationChange = (field: string, value: boolean) => {
    setNotifications((prev) => ({ ...prev, [field]: value }));
  };

  const handlePreferenceChange = (field: string, value: boolean) => {
    setPreferences((prev) => ({ ...prev, [field]: value }));
  };

  const updateProfileMutation = trpc.profiles.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("Profile updated successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update profile");
    },
  });

  const handleSaveProfile = async () => {
    try {
      await updateProfileMutation.mutateAsync(profile);
    } catch (error) {
      console.error("Error saving profile:", error);
    }
  };

  const handleSaveNotifications = () => {
    // TODO: Implement notification preferences update via tRPC
    toast.success("Notification preferences updated");
  };

  const handleSavePreferences = () => {
    // TODO: Implement content preferences update via tRPC
    toast.success("Content preferences updated");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Settings</h1>

        <Tabs defaultValue="profile" className="w-full max-w-4xl">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            {profile && (
              <ProfileEditor
                profile={profile}
                onSave={handleProfileSaved}
              />
            )}
            {!profile && (
              <Card className="p-6">
                <p className="text-muted-foreground">Loading profile...</p>
              </Card>
            )}
            {/* Old form hidden for reference
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-6">Edit Profile</h2>

              <div className="space-y-6">
                <div>
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    placeholder="Tell us about yourself"
                    value={profile.bio}
                    onChange={(e) => handleProfileChange("bio", e.target.value)}
                    className="mt-2"
                    maxLength={500}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {profile.bio.length}/500 characters
                  </p>
                </div>

                <div>
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    type="url"
                    placeholder="https://example.com"
                    value={profile.website}
                    onChange={(e) => handleProfileChange("website", e.target.value)}
                    className="mt-2"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="twitter">Twitter</Label>
                    <Input
                      id="twitter"
                      placeholder="@username"
                      value={profile.twitter}
                      onChange={(e) => handleProfileChange("twitter", e.target.value)}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="instagram">Instagram</Label>
                    <Input
                      id="instagram"
                      placeholder="username"
                      value={profile.instagram}
                      onChange={(e) => handleProfileChange("instagram", e.target.value)}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="tiktok">TikTok</Label>
                    <Input
                      id="tiktok"
                      placeholder="@username"
                      value={profile.tiktok}
                      onChange={(e) => handleProfileChange("tiktok", e.target.value)}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="youtube">YouTube</Label>
                    <Input
                      id="youtube"
                      placeholder="@username"
                      value={profile.youtube}
                      onChange={(e) => handleProfileChange("youtube", e.target.value)}
                      className="mt-2"
                    />
                  </div>
                </div>

                <Button 
                  onClick={handleSaveProfile}
                  disabled={updateProfileMutation.isPending}
                  className="w-full md:w-auto"
                >
                  {updateProfileMutation.isPending ? "Saving..." : "Save Profile"}
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-6">Notification Channels</h2>

              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-medium">In-App Toasts</Label>
                    <p className="text-sm text-muted-foreground">
                      Show temporary notifications in the app
                    </p>
                  </div>
                  <Switch
                    checked={notifications.inAppToasts}
                    onCheckedChange={(value) =>
                      handleNotificationChange("inAppToasts", value)
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-medium">Push Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Browser push notifications
                    </p>
                  </div>
                  <Switch
                    checked={notifications.pushNotifications}
                    onCheckedChange={(value) =>
                      handleNotificationChange("pushNotifications", value)
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-medium">Email Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications via email
                    </p>
                  </div>
                  <Switch
                    checked={notifications.emailNotifications}
                    onCheckedChange={(value) =>
                      handleNotificationChange("emailNotifications", value)
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-medium">Notification Center</Label>
                    <p className="text-sm text-muted-foreground">
                      Show notifications in the notification center
                    </p>
                  </div>
                  <Switch
                    checked={notifications.notificationCenter}
                    onCheckedChange={(value) =>
                      handleNotificationChange("notificationCenter", value)
                    }
                  />
                </div>
              </div>

              <h3 className="text-lg font-semibold mb-4">Notification Types</h3>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Video Upload Notifications</Label>
                  <Switch
                    checked={notifications.videoUploadNotifications}
                    onCheckedChange={(value) =>
                      handleNotificationChange("videoUploadNotifications", value)
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label>Creator Verified Notifications</Label>
                  <Switch
                    checked={notifications.creatorVerifiedNotifications}
                    onCheckedChange={(value) =>
                      handleNotificationChange("creatorVerifiedNotifications", value)
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label>New Follower Notifications</Label>
                  <Switch
                    checked={notifications.newFollowerNotifications}
                    onCheckedChange={(value) =>
                      handleNotificationChange("newFollowerNotifications", value)
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label>Comment Notifications</Label>
                  <Switch
                    checked={notifications.commentNotifications}
                    onCheckedChange={(value) =>
                      handleNotificationChange("commentNotifications", value)
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label>Live Stream Notifications</Label>
                  <Switch
                    checked={notifications.liveStreamNotifications}
                    onCheckedChange={(value) =>
                      handleNotificationChange("liveStreamNotifications", value)
                    }
                  />
                </div>
              </div>

              <Button onClick={handleSaveNotifications} className="mt-6 w-full md:w-auto">
                Save Notification Settings
              </Button>
            </Card>
          </TabsContent>

          {/* Preferences Tab */}
          <TabsContent value="preferences" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-6">Content Preferences</h2>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-medium">SFW Only</Label>
                    <p className="text-sm text-muted-foreground">
                      Hide NSFW content from your feed
                    </p>
                  </div>
                  <Switch
                    checked={preferences.sfwOnly}
                    onCheckedChange={(value) =>
                      handlePreferenceChange("sfwOnly", value)
                    }
                  />
                </div>
              </div>

              <Button onClick={handleSavePreferences} className="mt-6 w-full md:w-auto">
                Save Preferences
              </Button>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-6">Security Settings</h2>
              <p className="text-muted-foreground">
                Security settings coming soon
              </p>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
