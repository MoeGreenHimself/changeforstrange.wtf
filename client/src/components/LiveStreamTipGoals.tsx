import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Target,
  Gift,
  Zap,
  Trophy,
  Flame,
  Star,
  Lock,
  Unlock,
  TrendingUp,
  Clock,
} from 'lucide-react';

interface StreamMilestone {
  id: string;
  amount: number;
  reward: string;
  icon: React.ReactNode;
  color: string;
  isUnlocked: boolean;
  unlockedAt?: number;
}

interface LiveStreamTipGoalsProps {
  streamId?: string;
  streamTitle?: string;
  totalTipsGoal?: number;
  currentTips?: number;
  milestones?: StreamMilestone[];
  streamStartTime?: number;
  onMilestoneUnlocked?: (milestone: StreamMilestone) => void;
}

const defaultMilestones: StreamMilestone[] = [
  {
    id: '1',
    amount: 50,
    reward: 'Unlock Special Dance',
    icon: <Zap className="w-6 h-6" />,
    color: 'from-blue-500 to-cyan-500',
    isUnlocked: true,
    unlockedAt: Date.now() - 1800000,
  },
  {
    id: '2',
    amount: 150,
    reward: 'Exclusive Game Round',
    icon: <Gift className="w-6 h-6" />,
    color: 'from-purple-500 to-pink-500',
    isUnlocked: true,
    unlockedAt: Date.now() - 900000,
  },
  {
    id: '3',
    amount: 300,
    reward: 'Personal Shoutout Video',
    icon: <Trophy className="w-6 h-6" />,
    color: 'from-yellow-500 to-orange-500',
    isUnlocked: false,
  },
  {
    id: '4',
    amount: 500,
    reward: 'VIP Private Chat Session',
    icon: <Star className="w-6 h-6" />,
    color: 'from-pink-500 to-rose-500',
    isUnlocked: false,
  },
  {
    id: '5',
    amount: 1000,
    reward: '24-Hour Exclusive Content',
    icon: <Flame className="w-6 h-6" />,
    color: 'from-red-500 to-orange-500',
    isUnlocked: false,
  },
];

