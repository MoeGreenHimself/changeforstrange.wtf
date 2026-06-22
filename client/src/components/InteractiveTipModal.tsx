import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  X,
  Gift,
  Heart,
  Zap,
  MessageCircle,
  Vibrate,
  Volume2,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { getStripeInstance } from '@/lib/stripe-integration';
import { getLovenseInstance } from '@/lib/lovense-integration';

interface InteractiveTipModalProps {
  isOpen: boolean;
  onClose: () => void;
  creatorId: string;
  creatorName: string;
  onTipSent?: (amount: number, message: string) => void;
}

export function InteractiveTipModal({
  isOpen,
  onClose,
  creatorId,
  creatorName,
  onTipSent,
}: InteractiveTipModalProps) {
  const [tipAmount, setTipAmount] = useState<number>(5);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [lovenseConnected, setLovenseConnected] = useState(false);
  const [enableVibration, setEnableVibration] = useState(false);
  const [enableSound, setEnableSound] = useState(true);
  const [showAnimation, setShowAnimation] = useState(false);

  const stripe = getStripeInstance();
  const lovense = getLovenseInstance();

  useEffect(() => {
    if (isOpen) {
      setLovenseConnected(lovense.isDeviceConnected());
    }
  }, [isOpen, lovense]);

  const tipPresets = [
    { amount: 5, label: '$5', icon: '💛' },
    { amount: 10, label: '$10', icon: '🧡' },
    { amount: 25, label: '$25', icon: '❤️' },
    { amount: 50, label: '$50', icon: '💥' },
    { amount: 100, label: '$100', icon: '✨' },
    { amount: 250, label: '$250', icon: '👑' },
  ];

  const handleConnectLovense = async () => {
    try {
      const connected = await lovense.connectDevice();
      if (connected) {
        setLovenseConnected(true);
        setEnableVibration(true);
      }
    } catch (err) {
      setError('Failed to connect Lovense device');
    }
  };

  const handleSendTip = async () => {
    if (!tipAmount || tipAmount < 1) {
      setError('Please enter a valid tip amount');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Send tip
      await stripe.sendTip(creatorId, tipAmount, message);

      // Trigger Lovense vibration if enabled
      if (enableVibration && lovenseConnected) {
        try {
          await lovense.triggerTipVibration(tipAmount);
        } catch (err) {
          console.warn('Failed to trigger vibration:', err);
        }
      }

      // Play sound if enabled
      if (enableSound) {
        playTipSound();
      }

      // Show success animation
      setSuccess(true);
      setShowAnimation(true);

      // Notify parent
      if (onTipSent) {
        onTipSent(tipAmount, message);
      }

      // Reset form
      setTimeout(() => {
        setTipAmount(5);
        setMessage('');
        setSuccess(false);
        setShowAnimation(false);
        onClose();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send tip');
    } finally {
      setIsLoading(false);
    }
  };

  const playTipSound = () => {
    try {
      const audio = new Audio('/sounds/tip.mp3');
      audio.volume = 0.7;
      audio.play().catch(() => {
        // Silently fail if audio can't play
      });
    } catch (error) {
      // Silently fail
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md bg-gradient-to-br from-gray-900 to-gray-950 border-gray-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800 bg-gradient-to-r from-yellow-500/20 to-pink-500/20">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Gift className="w-6 h-6 text-yellow-500" />
              Send a Tip
            </h2>
            <p className="text-sm text-gray-400 mt-1">Support {creatorName}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Success Message */}
          {success && (
            <div
              className={`bg-green-500/20 border border-green-500/50 rounded-lg p-4 flex items-center gap-3 animate-pulse ${
                showAnimation ? 'scale-100' : 'scale-95'
              } transition-transform`}
            >
              <CheckCircle className="w-5 h-5 text-green-400" />
              <div>
                <p className="font-bold text-green-400">Tip Sent!</p>
                <p className="text-sm text-green-300">Thank you for supporting {creatorName}</p>
              </div>
            </div>
          )}

          {/* Tip Amount Presets */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Quick Select</label>
            <div className="grid grid-cols-3 gap-2">
              {tipPresets.map((preset) => (
                <button
                  key={preset.amount}
                  onClick={() => setTipAmount(preset.amount)}
                  className={`p-3 rounded-lg border-2 transition-all text-center ${
                    tipAmount === preset.amount
                      ? 'border-yellow-500 bg-yellow-500/20 shadow-lg shadow-yellow-500/50'
                      : 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
                  }`}
                >
                  <div className="text-lg mb-1">{preset.icon}</div>
                  <div className="text-xs font-bold text-white">{preset.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Custom Amount</label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-gray-500 font-bold">$</span>
              <input
                type="number"
                value={tipAmount}
                onChange={(e) => setTipAmount(Math.max(1, parseFloat(e.target.value) || 0))}
                placeholder="0.00"
                step="0.01"
                min="1"
                className="w-full pl-8 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500"
              />
            </div>
          </div>

          {/* Message */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Message <span className="text-gray-500">(optional)</span>
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, 150))}
              placeholder="Send a message with your tip..."
              maxLength={150}
              rows={3}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500 resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">{message.length}/150</p>
          </div>

          {/* Lovense Integration */}
          {lovense.isBluetoothAvailable() && (
            <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Vibrate className="w-4 h-4 text-purple-400" />
                  <span className="text-sm font-bold text-purple-400">Interactive Mode</span>
                </div>
                {lovenseConnected ? (
                  <div className="flex items-center gap-1 text-green-400 text-xs font-bold">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    Connected
                  </div>
                ) : (
                  <span className="text-xs text-gray-400">Disconnected</span>
                )}
              </div>

              {!lovenseConnected && (
                <Button
                  onClick={handleConnectLovense}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm"
                >
                  Connect Lovense Device
                </Button>
              )}

              {lovenseConnected && (
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enableVibration}
                      onChange={(e) => setEnableVibration(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-700 bg-gray-800 text-purple-500"
                    />
                    <span className="text-sm text-gray-300">Enable vibration on tip</span>
                  </label>
                </div>
              )}
            </div>
          )}

          {/* Sound Toggle */}
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 cursor-pointer flex-1">
              <input
                type="checkbox"
                checked={enableSound}
                onChange={(e) => setEnableSound(e.target.checked)}
                className="w-4 h-4 rounded border-gray-700 bg-gray-800 text-yellow-500"
              />
              <span className="text-sm text-gray-300">Play sound</span>
            </label>
            <Volume2 className="w-4 h-4 text-gray-500" />
          </div>

          {/* Info Box */}
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 flex gap-2">
            <AlertCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-blue-300">
              Tips are sent directly to {creatorName}. If you have a Lovense device connected, it will vibrate when your tip is received!
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1 border-gray-700 text-gray-300 hover:bg-gray-800"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSendTip}
              disabled={isLoading || !tipAmount}
              className="flex-1 bg-gradient-to-r from-yellow-500 to-pink-500 hover:from-yellow-600 hover:to-pink-600 text-black font-bold disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Heart className="w-4 h-4" />
                  Send ${tipAmount.toFixed(2)}
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
