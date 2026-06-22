import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ConnectedAccounts } from "@/components/ConnectedAccounts";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, Save, Lock } from "lucide-react";

export default function CreatorSettings() {
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [isSaving, setIsSaving] = useState(false);

  // Fetch profile settings
  const settingsQuery = trpc.credentials.getProfileSettings.useQuery();
  const updateSettingsMutation = trpc.credentials.updateProfileSettings.useMutation();
  const enableTwoFactorMutation = trpc.credentials.enableTwoFactor.useMutation();
  const disableTwoFactorMutation = trpc.credentials.disableTwoFactor.useMutation();

  // Form state
  const [formData, setFormData] = useState({
    bio: "",
    website: "",
    socialLinks: {
      twitter: "",
      instagram: "",
      youtube: "",
      tiktok: "",
    },
    allowMessaging: true,
    allowTips: true,
    allowSubscriptions: true,
  });

  // Initialize form data when settings load
  if (settingsQuery.data && !formData.bio && settingsQuery.data.settings.bio) {
    setFormData({
      bio: settingsQuery.data.settings.bio || "",
      website: settingsQuery.data.settings.website || "",
      socialLinks: {
        twitter: (settingsQuery.data.settings.socialLinks?.twitter as string) || "",
        instagram: (settingsQuery.data.settings.socialLinks?.instagram as string) || "",
        youtube: (settingsQuery.data.settings.socialLinks?.youtube as string) || "",
        tiktok: (settingsQuery.data.settings.socialLinks?.tiktok as string) || "",
      },
      allowMessaging: settingsQuery.data.settings.allowMessaging,
      allowTips: settingsQuery.data.settings.allowTips,
      allowSubscriptions: settingsQuery.data.settings.allowSubscriptions,
    });
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      setFormData(prev => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked,
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSocialLinkChange = (platform: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [platform]: value,
      },
    }));
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      await updateSettingsMutation.mutateAsync({
        bio: formData.bio,
        website: formData.website,
        socialLinks: formData.socialLinks,
        allowMessaging: formData.allowMessaging,
        allowTips: formData.allowTips,
        allowSubscriptions: formData.allowSubscriptions,
      });
      toast.success("Settings saved successfully");
      settingsQuery.refetch();
    } catch (error) {
      toast.error("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleTwoFactor = async () => {
    try {
      if (settingsQuery.data?.settings.twoFactorEnabled) {
        await disableTwoFactorMutation.mutateAsync({});
        toast.success("Two-factor authentication disabled");
      } else {
        await enableTwoFactorMutation.mutateAsync({});
        toast.success("Two-factor authentication enabled");
      }
      settingsQuery.refetch();
    } catch (error) {
      toast.error("Failed to update two-factor authentication");
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Please log in to access creator settings</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Creator Settings</h1>
          <p className="text-muted-foreground mt-2">Manage your profile, accounts, and preferences</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="accounts">Accounts</TabsTrigger>
            <TabsTrigger value="privacy">Privacy</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Update your public profile details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    name="bio"
                    placeholder="Tell your audience about yourself..."
                    value={formData.bio}
                    onChange={handleInputChange}
                    className="min-h-24"
                  />
                  <p className="text-xs text-muted-foreground">{formData.bio.length}/500 characters</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    name="website"
                    type="url"
                    placeholder="https://yourwebsite.com"
                    value={formData.website}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold">Social Links</h3>
                  {Object.entries(formData.socialLinks).map(([platform, url]) => (
                    <div key={platform} className="space-y-2">
                      <Label htmlFor={platform} className="capitalize">{platform}</Label>
                      <Input
                        id={platform}
                        type="url"
                        placeholder={`https://${platform}.com/yourprofile`}
                        value={url}
                        onChange={(e) => handleSocialLinkChange(platform, e.target.value)}
                      />
                    </div>
                  ))}
                </div>

                <Button onClick={handleSaveSettings} disabled={isSaving} className="gap-2">
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Save Profile
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Accounts Tab */}
          <TabsContent value="accounts">
            <ConnectedAccounts onAccountsUpdated={() => settingsQuery.refetch()} />
          </TabsContent>

          {/* Privacy Tab */}
          <TabsContent value="privacy" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Privacy & Messaging</CardTitle>
                <CardDescription>Control who can interact with you</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">Allow Direct Messages</p>
                    <p className="text-sm text-muted-foreground">Let other users send you messages</p>
                  </div>
                  <input
                    type="checkbox"
                    name="allowMessaging"
                    checked={formData.allowMessaging}
                    onChange={handleInputChange}
                    className="w-5 h-5"
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">Allow Tips</p>
                    <p className="text-sm text-muted-foreground">Accept tips and donations from viewers</p>
                  </div>
                  <input
                    type="checkbox"
                    name="allowTips"
                    checked={formData.allowTips}
                    onChange={handleInputChange}
                    className="w-5 h-5"
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">Allow Subscriptions</p>
                    <p className="text-sm text-muted-foreground">Let viewers subscribe to your channel</p>
                  </div>
                  <input
                    type="checkbox"
                    name="allowSubscriptions"
                    checked={formData.allowSubscriptions}
                    onChange={handleInputChange}
                    className="w-5 h-5"
                  />
                </div>

                <Button onClick={handleSaveSettings} disabled={isSaving} className="gap-2">
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Save Privacy Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Security Settings</CardTitle>
                <CardDescription>Protect your account with security features</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Lock className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">Two-Factor Authentication</p>
                      <p className="text-sm text-muted-foreground">
                        {settingsQuery.data?.settings.twoFactorEnabled
                          ? "Enabled - Your account is protected"
                          : "Disabled - Add an extra layer of security"}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant={settingsQuery.data?.settings.twoFactorEnabled ? "destructive" : "default"}
                    onClick={handleToggleTwoFactor}
                  >
                    {settingsQuery.data?.settings.twoFactorEnabled ? "Disable" : "Enable"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
