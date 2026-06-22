import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  TrendingUp,
  DollarSign,
  Users,
  Target,
  Calendar,
  Download,
  Filter,
  BarChart3,
  PieChart,
  LineChart,
} from 'lucide-react';

interface TipAnalytics {
  totalEarnings: number;
  totalTips: number;
  averageTip: number;
  topSupporter: { username: string; amount: number };
  earningsByTier: Record<string, number>;
  earningsByDay: Array<{ date: string; amount: number }>;
  earningsByWeek: Array<{ week: string; amount: number }>;
  earningsByMonth: Array<{ month: string; amount: number }>;
  tipTrends: Array<{ date: string; count: number }>;
  forecastedEarnings: number;
}

interface TipAnalyticsDashboardProps {
  analytics?: TipAnalytics;
  timeframe?: 'day' | 'week' | 'month' | 'year';
  onTimeframeChange?: (timeframe: 'day' | 'week' | 'month' | 'year') => void;
}

const mockAnalytics: TipAnalytics = {
  totalEarnings: 2850.75,
  totalTips: 156,
  averageTip: 18.27,
  topSupporter: { username: 'ProSupporter', amount: 450 },
  earningsByTier: {
    supporter: 850,
    vip: 1200,
    elite: 800.75,
  },
  earningsByDay: [
    { date: 'Mon', amount: 320 },
    { date: 'Tue', amount: 450 },
    { date: 'Wed', amount: 280 },
    { date: 'Thu', amount: 520 },
    { date: 'Fri', amount: 680 },
    { date: 'Sat', amount: 420 },
    { date: 'Sun', amount: 180 },
  ],
  earningsByWeek: [
    { week: 'Week 1', amount: 1200 },
    { week: 'Week 2', amount: 950 },
    { week: 'Week 3', amount: 700.75 },
  ],
  earningsByMonth: [
    { month: 'Jan', amount: 2100 },
    { month: 'Feb', amount: 2850.75 },
  ],
  tipTrends: [
    { date: 'Mon', count: 12 },
    { date: 'Tue', count: 18 },
    { date: 'Wed', count: 10 },
    { date: 'Thu', count: 22 },
    { date: 'Fri', count: 28 },
    { date: 'Sat', count: 18 },
    { date: 'Sun', count: 8 },
  ],
  forecastedEarnings: 3500,
};

