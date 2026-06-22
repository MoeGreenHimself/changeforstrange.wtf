import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  TrendingUp,
  Award,
  Zap,
  Target,
  BarChart3,
  DollarSign,
  Crown,
  Sparkles,
  ArrowUp,
  CheckCircle,
} from 'lucide-react';

interface CreatorTier {
  name: string;
  monthlyViews: number;
  baseShare: number;
  performanceBonus: number;
  guaranteedCPM: number;
  benefits: string[];
  icon: React.ReactNode;
}

interface CompetitiveMetrics {
  platform: string;
  creatorShare: number;
  guaranteedCPM: number;
  performanceBonus: boolean;
  tierBenefits: boolean;
}

const creatorTiers: CreatorTier[] = [
  {
    name: 'Emerging Creator',
    monthlyViews: 0,
    baseShare: 70,
    performanceBonus: 5,
    guaranteedCPM: 2.5,
    benefits: [
      'Base 70% revenue share',
      '$2.50 guaranteed CPM minimum',
      'Access to all ad formats',
      'Monthly performance reports',
    ],
    icon: <Sparkles className="w-6 h-6 text-blue-400" />,
  },
  {
    name: 'Rising Star',
    monthlyViews: 100000,
    baseShare: 75,
    performanceBonus: 7,
    guaranteedCPM: 3.5,
    benefits: [
      'Base 75% revenue share',
      '$3.50 guaranteed CPM minimum',
      'Priority ad placement',
      'Weekly performance reports',
      'Dedicated account manager',
      'Early access to new ad formats',
    ],
    icon: <TrendingUp className="w-6 h-6 text-purple-400" />,
  },
  {
    name: 'Top Creator',
    monthlyViews: 500000,
    baseShare: 80,
    performanceBonus: 10,
    guaranteedCPM: 5.0,
    benefits: [
      'Base 80% revenue share',
      '$5.00 guaranteed CPM minimum',
      'Premium ad placement',
      'Real-time performance analytics',
      'Dedicated account manager',
      'Custom ad format options',
      'Quarterly bonus opportunities',
      'Co-marketing opportunities',
    ],
    icon: <Crown className="w-6 h-6 text-yellow-400" />,
  },
  {
    name: 'Elite Creator',
    monthlyViews: 2000000,
    baseShare: 85,
    performanceBonus: 15,
    guaranteedCPM: 7.5,
    benefits: [
      'Base 85% revenue share',
      '$7.50 guaranteed CPM minimum',
      'Exclusive premium placements',
      'Real-time analytics dashboard',
      'Dedicated account manager + team',
      'Custom ad format development',
      'Monthly bonus opportunities',
      'Co-marketing & sponsorship deals',
      'Revenue guarantee program',
      'Exclusive creator events',
    ],
    icon: <Award className="w-6 h-6 text-orange-400" />,
  },
];

const competitiveComparison: CompetitiveMetrics[] = [
  {
    platform: 'STRANGE (Emerging)',
    creatorShare: 70,
    guaranteedCPM: 2.5,
    performanceBonus: true,
    tierBenefits: true,
  },
  {
    platform: 'STRANGE (Top Creator)',
    creatorShare: 80,
    guaranteedCPM: 5.0,
    performanceBonus: true,
    tierBenefits: true,
  },
  {
    platform: 'STRANGE (Elite)',
    creatorShare: 85,
    guaranteedCPM: 7.5,
    performanceBonus: true,
    tierBenefits: true,
  },
  {
    platform: 'YouTube',
    creatorShare: 55,
    guaranteedCPM: 0,
    performanceBonus: false,
    tierBenefits: false,
  },
  {
    platform: 'Twitch',
    creatorShare: 55,
    guaranteedCPM: 0,
    performanceBonus: false,
    tierBenefits: false,
  },
  {
    platform: 'TikTok',
    creatorShare: 20,
    guaranteedCPM: 0,
    performanceBonus: false,
    tierBenefits: false,
  },
];

interface CompetitiveAdRevenueProps {
  creatorTier?: string;
  monthlyViews?: number;
  currentEarnings?: number;
  onUpgradeTier?: () => void;
}

