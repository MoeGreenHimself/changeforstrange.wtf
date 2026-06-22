import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Trophy,
  TrendingUp,
  Eye,
  Users,
  Heart,
  Zap,
  Medal,
  Crown,
  Star,
  Flame,
} from 'lucide-react';

interface CreatorStats {
  id: string;
  username: string;
  avatar?: string;
  views: number;
  followers: number;
  likes: number;
  engagement: number; // percentage
  totalScore: number;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  isVerified: boolean;
  monthlyGrowth: number;
}

interface CreatorLeaderboardProps {
  creators?: CreatorStats[];
  timeframe?: 'all' | 'month' | 'week';
  onTimeframeChange?: (timeframe: 'all' | 'month' | 'week') => void;
  currentUserId?: string;
}

const tierConfig = {
  bronze: {
    color: 'from-amber-700 to-yellow-600',
    icon: <Medal className="w-5 h-5" />,
    badge: '🥉',
    minScore: 0,
  },
  silver: {
    color: 'from-gray-400 to-slate-500',
    icon: <Medal className="w-5 h-5" />,
    badge: '🥈',
    minScore: 1000,
  },
  gold: {
    color: 'from-yellow-400 to-yellow-600',
    icon: <Star className="w-5 h-5" />,
    badge: '🥇',
    minScore: 5000,
  },
  platinum: {
    color: 'from-purple-400 to-pink-500',
    icon: <Crown className="w-5 h-5" />,
    badge: '👑',
    minScore: 15000,
  },
};

