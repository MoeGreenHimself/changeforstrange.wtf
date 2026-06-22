import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { VerificationExpirationAlert } from "./VerificationExpirationAlert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface CreatorVerificationDashboardProps {
  onRenewClick?: () => void;
}

export function CreatorVerificationDashboard({
  onRenewClick,
}: CreatorVerificationDashboardProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Fetch verification status
  const { data: verificationStatus, isLoading, refetch } = trpc.verifications.getMyVerificationStatus.useQuery();

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Verification Status</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (!verificationStatus) {
    return null;
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Verification Status</CardTitle>
              <CardDescription>
                Your creator ID verification status and expiration information
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              {isRefreshing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Refresh"
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Status Badge */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-muted-foreground">Status:</span>
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                verificationStatus.verified
                  ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                  : verificationStatus.status === "pending"
                  ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                  : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
              }`}
            >
              {verificationStatus.status === "not_submitted"
                ? "Not Submitted"
                : verificationStatus.status.charAt(0).toUpperCase() +
                  verificationStatus.status.slice(1)}
            </span>
          </div>

          {/* Submission Date */}
          {verificationStatus.submittedAt && (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-muted-foreground">
                Submitted:
              </span>
              <span className="text-sm">
                {new Date(verificationStatus.submittedAt).toLocaleDateString()}
              </span>
            </div>
          )}

          {/* Review Date */}
          {verificationStatus.reviewedAt && (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-muted-foreground">
                Reviewed:
              </span>
              <span className="text-sm">
                {new Date(verificationStatus.reviewedAt).toLocaleDateString()}
              </span>
            </div>
          )}

          {/* Rejection Reason */}
          {verificationStatus.rejectionReason && (
            <div className="bg-red-50 dark:bg-red-950/20 p-3 rounded-md border border-red-200 dark:border-red-800">
              <p className="text-sm font-medium text-red-900 dark:text-red-300 mb-1">
                Rejection Reason:
              </p>
              <p className="text-sm text-red-800 dark:text-red-400">
                {verificationStatus.rejectionReason}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Expiration Alert */}
      {verificationStatus.verified && verificationStatus.idExpirationDate && (
        <VerificationExpirationAlert
          status={verificationStatus.status}
          verified={verificationStatus.verified}
          idExpirationDate={verificationStatus.idExpirationDate}
          expirationAlertSent={verificationStatus.expirationAlertSent}
          onRenew={onRenewClick}
        />
      )}
    </div>
  );
}