export function CompetitiveAdRevenue({
  creatorTier = 'Emerging Creator',
  monthlyViews = 50000,
  currentEarnings = 1250,
  onUpgradeTier,
}: CompetitiveAdRevenueProps) {
  const [selectedTier, setSelectedTier] = useState(creatorTier);
  const currentTierData = creatorTiers.find((t) => t.name === selectedTier);

  const calculateEarnings = (views: number, tier: CreatorTier) => {
    const baseEarnings = (views / 1000) * tier.guaranteedCPM * (tier.baseShare / 100);
    const bonusEarnings = baseEarnings * (tier.performanceBonus / 100);
    return baseEarnings + bonusEarnings;
  };

  const projectedMonthlyEarnings = currentTierData
    ? calculateEarnings(monthlyViews, currentTierData)
    : 0;

  const youtubeEquivalent = (monthlyViews / 1000) * 2.5 * 0.55;
  const twitchEquivalent = (monthlyViews / 1000) * 2.5 * 0.55;
  const tiktokEquivalent = (monthlyViews / 1000) * 0.5 * 0.2;

  const earningsDifference = projectedMonthlyEarnings - youtubeEquivalent;
  const percentageAdvantage = ((earningsDifference / youtubeEquivalent) * 100).toFixed(0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h2 className="text-4xl font-black text-white flex items-center gap-3">
          <Zap className="w-10 h-10 text-yellow-400" />
          Industry-Leading Revenue Share
        </h2>
        <p className="text-gray-400 text-lg">
          Earn significantly more than YouTube, Twitch, and TikTok combined
        </p>
      </div>

      {/* Competitive Comparison Table */}
      <Card className="bg-gray-900 border-gray-800 p-6 overflow-x-auto">
        <h3 className="text-xl font-bold text-white mb-4">Platform Comparison</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="px-4 py-3 text-left font-bold text-gray-400">Platform</th>
              <th className="px-4 py-3 text-center font-bold text-gray-400">Creator Share</th>
              <th className="px-4 py-3 text-center font-bold text-gray-400">Guaranteed CPM</th>
              <th className="px-4 py-3 text-center font-bold text-gray-400">Performance Bonus</th>
              <th className="px-4 py-3 text-center font-bold text-gray-400">Tier Benefits</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {competitiveComparison.map((metric) => (
              <tr
                key={metric.platform}
                className={`hover:bg-gray-800/50 transition-colors ${
                  metric.platform.startsWith('STRANGE') ? 'bg-purple-500/10' : ''
                }`}
              >
                <td className="px-4 py-3">
                  <p
                    className={`font-bold ${
                      metric.platform.startsWith('STRANGE')
                        ? 'text-purple-400'
                        : 'text-gray-300'
                    }`}
                  >
                    {metric.platform}
                  </p>
                </td>
                <td className="px-4 py-3 text-center">
                  <p
                    className={`font-bold text-lg ${
                      metric.creatorShare >= 80
                        ? 'text-green-400'
                        : metric.creatorShare >= 70
                          ? 'text-blue-400'
                          : 'text-red-400'
                    }`}
                  >
                    {metric.creatorShare}%
                  </p>
                </td>
                <td className="px-4 py-3 text-center">
                  <p
                    className={`font-bold ${
                      metric.guaranteedCPM > 0 ? 'text-green-400' : 'text-gray-500'
                    }`}
                  >
                    {metric.guaranteedCPM > 0 ? `$${metric.guaranteedCPM.toFixed(2)}` : 'None'}
                  </p>
                </td>
                <td className="px-4 py-3 text-center">
                  {metric.performanceBonus ? (
                    <CheckCircle className="w-5 h-5 text-green-400 mx-auto" />
                  ) : (
                    <div className="w-5 h-5 border-2 border-gray-600 rounded-full mx-auto" />
                  )}
                </td>
                <td className="px-4 py-3 text-center">
                  {metric.tierBenefits ? (
                    <CheckCircle className="w-5 h-5 text-green-400 mx-auto" />
                  ) : (
                    <div className="w-5 h-5 border-2 border-gray-600 rounded-full mx-auto" />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Earnings Advantage */}
      {currentTierData && (
        <Card className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border-green-500/50 p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-2">Earnings Advantage vs YouTube</p>
              <p className="text-4xl font-black text-green-400 mb-2">
                +${earningsDifference.toFixed(2)}/month
              </p>
              <p className="text-green-300 text-lg font-bold">
                That's {percentageAdvantage}% more than YouTube
              </p>
              <p className="text-gray-400 text-sm mt-2">
                Based on {(monthlyViews / 1000).toFixed(0)}K monthly views
              </p>
            </div>
            <ArrowUp className="w-12 h-12 text-green-400" />
          </div>
        </Card>
      )}

      {/* Creator Tiers */}
      <div className="space-y-4">
        <h3 className="text-2xl font-bold text-white">Creator Tier Benefits</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {creatorTiers.map((tier) => (
            <Card
              key={tier.name}
              className={`p-6 cursor-pointer transition-all ${
                selectedTier === tier.name
                  ? 'bg-gradient-to-br from-purple-500/30 to-pink-500/30 border-purple-500 scale-105'
                  : 'bg-gray-900 border-gray-800 hover:border-gray-700'
              }`}
              onClick={() => setSelectedTier(tier.name)}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  {tier.icon}
                  <div>
                    <p className="font-bold text-white text-lg">{tier.name}</p>
                    <p className="text-xs text-gray-400">
                      {tier.monthlyViews > 0
                        ? `${(tier.monthlyViews / 1000).toFixed(0)}K+ monthly views`
                        : 'All creators'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="bg-gray-800/50 rounded-lg p-3">
                  <p className="text-xs text-gray-400 mb-1">Base Revenue Share</p>
                  <p className="text-2xl font-black text-green-400">{tier.baseShare}%</p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-1">Guaranteed CPM</p>
                    <p className="text-xl font-bold text-blue-400">${tier.guaranteedCPM}</p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-1">Performance Bonus</p>
                    <p className="text-xl font-bold text-yellow-400">+{tier.performanceBonus}%</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {tier.benefits.map((benefit, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-300">{benefit}</p>
                  </div>
                ))}
              </div>

              {selectedTier === tier.name && (
                <Button className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white font-bold">
                  Your Current Tier
                </Button>
              )}
            </Card>
          ))}
        </div>
      </div>

      {/* Earnings Calculator */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-xl font-bold text-white mb-6">Monthly Earnings Projection</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-gray-800/50 rounded-lg p-4">
            <p className="text-gray-400 text-sm mb-2">Your Monthly Views</p>
            <p className="text-3xl font-black text-white">{(monthlyViews / 1000).toFixed(0)}K</p>
          </div>

          <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg p-4 border border-purple-500/30">
            <p className="text-gray-400 text-sm mb-2">STRANGE Earnings</p>
            <p className="text-3xl font-black text-purple-400">
              ${projectedMonthlyEarnings.toFixed(2)}
            </p>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4">
            <p className="text-gray-400 text-sm mb-2">YouTube Equivalent</p>
            <p className="text-3xl font-black text-gray-400">${youtubeEquivalent.toFixed(2)}</p>
          </div>
        </div>

        {/* Breakdown */}
        <div className="space-y-3">
          <div className="bg-gray-800/50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-300">Base Ad Revenue (CPM)</p>
              <p className="font-bold text-white">
                ${((monthlyViews / 1000) * currentTierData!.guaranteedCPM).toFixed(2)}
              </p>
            </div>
            <p className="text-xs text-gray-500">
              {(monthlyViews / 1000).toFixed(0)}K views × ${currentTierData!.guaranteedCPM} CPM
            </p>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-300">Creator Share ({currentTierData!.baseShare}%)</p>
              <p className="font-bold text-white">
                ${(
                  ((monthlyViews / 1000) * currentTierData!.guaranteedCPM *
                    currentTierData!.baseShare) /
                  100
                ).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="bg-yellow-500/10 rounded-lg p-4 border border-yellow-500/30">
            <div className="flex items-center justify-between mb-2">
              <p className="text-yellow-300 font-bold">Performance Bonus (+{currentTierData!.performanceBonus}%)</p>
              <p className="font-bold text-yellow-400">
                ${(
                  ((monthlyViews / 1000) * currentTierData!.guaranteedCPM *
                    currentTierData!.baseShare *
                    currentTierData!.performanceBonus) /
                  10000
                ).toFixed(2)}
              </p>
            </div>
            <p className="text-xs text-yellow-600">Earned for hitting performance targets</p>
          </div>
        </div>
      </Card>

      {/* Why STRANGE */}
      <Card className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30 p-6">
        <h3 className="text-xl font-bold text-white mb-4">Why STRANGE Pays More</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex gap-3">
            <Zap className="w-6 h-6 text-yellow-400 flex-shrink-0" />
            <div>
              <p className="font-bold text-white mb-1">Guaranteed Minimums</p>
              <p className="text-sm text-gray-300">
                No guessing game—you know your minimum CPM before you create
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <TrendingUp className="w-6 h-6 text-green-400 flex-shrink-0" />
            <div>
              <p className="font-bold text-white mb-1">Performance Bonuses</p>
              <p className="text-sm text-gray-300">
                Hit targets and earn extra on top of your base share
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <Award className="w-6 h-6 text-purple-400 flex-shrink-0" />
            <div>
              <p className="font-bold text-white mb-1">Tier Progression</p>
              <p className="text-sm text-gray-300">
                Grow your audience and unlock higher revenue shares automatically
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <Target className="w-6 h-6 text-pink-400 flex-shrink-0" />
            <div>
              <p className="font-bold text-white mb-1">Premium Support</p>
              <p className="text-sm text-gray-300">
                Dedicated account managers help you maximize earnings
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* CTA */}
      <div className="text-center">
        <Button
          onClick={onUpgradeTier}
          className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold text-lg px-8 py-6 gap-2"
        >
          <Crown className="w-5 h-5" />
          Start Earning More Today
        </Button>
        <p className="text-gray-400 text-sm mt-4">
          Join thousands of creators already earning 30-50% more than other platforms
        </p>
      </div>
    </div>
  );
}
