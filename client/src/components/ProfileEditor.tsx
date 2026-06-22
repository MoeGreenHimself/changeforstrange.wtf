import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Upload, Loader2 } from "lucide-react";

interface ProfileEditorProps {
  profile: any;
  onSave?: () => void;
}

export function ProfileEditor({ profile, onSave }: ProfileEditorProps) {
  const [bio, setBio] = useState(profile?.bio || "");
  const [website, setWebsite] = useState(profile?.website || "");
  const [twitter, setTwitter] = useState(profile?.twitter || "");
  const [instagram, setInstagram] = useState(profile?.instagram || "");
  const [avatarPreview, setAvatarPreview] = useState(profile?.avatar);
  const [bannerPreview, setBannerPreview] = useState(profile?.banner);
  const [isLoading, setIsLoading] = useState(false);

  const updateProfileMutation = trpc.profiles.updateProfile.useMutation();
  const uploadAvatarMutation = trpc.profiles.uploadAvatar.useMutation();
  const uploadBannerMutation = trpc.profiles.uploadBanner.useMutation();

  const handleFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(",")[1]; // Remove data:image/jpeg;base64, prefix
        resolve(base64);
      };
      reader.onerror = reject;
    });
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const base64 = await handleFileToBase64(file);
      setAvatarPreview(URL.createObjectURL(file));

      await uploadAvatarMutation.mutateAsync({
        fileData: base64,
        fileName: file.name,
      });

      onSave?.();
    } catch (error) {
      console.error("Avatar upload failed:", error);
      alert("Failed to upload avatar");
      setAvatarPreview(profile?.avatar);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const base64 = await handleFileToBase64(file);
      setBannerPreview(URL.createObjectURL(file));

      await uploadBannerMutation.mutateAsync({
        fileData: base64,
        fileName: file.name,
      });

      onSave?.();
    } catch (error) {
      console.error("Banner upload failed:", error);
      alert("Failed to upload banner");
      setBannerPreview(profile?.banner);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    setIsLoading(true);
    try {
      await updateProfileMutation.mutateAsync({
        bio: bio || undefined,
        website: website || undefined,
        twitter: twitter || undefined,
        instagram: instagram || undefined,
      });
      onSave?.();
    } catch (error) {
      console.error("Profile update failed:", error);
      alert("Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner Upload */}
      <Card className="relative h-40 bg-muted overflow-hidden group cursor-pointer">
        {bannerPreview && (
          <img
            src={bannerPreview}
            alt="Banner"
            className="w-full h-full object-cover"
          />
        )}
        <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
          <div className="text-center">
            <Upload className="w-6 h-6 text-white mx-auto mb-2" />
            <span className="text-sm text-white">Upload Banner</span>
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={handleBannerUpload}
            disabled={isLoading}
            className="hidden"
          />
        </label>
      </Card>

      {/* Avatar Upload */}
      <div className="flex gap-4">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-muted overflow-hidden border-4 border-background group cursor-pointer">
            {avatarPreview && (
              <img
                src={avatarPreview}
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            )}
            <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
              <Upload className="w-4 h-4 text-white" />
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                disabled={isLoading}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="flex-1 space-y-2">
          <div>
            <label className="text-sm font-medium block mb-1">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Tell us about yourself"
              disabled={isLoading}
              className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
            />
            <p className="text-xs text-muted-foreground mt-1">{bio.length}/500</p>
          </div>
        </div>
      </div>

      {/* Social Links */}
      <Card className="p-4 space-y-4">
        <h3 className="font-semibold">Social Links</h3>

        <div>
          <label className="text-sm font-medium block mb-1">Website</label>
          <Input
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://example.com"
            disabled={isLoading}
          />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Twitter</label>
          <Input
            value={twitter}
            onChange={(e) => setTwitter(e.target.value)}
            placeholder="@username"
            disabled={isLoading}
          />
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Instagram</label>
          <Input
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            placeholder="@username"
            disabled={isLoading}
          />
        </div>
      </Card>

      {/* Save Button */}
      <Button
        onClick={handleSaveProfile}
        disabled={isLoading}
        className="w-full"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Saving...
          </>
        ) : (
          "Save Profile"
        )}
      </Button>
    </div>
  );
}
