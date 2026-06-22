import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  BarChart3,
  DollarSign,
  TrendingUp,
  Eye,
  MousePointerClick,
  Users,
  Calendar,
  Settings,
  Download,
  Lock,
  Zap,
} from 'lucide-react';

interface AdPlacement {
  id: string;
  type: 'pre-roll' | 'mid-roll' | 'post-roll' | 'sidebar' | 'banner';
  name: string;
  impressions: number;
  clicks: number;
  revenue: number;
  ctr: number; // click-through rate
}

interface CreatorAdStats {
  totalEarnings: number;
  monthlyEarnings: number;
  totalImpressions: number;
  totalClicks: number;
  averageCPM: number;
  averageCPC: number;
  placements: AdPlacement[];
}

interface CreatorAdRevenueProps {
  creatorId?: string;
  creatorName?: string;
  stats?: CreatorAdStats;
  revenueShare?: number; // percentage
  onOptimizeAds?: () => void;
}

const mockStats: CreatorAdStats = {
  totalEarnings: 2450.75,
  monthlyEarnings: 612.50,
  totalImpressions: 1250000,
  totalClicks: 18750,
  averageCPM: 2.5,
  averageCPC: 0.13,
  placements: [
    {
      id: '1',
      type: 'pre-roll',
      name: 'Video Pre-Roll',
      impressions: 500000,
      clicks: 7500,
      revenue: 1250,
      ctr: 1.5,
    },
    {
      id: '2',
      type: 'mid-roll',
      name: 'Video Mid-Roll',
      impressions: 400000,
      clicks: 6400,
      revenue: 1000,
      ctr: 1.6,
    },
    {
      id: '3',
      type: 'sidebar',
      name: 'Sidebar Banner',
      impressions: 250000,
      clicks: 3750,
      revenue: 150,
      ctr: 1.5,
    },
    {
      id: '4',
      type: 'post-roll',
      name: 'Video Post-Roll',
      impressions: 100000,
      clicks: 1100,
      revenue: 50.75,
      ctr: 1.1,
    },
  ],
};

