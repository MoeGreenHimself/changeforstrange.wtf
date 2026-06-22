import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Upload, X, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface VideoUploaderProps {
  onUploadComplete?: (videoId: number) => void;
}

export function VideoUploader({ onUploadComplete }: VideoUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [videoTitle, setVideoTitle] = useState("");
  const [videoDescription, setVideoDescription] = useState("");
  const [categoryId, setCategoryId] = useState(1);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initiateUploadMutation = trpc.videoUpload.initiateUpload.useMutation();
  const completeUploadMutation = trpc.videoUpload.completeUpload.useMutation();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type.startsWith("video/")) {
        setSelectedFile(file);
      } else {
        toast.error("Please select a video file");
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith("video/")) {
        setSelectedFile(file);
      } else {
        toast.error("Please select a video file");
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a video file");
      return;
    }

    if (!videoTitle.trim()) {
      toast.error("Please enter a video title");
      return;
    }

    setIsUploading(true);

    try {
      // Step 1: Initiate upload
      const initiateResult = await initiateUploadMutation.mutateAsync({
        filename: selectedFile.name,
        mimeType: selectedFile.type,
        size: selectedFile.size,
      });

      // Step 2: Upload file to S3
      const formData = new FormData();
      formData.append("file", selectedFile);

      const uploadResponse = await fetch(initiateResult.uploadUrl, {
        method: "PUT",
        body: selectedFile,
        headers: {
          "Content-Type": selectedFile.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error("Failed to upload video");
      }

      // Simulate progress
      for (let i = 0; i <= 100; i += 10) {
        setUploadProgress(i);
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      // Step 3: Complete upload and create video record
      const completeResult = await completeUploadMutation.mutateAsync({
        videoKey: initiateResult.videoKey,
        title: videoTitle,
        description: videoDescription,
        categoryId: categoryId,
        isPublished: true,
      });

      toast.success("Video uploaded successfully!");

      // Reset form
      setSelectedFile(null);
      setVideoTitle("");
      setVideoDescription("");
      setCategoryId(1);
      setUploadProgress(0);

      if (onUploadComplete && completeResult.videoId) {
        onUploadComplete(completeResult.videoId);
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload video");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* File Upload Area */}
      <Card
        className={`p-8 border-2 border-dashed transition-colors cursor-pointer ${
          isDragging
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-primary/50"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          onChange={handleFileSelect}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center gap-4">
          <Upload className="w-12 h-12 text-muted-foreground" />
          <div className="text-center">
            <p className="text-lg font-semibold text-foreground">
              {selectedFile ? selectedFile.name : "Drag and drop your video here"}
            </p>
            <p className="text-sm text-muted-foreground">
              or click to browse (Max 5GB)
            </p>
          </div>
        </div>
      </Card>

      {/* Video Details */}
      {selectedFile && (
        <Card className="p-6 space-y-4">
          <h3 className="text-lg font-semibold">Video Details</h3>

          <div>
            <label className="text-sm font-medium">Title *</label>
            <Input
              placeholder="Enter video title"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              maxLength={255}
              disabled={isUploading}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {videoTitle.length}/255
            </p>
          </div>

          <div>
            <label className="text-sm font-medium">Description</label>
            <textarea
              placeholder="Describe your video"
              value={videoDescription}
              onChange={(e) => setVideoDescription(e.target.value)}
              maxLength={2000}
              rows={4}
              disabled={isUploading}
              className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
            />
            <p className="text-xs text-muted-foreground mt-1">
              {videoDescription.length}/2000
            </p>
          </div>

          <div>
            <label className="text-sm font-medium">Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(parseInt(e.target.value))}
              disabled={isUploading}
              className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
            >
              <option value={1}>Gaming</option>
              <option value={2}>Music</option>
              <option value={3}>Creative</option>
              <option value={4}>Just Chatting</option>
              <option value={5}>Other</option>
            </select>
          </div>

          {/* Upload Progress */}
          {isUploading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Uploading...</span>
                <span className="text-sm text-muted-foreground">{uploadProgress}%</span>
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handleUpload}
              disabled={isUploading || !videoTitle.trim()}
              className="flex-1 gap-2"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Upload Video
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedFile(null);
                setVideoTitle("");
                setVideoDescription("");
                setUploadProgress(0);
              }}
              disabled={isUploading}
              className="gap-2"
            >
              <X className="w-4 h-4" />
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {/* File Info */}
      {selectedFile && (
        <Card className="p-4 bg-muted/50">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">File Name</p>
              <p className="font-mono text-foreground break-all">{selectedFile.name}</p>
            </div>
            <div>
              <p className="text-muted-foreground">File Size</p>
              <p className="font-mono text-foreground">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">File Type</p>
              <p className="font-mono text-foreground">{selectedFile.type}</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
