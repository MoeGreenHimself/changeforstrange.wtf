import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  BarChart3,
  TrendingUp,
  Heart,
  Eye,
  Users,
  DollarSign,
  Calendar,
  Download,
  Share2,
  ArrowUp,
  ArrowDown,
  LineChart,
  PieChart,
} from 'lucide-react';

interface AnalyticsData {
  totalViews: number;
  totalEngagement: number;
  totalTips: number;
  totalSubscribers: number;
  viewsChange: number;
  tipsChange: number;
  subscribersChange: number;
  engagementChange: number;
}

interface TrendData {
  date: string;
  views: number;
  tips: number;
  engagement: number;
}

interface TopContent {
  id: string;
  title: string;
  views: number;
  tips: number;
  engagement: number;
  revenue: number;
}

interface AudienceDemographic {
  category: string;
  percentage: number;
  count: number;
}

const mockAnalytics: AnalyticsData = {
  totalViews: 15000000,
  totalEngagement: 8.5,
  totalTips: 125000,
  totalSubscribers: 450000,
  viewsChange: 12.5,
  tipsChange: 18.3,
  subscribersChange: 5.2,
  engagementChange: 2.1,
};

const mockTrendData: TrendData[] = [
  { date: 'Mon', views: 250000, tips: 8500, engagement: 7.8 },
  { date: 'Tue', views: 280000, tips: 9200, engagement: 8.1 },
  { date: 'Wed', views: 320000, tips: 11500, engagement: 8.4 },
  { date: 'Thu', views: 290000, tips: 10200, engagement: 8.2 },
  { date: 'Fri', views: 450000, tips: 18500, engagement: 9.1 },
  { date: 'Sat', views: 520000, tips: 22000, engagement: 9.5 },
  { date: 'Sun', views: 480000, tips: 19800, engagement: 9.2 },
];

const mockTopContent: TopContent[] = [
  {
    id: '1',
    title: 'Epic Live Performance',
    views: 1250000,
    tips: 45000,
    engagement: 9.2,
    revenue: 38250,
  },
  {
    id: '2',
    title: 'Exclusive Behind-the-Scenes',
    views: 850000,
    tips: 32000,
    engagement: 8.8,
    revenue: 27200,
  },
  {
    id: '3',
    title: 'Fan Q&A Stream',
    views: 620000,
    tips: 28500,
    engagement: 8.5,
    revenue: 24225,
  },
];

const mockAudienceDemographics: AudienceDemographic[] = [
  { category: '18-24', percentage: 35, count: 157500 },
  { category: '25-34', percentage: 28, count: 126000 },
  { category: '35-44', percentage: 18, count: 81000 },
  { category: '45-54', percentage: 12, count: 54000 },
  { category: '55+', percentage: 7, count: 31500 },
];

interface CreatorAnalyticsDashboardProps {
  timeframe?: '7d' | '30d' | '90d' | '1y';
  onExportData?: (format: 'csv' | 'pdf') => void;
}