export function TipAnalyticsDashboard({
  analytics = mockAnalytics,
  timeframe = 'week',
  onTimeframeChange,
}: TipAnalyticsDashboardProps) {
  const [selectedTimeframe, setSelectedTimeframe] = useState(timeframe);
  const [showForecast, setShowForecast] = useState(true);

  const handleTimeframeChange = (tf: 'day' | 'week' | 'month' | 'year') => {
    setSelectedTimeframe(tf);
    if (onTimeframeChange) {
      onTimeframeChange(tf);
    }
  };

  const displayData = useMemo(() => {
    switch (selectedTimeframe) {
      case 'day':
        return analytics.earningsByDay;
      case 'week':
        return analytics.earningsByWeek;
      case 'month':
        return analytics.earningsByMonth;
      case 'year':
        return analytics.earningsByMonth;
      default:
        return analytics.earningsByWeek;
    }
  }, [selectedTimeframe, analytics]);

  const maxAmount = Math.max(...displayData.map((d) => d.amount || 0));
  const growthPercentage = ((analytics.totalEarnings - 2100) / 2100) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-yellow-500" />
            Earnings Analytics
          </h2>
          <p className="text-gray-400 text-sm mt-1">Track your tip earnings and supporter trends</p>
        </div>

        <Button
          variant="outline"
          className="border-gray-700 text-gray-300 hover:bg-gray-800 gap-2"
        >
          <Download className="w-4 h-4" />
          Export Report
        </Button>
      </div>

      {/* Timeframe Selector */}
      <div className="flex gap-2">
        {(['day', 'week', 'month', 'year'] as const).map((tf) => (
          <button
            key={tf}
            onClick={() => handleTimeframeChange(tf)}
            className={`px-4 py-2 rounded-lg font-bold transition-colors ${
              selectedTimeframe === tf
                ? 'bg-yellow-500 text-black'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            {tf === 'day' ? 'Today' : tf === 'week' ? 'This Week' : tf === 'month' ? 'This Month' : 'This Year'}
          </button>
        ))}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Earnings */}
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 p-6">
          <div className="flex items-start justify-between mb-2">
            <p className="text-gray-400 text-sm font-medium">Total Earnings</p>
            <DollarSign className="w-5 h-5 text-yellow-500" />
          </div>
          <p className="text-3xl font-bold text-white">${analytics.totalEarnings.toFixed(2)}</p>
          <p className="text-xs text-green-400 mt-2 font-bold">
            +{growthPercentage.toFixed(1)}% from last period
          </p>
        </Card>

        {/* Total Tips */}
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 p-6">
          <div className="flex items-start justify-between mb-2">
            <p className="text-gray-400 text-sm font-medium">Total Tips</p>
            <Users className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-3xl font-bold text-white">{analytics.totalTips}</p>
          <p className="text-xs text-gray-400 mt-2">
            Avg: ${analytics.averageTip.toFixed(2)}
          </p>
        </Card>

        {/* Top Supporter */}
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 p-6">
          <div className="flex items-start justify-between mb-2">
            <p className="text-gray-400 text-sm font-medium">Top Supporter</p>
            <TrendingUp className="w-5 h-5 text-purple-500" />
          </div>
          <p className="text-2xl font-bold text-white">{analytics.topSupporter.username}</p>
          <p className="text-xs text-gray-400 mt-2">
            ${analytics.topSupporter.amount.toFixed(2)} total
          </p>
        </Card>

        {/* Forecasted Earnings */}
        {showForecast && (
          <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 p-6">
            <div className="flex items-start justify-between mb-2">
              <p className="text-gray-400 text-sm font-medium">Forecasted (30d)</p>
              <Target className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-3xl font-bold text-white">
              ${analytics.forecastedEarnings.toFixed(2)}
            </p>
            <p className="text-xs text-green-400 mt-2 font-bold">
              Based on current trends
            </p>
          </Card>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Earnings Trend Chart */}
        <Card className="bg-gray-900 border-gray-800 p-6">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <LineChart className="w-5 h-5 text-yellow-500" />
            Earnings Trend
          </h3>

          <div className="space-y-4">
            {displayData.map((item, idx) => {
              const percentage = (item.amount / maxAmount) * 100;
              const label = 'date' in item ? item.date : 'week' in item ? item.week : item.month;

              return (
                <div key={idx}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-400">{label}</span>
                    <span className="text-sm font-bold text-yellow-400">
                      ${item.amount.toFixed(2)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Revenue by Tier */}
        <Card className="bg-gray-900 border-gray-800 p-6">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <PieChart className="w-5 h-5 text-purple-500" />
            Revenue by Tier
          </h3>

          <div className="space-y-4">
            {Object.entries(analytics.earningsByTier).map(([tier, amount]) => {
              const total = Object.values(analytics.earningsByTier).reduce((a, b) => a + b, 0);
              const percentage = (amount / total) * 100;
              const tierColors: Record<string, string> = {
                supporter: 'from-blue-500 to-cyan-500',
                vip: 'from-purple-500 to-pink-500',
                elite: 'from-yellow-500 to-orange-500',
              };

              return (
                <div key={tier}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-gray-300 capitalize">{tier}</span>
                    <div className="text-right">
                      <p className="text-sm font-bold text-white">${amount.toFixed(2)}</p>
                      <p className="text-xs text-gray-400">{percentage.toFixed(1)}%</p>
                    </div>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${tierColors[tier] || tierColors.supporter} transition-all duration-300`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-6 pt-4 border-t border-gray-800 space-y-2">
            {Object.entries(analytics.earningsByTier).map(([tier, amount]) => (
              <div key={tier} className="flex items-center justify-between text-xs">
                <span className="text-gray-400 capitalize">{tier}</span>
                <span className="text-gray-300 font-bold">${amount.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Tip Trends */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-bold text-white mb-4">Tip Activity Trend</h3>

        <div className="space-y-3">
          {analytics.tipTrends.map((item, idx) => {
            const maxCount = Math.max(...analytics.tipTrends.map((t) => t.count));
            const percentage = (item.count / maxCount) * 100;

            return (
              <div key={idx}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-400">{item.date}</span>
                  <span className="text-sm font-bold text-white">{item.count} tips</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Insights */}
      <Card className="bg-blue-500/10 border-blue-500/30 p-6">
        <h3 className="text-lg font-bold text-blue-400 mb-3">💡 Insights</h3>
        <ul className="space-y-2 text-sm text-blue-300">
          <li>
            • Your highest earning day was <strong>Friday</strong> with{' '}
            <strong>${Math.max(...analytics.earningsByDay.map((d) => d.amount)).toFixed(2)}</strong>
          </li>
          <li>
            • <strong>{analytics.topSupporter.username}</strong> is your most generous supporter
          </li>
          <li>
            • <strong>VIP tier</strong> generates the most revenue at{' '}
            <strong>
              {(
                (analytics.earningsByTier.vip /
                  Object.values(analytics.earningsByTier).reduce((a, b) => a + b, 0)) *
                100
              ).toFixed(1)}
              %
            </strong>
          </li>
          <li>
            • At your current pace, you're forecasted to earn{' '}
            <strong>${analytics.forecastedEarnings.toFixed(2)}</strong> this month
          </li>
        </ul>
      </Card>
    </div>
  );
}
