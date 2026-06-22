import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  BarChart3,
  DollarSign,
  TrendingUp,
  Users,
  Eye,
  MousePointerClick,
  Plus,
  Edit,
  Pause,
  Play,
  Trash2,
  Target,
  Calendar,
} from 'lucide-react';

interface AdCampaign {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'completed';
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
  startDate: number;
  endDate: number;
  bidType: 'CPM' | 'CPC' | 'CPA';
  bidAmount: number;
  targetAudience: string;
}

interface AdvertiserDashboardProps {
  campaigns?: AdCampaign[];
  totalBudget?: number;
  totalSpent?: number;
  onCreateCampaign?: () => void;
  onEditCampaign?: (campaignId: string) => void;
  onPauseCampaign?: (campaignId: string) => void;
  onResumeCampaign?: (campaignId: string) => void;
  onDeleteCampaign?: (campaignId: string) => void;
}

const mockCampaigns: AdCampaign[] = [
  {
    id: '1',
    name: 'Summer Sale Campaign',
    status: 'active',
    budget: 5000,
    spent: 3250,
    impressions: 1300000,
    clicks: 19500,
    conversions: 585,
    startDate: Date.now() - 1209600000,
    endDate: Date.now() + 604800000,
    bidType: 'CPC',
    bidAmount: 0.15,
    targetAudience: 'Ages 18-35, Fashion Enthusiasts',
  },
  {
    id: '2',
    name: 'Tech Product Launch',
    status: 'active',
    budget: 10000,
    spent: 8750,
    impressions: 2500000,
    clicks: 37500,
    conversions: 1125,
    startDate: Date.now() - 604800000,
    endDate: Date.now() + 1209600000,
    bidType: 'CPM',
    bidAmount: 3.5,
    targetAudience: 'Tech Enthusiasts, Ages 25-45',
  },
  {
    id: '3',
    name: 'Brand Awareness Q1',
    status: 'paused',
    budget: 3000,
    spent: 1500,
    impressions: 600000,
    clicks: 9000,
    conversions: 180,
    startDate: Date.now() - 2592000000,
    endDate: Date.now() + 2592000000,
    bidType: 'CPM',
    bidAmount: 2.5,
    targetAudience: 'General Audience',
  },
];

