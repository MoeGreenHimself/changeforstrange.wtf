import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Coins, TrendingUp, Gift, ArrowUpRight, Eye, EyeOff } from 'lucide-react';

interface WalletBalanceProps {
  cockCoins?: number;
  usdBalance?: number;
  pendingEarnings?: number;
  isCreator?: boolean;
}

export function WalletBalance({
  cockCoins = 1250,
  usdBalance = 342.75,
  pendingEarnings = 125.5,
  isCreator = false,
}: WalletBalanceProps) {
  const [showBalance, setShowBalance] = useState(true);
  const [showPending, setShowPending] = useState(true);

  return (
    <div className="space-y-4">
      {/* Main Balance Card */}
      <Card className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/10 border-yellow-500/30 p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-gray-400 text-sm mb-1">CockCoin Balance</p>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Coins className="w-8 h-8 text-yellow-500" />
                <span className="text-4xl font-bold text-white">
                  {showBalance ? cockCoins.toLocaleString() : '••••'}
                </span>
              </div>
              <button
                onClick={() => setShowBalance(!showBalance)}
                className="text-gray-400 hover:text-yellow-500 transition-colors"
              >
                {showBalance ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400 mb-2">USD Value</p>
            <p className="text-2xl font-bold text-yellow-400">
              ${(cockCoins * 0.1).toFixed(2)}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold gap-2">
            <Gift className="w-4 h-4" />
            Buy CockCoins
          </Button>
          <Button variant="outline" className="border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/10 gap-2">
            <ArrowUpRight className="w-4 h-4" />
            Send Tip
          </Button>
        </div>
      </Card>

      {/* Creator Earnings (if applicable) */}
      {isCreator && (
        <Card className="bg-gradient-to-br from-green-500/20 to-green-600/10 border-green-500/30 p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-gray-400 text-sm mb-1">Available Earnings</p>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-8 h-8 text-green-500" />
                  <span className="text-3xl font-bold text-white">
                    {showBalance ? `$${usdBalance.toFixed(2)}` : '••••'}
                  </span>
                </div>
                <button
                  onClick={() => setShowBalance(!showBalance)}
                  className="text-gray-400 hover:text-green-500 transition-colors"
                >
                  {showBalance ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Pending Earnings */}
          {pendingEarnings > 0 && (
            <div className="mb-4 p-3 bg-green-500/10 rounded-lg border border-green-500/20">
              <p className="text-xs text-gray-400 mb-1">Pending Earnings</p>
              <p className="text-lg font-bold text-green-400">
                {showPending ? `$${pendingEarnings.toFixed(2)}` : '••••'}
              </p>
            </div>
          )}

          {/* Payout Button */}
          <Button className="w-full bg-green-500 hover:bg-green-600 text-black font-bold gap-2">
            <ArrowUpRight className="w-4 h-4" />
            Request Payout
          </Button>
        </Card>
      )}

      {/* USD Balance Card */}
      {!isCreator && (
        <Card className="bg-gray-800/50 border-gray-700 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">USD Balance</p>
              <p className="text-2xl font-bold text-white">
                {showBalance ? `$${usdBalance.toFixed(2)}` : '••••'}
              </p>
            </div>
            <button
              onClick={() => setShowBalance(!showBalance)}
              className="text-gray-400 hover:text-white transition-colors"
            >
              {showBalance ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
            </button>
          </div>
        </Card>
      )}

      {/* Info Box */}
      <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
        <p className="text-blue-400 text-sm">
          <strong>💡 Tip:</strong> CockCoins can be used to support creators, send tips, and unlock exclusive content. 1 CockCoin = $0.10 USD.
        </p>
      </div>
    </div>
  );
}