export function CreatorAdRevenue({
  creatorId = 'creator-001',
  creatorName = 'Your Channel',
  stats = mockStats,
  revenueShare = 70,
  onOptimizeAds,
}: CreatorAdRevenueProps) {
  const [selectedTimeframe, setSelectedTimeframe] = useState<'day' | 'week' | 'month' | 'all'>('month');
  const [showPlacementDetails, setShowPlacementDetails] = useState<string | null>(null);

  const creatorEarnings = (stats.totalEarnings * revenueShare) / 100;
  const platformEarnings = stats.totalEarnings - creatorEarnings;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-2">
            <DollarSign className="w-8 h-8 text-green-500" />
            Ad Revenue Sharing
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            Earn money from ads on your free content • {revenueShare}% creator share
          </p>
        </div>

        {/* Timeframe Selector */}
        <div className="flex gap-2">
          {(['day', 'week', 'month', 'all'] as const).map((tf) => (
            <button
              key={tf}
              onClick={() => setSelectedTimeframe(tf)}
              className={`px-3 py-1 rounded-lg text-sm font-bold transition-colors ${
                selectedTimeframe === tf
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {tf === 'day' ? 'Today' : tf === 'week' ? 'Week' : tf === 'month' ? 'Month' : 'All Time'}
            </button>
          ))}
        </div>
      </div>

      {/* Earnings Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Creator Earnings */}
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 p-6">
          <div className="flex items-start justify-between mb-2">
            <p className="text-gray-400 text-sm font-medium">Your Earnings</p>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-4xl font-black text-green-400">${creatorEarnings.toFixed(2)}</p>
          <p className="text-xs text-green-300 mt-2">
            {revenueShare}% of total ad revenue
          </p>
        </Card>

        {/* Monthly Earnings */}
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 p-6">
          <div className="flex items-start justify-between mb-2">
            <p className="text-gray-400 text-sm font-medium">This Month</p>
            <Calendar className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-4xl font-black text-blue-400">
            ${(stats.monthlyEarnings * revenueShare) / 100}
          </p>
          <p className="text-xs text-blue-300 mt-2">
            Based on current month activity
          </p>
        </Card>

        {/* Total Impressions */}
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 p-6">
          <div className="flex items-start justify-between mb-2">
            <p className="text-gray-400 text-sm font-medium">Total Impressions</p>
            <Eye className="w-5 h-5 text-purple-500" />
          </div>
          <p className="text-4xl font-black text-purple-400">
            {(stats.totalImpressions / 1000000).toFixed(1)}M
          </p>
          <p className="text-xs text-purple-300 mt-2">
            Average CPM: ${stats.averageCPM.toFixed(2)}
          </p>
        </Card>
      </div>

      {/* Revenue Split Breakdown */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-bold text-white mb-4">Revenue Split</h3>

        <div className="space-y-4">
          {/* Creator Share */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <p className="font-bold text-white">Your Share</p>
              </div>
              <p className="font-bold text-green-400">${creatorEarnings.toFixed(2)}</p>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                style={{ width: `${revenueShare}%` }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">{revenueShare}% of total revenue</p>
          </div>

          {/* Platform Share */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gray-600" />
                <p className="font-bold text-white">Platform Share</p>
              </div>
              <p className="font-bold text-gray-400">${platformEarnings.toFixed(2)}</p>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-gray-600 to-gray-700"
                style={{ width: `${100 - revenueShare}%` }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">{100 - revenueShare}% platform operations</p>
          </div>

          {/* Total */}
          <div className="border-t border-gray-700 pt-4">
            <div className="flex items-center justify-between">
              <p className="font-bold text-white">Total Ad Revenue</p>
              <p className="text-2xl font-black text-yellow-400">${stats.totalEarnings.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Ad Placements Performance */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Ad Placement Performance
          </h3>
          <Button
            onClick={onOptimizeAds}
            variant="outline"
            className="border-gray-600 text-gray-300 hover:bg-gray-700 text-sm"
          >
            <Zap className="w-4 h-4 mr-1" />
            Optimize
          </Button>
        </div>

        <div className="space-y-3">
          {stats.placements.map((placement) => {
            const creatorRevenue = (placement.revenue * revenueShare) / 100;

            return (
              <button
                key={placement.id}
                onClick={() =>
                  setShowPlacementDetails(
                    showPlacementDetails === placement.id ? null : placement.id
                  )
                }
                className="w-full text-left"
              >
                <div className="bg-gray-800/50 hover:bg-gray-800 rounded-lg p-4 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                        {placement.type === 'pre-roll'
                          ? '▶'
                          : placement.type === 'mid-roll'
                            ? '⏸'
                            : placement.type === 'post-roll'
                              ? '✓'
                              : '📊'}
                      </div>
                      <div>
                        <p className="font-bold text-white">{placement.name}</p>
                        <p className="text-xs text-gray-400 capitalize">{placement.type}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-green-400">${creatorRevenue.toFixed(2)}</p>
                      <p className="text-xs text-gray-400">{placement.ctr.toFixed(1)}% CTR</p>
                    </div>
                  </div>

                  {/* Stats Row */}
                  <div className="grid grid-cols-3 gap-4 text-xs">
                    <div>
                      <p className="text-gray-400 mb-1">Impressions</p>
                      <p className="font-bold text-white">
                        {(placement.impressions / 1000).toFixed(0)}K
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 mb-1">Clicks</p>
                      <p className="font-bold text-white">{placement.clicks.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 mb-1">Revenue</p>
                      <p className="font-bold text-white">${placement.revenue.toFixed(2)}</p>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {showPlacementDetails === placement.id && (
                    <div className="mt-4 pt-4 border-t border-gray-700 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">CPM (Cost Per Mille)</span>
                        <span className="font-bold text-white">
                          ${(placement.revenue / (placement.impressions / 1000)).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">CPC (Cost Per Click)</span>
                        <span className="font-bold text-white">
                          ${(placement.revenue / placement.clicks).toFixed(3)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Your Revenue Share</span>
                        <span className="font-bold text-green-400">${creatorRevenue.toFixed(2)}</span>
                      </div>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Ad Performance Tips */}
      <Card className="bg-blue-500/10 border-blue-500/30 p-6">
        <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
          <Zap className="w-5 h-5 text-blue-400" />
          Maximize Your Ad Revenue
        </h3>

        <div className="space-y-2">
          <div className="flex items-start gap-2">
            <span className="text-blue-400 font-bold">1.</span>
            <p className="text-sm text-gray-300">
              Create longer videos (10+ minutes) to enable more mid-roll ads and increase revenue
            </p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-blue-400 font-bold">2.</span>
            <p className="text-sm text-gray-300">
              Upload consistently to build audience and attract higher-paying advertisers
            </p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-blue-400 font-bold">3.</span>
            <p className="text-sm text-gray-300">
              Focus on high-value categories (finance, tech, lifestyle) for better CPM rates
            </p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-blue-400 font-bold">4.</span>
            <p className="text-sm text-gray-300">
              Engage viewers in comments to increase watch time and ad impressions
            </p>
          </div>
        </div>
      </Card>

      {/* Withdrawal Section */}
      <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white mb-1">Ready to Withdraw?</h3>
            <p className="text-gray-400 text-sm">
              Minimum withdrawal: $100 • Next payout: {new Date(Date.now() + 86400000 * 7).toLocaleDateString()}
            </p>
          </div>
          <Button
            disabled={creatorEarnings < 100}
            className={`${
              creatorEarnings >= 100
                ? 'bg-yellow-600 hover:bg-yellow-700 text-black'
                : 'bg-gray-700 text-gray-500'
            } font-bold`}
          >
            <Download className="w-4 h-4 mr-2" />
            Withdraw ${creatorEarnings.toFixed(2)}
          </Button>
        </div>
      </Card>
    </div>
  );
}
