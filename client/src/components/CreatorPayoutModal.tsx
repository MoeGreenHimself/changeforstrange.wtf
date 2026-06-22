import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { X, DollarSign, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react';
import { getStripeInstance } from '@/lib/stripe-integration';

export function CreatorPayoutModal({
  isOpen,
  onClose,
  creatorId,
}: {
  isOpen: boolean;
  onClose: () => void;
  creatorId: string;
}) {
  const [step, setStep] = useState<'review' | 'bank' | 'confirm' | 'success'>('review');
  const [payoutAmount, setPayoutAmount] = useState<string>('');
  const [bankAccount, setBankAccount] = useState({
    accountHolder: '',
    accountNumber: '',
    routingNumber: '',
    accountType: 'checking' as 'checking' | 'savings',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const stripe = getStripeInstance();

  const [earnings] = useState({
    available: 1250.5,
    pending: 342.75,
    total: 1593.25,
    monthly: 450.0,
  });

  const handleRequestPayout = async () => {
    if (!payoutAmount || !bankAccount.accountNumber || !bankAccount.routingNumber) {
      setError('Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const amount = parseFloat(payoutAmount);
      if (amount > earnings.available) {
        throw new Error('Payout amount exceeds available balance');
      }

      // Add bank account first
      const { bankAccountId } = await stripe.addBankAccount(
        creatorId,
        bankAccount.accountNumber,
        bankAccount.routingNumber,
        bankAccount.accountHolder
      );

      // Request payout
      await stripe.requestPayout(creatorId, amount, bankAccountId);

      setStep('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payout request failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl bg-gray-900 border-gray-800">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <h2 className="text-2xl font-bold text-white">Request Payout</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {step === 'review' && (
            <>
              {/* Earnings Summary */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Available Balance</p>
                  <p className="text-2xl font-bold text-yellow-500">${earnings.available.toFixed(2)}</p>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Pending</p>
                  <p className="text-2xl font-bold text-blue-400">${earnings.pending.toFixed(2)}</p>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">This Month</p>
                  <p className="text-2xl font-bold text-green-400">${earnings.monthly.toFixed(2)}</p>
                </div>
              </div>

              {/* Payout Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Payout Amount (USD)
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                  <input
                    type="number"
                    value={payoutAmount}
                    onChange={(e) => {
                      setPayoutAmount(e.target.value);
                      setError(null);
                    }}
                    placeholder="0.00"
                    step="0.01"
                    min="10"
                    max={earnings.available}
                    className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  Minimum: $10 | Maximum: ${earnings.available.toFixed(2)}
                </p>
              </div>

              {/* Quick Select Buttons */}
              <div>
                <p className="text-sm text-gray-400 mb-2">Quick Select</p>
                <div className="grid grid-cols-4 gap-2">
                  {[100, 250, 500, earnings.available].map((amount) => (
                    <button
                      key={amount}
                      onClick={() => setPayoutAmount(amount.toString())}
                      className="p-2 rounded-lg border border-gray-700 hover:border-yellow-500 text-gray-300 hover:text-yellow-500 transition-colors text-sm font-medium"
                    >
                      ${amount.toFixed(0)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Info Box */}
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 flex gap-3">
                <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-blue-400 text-sm font-bold mb-1">Processing Time</p>
                  <p className="text-blue-300 text-xs">
                    Payouts typically process within 3-5 business days. A 2% processing fee will be deducted.
                  </p>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button
                  onClick={onClose}
                  variant="outline"
                  className="flex-1 border-gray-700 text-gray-300 hover:bg-gray-800"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => setStep('bank')}
                  disabled={!payoutAmount || isLoading}
                  className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-bold disabled:opacity-50"
                >
                  Continue
                </Button>
              </div>
            </>
          )}

          {step === 'bank' && (
            <>
              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                <p className="text-yellow-400 text-sm">
                  💳 Enter your bank account details. Your information is encrypted and secure.
                </p>
              </div>

              {/* Account Holder */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Account Holder Name
                </label>
                <input
                  type="text"
                  value={bankAccount.accountHolder}
                  onChange={(e) => setBankAccount({ ...bankAccount, accountHolder: e.target.value })}
                  placeholder="John Doe"
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500"
                />
              </div>

              {/* Account Type */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Account Type</label>
                <div className="grid grid-cols-2 gap-3">
                  {['checking', 'savings'].map((type) => (
                    <button
                      key={type}
                      onClick={() =>
                        setBankAccount({
                          ...bankAccount,
                          accountType: type as 'checking' | 'savings',
                        })
                      }
                      className={`p-3 rounded-lg border-2 transition-all capitalize ${
                        bankAccount.accountType === type
                          ? 'border-yellow-500 bg-yellow-500/10'
                          : 'border-gray-700 hover:border-gray-600'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Routing Number */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Routing Number
                </label>
                <input
                  type="text"
                  value={bankAccount.routingNumber}
                  onChange={(e) =>
                    setBankAccount({ ...bankAccount, routingNumber: e.target.value.replace(/\D/g, '') })
                  }
                  placeholder="123456789"
                  maxLength={9}
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500"
                />
              </div>

              {/* Account Number */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Account Number
                </label>
                <input
                  type="password"
                  value={bankAccount.accountNumber}
                  onChange={(e) =>
                    setBankAccount({ ...bankAccount, accountNumber: e.target.value.replace(/\D/g, '') })
                  }
                  placeholder="••••••••••••••••"
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500"
                />
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button
                  onClick={() => setStep('review')}
                  variant="outline"
                  className="flex-1 border-gray-700 text-gray-300 hover:bg-gray-800"
                >
                  Back
                </Button>
                <Button
                  onClick={() => setStep('confirm')}
                  disabled={
                    !bankAccount.accountHolder ||
                    !bankAccount.accountNumber ||
                    !bankAccount.routingNumber ||
                    isLoading
                  }
                  className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-bold disabled:opacity-50"
                >
                  Review
                </Button>
              </div>
            </>
          )}

          {step === 'confirm' && (
            <>
              <div className="space-y-4">
                <div className="bg-gray-800/50 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Payout Amount</span>
                    <span className="text-white font-bold">${parseFloat(payoutAmount).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Processing Fee (2%)</span>
                    <span className="text-white font-bold">
                      -${(parseFloat(payoutAmount) * 0.02).toFixed(2)}
                    </span>
                  </div>
                  <div className="border-t border-gray-700 pt-3 flex justify-between">
                    <span className="text-gray-300 font-bold">You'll Receive</span>
                    <span className="text-yellow-500 font-bold text-lg">
                      ${(parseFloat(payoutAmount) * 0.98).toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                  <p className="text-blue-400 text-sm">
                    <strong>Account:</strong> {bankAccount.accountType.charAt(0).toUpperCase() + bankAccount.accountType.slice(1)} ending in{' '}
                    {bankAccount.accountNumber.slice(-4)}
                  </p>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button
                  onClick={() => setStep('bank')}
                  variant="outline"
                  className="flex-1 border-gray-700 text-gray-300 hover:bg-gray-800"
                >
                  Back
                </Button>
                <Button
                  onClick={handleRequestPayout}
                  disabled={isLoading}
                  className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-bold disabled:opacity-50"
                >
                  {isLoading ? 'Processing...' : 'Request Payout'}
                </Button>
              </div>
            </>
          )}

          {step === 'success' && (
            <div className="text-center space-y-4 py-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">Payout Requested!</h3>
                <p className="text-gray-400">
                  Your payout of ${parseFloat(payoutAmount).toFixed(2)} has been requested and will be processed within 3-5 business days.
                </p>
              </div>

              <div className="bg-gray-800/50 rounded-lg p-4 text-left space-y-2">
                <p className="text-sm text-gray-400">
                  <strong className="text-white">Confirmation ID:</strong> PAY-{Date.now()}
                </p>
                <p className="text-sm text-gray-400">
                  <strong className="text-white">Status:</strong> <span className="text-blue-400">Pending</span>
                </p>
              </div>

              <Button
                onClick={onClose}
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold"
              >
                Done
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
