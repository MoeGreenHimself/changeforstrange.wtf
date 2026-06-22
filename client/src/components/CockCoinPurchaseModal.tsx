import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { X, Check, Zap, Gift, Crown, Gem } from 'lucide-react';
import { getStripeInstance } from '@/lib/stripe-integration';

interface CockCoinPackage {
  id: string;
  amount: number;
  price: number;
  bonus: number;
  popular?: boolean;
  icon?: React.ReactNode;
}

export function CockCoinPurchaseModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const stripe = getStripeInstance();

  const packages: CockCoinPackage[] = [
    {
      id: 'starter',
      amount: 100,
      price: 4.99,
      bonus: 10,
      icon: <Zap className="w-6 h-6" />,
    },
    {
      id: 'popular',
      amount: 500,
      price: 19.99,
      bonus: 100,
      popular: true,
      icon: <Gift className="w-6 h-6" />,
    },
    {
      id: 'pro',
      amount: 1000,
      price: 34.99,
      bonus: 250,
      icon: <Crown className="w-6 h-6" />,
    },
    {
      id: 'elite',
      amount: 5000,
      price: 149.99,
      bonus: 1500,
      icon: <Gem className="w-6 h-6" />,
    },
  ];

  const handlePurchase = async () => {
    if (!selectedPackage) return;

    setIsLoading(true);
    setError(null);

    try {
      const pkg = packages.find((p) => p.id === selectedPackage);
      if (!pkg) throw new Error('Package not found');

      // Create payment intent
      const paymentIntent = await stripe.createCockCoinPaymentIntent(selectedPackage, 'user-id');

      // In a real implementation, you would use Stripe.js to confirm the payment
      // For now, we'll simulate the flow
      console.log('Payment intent created:', paymentIntent);

      // Show success message
      alert(`Purchase of ${pkg.amount + pkg.bonus} CockCoins initiated!`);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Purchase failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl bg-gray-900 border-gray-800 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800 sticky top-0 bg-gray-900">
          <h2 className="text-2xl font-bold text-white">Buy CockCoins</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Info */}
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
            <p className="text-yellow-400 text-sm">
              💡 Bonus CockCoins are added instantly! Use them to support creators, send tips, and unlock exclusive content.
            </p>
          </div>

          {/* Packages Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {packages.map((pkg) => (
              <button
                key={pkg.id}
                onClick={() => setSelectedPackage(pkg.id)}
                className={`relative p-6 rounded-lg border-2 transition-all text-left ${
                  selectedPackage === pkg.id
                    ? 'border-yellow-500 bg-yellow-500/10'
                    : 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
                }`}
              >
                {/* Popular Badge */}
                {pkg.popular && (
                  <div className="absolute top-2 right-2 bg-yellow-500 text-black text-xs font-bold px-3 py-1 rounded-full">
                    POPULAR
                  </div>
                )}

                {/* Icon */}
                <div className="text-yellow-500 mb-3">{pkg.icon}</div>

                {/* Amount */}
                <div className="mb-3">
                  <div className="text-2xl font-bold text-white">
                    {pkg.amount + pkg.bonus}
                  </div>
                  <div className="text-xs text-gray-400">
                    {pkg.amount} + {pkg.bonus} bonus
                  </div>
                </div>

                {/* Price */}
                <div className="mb-4 pb-4 border-b border-gray-700">
                  <div className="text-xl font-bold text-white">${pkg.price}</div>
                  <div className="text-xs text-gray-400">
                    ${(pkg.price / (pkg.amount + pkg.bonus)).toFixed(3)} per coin
                  </div>
                </div>

                {/* Checkmark */}
                {selectedPackage === pkg.id && (
                  <div className="flex items-center gap-2 text-yellow-500 text-sm font-bold">
                    <Check className="w-4 h-4" />
                    Selected
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Payment Methods */}
          <div className="space-y-3">
            <h3 className="font-bold text-white">Payment Method</h3>
            <div className="grid grid-cols-2 gap-3">
              {['Credit Card', 'PayPal', 'Apple Pay', 'Google Pay'].map((method) => (
                <button
                  key={method}
                  className="p-3 rounded-lg border border-gray-700 hover:border-yellow-500 text-gray-300 hover:text-white transition-colors text-sm font-medium"
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          {/* Terms */}
          <div className="bg-gray-800/50 rounded-lg p-4">
            <p className="text-xs text-gray-400">
              By purchasing CockCoins, you agree to our{' '}
              <a href="#" className="text-yellow-500 hover:text-yellow-400">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="#" className="text-yellow-500 hover:text-yellow-400">
                Privacy Policy
              </a>
              . All purchases are final and non-refundable.
            </p>
          </div>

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
              onClick={handlePurchase}
              disabled={!selectedPackage || isLoading}
              className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-bold disabled:opacity-50"
            >
              {isLoading ? 'Processing...' : 'Continue to Payment'}
            </Button>
          </div>

          {/* FAQ */}
          <div className="space-y-3 pt-4 border-t border-gray-700">
            <h3 className="font-bold text-white text-sm">Frequently Asked Questions</h3>
            <div className="space-y-2 text-sm">
              <div>
                <p className="text-yellow-500 font-bold">What are CockCoins?</p>
                <p className="text-gray-400">
                  CockCoins are our virtual currency used to support creators, send tips, and unlock exclusive content.
                </p>
              </div>
              <div>
                <p className="text-yellow-500 font-bold">Do CockCoins expire?</p>
                <p className="text-gray-400">
                  No, your CockCoins never expire. Use them anytime to support your favorite creators.
                </p>
              </div>
              <div>
                <p className="text-yellow-500 font-bold">Can I get a refund?</p>
                <p className="text-gray-400">
                  All purchases are final. However, if you experience issues, contact our support team.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
