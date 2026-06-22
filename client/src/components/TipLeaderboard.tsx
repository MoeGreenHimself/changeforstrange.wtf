import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Trophy, TrendingUp, Gift, Clock, User } from 'lucide-react';

interface TipEntry {
  id: string;
  username: string;
  avatar?: string;
  totalTips: number;
  tipCount: number;
  lastTipTime: number;
  badges: string[];
}

interface TipLeaderboardProps {
  tips?: TipEntry[];
  timeframe?: 'all' | 'today' | 'week' | 'month';
  onTimeframeChange?: (timeframe: 'all' | 'today' | 'week' | 'month') => void;
  showTipGoal?: boolean;
  tipGoal?: number;
  currentTipTotal?: number;
}

const medalEmojis = {
  1: '🥇',
  2: '🥈',
  3: '🥉',
};

export function TipLeaderboard({
  tips = [],
  timeframe = 'today',
  onTimeframeChange,
  showTipGoal = false,
  tipGoal = 1000,
  currentTipTotal = 0,
}: TipLeaderboardProps) {
  const [selectedTimeframe, setSelectedTimeframe] = useState(timeframe);

  const mockTips: TipEntry[] = [
    {
      id: '1',
      username: 'ProSupporter',
      avatar: '/avatars/user1.jpg',
      totalTips: 450,
      tipCount: 12,
      lastTipTime: Date.now() - 300000,
      badges: ['💎', '👑'],
    },
    {
      id: '2',
      username: 'LoyalFan',
      avatar: '/avatars/user2.jpg',
      totalTips: 325,
      tipCount: 8,
      lastTipTime: Date.now() - 600000,
      badges: ['⭐'],
    },
    {
      id: '3',
      username: 'CasualViewer',
      avatar: '/avatars/user3.jpg',
      totalTips: 200,
      tipCount: 5,
      lastTipTime: Date.now() - 900000,
      badges: [],
    },
    {
      id: '4',
      username: 'NewSupporter',
      avatar: '/avatars/user4.jpg',
      totalTips: 150,
      tipCount: 3,
      lastTipTime: Date.now() - 1200000,
      badges: [],
    },
    {
      id: '5',
      username: 'GiftGiver',
      avatar: '/avatars/user5.jpg',
      totalTips: 125,
      tipCount: 2,
      lastTipTime: Date.now() - 1500000,
      badges: ['🎁'],
    },
  ];

  const displayTips = tips.length > 0 ? tips : mockTips;

  const sortedTips = useMemo(() => {
    return [...displayTips].sort((a, b) => b.totalTips - a.totalTips);
  }, [displayTips]);

  const handleTimeframeChange = (newTimeframe: 'all' | 'today' | 'week' | 'month') => {
    setSelectedTimeframe(newTimeframe);
    if (onTimeframeChange) {
      onTimeframeChange(newTimeframe);
    }
  };

  const topTipper = sortedTips[0];
  const totalTipsAmount = sortedTips.reduce((sum, t) => sum + t.totalTips, 0);
  const progressPercentage = showTipGoal ? (currentTipTotal / tipGoal) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-yellow-500" />
          <h2 className="text-2xl font-bold text-white">Tip Leaderboard</h2>
        </div>

        {/* Timeframe Selector */}
        <div className="flex gap-2">
          {(['today', 'week', 'month', 'all'] as const).map((tf) => (
            <button
              key={tf}
              onClick={() => handleTimeframeChange(tf)}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                selectedTimeframe === tf
                  ? 'bg-yellow-500 text-black'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {tf === 'all' ? 'All Time' : tf.charAt(0).toUpperCase() + tf.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Tip Goal Progress */}
      {showTipGoal && (
        <Card className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-500/30 p-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-sm text-gray-300 font-medium">Stream Tip Goal</p>
              <p className="text-2xl font-bold text-yellow-400">
                ${currentTipTotal.toFixed(0)} / ${tipGoal.toFixed(0)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-300">{Math.round(progressPercentage)}%</p>
              <p className="text-xs text-gray-400">Complete</p>
            </div>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden border border-yellow-500/30">
            <div
              className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 transition-all duration-300"
              style={{ width: `${Math.min(progressPercentage, 100)}%` }}
            />
          </div>
        </Card>
      )}

      {/* Top Tipper Spotlight */}
      {topTipper && (
        <Card className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 relative overflow-hidden">
          {/* Background Glow */}
          <div className="absolute inset-0 bg-black/20" />

          {/* Content */}
          <div className="relative flex items-center gap-4">
            <div className="text-5xl">🌟</div>
            <div className="flex-1">
              <p className="text-sm text-white/80 font-medium">Top Supporter</p>
              <h3 className="text-2xl font-bold text-white">{topTipper.username}</h3>
              <p className="text-lg text-white/90">
                ${topTipper.totalTips.toFixed(2)} in tips
              </p>
            </div>
            <div className="text-right">
              <p className="text-4xl font-black text-yellow-300">
                {medalEmojis[1 as keyof typeof medalEmojis]}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Leaderboard Table */}
      <Card className="bg-gray-900 border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-800/50">
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-400">Rank</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-400">Supporter</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-400">Total Tips</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-400">Tip Count</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-400">Last Tip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {sortedTips.map((entry, index) => {
                const medal = medalEmojis[(index + 1) as keyof typeof medalEmojis];
                const isRecent = Date.now() - entry.lastTipTime < 600000; // 10 minutes

                return (
                  <tr
                    key={entry.id}
                    className={`hover:bg-gray-800/50 transition-colors ${
                      index === 0 ? 'bg-yellow-500/10' : ''
                    }`}
                  >
                    {/* Rank */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {medal ? (
                          <span className="text-2xl">{medal}</span>
                        ) : (
                          <span className="text-lg font-bold text-gray-500">#{index + 1}</span>
                        )}
                      </div>
                    </td>

                    {/* Supporter */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center text-white font-bold">
                          {entry.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-white">{entry.username}</p>
                          {entry.badges.length > 0 && (
                            <div className="flex gap-1 mt-1">
                              {entry.badges.map((badge, idx) => (
                                <span key={idx} className="text-sm">
                                  {badge}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Total Tips */}
                    <td className="px-6 py-4 text-right">
                      <p className="font-bold text-yellow-400 text-lg">
                        ${entry.totalTips.toFixed(2)}
                      </p>
                    </td>

                    {/* Tip Count */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 text-gray-300">
                        <Gift className="w-4 h-4" />
                        <span>{entry.tipCount}</span>
                      </div>
                    </td>

                    {/* Last Tip */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {isRecent && (
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        )}
                        <span className="text-sm text-gray-400">
                          {formatTime(entry.lastTipTime)}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer Stats */}
        <div className="bg-gray-800/50 border-t border-gray-800 px-6 py-4 grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-gray-400 mb-1">Total Tips</p>
            <p className="text-lg font-bold text-yellow-400">${totalTipsAmount.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-1">Total Supporters</p>
            <p className="text-lg font-bold text-white">{sortedTips.length}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-1">Average Tip</p>
            <p className="text-lg font-bold text-white">
              ${(totalTipsAmount / sortedTips.reduce((sum, t) => sum + t.tipCount, 0)).toFixed(2)}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

function formatTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return new Date(timestamp).toLocaleDateString();
}