export function CreatorAnalyticsDashboard({
  timeframe = '7d',
  onExportData,
}: CreatorAnalyticsDashboardProps) {
  const [selectedTimeframe, setSelectedTimeframe] = useState(timeframe);
  const [showDetailedView, setShowDetailedView] = useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-4xl font-black text-white flex items-center gap-3">
          <BarChart3 className="w-10 h-10 text-blue-400" />
          Analytics Dashboard
        </h1>
        <p className="text-gray-400 text-lg">Track your performance, earnings, and audience insights</p>
      </div>

      {/* Timeframe Selector */}
      <div className="flex gap-2">
        {(['7d', '30d', '90d', '1y'] as const).map((period) => (
          <button
            key={period}
            onClick={() => setSelectedTimeframe(period)}
            className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
              selectedTimeframe === period
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            {period === '7d' && 'Last 7 Days'}
            {period === '30d' && 'Last 30 Days'}
            {period === '90d' && 'Last 90 Days'}
            {period === '1y' && 'Last Year'}
          </button>
        ))}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Views */}
        <Card className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 border-blue-500/30 p-6">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-gray-400 text-sm mb-1">Total Views</p>
              <p className="text-3xl font-black text-blue-400">
                {(mockAnalytics.totalViews / 1000000).toFixed(1)}M
              </p>
            </div>
            <Eye className="w-8 h-8 text-blue-400" />
          </div>
          <div className="flex items-center gap-1 text-sm">
            <ArrowUp className="w-4 h-4 text-green-400" />
            <span className="text-green-400 font-bold">{mockAnalytics.viewsChange}%</span>
            <span className="text-gray-500">vs last period</span>
          </div>
        </Card>

        {/* Tips */}
        <Card className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 border-yellow-500/30 p-6">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-gray-400 text-sm mb-1">Total Tips</p>
              <p className="text-3xl font-black text-yellow-400">
                ${(mockAnalytics.totalTips / 1000).toFixed(0)}K
              </p>
            </div>
            <Heart className="w-8 h-8 text-yellow-400" />
          </div>
          <div className="flex items-center gap-1 text-sm">
            <ArrowUp className="w-4 h-4 text-green-400" />
            <span className="text-green-400 font-bold">{mockAnalytics.tipsChange}%</span>
            <span className="text-gray-500">vs last period</span>
          </div>
        </Card>

        {/* Subscribers */}
        <Card className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 border-purple-500/30 p-6">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-gray-400 text-sm mb-1">Subscribers</p>
              <p className="text-3xl font-black text-purple-400">
                {(mockAnalytics.totalSubscribers / 1000).toFixed(0)}K
              </p>
            </div>
            <Users className="w-8 h-8 text-purple-400" />
          </div>
          <div className="flex items-center gap-1 text-sm">
            <ArrowUp className="w-4 h-4 text-green-400" />
            <span className="text-green-400 font-bold">{mockAnalytics.subscribersChange}%</span>
            <span className="text-gray-500">vs last period</span>
          </div>
        </Card>

        {/* Engagement */}
        <Card className="bg-gradient-to-br from-green-500/20 to-green-600/20 border-green-500/30 p-6">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-gray-400 text-sm mb-1">Engagement Rate</p>
              <p className="text-3xl font-black text-green-400">{mockAnalytics.totalEngagement}%</p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-400" />
          </div>
          <div className="flex items-center gap-1 text-sm">
            <ArrowUp className="w-4 h-4 text-green-400" />
            <span className="text-green-400 font-bold">{mockAnalytics.engagementChange}%</span>
            <span className="text-gray-500">vs last period</span>
          </div>
        </Card>
      </div>

      {/* Earnings Breakdown */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
          <DollarSign className="w-6 h-6 text-green-400" />
          Revenue Breakdown
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-800/50 rounded-lg p-4">
            <p className="text-gray-400 text-sm mb-2">Tips Revenue</p>
            <p className="text-2xl font-black text-yellow-400 mb-1">$106,250</p>
            <p className="text-xs text-gray-500">85% of tips ($125K × 0.85)</p>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4">
            <p className="text-gray-400 text-sm mb-2">Ad Revenue</p>
            <p className="text-2xl font-black text-blue-400 mb-1">$42,500</p>
            <p className="text-xs text-gray-500">75% of ad earnings</p>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4">
            <p className="text-gray-400 text-sm mb-2">Subscription Revenue</p>
            <p className="text-2xl font-black text-purple-400 mb-1">$28,750</p>
            <p className="text-xs text-gray-500">70% of subscription fees</p>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-800">
          <div className="flex items-center justify-between">
            <p className="font-bold text-white">Total Earnings (This Period)</p>
            <p className="text-3xl font-black text-green-400">$177,500</p>
          </div>
        </div>
      </Card>

      {/* Trends Chart */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
          <LineChart className="w-6 h-6 text-blue-400" />
          Performance Trends
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left py-3 px-2 text-gray-400 font-bold">Day</th>
                <th className="text-right py-3 px-2 text-gray-400 font-bold">Views</th>
                <th className="text-right py-3 px-2 text-gray-400 font-bold">Tips</th>
                <th className="text-right py-3 px-2 text-gray-400 font-bold">Engagement</th>
              </tr>
            </thead>
            <tbody>
              {mockTrendData.map((data, idx) => (
                <tr key={idx} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                  <td className="py-3 px-2 text-white font-bold">{data.date}</td>
                  <td className="text-right py-3 px-2 text-gray-300">
                    {(data.views / 1000).toFixed(0)}K
                  </td>
                  <td className="text-right py-3 px-2 text-yellow-400 font-bold">
                    ${(data.tips / 1000).toFixed(1)}K
                  </td>
                  <td className="text-right py-3 px-2 text-green-400 font-bold">{data.engagement}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Top Performing Content */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-black text-white mb-4">Top Performing Content</h3>

        <div className="space-y-3">
          {mockTopContent.map((content, idx) => (
            <div key={content.id} className="bg-gray-800/50 rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-bold text-white mb-1">#{idx + 1} - {content.title}</p>
                  <div className="flex gap-4 text-xs text-gray-400">
                    <span>{(content.views / 1000000).toFixed(1)}M views</span>
                    <span className="text-yellow-400">
                      ${(content.tips / 1000).toFixed(1)}K tips
                    </span>
                    <span className="text-green-400">{content.engagement}% engagement</span>
                  </div>
                </div>
                <p className="text-lg font-black text-green-400">
                  ${(content.revenue / 1000).toFixed(1)}K
                </p>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-yellow-400 to-green-400 h-2 rounded-full"
                  style={{ width: `${(content.revenue / 40000) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Audience Demographics */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
          <PieChart className="w-6 h-6 text-purple-400" />
          Audience Demographics
        </h3>

        <div className="space-y-3">
          {mockAudienceDemographics.map((demo) => (
            <div key={demo.category}>
              <div className="flex items-center justify-between mb-2">
                <p className="text-white font-bold">{demo.category} years</p>
                <p className="text-gray-400 text-sm">{demo.count.toLocaleString()} viewers</p>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-400 to-purple-400 h-2 rounded-full"
                  style={{ width: `${demo.percentage}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">{demo.percentage}% of audience</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Export & Share */}
      <div className="flex gap-3">
        <Button
          onClick={() => onExportData?.('csv')}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold gap-2"
        >
          <Download className="w-5 h-5" />
          Export as CSV
        </Button>
        <Button
          onClick={() => onExportData?.('pdf')}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold gap-2"
        >
          <Download className="w-5 h-5" />
          Export as PDF
        </Button>
        <Button variant="outline" className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800 gap-2">
          <Share2 className="w-5 h-5" />
          Share Report
        </Button>
      </div>
    </div>
  );
}
