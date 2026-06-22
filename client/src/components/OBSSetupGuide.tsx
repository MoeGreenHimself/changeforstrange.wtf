import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, Check, ChevronDown, ChevronUp } from "lucide-react";

interface OBSSetupGuideProps {
  streamKey: string;
  rtmpUrl?: string;
}

export function OBSSetupGuide({
  streamKey,
  rtmpUrl = "rtmp://change-for-strange.manus.space/live",
}: OBSSetupGuideProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const steps = [
    {
      title: "Open OBS Studio",
      description: "Launch OBS Studio on your computer",
    },
    {
      title: "Go to Settings",
      description: "Click Settings → Stream",
    },
    {
      title: "Select Custom RTMP Server",
      description: "Choose 'Custom RTMP Server' from the Service dropdown",
    },
    {
      title: "Enter Server URL",
      description: `Paste this URL in the 'Server' field`,
      value: rtmpUrl,
      copyId: "rtmp-url",
    },
    {
      title: "Enter Stream Key",
      description: `Paste your stream key in the 'Stream Key' field`,
      value: streamKey,
      copyId: "stream-key",
    },
    {
      title: "Configure Output Settings",
      description: "Recommended: 1080p@60fps, 6000 kbps bitrate",
    },
    {
      title: "Start Streaming",
      description: "Click 'Start Streaming' in OBS",
    },
  ];

  return (
    <Card className="bg-secondary/50 border-primary/20 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-primary/5 transition-colors"
      >
        <div className="text-left">
          <h3 className="font-semibold text-foreground">OBS Studio Setup Guide</h3>
          <p className="text-xs text-muted-foreground">
            Step-by-step guide to connect OBS to your stream
          </p>
        </div>
        {expanded ? (
          <ChevronUp className="h-5 w-5 text-primary" />
        ) : (
          <ChevronDown className="h-5 w-5 text-primary" />
        )}
      </button>

      {expanded && (
        <div className="border-t border-primary/20 p-4 space-y-4">
          {steps.map((step, idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold text-primary">
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-foreground text-sm">
                    {step.title}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>

              {step.value && step.copyId && (
                <div className="ml-9 flex gap-2 items-center bg-background/50 rounded p-2">
                  <code className="text-xs font-mono text-foreground flex-1 truncate">
                    {step.value}
                  </code>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyToClipboard(step.value!, step.copyId!)}
                    className="h-6 w-6 p-0"
                  >
                    {copied === step.copyId ? (
                      <Check className="h-3 w-3 text-primary" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              )}
            </div>
          ))}

          <div className="bg-primary/10 border border-primary/20 rounded p-3 mt-4">
            <p className="text-xs text-muted-foreground">
              💡 <strong>Pro Tip:</strong> Keep your stream key private. Never share it publicly.
              If you suspect it's been compromised, rotate it immediately from your dashboard.
            </p>
          </div>

          <div className="bg-destructive/10 border border-destructive/20 rounded p-3">
            <p className="text-xs text-muted-foreground">
              ⚠️ <strong>Recommended Settings:</strong>
            </p>
            <ul className="text-xs text-muted-foreground mt-2 space-y-1 ml-4 list-disc">
              <li>Resolution: 1920x1080 (1080p) or 1280x720 (720p)</li>
              <li>FPS: 30 or 60</li>
              <li>Bitrate: 2500-6000 kbps</li>
              <li>Encoder: Hardware (NVIDIA/AMD) if available, otherwise x264</li>
            </ul>
          </div>
        </div>
      )}
    </Card>
  );
}