export function AdvertiserDashboard({
  campaigns = [],
  totalBudget = 18000,
  totalSpent = 13500,
  onCreateCampaign,
  onEditCampaign,
  onPauseCampaign,
  onResumeCampaign,
  onDeleteCampaign,
}: AdvertiserDashboardProps) {
  const [selectedCampaign, setSelectedCampaign] = useState<string | null>(null);

  const displayCampaigns = campaigns.length > 0 ? campaigns : mockCampaigns;
  const activeCampaigns = displayCampaigns.filter((c) => c.status === 'active');
  const totalImpressions = displayCampaigns.reduce((sum, c) => sum + c.impressions, 0);
  const totalClicks = displayCampaigns.reduce((sum, c) => sum + c.clicks, 0);
  const totalConversions = displayCampaigns.reduce((sum, c) => sum + c.conversions, 0);
  const roi = ((totalConversions * 50 - totalSpent) / totalSpent) * 100; // Assume $50 per conversion

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-2">
            <Target className="w-8 h-8 text-purple-500" />
            Advertiser Dashboard
          </h2>
          <p className="text-gray-400 text-sm mt-1">Manage your ad campaigns and reach creators</p>
        </div>

        <Button
          onClick={onCreateCampaign}
          className="bg-purple-600 hover:bg-purple-700 text-white font-bold gap-2"
        >
          <Plus className="w-4 h-4" />
          New Campaign
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Total Budget</p>
          <p className="text-3xl font-black text-purple-400">${totalBudget.toLocaleString()}</p>
          <p className="text-xs text-purple-300 mt-2">
            Spent: ${totalSpent.toLocaleString()} ({((totalSpent / totalBudget) * 100).toFixed(0)}%)
          </p>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Total Impressions</p>
          <p className="text-3xl font-black text-blue-400">
            {(totalImpressions / 1000000).toFixed(1)}M
          </p>
          <p className="text-xs text-blue-300 mt-2">
            Avg CPM: ${(totalSpent / (totalImpressions / 1000)).toFixed(2)}
          </p>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Total Clicks</p>
          <p className="text-3xl font-black text-green-400">{totalClicks.toLocaleString()}</p>
          <p className="text-xs text-green-300 mt-2">
            CTR: {((totalClicks / totalImpressions) * 100).toFixed(2)}%
          </p>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">ROI</p>
          <p className="text-3xl font-black text-yellow-400">{roi.toFixed(0)}%</p>
          <p className="text-xs text-yellow-300 mt-2">
            {totalConversions} conversions
          </p>
        </Card>
      </div>

      {/* Active Campaigns Summary */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-bold text-white mb-4">
          Active Campaigns ({activeCampaigns.length})
        </h3>

        {activeCampaigns.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-400 mb-4">No active campaigns</p>
            <Button
              onClick={onCreateCampaign}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold"
            >
              Create Your First Campaign
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {activeCampaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="bg-gray-800/50 rounded-lg p-4 hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-bold text-white">{campaign.name}</p>
                    <p className="text-xs text-gray-400">{campaign.targetAudience}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-purple-400">
                      ${campaign.spent.toLocaleString()} / ${campaign.budget.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-400">
                      {((campaign.spent / campaign.budget) * 100).toFixed(0)}% spent
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-700 rounded-full h-2 mb-3 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                    style={{ width: `${Math.min((campaign.spent / campaign.budget) * 100, 100)}%` }}
                  />
                </div>

                {/* Stats */}
                <div className="grid grid-cols-4 gap-4 text-xs mb-3">
                  <div>
                    <p className="text-gray-400 mb-1">Impressions</p>
                    <p className="font-bold text-white">
                      {(campaign.impressions / 1000000).toFixed(1)}M
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 mb-1">Clicks</p>
                    <p className="font-bold text-white">{campaign.clicks.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 mb-1">Conversions</p>
                    <p className="font-bold text-white">{campaign.conversions.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 mb-1">CTR</p>
                    <p className="font-bold text-white">
                      {((campaign.clicks / campaign.impressions) * 100).toFixed(2)}%
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    onClick={() => onEditCampaign?.(campaign.id)}
                    variant="outline"
                    size="sm"
                    className="border-gray-600 text-gray-300 hover:bg-gray-700"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => onPauseCampaign?.(campaign.id)}
                    variant="outline"
                    size="sm"
                    className="border-gray-600 text-gray-300 hover:bg-gray-700"
                  >
                    <Pause className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => onDeleteCampaign?.(campaign.id)}
                    variant="outline"
                    size="sm"
                    className="border-red-600/50 text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* All Campaigns */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-bold text-white mb-4">All Campaigns</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="px-4 py-3 text-left font-bold text-gray-400">Campaign</th>
                <th className="px-4 py-3 text-center font-bold text-gray-400">Status</th>
                <th className="px-4 py-3 text-center font-bold text-gray-400">Budget</th>
                <th className="px-4 py-3 text-center font-bold text-gray-400">Impressions</th>
                <th className="px-4 py-3 text-center font-bold text-gray-400">Clicks</th>
                <th className="px-4 py-3 text-center font-bold text-gray-400">CTR</th>
                <th className="px-4 py-3 text-right font-bold text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {displayCampaigns.map((campaign) => (
                <tr key={campaign.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-bold text-white">{campaign.name}</p>
                    <p className="text-xs text-gray-400">{campaign.targetAudience}</p>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-bold ${
                        campaign.status === 'active'
                          ? 'bg-green-500/20 text-green-400'
                          : campaign.status === 'paused'
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-gray-700/50 text-gray-400'
                      }`}
                    >
                      {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <p className="font-bold text-white">${campaign.spent.toLocaleString()}</p>
                    <p className="text-xs text-gray-400">
                      of ${campaign.budget.toLocaleString()}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <p className="font-bold text-white">
                      {(campaign.impressions / 1000000).toFixed(1)}M
                    </p>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <p className="font-bold text-white">{campaign.clicks.toLocaleString()}</p>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <p className="font-bold text-green-400">
                      {((campaign.clicks / campaign.impressions) * 100).toFixed(2)}%
                    </p>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      {campaign.status === 'active' ? (
                        <button
                          onClick={() => onPauseCampaign?.(campaign.id)}
                          className="text-yellow-400 hover:text-yellow-300"
                        >
                          <Pause className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => onResumeCampaign?.(campaign.id)}
                          className="text-green-400 hover:text-green-300"
                        >
                          <Play className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Pricing Info */}
      <Card className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30 p-6">
        <h3 className="text-lg font-bold text-white mb-3">Pricing Models</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="font-bold text-white mb-1">CPM (Cost Per Mille)</p>
            <p className="text-sm text-gray-300">Pay per 1,000 impressions</p>
            <p className="text-xs text-gray-400 mt-2">Typical range: $2-$5</p>
          </div>
          <div>
            <p className="font-bold text-white mb-1">CPC (Cost Per Click)</p>
            <p className="text-sm text-gray-300">Pay per click on your ad</p>
            <p className="text-xs text-gray-400 mt-2">Typical range: $0.10-$0.50</p>
          </div>
          <div>
            <p className="font-bold text-white mb-1">CPA (Cost Per Action)</p>
            <p className="text-sm text-gray-300">Pay per conversion/purchase</p>
            <p className="text-xs text-gray-400 mt-2">Typical range: $5-$50</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