export function LiveStreamTipGoals({
  streamId = 'stream-001',
  streamTitle = 'Late Night Stream',
  totalTipsGoal = 1000,
  currentTips = 150,
  milestones = [],
  streamStartTime = Date.now() - 3600000,
  onMilestoneUnlocked,
}: LiveStreamTipGoalsProps) {
  const [showRewardDetails, setShowRewardDetails] = useState<string | null>(null);

  const displayMilestones = milestones.length > 0 ? milestones : defaultMilestones;
  const progressPercentage = (currentTips / totalTipsGoal) * 100;
  const nextMilestone = displayMilestones.find((m) => !m.isUnlocked);
  const unlockedMilestones = displayMilestones.filter((m) => m.isUnlocked);
  const streamDuration = Math.floor((Date.now() - streamStartTime) / 60000);

  const tipRate = useMemo(() => {
    return streamDuration > 0 ? (currentTips / streamDuration).toFixed(2) : '0.00';
  }, [currentTips, streamDuration]);

  const projectedEarnings = useMemo(() => {
    const rate = parseFloat(tipRate);
    const remainingMinutes = Math.max(0, 120 - streamDuration); // Assume 2-hour stream
    return currentTips + rate * remainingMinutes;
  }, [tipRate, currentTips, streamDuration]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-white flex items-center gap-2">
          <Target className="w-8 h-8 text-yellow-500" />
          Stream Tip Goals
        </h2>
        <p className="text-gray-400 text-sm mt-1">{streamTitle}</p>
      </div>

      {/* Main Goal Progress */}
      <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 p-6">
        <div className="space-y-4">
          {/* Goal Header */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium">Stream Goal</p>
              <p className="text-4xl font-black text-white">
                ${currentTips.toFixed(2)}
                <span className="text-xl font-normal text-gray-400"> / ${totalTipsGoal.toFixed(2)}</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-black text-yellow-400">{Math.round(progressPercentage)}%</p>
              <p className="text-xs text-gray-400 mt-1">Complete</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-800 rounded-full h-4 overflow-hidden border-2 border-yellow-500/30">
            <div
              className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 transition-all duration-300"
              style={{ width: `${Math.min(progressPercentage, 100)}%` }}
            />
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-gray-800/50 rounded-lg p-3 text-center">
              <p className="text-xs text-gray-400 mb-1">Stream Duration</p>
              <p className="text-lg font-bold text-white">{streamDuration}m</p>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-3 text-center">
              <p className="text-xs text-gray-400 mb-1">Tip Rate</p>
              <p className="text-lg font-bold text-yellow-400">${tipRate}/min</p>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-3 text-center">
              <p className="text-xs text-gray-400 mb-1">Projected</p>
              <p className="text-lg font-bold text-green-400">${projectedEarnings.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Next Milestone Spotlight */}
      {nextMilestone && (
        <Card className="bg-gradient-to-br from-purple-600 to-pink-600 p-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-black/20" />
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-purple-200 text-sm font-medium">Next Milestone</p>
                <h3 className="text-2xl font-bold text-white flex items-center gap-2 mt-1">
                  {nextMilestone.icon}
                  {nextMilestone.reward}
                </h3>
              </div>
              <div className="text-right">
                <p className="text-3xl font-black text-white">${nextMilestone.amount.toFixed(2)}</p>
                <p className="text-sm text-purple-200 mt-1">
                  ${(nextMilestone.amount - currentTips).toFixed(2)} to go
                </p>
              </div>
            </div>

            {/* Mini Progress */}
            <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-white transition-all duration-300"
                style={{ width: `${Math.min((currentTips / nextMilestone.amount) * 100, 100)}%` }}
              />
            </div>
          </div>
        </Card>
      )}

      {/* Milestones Grid */}
      <div>
        <h3 className="text-lg font-bold text-white mb-4">Reward Milestones</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {displayMilestones.map((milestone) => (
            <button
              key={milestone.id}
              onClick={() => setShowRewardDetails(showRewardDetails === milestone.id ? null : milestone.id)}
              className="text-left"
            >
              <Card
                className={`bg-gradient-to-br ${milestone.color} p-4 relative overflow-hidden transition-all hover:scale-105 ${
                  milestone.isUnlocked ? 'border-white/30' : 'border-gray-700/50 opacity-60'
                }`}
              >
                <div className="absolute inset-0 bg-black/20" />

                <div className="relative space-y-3">
                  {/* Icon */}
                  <div className="text-white">{milestone.icon}</div>

                  {/* Amount */}
                  <div>
                    <p className="text-sm font-bold text-white/80">Goal</p>
                    <p className="text-2xl font-black text-white drop-shadow-lg">
                      ${milestone.amount.toFixed(0)}
                    </p>
                  </div>

                  {/* Reward */}
                  <p className="text-xs font-bold text-white/90 leading-tight">{milestone.reward}</p>

                  {/* Status */}
                  <div className="flex items-center gap-1 text-xs font-bold">
                    {milestone.isUnlocked ? (
                      <>
                        <Unlock className="w-3 h-3" />
                        <span className="text-white">Unlocked</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" />
                        <span className="text-white/70">Locked</span>
                      </>
                    )}
                  </div>
                </div>
              </Card>
            </button>
          ))}
        </div>
      </div>

      {/* Unlocked Rewards */}
      {unlockedMilestones.length > 0 && (
        <Card className="bg-green-500/10 border-green-500/30 p-6">
          <h3 className="text-lg font-bold text-green-400 mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            Unlocked Rewards ({unlockedMilestones.length})
          </h3>

          <div className="space-y-2">
            {unlockedMilestones.map((milestone) => (
              <div
                key={milestone.id}
                className="flex items-center justify-between bg-green-500/20 border border-green-500/30 rounded-lg p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="text-green-400">{milestone.icon}</div>
                  <div>
                    <p className="font-bold text-white">{milestone.reward}</p>
                    <p className="text-xs text-green-300">
                      Unlocked {formatTime(milestone.unlockedAt || Date.now())}
                    </p>
                  </div>
                </div>
                <Button className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs py-1 px-3">
                  Activate
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Milestone Details Modal */}
      {showRewardDetails && (
        <Card className="bg-gray-900 border-gray-800 p-6">
          {displayMilestones
            .filter((m) => m.id === showRewardDetails)
            .map((milestone) => (
              <div key={milestone.id} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                    {milestone.icon}
                    {milestone.reward}
                  </h3>
                  <button
                    onClick={() => setShowRewardDetails(null)}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <div className="bg-gray-800/50 rounded-lg p-4 space-y-2">
                  <p className="text-sm text-gray-300">
                    This reward will be unlocked when the stream reaches ${milestone.amount.toFixed(2)} in tips.
                  </p>
                  <p className="text-sm text-gray-400">
                    Current progress: ${currentTips.toFixed(2)} / ${milestone.amount.toFixed(2)}
                  </p>
                </div>

                {milestone.isUnlocked && (
                  <Button className="w-full bg-green-600 hover:bg-green-700 text-white font-bold gap-2">
                    <Unlock className="w-4 h-4" />
                    Activate Reward Now
                  </Button>
                )}
              </div>
            ))}
        </Card>
      )}

      {/* Goal Reached! */}
      {currentTips >= totalTipsGoal && (
        <Card className="bg-gradient-to-r from-yellow-500 to-orange-500 p-6 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0 animate-pulse" />
          </div>
          <div className="relative text-center">
            <p className="text-4xl mb-2">🎉</p>
            <h3 className="text-2xl font-black text-white mb-2">Goal Achieved!</h3>
            <p className="text-white/90">
              You've reached your stream goal! All rewards have been unlocked.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}

function formatTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;

  return new Date(timestamp).toLocaleDateString();
}
