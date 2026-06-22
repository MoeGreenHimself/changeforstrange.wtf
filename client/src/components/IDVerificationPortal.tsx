import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Upload, Check, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface IDVerificationPortalProps {
  onVerificationSubmitted?: () => void;
  creatorId?: number;
}

export function IDVerificationPortal({ onVerificationSubmitted, creatorId }: IDVerificationPortalProps) {
  const [idFile, setIdFile] = useState<File | null>(null);
  const [idPreview, setIdPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const uploadMutation = trpc.verifications.submitVerification.useMutation();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size must be less than 10MB");
      return;
    }

    // Validate file type
    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      toast.error("Please upload an image or PDF file");
      return;
    }

    setIdFile(file);

    // Create preview for images
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setIdPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setIdPreview(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.add("border-primary", "bg-primary/5");
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.currentTarget.classList.remove("border-primary", "bg-primary/5");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.remove("border-primary", "bg-primary/5");
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const input = document.createElement("input");
      input.type = "file";
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);
      input.files = dataTransfer.files;
      handleFileSelect({ target: input } as any);
    }
  };

  const handleSubmit = async () => {
    if (!idFile) {
      toast.error("Please select an ID document");
      return;
    }

    setIsSubmitting(true);
    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        
        try {
          await uploadMutation.mutateAsync({
            idDocumentType: "national_id",
            idDocumentData: base64,
            mimeType: idFile.type,
          });

          toast.success("ID verification submitted successfully. Our team will review it within 24-48 hours.");
          setIdFile(null);
          setIdPreview(null);
          onVerificationSubmitted?.();
        } catch (error) {
          toast.error("Failed to submit ID verification. Please try again.");
          console.error("Upload error:", error);
        } finally {
          setIsSubmitting(false);
        }
      };
      reader.readAsDataURL(idFile);
    } catch (error) {
      toast.error("Failed to process file");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <Card className="p-8 bg-card border-primary/20">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-foreground">Creator ID Verification</h2>
            <p className="text-muted-foreground">
              Verify your identity to unlock creator features and build trust with your audience
            </p>
          </div>

          {/* Requirements */}
          <div className="bg-secondary/50 border border-primary/20 rounded-lg p-4 space-y-3">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-primary" />
              Requirements
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" />
                Valid government-issued ID (passport, driver's license, national ID)
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" />
                Clear, legible photo of both sides
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" />
                Must match your account information
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" />
                Reviewed within 24-48 hours
              </li>
            </ul>
          </div>

          {/* File Upload */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-foreground">Upload ID Document</label>
            
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className="border-2 border-dashed border-primary/30 rounded-lg p-8 text-center cursor-pointer transition-colors hover:border-primary hover:bg-primary/5"
            >
              <input
                type="file"
                id="id-file"
                accept="image/*,.pdf"
                onChange={handleFileSelect}
                className="hidden"
              />
              
              {idPreview ? (
                <div className="space-y-3">
                  <img src={idPreview} alt="ID preview" className="max-h-48 mx-auto rounded" />
                  <p className="text-sm text-muted-foreground">{idFile?.name}</p>
                </div>
              ) : (
                <label htmlFor="id-file" className="cursor-pointer space-y-2">
                  <Upload className="w-8 h-8 mx-auto text-primary" />
                  <div>
                    <p className="font-medium text-foreground">Drag and drop your ID here</p>
                    <p className="text-sm text-muted-foreground">or click to browse (PNG, JPG, PDF - Max 10MB)</p>
                  </div>
                </label>
              )}
            </div>
          </div>

          {/* Privacy Notice */}
          <div className="bg-secondary/30 border border-primary/10 rounded-lg p-4">
            <p className="text-xs text-muted-foreground">
              Your ID document is encrypted and securely stored. We only use it for verification purposes and never share it with third parties. Your privacy is our priority.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setIdFile(null);
                setIdPreview(null);
              }}
              disabled={!idFile || isSubmitting}
            >
              Clear
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!idFile || isSubmitting}
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              {isSubmitting ? "Submitting..." : "Submit for Verification"}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
