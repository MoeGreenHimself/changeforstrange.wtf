import React, { useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useNotifications } from "@/contexts/NotificationContext";
import { Loader2 } from "lucide-react";

export function NotificationSettings() {
  const { preferences, updatePreferences } = useNotifications();
  const { data: prefsData, isLoading } = trpc.notifications.getPreferences.useQuery();
  const updateMutation = trpc.notifications.updatePreferences.useMutation();

  useEffect(() => {
    if (prefsData) {
      updatePreferences(prefsData);
    }
  }, [prefsData, updatePreferences]);

  const handleToggle = (key: string, value: boolean) => {
    if (!prefsData) return;
    updateMutation.mutate({
      [key]: value,
    } as any);
    updatePreferences({ [key]: value } as any);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-gold-400" />
      </div>
    );
  }

  if (!prefsData) {
    return <div className="text-center text-slate-400">Failed to load notification settings</div>;
  }

  return (
    <div className="space-y-6">
      {/* Notification Channels */}
      <Card className="bg-slate-800 border-gold-400/20">
        <CardHeader>
          <CardTitle className="text-gold-400">Notification Channels</CardTitle>
          <CardDescription>Choose how you want to receive notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="inAppToasts" className="text-slate-300">
              In-App Toast Notifications
            </Label>
            <Switch
              id="inAppToasts"
              checked={Boolean(prefsData.inAppToasts)}
              onCheckedChange={(value) => handleToggle("inAppToasts", value)}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="pushNotifications" className="text-slate-300">
              Browser Push Notifications
            </Label>
            <Switch
              id="pushNotifications"
              checked={Boolean(prefsData.pushNotifications)}
              onCheckedChange={(value) => handleToggle("pushNotifications", value)}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="emailNotifications" className="text-slate-300">
              Email Notifications
            </Label>
            <Switch
              id="emailNotifications"
              checked={Boolean(prefsData.emailNotifications)}
              onCheckedChange={(value) => handleToggle("emailNotifications", value)}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="notificationCenter" className="text-slate-300">
              Notification Center
            </Label>
            <Switch
              id="notificationCenter"
              checked={Boolean(prefsData.notificationCenter)}
              onCheckedChange={(value) => handleToggle("notificationCenter", value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Notification Types */}
      <Card className="bg-slate-800 border-gold-400/20">
        <CardHeader>
          <CardTitle className="text-gold-400">Notification Types</CardTitle>
          <CardDescription>Choose which events trigger notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="videoUploadNotifications" className="text-slate-300">
              New Video Uploads
            </Label>
            <Switch
              id="videoUploadNotifications"
              checked={Boolean(prefsData.videoUploadNotifications)}
              onCheckedChange={(value) => handleToggle("videoUploadNotifications", value)}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="creatorVerifiedNotifications" className="text-slate-300">
              Creator Verification Status
            </Label>
            <Switch
              id="creatorVerifiedNotifications"
              checked={Boolean(prefsData.creatorVerifiedNotifications)}
              onCheckedChange={(value) => handleToggle("creatorVerifiedNotifications", value)}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="newFollowerNotifications" className="text-slate-300">
              New Followers
            </Label>
            <Switch
              id="newFollowerNotifications"
              checked={Boolean(prefsData.newFollowerNotifications)}
              onCheckedChange={(value) => handleToggle("newFollowerNotifications", value)}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="commentNotifications" className="text-slate-300">
              New Comments
            </Label>
            <Switch
              id="commentNotifications"
              checked={Boolean(prefsData.commentNotifications)}
              onCheckedChange={(value) => handleToggle("commentNotifications", value)}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="liveStreamNotifications" className="text-slate-300">
              Live Stream Notifications
            </Label>
            <Switch
              id="liveStreamNotifications"
              checked={Boolean(prefsData.liveStreamNotifications)}
              onCheckedChange={(value) => handleToggle("liveStreamNotifications", value)}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
