import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

interface VerificationExpirationAlertProps {
  status: "not_submitted" | "pending" | "approved" | "rejected";
  verified: boolean;
  idExpirationDate?: string | null;
  expirationAlertSent?: number;
  onRenew?: () => void;
}

export function VerificationExpirationAlert({
  status,
  verified,
  idExpirationDate,
  expirationAlertSent,
  onRenew,
}: VerificationExpirationAlertProps) {
  if (!verified || !idExpirationDate) {
    return null;
  }

  const expirationDate = new Date(idExpirationDate);
  const now = new Date();
  const daysUntilExpiration = Math.floor(
    (expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );

  // Verification has expired
  if (daysUntilExpiration < 0) {
    return (
      <Alert className="border-red-500 bg-red-50 dark:bg-red-950/20">
        <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
        <AlertTitle className="text-red-800 dark:text-red-300">
          ID Verification Expired
        </AlertTitle>
        <AlertDescription className="text-red-700 dark:text-red-400 mt-2">
          Your ID verification expired on{" "}
          <strong>{expirationDate.toLocaleDateString()}</strong>. You must renew
          your verification to continue streaming and uploading content.
        </AlertDescription>
        {onRenew && (
          <Button
            onClick={onRenew}
            className="mt-4 bg-red-600 hover:bg-red-700 text-white"
            size="sm"
          >
            Renew Verification Now
          </Button>
        )}
      </Alert>
    );
  }

  // Expiring within 7 days
  if (daysUntilExpiration <= 7) {
    return (
      <Alert className="border-orange-500 bg-orange-50 dark:bg-orange-950/20">
        <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
        <AlertTitle className="text-orange-800 dark:text-orange-300">
          ID Verification Expiring Soon
        </AlertTitle>
        <AlertDescription className="text-orange-700 dark:text-orange-400 mt-2">
          Your ID verification will expire in <strong>{daysUntilExpiration}</strong>{" "}
          {daysUntilExpiration === 1 ? "day" : "days"} on{" "}
          <strong>{expirationDate.toLocaleDateString()}</strong>. Please renew
          your verification to avoid interruption of service.
        </AlertDescription>
        {onRenew && (
          <Button
            onClick={onRenew}
            className="mt-4 bg-orange-600 hover:bg-orange-700 text-white"
            size="sm"
          >
            Renew Verification
          </Button>
        )}
      </Alert>
    );
  }

  // Expiring within 30 days
  if (daysUntilExpiration <= 30) {
    return (
      <Alert className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20">
        <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
        <AlertTitle className="text-yellow-800 dark:text-yellow-300">
          ID Verification Expiring in {daysUntilExpiration} Days
        </AlertTitle>
        <AlertDescription className="text-yellow-700 dark:text-yellow-400 mt-2">
          Your ID verification will expire on{" "}
          <strong>{expirationDate.toLocaleDateString()}</strong>. Plan ahead to
          renew your verification and ensure uninterrupted access to creator
          features.
        </AlertDescription>
        {onRenew && (
          <Button
            onClick={onRenew}
            className="mt-4 bg-yellow-600 hover:bg-yellow-700 text-white"
            size="sm"
          >
            Renew Verification
          </Button>
        )}
      </Alert>
    );
  }

  // Verification is healthy
  return (
    <Alert className="border-green-500 bg-green-50 dark:bg-green-950/20">
      <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
      <AlertTitle className="text-green-800 dark:text-green-300">
        ID Verification Valid
      </AlertTitle>
      <AlertDescription className="text-green-700 dark:text-green-400 mt-2">
        Your ID verification is valid until{" "}
        <strong>{expirationDate.toLocaleDateString()}</strong> (
        {daysUntilExpiration} days remaining).
      </AlertDescription>
    </Alert>
  );
}
