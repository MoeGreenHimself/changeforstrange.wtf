import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2, ArrowRight, User, Sparkles } from "lucide-react";
import { toast } from "sonner";

export default function SimpleProfileCreation() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<"role-selection" | "profile-setup">("role-selection");
  const [selectedRole, setSelectedRole] = useState<"creator" | "consumer" | null>(null);
  const [loading, setLoading] = useState(false);

  // Profile form state
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  const updateProfileMutation = trpc.profiles.updateProfile.useMutation();

  const handleRoleSelection = (role: "creator" | "consumer") => {
    setSelectedRole(role);
    setStep("profile-setup");
  };

  const handleCreateProfile = async () => {
    if (!bio.trim()) {
      toast.error("Please enter a bio");
      return;
    }

    setLoading(true);
    try {
      await updateProfileMutation.mutateAsync({
        bio,
        avatar: avatarUrl,
      });

      toast.success("Profile updated successfully!");
      setLocation("/home");
    } catch (error) {
      toast.error("Failed to update profile");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="p-8 max-w-md w-full">
          <p className="text-center text-muted-foreground">Please log in to create a profile</p>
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
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Step 1: Role Selection */}
        {step === "role-selection" && (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h1 className="text-4xl font-bold">Welcome to STRANGE</h1>
              <p className="text-muted-foreground">Choose your profile type</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Creator Option */}
              <Card
                className="p-8 cursor-pointer hover:border-primary transition-colors"
                onClick={() => handleRoleSelection("creator")}
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-blue-500" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Creator</h2>
                    <p className="text-sm text-muted-foreground mt-2">
                      Upload videos, go live, and earn money
                    </p>
                  </div>
                  <Button className="w-full gap-2">
                    Become Creator
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </Card>

              {/* Consumer Option */}
              <Card
                className="p-8 cursor-pointer hover:border-primary transition-colors"
                onClick={() => handleRoleSelection("consumer")}
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <User className="w-6 h-6 text-purple-500" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Viewer</h2>
                    <p className="text-sm text-muted-foreground mt-2">
                      Watch content and support creators
                    </p>
                  </div>
                  <Button className="w-full gap-2">
                    Continue as Viewer
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* Step 2: Profile Setup */}
        {step === "profile-setup" && (
          <Card className="p-8">
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold">Create Your Profile</h1>
                <p className="text-muted-foreground mt-2">
                  Set up your {selectedRole === "creator" ? "creator" : "viewer"} profile
                </p>
              </div>

              {/* Display Name */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Display Name *</label>
                <Input
                  placeholder="Your name or handle"
                  value={user?.name || ""}
                  disabled={true}
                />
              </div>

              {/* Bio */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Bio</label>
                <textarea
                  placeholder="Tell us about yourself"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  disabled={loading}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  rows={4}
                />
              </div>

              {/* Avatar URL */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Avatar URL</label>
                <Input
                  placeholder="https://example.com/avatar.jpg"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  disabled={loading}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <Button
                  onClick={() => {
                    setStep("role-selection");
                    setSelectedRole(null);
                  }}
                  variant="outline"
                  disabled={loading}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button
                  onClick={handleCreateProfile}
                  disabled={loading || !bio.trim()}
                  className="flex-1 gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      Create Profile
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
