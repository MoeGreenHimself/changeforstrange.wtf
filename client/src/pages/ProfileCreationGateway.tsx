import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export default function ProfileCreationGateway() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<"role" | "details" | "complete">("role");
  const [userRole, setUserRole] = useState<"creator" | "viewer" | null>(null);
  const [formData, setFormData] = useState({
    username: "",
    bio: "",
  });

  const updateProfileMutation = trpc.creatorProfileContent.updateProfile.useMutation({
    onSuccess: () => {
      setStep("complete");
      setTimeout(() => {
        setLocation("/");
      }, 2000);
    },
  });

  const handleRoleSelect = (role: "creator" | "viewer") => {
    setUserRole(role);
    setStep("details");
  };

  const handleSubmit = () => {
    updateProfileMutation.mutate({
      username: formData.username,
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8">
        {step === "role" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">Welcome to STRANGE</h1>
              <p className="text-muted-foreground">
                Choose your role to get started
              </p>
            </div>

            <div className="space-y-3">
              <Button
                onClick={() => handleRoleSelect("creator")}
                variant="default"
                className="w-full h-24 flex flex-col items-center justify-center"
              >
                <div className="text-xl font-semibold">Creator</div>
                <div className="text-sm text-muted-foreground">
                  Create and share content
                </div>
              </Button>

              <Button
                onClick={() => handleRoleSelect("viewer")}
                variant="outline"
                className="w-full h-24 flex flex-col items-center justify-center"
              >
                <div className="text-xl font-semibold">Viewer</div>
                <div className="text-sm text-muted-foreground">
                  Discover and enjoy content
                </div>
              </Button>
            </div>
          </div>
        )}

        {step === "details" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">Create Your Profile</h1>
              <p className="text-muted-foreground">
                {userRole === "creator"
                  ? "Set up your creator profile"
                  : "Set up your viewer profile"}
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Username
                </label>
                <Input
                  placeholder="Choose a username"
                  value={formData.username}
                  onChange={(e) =>
                    setFormData({ ...formData, username: e.target.value })
                  }
                />
              </div>

              {userRole === "creator" && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Bio
                  </label>
                  <Textarea
                    placeholder="Tell us about yourself"
                    value={formData.bio}
                    onChange={(e) =>
                      setFormData({ ...formData, bio: e.target.value })
                    }
                    rows={4}
                  />
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setStep("role")}
                className="flex-1"
              >
                Back
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!formData.username}
                className="flex-1"
              >
                Continue
              </Button>
            </div>
          </div>
        )}

        {step === "complete" && (
          <div className="space-y-6 text-center">
            <div>
              <div className="text-5xl mb-4">✓</div>
              <h1 className="text-3xl font-bold mb-2">Profile Created!</h1>
              <p className="text-muted-foreground">
                {userRole === "creator"
                  ? "Your creator profile is ready. Start uploading content!"
                  : "Your profile is ready. Start exploring!"}
              </p>
            </div>

            <p className="text-sm text-muted-foreground">
              Redirecting you to the home page...
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
