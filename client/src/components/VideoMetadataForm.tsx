import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { X, Plus } from "lucide-react";

interface VideoMetadata {
  title: string;
  description: string;
  categoryId: number;
  tags: string[];
  thumbnailUrl?: string;
  isPublic: boolean;
}

interface VideoMetadataFormProps {
  onSubmit: (metadata: VideoMetadata) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function VideoMetadataForm({ onSubmit, onCancel, isLoading }: VideoMetadataFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState(1);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [isPublic, setIsPublic] = useState(true);

  const handleAddTag = () => {
    if (tagInput.trim() && tags.length < 10) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (index: number) => {
    setTags(tags.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      alert("Please enter a video title");
      return;
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      categoryId,
      tags,
      isPublic,
    });
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Video Details</h3>

        {/* Title */}
        <div className="mb-4">
          <label className="text-sm font-medium block mb-2">Title *</label>
          <Input
            placeholder="Enter video title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={255}
            disabled={isLoading}
          />
          <p className="text-xs text-muted-foreground mt-1">
            {title.length}/255
          </p>
        </div>

        {/* Description */}
        <div className="mb-4">
          <label className="text-sm font-medium block mb-2">Description</label>
          <textarea
            placeholder="Describe your video content"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={2000}
            rows={5}
            disabled={isLoading}
            className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
          />
          <p className="text-xs text-muted-foreground mt-1">
            {description.length}/2000
          </p>
        </div>

        {/* Category */}
        <div className="mb-4">
          <label className="text-sm font-medium block mb-2">Category *</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(parseInt(e.target.value))}
            disabled={isLoading}
            className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
          >
            <option value={1}>Gaming</option>
            <option value={2}>Music</option>
            <option value={3}>Creative</option>
            <option value={4}>Just Chatting</option>
            <option value={5}>Other</option>
          </select>
        </div>

        {/* Tags */}
        <div className="mb-4">
          <label className="text-sm font-medium block mb-2">Tags (up to 10)</label>
          <div className="flex gap-2 mb-2">
            <Input
              placeholder="Add a tag and press Enter or click +"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              disabled={isLoading || tags.length >= 10}
              maxLength={50}
            />
            <Button
              onClick={handleAddTag}
              disabled={isLoading || !tagInput.trim() || tags.length >= 10}
              variant="outline"
              size="sm"
              className="gap-1"
            >
              <Plus className="w-4 h-4" />
              Add
            </Button>
          </div>

          {/* Tag Display */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/30 rounded-full text-sm"
                >
                  <span>{tag}</span>
                  <button
                    onClick={() => handleRemoveTag(index)}
                    className="hover:text-destructive transition-colors"
                    disabled={isLoading}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Privacy */}
        <div className="mb-4">
          <label className="text-sm font-medium block mb-2">Privacy</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={isPublic}
                onChange={() => setIsPublic(true)}
                disabled={isLoading}
              />
              <span className="text-sm">Public</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={!isPublic}
                onChange={() => setIsPublic(false)}
                disabled={isLoading}
              />
              <span className="text-sm">Private</span>
            </label>
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button
          onClick={handleSubmit}
          disabled={isLoading || !title.trim()}
          className="flex-1"
        >
          {isLoading ? "Publishing..." : "Publish Video"}
        </Button>
        <Button
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
