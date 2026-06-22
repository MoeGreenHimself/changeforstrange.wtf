import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Check, X, RefreshCw } from "lucide-react";

interface AutoTagSuggestionsProps {
  title: string;
  description?: string;
  contentType: string;
  videoUrl?: string;
  onTagsSelected: (tags: string[]) => void;
}

export function AutoTagSuggestions({
  title,
  description,
  contentType,
  videoUrl,
  onTagsSelected,
}: AutoTagSuggestionsProps) {
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
  const [rejectedTags, setRejectedTags] = useState<Set<string>>(new Set());

  // Suggest tags mutation
  const suggestMutation = trpc.autoTags.suggestTags.useMutation();

  // Refine tags mutation
  const refineMutation = trpc.autoTags.refineTags.useMutation();

  const handleSuggestTags = async () => {
    await suggestMutation.mutateAsync({
      title,
      description,
      contentType,
      videoUrl,
    });
  };

  const handleToggleTag = (tag: string) => {
    const newSelected = new Set(selectedTags);
    const newRejected = new Set(rejectedTags);

    if (newSelected.has(tag)) {
      newSelected.delete(tag);
    } else if (newRejected.has(tag)) {
      newRejected.delete(tag);
      newSelected.add(tag);
    } else {
      newSelected.add(tag);
    }

    setSelectedTags(newSelected);
    setRejectedTags(newRejected);
  };

  const handleRejectTag = (tag: string) => {
    const newSelected = new Set(selectedTags);
    const newRejected = new Set(rejectedTags);

    newSelected.delete(tag);
    newRejected.add(tag);

    setSelectedTags(newSelected);
    setRejectedTags(newRejected);
  };

  const handleRefine = async () => {
    if (!suggestMutation.data?.tags) return;

    await refineMutation.mutateAsync({
      originalTags: suggestMutation.data.tags,
      accepted: Array.from(selectedTags),
      rejected: Array.from(rejectedTags),
    });
  };

  const handleApply = () => {
    onTagsSelected(Array.from(selectedTags));
  };

  const currentTags = refineMutation.data?.tags || suggestMutation.data?.tags || [];

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold mb-2">AI-Powered Tag Suggestions</h3>
          <p className="text-sm text-muted-foreground">
            Let AI analyze your content and suggest relevant tags
          </p>
        </div>

        {!suggestMutation.data && !refineMutation.data ? (
          <Button
            onClick={handleSuggestTags}
            disabled={suggestMutation.isPending}
            className="w-full"
          >
            {suggestMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Generate Tag Suggestions
          </Button>
        ) : (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium mb-3">Suggested Tags:</p>
              <div className="flex flex-wrap gap-2">
                {currentTags.map((tag: any) => (
                  <Badge
                    key={tag.tag}
                    variant={
                      selectedTags.has(tag.tag)
                        ? "default"
                        : rejectedTags.has(tag.tag)
                          ? "secondary"
                          : "outline"
                    }
                    className="cursor-pointer px-3 py-1 text-xs"
                    onClick={() => handleToggleTag(tag.tag)}
                  >
                    <span className="flex items-center gap-1">
                      {tag.tag}
                      {selectedTags.has(tag.tag) && (
                        <Check className="h-3 w-3 ml-1" />
                      )}
                      {rejectedTags.has(tag.tag) && (
                        <X className="h-3 w-3 ml-1" />
                      )}
                    </span>
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Click tags to select/deselect, or right-click to reject
              </p>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleRefine}
                disabled={refineMutation.isPending || selectedTags.size === 0}
                variant="outline"
                className="flex-1"
              >
                {refineMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4 mr-2" />
                )}
                Refine Suggestions
              </Button>

              <Button
                onClick={handleApply}
                disabled={selectedTags.size === 0}
                className="flex-1"
              >
                <Check className="h-4 w-4 mr-2" />
                Apply {selectedTags.size} Tags
              </Button>
            </div>

            <div className="text-xs text-muted-foreground">
              Selected: {selectedTags.size} | Rejected: {rejectedTags.size}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