export function CreatorLeaderboard({
  creators = [],
  timeframe = 'all',
  onTimeframeChange,
  currentUserId,
}: CreatorLeaderboardProps) {
  const [selectedTimeframe, setSelectedTimeframe] = useState(timeframe);
  const [selectedCreator, setSelectedCreator] = useState<string | null>(null);

  // Mock creators
  const mockCreators: CreatorStats[] = [
    {
      id: '1',
      username: 'JackDStranger',
      views: 5200000,
      followers: 450000,
      likes: 1200000,
      engagement: 23.5,
      totalScore: 28500,
      tier: 'platinum',
      isVerified: true,
      monthlyGrowth: 15.2,
    },
    {
      id: '2',
      username: 'VibrantVixen',
      views: 3800000,
      followers: 320000,
      likes: 950000,
      engagement: 25.1,
      totalScore: 22100,
      tier: 'gold',
      isVerified: true,
      monthlyGrowth: 12.8,
    },
    {
      id: '3',
      username: 'NeonNights',
      views: 2100000,
      followers: 180000,
      likes: 620000,
      engagement: 29.5,
      totalScore: 15800,
      tier: 'gold',
      isVerified: true,
      monthlyGrowth: 18.5,
    },
    {
      id: '4',
      username: 'SilverScreen',
      views: 1200000,
      followers: 95000,
      likes: 380000,
      engagement: 31.7,
      totalScore: 8900,
      tier: 'silver',
      isVerified: false,
      monthlyGrowth: 22.3,
    },
    {
      id: '5',
      username: 'EchoVoice',
      views: 680000,
      followers: 52000,
      likes: 210000,
      engagement: 30.9,
      totalScore: 5200,
      tier: 'silver',
      isVerified: false,
      monthlyGrowth: 19.1,
    },
    {
      id: '6',
      username: 'NewCreator',
      views: 280000,
      followers: 18000,
      likes: 85000,
      engagement: 30.4,
      totalScore: 1850,
      tier: 'bronze',
      isVerified: false,
      monthlyGrowth: 45.2,
    },
  ];

  const displayCreators = creators.length > 0 ? creators : mockCreators;

  const handleTimeframeChange = (tf: 'all' | 'month' | 'week') => {
    setSelectedTimeframe(tf);
    if (onTimeframeChange) {
      onTimeframeChange(tf);
    }
  };

  const sortedCreators = useMemo(() => {
    return [...displayCreators].sort((a, b) => b.totalScore - a.totalScore);
  }, [displayCreators]);

  const currentUserRank = sortedCreators.findIndex((c) => c.id === currentUserId) + 1;
  const topCreator = sortedCreators[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-2">
            <Trophy className="w-8 h-8 text-yellow-500" />
            Creator Leaderboard
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            Ranked by views, followers, likes, and engagement
          </p>
        </div>

        {/* Timeframe Selector */}
        <div className="flex gap-2">
          {(['week', 'month', 'all'] as const).map((tf) => (
            <button
              key={tf}
              onClick={() => handleTimeframeChange(tf)}
              className={`px-4 py-2 rounded-lg font-bold transition-colors ${
                selectedTimeframe === tf
                  ? 'bg-yellow-500 text-black'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {tf === 'week' ? 'This Week' : tf === 'month' ? 'This Month' : 'All Time'}
            </button>
          ))}
        </div>
      </div>

      {/* Top Creator Spotlight */}
      {topCreator && (
        <Card className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-500/30 p-6 relative overflow-hidden">
          <div className="absolute top-4 right-4 text-5xl opacity-20">👑</div>

          <div className="relative flex items-center gap-6">
            {/* Avatar */}
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center text-white text-4xl font-bold flex-shrink-0">
              {topCreator.username.charAt(0)}
            </div>

            {/* Info */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-2xl font-bold text-white">{topCreator.username}</h3>
                {topCreator.isVerified && <span className="text-blue-400">✓</span>}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                <div>
                  <p className="text-xs text-gray-400 mb-1">Views</p>
                  <p className="text-lg font-bold text-white">
                    {(topCreator.views / 1000000).toFixed(1)}M
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Followers</p>
                  <p className="text-lg font-bold text-white">
                    {(topCreator.followers / 1000).toFixed(0)}K
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Engagement</p>
                  <p className="text-lg font-bold text-yellow-400">{topCreator.engagement.toFixed(1)}%</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Monthly Growth</p>
                  <p className="text-lg font-bold text-green-400">+{topCreator.monthlyGrowth.toFixed(1)}%</p>
                </div>
              </div>
            </div>

            {/* Tier Badge */}
            <div className="text-center">
              <p className="text-5xl mb-2">{tierConfig[topCreator.tier].badge}</p>
              <p className="text-sm font-bold text-white capitalize">{topCreator.tier}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Your Rank (if user is logged in) */}
      {currentUserId && currentUserRank > 0 && (
        <Card className="bg-blue-500/10 border-blue-500/30 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Your Rank</p>
              <p className="text-2xl font-bold text-white">
                #{currentUserRank} of {sortedCreators.length}
              </p>
            </div>
            <div className="text-right">
              <p className="text-gray-400 text-sm">Score</p>
              <p className="text-2xl font-bold text-blue-400">
                {sortedCreators[currentUserRank - 1]?.totalScore || 0}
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
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-400">Creator</th>
                <th className="px-6 py-3 text-center text-xs font-bold text-gray-400">Views</th>
                <th className="px-6 py-3 text-center text-xs font-bold text-gray-400">Followers</th>
                <th className="px-6 py-3 text-center text-xs font-bold text-gray-400">Engagement</th>
                <th className="px-6 py-3 text-center text-xs font-bold text-gray-400">Growth</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-400">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {sortedCreators.map((creator, idx) => {
                const tier = tierConfig[creator.tier];
                const isCurrentUser = creator.id === currentUserId;

                return (
                  <tr
                    key={creator.id}
                    onClick={() => setSelectedCreator(selectedCreator === creator.id ? null : creator.id)}
                    className={`hover:bg-gray-800/50 transition-colors cursor-pointer ${
                      isCurrentUser ? 'bg-blue-500/10' : ''
                    }`}
                  >
                    {/* Rank */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {idx < 3 ? (
                          <span className="text-2xl">{tier.badge}</span>
                        ) : (
                          <span className="text-lg font-bold text-gray-500">#{idx + 1}</span>
                        )}
                      </div>
                    </td>

                    {/* Creator */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                          {creator.username.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-white flex items-center gap-1">
                            {creator.username}
                            {creator.isVerified && <span className="text-blue-400 text-sm">✓</span>}
                          </p>
                          <p className="text-xs text-gray-400 capitalize">{creator.tier}</p>
                        </div>
                      </div>
                    </td>

                    {/* Views */}
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1 text-gray-300">
                        <Eye className="w-4 h-4" />
                        <span className="text-sm font-bold">
                          {(creator.views / 1000000).toFixed(1)}M
                        </span>
                      </div>
                    </td>

                    {/* Followers */}
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1 text-gray-300">
                        <Users className="w-4 h-4" />
                        <span className="text-sm font-bold">
                          {(creator.followers / 1000).toFixed(0)}K
                        </span>
                      </div>
                    </td>

                    {/* Engagement */}
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Heart className="w-4 h-4 text-red-500" />
                        <span className="text-sm font-bold text-white">
                          {creator.engagement.toFixed(1)}%
                        </span>
                      </div>
                    </td>

                    {/* Growth */}
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <TrendingUp className="w-4 h-4 text-green-500" />
                        <span className="text-sm font-bold text-green-400">
                          +{creator.monthlyGrowth.toFixed(1)}%
                        </span>
                      </div>
                    </td>

                    {/* Score */}
                    <td className="px-6 py-4 text-right">
                      <p className="text-lg font-bold text-yellow-400">{creator.totalScore}</p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Creator Details Modal */}
      {selectedCreator && (
        <Card className="bg-gray-900 border-gray-800 p-6">
          {sortedCreators
            .filter((c) => c.id === selectedCreator)
            .map((creator) => (
              <div key={creator.id} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-white">{creator.username}</h3>
                  <button
                    onClick={() => setSelectedCreator(null)}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-1">Total Views</p>
                    <p className="text-xl font-bold text-white">
                      {(creator.views / 1000000).toFixed(2)}M
                    </p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-1">Followers</p>
                    <p className="text-xl font-bold text-white">
                      {(creator.followers / 1000).toFixed(0)}K
                    </p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-1">Total Likes</p>
                    <p className="text-xl font-bold text-red-400">
                      {(creator.likes / 1000000).toFixed(1)}M
                    </p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-1">Engagement Rate</p>
                    <p className="text-xl font-bold text-yellow-400">{creator.engagement.toFixed(1)}%</p>
                  </div>
                </div>

                <Button className="w-full bg-yellow-600 hover:bg-yellow-700 text-black font-bold">
                  View Profile
                </Button>
              </div>
            ))}
        </Card>
      )}
    </div>
  );
}
