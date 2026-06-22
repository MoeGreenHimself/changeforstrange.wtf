import { useState } from "react";
import { logPerformance } from "../lib/runtime-telemetry";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, X } from "lucide-react";

export function ShortsUpload() {
  const [video, setVideo] = useState<string | null>(null);
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const [tags, setTags] = useState("");
  const [fileName, setFileName] = useState("");

  const onVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (typeof window === "undefined") return;
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const url = URL.createObjectURL(file);
    setVideo(url);

    // Generate thumbnail from video
    const videoEl = document.createElement("video");
    videoEl.src = url;
    videoEl.currentTime = 0.1;
    videoEl.onloadeddata = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 320;
      canvas.height = 180;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
        setThumbnail(canvas.toDataURL("image/jpeg"));
        logPerformance("short_upload_thumbnail_generated", 0);
      }
    };
  };

  const save = () => {
    if (!video) return;
    logPerformance("short_upload", 0);
    // In a real implementation, this would call a tRPC mutation
    alert("Short uploaded! (Mock)");
    resetForm();
  };

  const resetForm = () => {
    setVideo(null);
    setThumbnail(null);
    setTags("");
    setFileName("");
  };

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Upload a Short</h1>

        <div className="space-y-6">
          {/* Video Upload Area */}
          <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
            <input
              type="file"
              accept="video/*"
              onChange={onVideoUpload}
              className="hidden"
              id="video-upload"
            />
            <label htmlFor="video-upload" className="cursor-pointer">
              <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg font-semibold mb-2">Click to upload or drag and drop</p>
              <p className="text-sm text-muted-foreground">MP4, WebM, or other video formats</p>
            </label>
          </div>

          {/* Video Preview */}
          {video && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">File: {fileName}</p>
                <button
                  onClick={() => setVideo(null)}
                  className="text-destructive hover:text-destructive/80"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <video
                src={video}
                controls
                className="w-full rounded-lg bg-black"
                style={{ maxHeight: "400px" }}
              />
            </div>
          )}

          {/* Thumbnail Preview */}
          {thumbnail && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Generated Thumbnail</p>
              <img
                src={thumbnail}
                alt="thumbnail"
                className="w-full rounded-lg"
                style={{ maxWidth: "320px" }}
              />
            </div>
          )}

          {/* Tags Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Tags (comma-separated)</label>
            <Input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="gaming, funny, music, ..."
              className="w-full"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={resetForm}>
              Clear
            </Button>
            <Button onClick={save} disabled={!video} className="bg-primary text-primary-foreground">
              Upload Short
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
