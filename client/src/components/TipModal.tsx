import { useState } from "react";
import { logPerformance } from "@/lib/runtime-telemetry";
import { X, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

type TipModalProps = {
  creatorName: string;
  shortId: string;
  isOpen: boolean;
  onClose: () => void;
};

const TIP_AMOUNTS = [1, 5, 10];

export function TipModal({ creatorName, shortId, isOpen, onClose }: TipModalProps) {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleTip = async (amount: number) => {
    try {
      setIsSubmitting(true);
      logPerformance("short_tip", 0);
      // Placeholder: no real payment processing
      console.warn(`[TipModal] Tip of $${amount} to ${creatorName} (placeholder)`);
      onClose();
    } catch (e) {
      console.error("Tip failed:", e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCustomTip = () => {
    const amount = parseFloat(customAmount);
    if (amount > 0) {
      handleTip(amount);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card text-card-foreground rounded-lg p-6 max-w-sm w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500" />
            Tip {creatorName}
          </h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preset Amounts */}
        <div className="space-y-3 mb-6">
          <p className="text-sm text-muted-foreground">Choose an amount:</p>
          <div className="grid grid-cols-3 gap-3">
            {TIP_AMOUNTS.map((amount) => (
              <button
                key={amount}
                onClick={() => handleTip(amount)}
                disabled={isSubmitting}
                className={`py-3 rounded font-semibold transition-colors ${
                  selectedAmount === amount
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                ${amount}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Amount */}
        <div className="space-y-3 mb-6">
          <p className="text-sm text-muted-foreground">Or enter custom amount:</p>
          <div className="flex gap-2">
            <div className="flex items-center border border-border rounded px-3">
              <span className="text-muted-foreground">$</span>
              <input
                type="number"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder="0.00"
                min="0"
                step="0.01"
                className="flex-1 bg-transparent outline-none px-2 py-2"
              />
            </div>
            <Button
              onClick={handleCustomTip}
              disabled={!customAmount || parseFloat(customAmount) <= 0 || isSubmitting}
              className="flex-1"
            >
              {isSubmitting ? "Processing..." : "Send"}
            </Button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-xs text-muted-foreground text-center">
          Tips support creators directly. Thank you for your generosity!
        </p>
      </div>
    </div>
  );
}
