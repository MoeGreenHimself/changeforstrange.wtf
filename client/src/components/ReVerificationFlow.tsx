import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, CheckCircle2, Upload } from "lucide-react";
import { Loader2 } from "lucide-react";

interface ReVerificationFlowProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

type ReVerificationStep = "info" | "upload" | "processing" | "success" | "error";

export function ReVerificationFlow({
  onSuccess,
  onCancel,
}: ReVerificationFlowProps) {
  const [step, setStep] = useState<ReVerificationStep>("info");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [uploadProgress, setUploadProgress] = useState(0);

  const submitVerificationMutation = trpc.verifications.submitVerification.useMutation({
    onSuccess: () => {
      setStep("success");
      setTimeout(() => {
        onSuccess?.();
      }, 2000);
    },
    onError: (error) => {
      setErrorMessage(error.message || "Failed to submit verification");
      setStep("error");
    },
  });

  const handleFileSelect = (file: File) => {
    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("File size must be less than 10MB");
      return;
    }

    // Validate file type
    if (!["image/jpeg", "image/png", "application/pdf"].includes(file.type)) {
      setErrorMessage("Only JPEG, PNG, and PDF files are allowed");
      return;
    }

    setSelectedFile(file);
    setErrorMessage("");
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      setErrorMessage("Please select a file");
      return;
    }

    setStep("processing");
    setUploadProgress(0);

    let progressInterval: NodeJS.Timeout | null = null;

    try {
      // Simulate upload progress
      progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            if (progressInterval) clearInterval(progressInterval);
            return prev;
          }
          return prev + Math.random() * 30;
        });
      }, 500);

      // Convert file to base64
      const reader = new FileReader();
      reader.onload = () => {
        if (progressInterval) clearInterval(progressInterval);
        setUploadProgress(100);

        const base64 = reader.result as string;
        submitVerificationMutation.mutate({
          idDocumentData: base64,
          idDocumentType: "drivers_license",
        });
      };

      reader.readAsDataURL(selectedFile);
    } catch (error) {
      if (progressInterval) clearInterval(progressInterval);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to process file"
      );
      setStep("error");
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {step === "info" && (
        <Card>
          <CardHeader>
            <CardTitle>Renew Your ID Verification</CardTitle>
            <CardDescription>
              Your ID verification has expired. Please upload a new document to
              continue as a creator.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Action Required</AlertTitle>
              <AlertDescription>
                Your creator account is currently restricted. Renewing your
                verification will restore full access to streaming and upload
                features.
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <h3 className="font-semibold">Accepted Documents:</h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                <li>Passport</li>
                <li>Driver's License</li>
                <li>National ID Card</li>
                <li>Residence Permit</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold">Requirements:</h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                <li>Document must be valid and not expired</li>
                <li>Clear, readable image (JPEG, PNG, or PDF)</li>
                <li>Maximum file size: 10MB</li>
                <li>All information must be clearly visible</li>
              </ul>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                onClick={() => setStep("upload")}
                className="flex-1"
                size="lg"
              >
                Upload Document
              </Button>
              {onCancel && (
                <Button
                  onClick={onCancel}
                  variant="outline"
                  className="flex-1"
                  size="lg"
                >
                  Cancel
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {step === "upload" && (
        <Card>
          <CardHeader>
            <CardTitle>Upload ID Document</CardTitle>
            <CardDescription>
              Drag and drop your document or click to browse
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* File Upload Area */}
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
            >
              <input
                type="file"
                id="file-input"
                className="hidden"
                accept="image/jpeg,image/png,application/pdf"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    handleFileSelect(e.target.files[0]);
                  }
                }}
              />
              <label htmlFor="file-input" className="cursor-pointer">
                <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="font-semibold">Drop your document here</p>
                <p className="text-sm text-muted-foreground">
                  or click to select a file
                </p>
              </label>
            </div>

            {/* Selected File Display */}
            {selectedFile && (
              <div className="bg-green-50 dark:bg-green-950/20 p-3 rounded-md border border-green-200 dark:border-green-800">
                <p className="text-sm font-medium text-green-900 dark:text-green-300">
                  ✓ File selected: {selectedFile.name}
                </p>
                <p className="text-xs text-green-800 dark:text-green-400">
                  Size: {(selectedFile.size / 1024 / 1024).toFixed(2)}MB
                </p>
              </div>
            )}

            {/* Error Message */}
            {errorMessage && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleSubmit}
                disabled={!selectedFile || submitVerificationMutation.isPending}
                className="flex-1"
                size="lg"
              >
                {submitVerificationMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit for Review"
                )}
              </Button>
              <Button
                onClick={() => setStep("info")}
                variant="outline"
                className="flex-1"
                size="lg"
              >
                Back
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === "processing" && (
        <Card>
          <CardContent className="pt-8">
            <div className="text-center space-y-4">
              <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
              <h3 className="font-semibold text-lg">Processing Your Document</h3>
              <p className="text-sm text-muted-foreground">
                Please wait while we verify your information...
              </p>
              <div className="w-full bg-muted rounded-full h-2 mt-4">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {Math.round(uploadProgress)}%
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {step === "success" && (
        <Card>
          <CardContent className="pt-8">
            <div className="text-center space-y-4">
              <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto" />
              <h3 className="font-semibold text-lg">Verification Submitted</h3>
              <p className="text-sm text-muted-foreground">
                Your document has been submitted for review. We typically
                process verifications within 24-48 hours.
              </p>
              <p className="text-sm font-medium">
                You'll receive a notification once your verification is
                approved.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {step === "error" && (
        <Card>
          <CardContent className="pt-8">
            <div className="text-center space-y-4">
              <AlertCircle className="h-12 w-12 text-red-600 mx-auto" />
              <h3 className="font-semibold text-lg">Verification Failed</h3>
              <p className="text-sm text-muted-foreground">{errorMessage}</p>
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={() => setStep("upload")}
                  className="flex-1"
                  size="lg"
                >
                  Try Again
                </Button>
                {onCancel && (
                  <Button
                    onClick={onCancel}
                    variant="outline"
                    className="flex-1"
                    size="lg"
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
