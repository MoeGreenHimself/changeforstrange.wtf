import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Lock,
  Star,
  Check,
  X,
  Crown,
  Gift,
  MessageCircle,
  Zap,
} from 'lucide-react';

export interface SubscriptionTier {
  id: string;
  name: string;
  price: number;
  benefits: string[];
  icon: React.ReactNode;
  color: string;
}

interface ContentGateProps {
  isLocked: boolean;
  requiredTier?: string;
  userTier?: string;
  contentType: 'video' | 'post' | 'stream' | 'exclusive';
  availableTiers: SubscriptionTier[];
  onSubscribe?: (tierId: string) => void;
  children?: React.ReactNode;
}

const tierIcons: Record<string, React.ReactNode> = {
  supporter: <Star className="w-5 h-5" />,
  vip: <Crown className="w-5 h-5" />,
  elite: <Zap className="w-5 h-5" />,
};

export function ContentGate({
  isLocked,
  requiredTier,
  userTier,
  contentType,
  availableTiers,
  onSubscribe,
  children,
}: ContentGateProps) {
  const [showComparison, setShowComparison] = useState(false);

  if (!isLocked) {
    return <>{children}</>;
  }

  const requiredTierData = availableTiers.find((t) => t.id === requiredTier);
  const userTierData = userTier ? availableTiers.find((t) => t.id === userTier) : null;

  const contentTypeLabels = {
    video: 'Exclusive Video',
    post: 'Exclusive Post',
    stream: 'Exclusive Stream',
    exclusive: 'Exclusive Content',
  };

  return (
    <div className="relative">
      {/* Blur Overlay */}
      <div className="absolute inset-0 backdrop-blur-sm bg-black/40 rounded-lg z-10" />

      {/* Content */}
      <div className="opacity-50 pointer-events-none">{children}</div>

      {/* Lock Modal */}
      <div className="absolute inset-0 flex items-center justify-center z-20">
        <Card className="w-full max-w-md bg-gradient-to-br from-gray-900 to-gray-950 border-gray-800 shadow-2xl p-6 space-y-6">
          {/* Icon */}
          <div className="text-center">
            <div className="w-16 h-16 bg-yellow-500/20 border-2 border-yellow-500/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-yellow-500" />
            </div>
            <h2 className="text-2xl font-bold text-white">
              {contentTypeLabels[contentType]}
            </h2>
            <p className="text-gray-400 text-sm mt-2">
              Subscribe to unlock this content
            </p>
          </div>

          {/* Required Tier Info */}
          {requiredTierData && (
            <div
              className={`bg-gradient-to-br ${requiredTierData.color} rounded-lg p-4 relative overflow-hidden`}
            >
              <div className="absolute inset-0 bg-black/20" />
              <div className="relative">
                <div className="flex items-center gap-2 mb-2">
                  <div className="text-white">{tierIcons[requiredTier || ''] || requiredTierData.icon}</div>
                  <p className="font-bold text-white">{requiredTierData.name}</p>
                </div>
                <p className="text-3xl font-black text-white drop-shadow-lg">
                  ${requiredTierData.price.toFixed(2)}
                  <span className="text-sm font-normal text-white/80">/month</span>
                </p>
              </div>
            </div>
          )}

          {/* Benefits Preview */}
          <div>
            <p className="text-sm font-bold text-gray-300 mb-3">Tier Benefits</p>
            <div className="space-y-2">
              {requiredTierData?.benefits.slice(0, 3).map((benefit, idx) => (
                <div key={idx} className="flex items-start gap-2 text-sm text-gray-300">
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </div>
              ))}
              {requiredTierData && requiredTierData.benefits.length > 3 && (
                <button
                  onClick={() => setShowComparison(true)}
                  className="text-yellow-500 hover:text-yellow-400 text-sm font-bold mt-2"
                >
                  + {requiredTierData.benefits.length - 3} more benefits
                </button>
              )}
            </div>
          </div>

          {/* Current Tier Status */}
          {userTierData && userTier !== requiredTier && (
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
              <p className="text-blue-300 text-sm">
                You're currently subscribed to <strong>{userTierData.name}</strong>. Upgrade to access this content.
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={() => onSubscribe?.(requiredTier || '')}
              className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-black font-bold gap-2 py-6"
            >
              <Gift className="w-4 h-4" />
              Subscribe Now
            </Button>

            <button
              onClick={() => setShowComparison(true)}
              className="w-full px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-gray-300 font-medium transition-colors"
            >
              Compare Tiers
            </button>
          </div>

          {/* Info */}
          <div className="text-center">
            <p className="text-xs text-gray-500">
              Cancel anytime. No hidden fees.
            </p>
          </div>
        </Card>
      </div>

      {/* Tier Comparison Modal */}
      {showComparison && (
        <div className="absolute inset-0 z-30 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setShowComparison(false)}
          />
          <Card className="w-full max-w-2xl bg-gray-900 border-gray-800 shadow-2xl p-6 relative z-40 max-h-96 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-white">Compare Subscription Tiers</h3>
              <button
                onClick={() => setShowComparison(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Comparison Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-800">
                    <th className="text-left py-3 px-4 font-bold text-gray-300">Feature</th>
                    {availableTiers.map((tier) => (
                      <th key={tier.id} className="text-center py-3 px-4">
                        <div className="font-bold text-white">{tier.name}</div>
                        <div className="text-yellow-400 font-bold">
                          ${tier.price.toFixed(2)}/mo
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {availableTiers[0]?.benefits.map((benefit, idx) => (
                    <tr key={idx} className="hover:bg-gray-800/50">
                      <td className="py-3 px-4 text-gray-300">{benefit}</td>
                      {availableTiers.map((tier) => (
                        <td key={tier.id} className="text-center py-3 px-4">
                          {tier.benefits.includes(benefit) ? (
                            <Check className="w-5 h-5 text-green-500 mx-auto" />
                          ) : (
                            <X className="w-5 h-5 text-gray-600 mx-auto" />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Subscribe Buttons */}
            <div className="grid grid-cols-3 gap-4 mt-6">
              {availableTiers.map((tier) => (
                <Button
                  key={tier.id}
                  onClick={() => {
                    onSubscribe?.(tier.id);
                    setShowComparison(false);
                  }}
                  className={`font-bold ${
                    tier.id === requiredTier
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-black'
                      : 'bg-gray-800 hover:bg-gray-700 text-white border border-gray-700'
                  }`}
                >
                  Subscribe
                </Button>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

/**
 * Subscriber Badge Component
 */
export function SubscriberBadge({ tier, className = '' }: { tier?: string; className?: string }) {
  if (!tier) return null;

  const tierColors: Record<string, string> = {
    supporter: 'bg-blue-500/20 border-blue-500/50 text-blue-400',
    vip: 'bg-purple-500/20 border-purple-500/50 text-purple-400',
    elite: 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400',
  };

  const tierLabels: Record<string, string> = {
    supporter: 'Supporter',
    vip: 'VIP',
    elite: 'Elite',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-bold ${
        tierColors[tier] || tierColors.supporter
      } ${className}`}
    >
      <Star className="w-3 h-3" />
      {tierLabels[tier] || tier}
    </span>
  );
}
