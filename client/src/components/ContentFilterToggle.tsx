import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Shield, AlertTriangle } from "lucide-react";

export function ContentFilterToggle() {
  const [showNSFW, setShowNSFW] = useState(false);

  const handleToggle = () => {
    setShowNSFW(!showNSFW);
    // Store preference in localStorage
    localStorage.setItem("showNSFW", JSON.stringify(!showNSFW));
  };

  return (
    <Button
      variant={showNSFW ? "destructive" : "outline"}
      size="sm"
      onClick={handleToggle}
      className="w-full justify-start gap-2"
    >
      {showNSFW ? (
        <>
          <AlertTriangle className="h-4 w-4" />
          <span className="text-red-500 font-semibold">NSFW</span>
        </>
      ) : (
        <>
          <Shield className="h-4 w-4" />
          <span>SFW</span>
        </>
      )}
    </Button>
  );
}
