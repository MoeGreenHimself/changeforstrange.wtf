import { logPerformance } from "@/lib/runtime-telemetry";
import { Share2, Copy, Twitter, Facebook } from "lucide-react";
import { useState } from "react";

type Props = {
  videoId: string;
  title: string;
};

export function SocialShare({ videoId, title }: Props) {
  const [copied, setCopied] = useState(false);

  const baseUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://example.invalid";

  const videoUrl = `${baseUrl}/watch/${videoId}`;

  const copyLink = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;

    navigator.clipboard
      .writeText(videoUrl)
      .then(() => {
        logPerformance("share_copy_link", 0);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        logPerformance("share_copy_link_error", 0);
      });
  };

  const openShare = (url: string, type: string) => {
    if (typeof window === "undefined") return;
    window.open(url, "_blank", "noopener,noreferrer");
    logPerformance("share_external", 0);
  };

  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `Check this out: ${title}`
  )}&url=${encodeURIComponent(videoUrl)}`;

  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    videoUrl
  )}`;

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={copyLink}
        className={`flex items-center gap-2 px-3 py-2 rounded transition-colors ${
          copied
            ? "bg-green-600 text-white"
            : "bg-gray-700 text-gray-300 hover:bg-gray-600"
        }`}
        title="Copy link"
      >
        <Copy className="w-4 h-4" />
        {copied ? "Copied!" : "Copy"}
      </button>

      <button
        onClick={() => openShare(twitterUrl, "twitter")}
        className="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        title="Share on Twitter"
      >
        <Twitter className="w-4 h-4" />
        Twitter
      </button>

      <button
        onClick={() => openShare(facebookUrl, "facebook")}
        className="flex items-center gap-2 px-3 py-2 bg-blue-700 text-white rounded hover:bg-blue-800 transition-colors"
        title="Share on Facebook"
      >
        <Facebook className="w-4 h-4" />
        Facebook
      </button>
    </div>
  );
}
