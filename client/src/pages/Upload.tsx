import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Cloud, Plus, Trash2, Link2 } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

export default function Upload() {
  const [selectedStorage, setSelectedStorage] = useState<string>("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [videoMetadata, setVideoMetadata] = useState({
    title: "",
    description: "",
    category: "other",
    tags: "",
    contentRating: "sfw",
  });

  const { data: storageProviders } = trpc.uploads.getStorageProviders.useQuery();
  const { data: connectedStorages } = trpc.uploads.getConnectedStorages.useQuery();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!selectedStorage) {
      toast.error("Please select a storage provider first");
      return;
    }

    // Validate file type
    if (!file.type.startsWith("video/")) {
      toast.error("Please select a valid video file");
      return;
    }

    // Start upload simulation
    setIsUploading(true);
    simulateUpload();
  };

  const simulateUpload = () => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 30;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setUploadProgress(100);
        setIsUploading(false);
        toast.success("Video uploaded successfully!");
      } else {
        setUploadProgress(Math.min(progress, 99));
      }
    }, 500);
  };

  const handleMetadataChange = (field: string, value: string) => {
    setVideoMetadata((prev) => ({ ...prev, [field]: value }));
  };

  const handlePublish = () => {
    if (!videoMetadata.title) {
      toast.error("Please enter a video title");
      return;
    }

    toast.success("Video published successfully!");
    setVideoMetadata({ title: "", description: "", category: "other", tags: "", contentRating: "sfw" });
    setUploadProgress(0);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Upload Video</h1>

        <Tabs defaultValue="storage" className="w-full max-w-4xl">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="storage">Storage</TabsTrigger>
            <TabsTrigger value="upload">Upload</TabsTrigger>
            <TabsTrigger value="metadata">Metadata</TabsTrigger>
          </TabsList>

          {/* Storage Tab */}
          <TabsContent value="storage" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-6">Select Storage Provider</h2>

              <div className="space-y-4">
                <div>
                  <h3 className="font-medium mb-3">Connected Storages</h3>
                  {connectedStorages && connectedStorages.length > 0 ? (
                    <div className="space-y-2">
                      {connectedStorages.map((storage) => (
                        <div key={storage.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">{storage.providerId}</p>
                            <p className="text-sm text-muted-foreground">{storage.folderPath}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant={selectedStorage === storage.id.toString() ? "default" : "outline"}
                              onClick={() => setSelectedStorage(storage.id.toString())}
                            >
                              Select
                            </Button>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No connected storages. Connect one below.</p>
                  )}
                </div>

                <div className="border-t pt-6">
                  <h3 className="font-medium mb-3">Available Providers</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {storageProviders?.map((provider) => (
                      <Button
                        key={provider.id}
                        variant="outline"
                        className="h-auto flex flex-col items-start p-4"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <Cloud className="w-4 h-4" />
                          <span className="font-medium">{provider.name}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">{provider.description}</p>
                        <span className="text-xs mt-2 text-primary">Connect</span>
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Upload Tab */}
          <TabsContent value="upload" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-6">Upload Video File</h2>

              {!isUploading ? (
                <div className="border-2 border-dashed border-primary/20 rounded-lg p-12 text-center cursor-pointer hover:border-primary/40 transition">
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="video-input"
                  />
                  <label htmlFor="video-input" className="cursor-pointer">
                    <Cloud className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-lg font-medium mb-2">Drag and drop your video here</p>
                    <p className="text-sm text-muted-foreground mb-4">or click to select a file</p>
                    <p className="text-xs text-muted-foreground">Maximum file size: 50GB</p>
                  </label>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium">Uploading...</span>
                      <span className="text-sm text-muted-foreground">{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} className="h-2" />
                  </div>
                  <p className="text-sm text-muted-foreground text-center">
                    {uploadProgress === 100 ? "Upload complete! Proceed to metadata." : "Please wait while your video is being uploaded..."}
                  </p>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Metadata Tab */}
          <TabsContent value="metadata" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-6">Video Details</h2>

              <div className="space-y-6">
                <div>
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    placeholder="Enter video title"
                    value={videoMetadata.title}
                    onChange={(e) => handleMetadataChange("title", e.target.value)}
                    className="mt-2"
                    maxLength={255}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {videoMetadata.title.length}/255 characters
                  </p>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your video"
                    value={videoMetadata.description}
                    onChange={(e) => handleMetadataChange("description", e.target.value)}
                    className="mt-2"
                    maxLength={5000}
                    rows={5}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {videoMetadata.description.length}/5000 characters
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Category *</Label>
                    <Select value={videoMetadata.category} onValueChange={(value) => handleMetadataChange("category", value)}>
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="other">Other</SelectItem>
                        <SelectItem value="music">Music</SelectItem>
                        <SelectItem value="entertainment">Entertainment</SelectItem>
                        <SelectItem value="education">Education</SelectItem>
                        <SelectItem value="gaming">Gaming</SelectItem>
                        <SelectItem value="vlog">Vlog</SelectItem>
                        <SelectItem value="tutorial">Tutorial</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="rating">Content Rating *</Label>
                    <Select value={videoMetadata.contentRating} onValueChange={(value) => handleMetadataChange("contentRating", value)}>
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sfw">Safe For Work (SFW)</SelectItem>
                        <SelectItem value="nsfw">Not Safe For Work (NSFW)</SelectItem>
                        <SelectItem value="restricted">Restricted</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="tags">Tags</Label>
                  <Input
                    id="tags"
                    placeholder="Separate tags with commas (e.g., tag1, tag2, tag3)"
                    value={videoMetadata.tags}
                    onChange={(e) => handleMetadataChange("tags", e.target.value)}
                    className="mt-2"
                  />
                </div>

                <div className="flex gap-3">
                  <Button onClick={handlePublish} disabled={uploadProgress < 100}>
                    Publish Video
                  </Button>
                  <Button variant="outline">Save as Draft</Button>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
