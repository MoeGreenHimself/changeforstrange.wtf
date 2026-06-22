import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Trophy,
  Flame,
  Star,
  Target,
  Zap,
  Award,
  TrendingUp,
  Calendar,
  Gift,
  Lock,
  Unlock,
} from 'lucide-react';

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  progress: number;
  maxProgress: number;
  reward: string;
  unlocked: boolean;
  unlockedDate?: number;
}

interface Streak {
  type: 'streaming' | 'uploads' | 'engagement';
  name: string;
  current: number;
  best: number;
  icon: React.ReactNode;
}

interface Challenge {
  id: string;
  name: string;
  description: string;
  reward: string;
  progress: number;
  maxProgress: number;
  difficulty: 'easy' | 'medium' | 'hard';
  endsIn: string;
  icon: React.ReactNode;
}

const achievements: Achievement[] = [
  {
    id: 'first-stream',
    name: 'First Stream',
    description: 'Go live for the first time',
    icon: <Flame className="w-6 h-6 text-red-400" />,
    progress: 1,
    maxProgress: 1,
    reward: '100 CockCoins',
    unlocked: true,
    unlockedDate: Date.now() - 2592000000,
  },
  {
    id: 'century-club',
    name: 'Century Club',
    description: 'Reach 100 followers',
    icon: <Trophy className="w-6 h-6 text-yellow-400" />,
    progress: 87,
    maxProgress: 100,
    reward: '500 CockCoins',
    unlocked: false,
  },
  {
    id: 'viral-moment',
    name: 'Viral Moment',
    description: 'Get 10K views on a single stream',
    icon: <Zap className="w-6 h-6 text-purple-400" />,
    progress: 3200,
    maxProgress: 10000,
    reward: '1000 CockCoins',
    unlocked: false,
  },
  {
    id: 'tip-master',
    name: 'Tip Master',
    description: 'Receive $100 in tips',
    icon: <Gift className="w-6 h-6 text-pink-400" />,
    progress: 45,
    maxProgress: 100,
    reward: '750 CockCoins',
    unlocked: false,
  },
  {
    id: 'content-king',
    name: 'Content King',
    description: 'Upload 50 pieces of content',
    icon: <Star className="w-6 h-6 text-blue-400" />,
    progress: 23,
    maxProgress: 50,
    reward: '1500 CockCoins',
    unlocked: false,
  },
  {
    id: 'subscriber-magnet',
    name: 'Subscriber Magnet',
    description: 'Get 1000 subscribers',
    icon: <Award className="w-6 h-6 text-green-400" />,
    progress: 342,
    maxProgress: 1000,
    reward: '2000 CockCoins',
    unlocked: false,
  },
];

const streaks: Streak[] = [
  {
    type: 'streaming',
    name: '7-Day Streaming Streak',
    current: 5,
    best: 23,
    icon: <Flame className="w-6 h-6 text-red-400" />,
  },
  {
    type: 'uploads',
    name: 'Daily Upload Streak',
    current: 12,
    best: 45,
    icon: <Calendar className="w-6 h-6 text-blue-400" />,
  },
  {
    type: 'engagement',
    name: 'Engagement Streak',
    current: 3,
    best: 8,
    icon: <TrendingUp className="w-6 h-6 text-green-400" />,
  },
];

const challenges: Challenge[] = [
  {
    id: 'challenge-1',
    name: 'Weekend Warrior',
    description: 'Stream for 10 hours this weekend',
    reward: '500 CockCoins',
    progress: 6,
    maxProgress: 10,
    difficulty: 'medium',
    endsIn: '2 days',
    icon: <Zap className="w-6 h-6 text-yellow-400" />,
  },
  {
    id: 'challenge-2',
    name: 'Tip Collector',
    description: 'Receive 50 tips in a single stream',
    reward: '750 CockCoins',
    progress: 23,
    maxProgress: 50,
    difficulty: 'hard',
    endsIn: '5 days',
    icon: <Gift className="w-6 h-6 text-pink-400" />,
  },
  {
    id: 'challenge-3',
    name: 'Social Butterfly',
    description: 'Collaborate with 3 other creators',
    reward: '600 CockCoins',
    progress: 1,
    maxProgress: 3,
    difficulty: 'easy',
    endsIn: '7 days',
    icon: <Trophy className="w-6 h-6 text-purple-400" />,
  },
];

interface GamificationSystemProps {
  userLevel?: number;
  totalPoints?: number;
  nextLevelPoints?: number;
}

export function GamificationSystem({
  userLevel = 12,
  totalPoints = 8450,
  nextLevelPoints = 10000,
}: GamificationSystemProps) {
  const [selectedTab, setSelectedTab] = useState<'achievements' | 'streaks' | 'challenges'>(
    'achievements'
  );

  const unlockedAchievements = achievements.filter((a) => a.unlocked).length;
  const progressToNextLevel = (totalPoints / nextLevelPoints) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-black text-white flex items-center gap-2">
            <Trophy className="w-8 h-8 text-yellow-400" />
            Gamification Hub
          </h2>
          <div className="text-right">
            <p className="text-sm text-gray-400">Level</p>
            <p className="text-3xl font-black text-purple-400">{userLevel}</p>
          </div>
        </div>

        {/* Level Progress */}
        <Card className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-purple-500/30 p-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-gray-400 text-sm mb-1">Progress to Level {userLevel + 1}</p>
              <p className="text-2xl font-black text-white">
                {totalPoints.toLocaleString()} / {nextLevelPoints.toLocaleString()} XP
              </p>
            </div>
            <Star className="w-8 h-8 text-yellow-400" />
          </div>
          <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
              style={{ width: `${progressToNextLevel}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-2">
            {(nextLevelPoints - totalPoints).toLocaleString()} XP to next level
          </p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-800">
        {(['achievements', 'streaks', 'challenges'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setSelectedTab(tab)}
            className={`px-4 py-3 font-bold border-b-2 transition-colors ${
              selectedTab === tab
                ? 'border-purple-500 text-purple-400'
                : 'border-transparent text-gray-400 hover:text-gray-300'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Achievements Tab */}
      {selectedTab === 'achievements' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-gray-400">
              {unlockedAchievements} of {achievements.length} unlocked
            </p>
            <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500"
                style={{ width: `${(unlockedAchievements / achievements.length) * 100}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {achievements.map((achievement) => (
              <Card
                key={achievement.id}
                className={`p-4 transition-all ${
                  achievement.unlocked
                    ? 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30'
                    : 'bg-gray-900 border-gray-800'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3">
                    {achievement.unlocked ? (
                      <div className="p-2 bg-yellow-500/20 rounded-lg">{achievement.icon}</div>
                    ) : (
                      <div className="p-2 bg-gray-800 rounded-lg opacity-50">{achievement.icon}</div>
                    )}
                    <div>
                      <p className="font-bold text-white">{achievement.name}</p>
                      <p className="text-xs text-gray-400">{achievement.description}</p>
                    </div>
                  </div>
                  {achievement.unlocked && (
                    <Unlock className="w-5 h-5 text-green-400 flex-shrink-0" />
                  )}
                </div>

                {!achievement.unlocked && (
                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs text-gray-400">Progress</p>
                      <p className="text-xs font-bold text-gray-300">
                        {achievement.progress} / {achievement.maxProgress}
                      </p>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-purple-500"
                        style={{
                          width: `${(achievement.progress / achievement.maxProgress) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-gray-700">
                  <p className="text-sm font-bold text-yellow-400">{achievement.reward}</p>
                  {achievement.unlocked && achievement.unlockedDate && (
                    <p className="text-xs text-gray-500">
                      Unlocked{' '}
                      {new Date(achievement.unlockedDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Streaks Tab */}
      {selectedTab === 'streaks' && (
        <div className="space-y-4">
          {streaks.map((streak) => (
            <Card key={streak.type} className="bg-gray-900 border-gray-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gray-800 rounded-lg">{streak.icon}</div>
                  <div>
                    <p className="font-bold text-white">{streak.name}</p>
                    <p className="text-xs text-gray-400">Personal best: {streak.best} days</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Current Streak</p>
                  <p className="text-3xl font-black text-purple-400">{streak.current}</p>
                  <p className="text-xs text-gray-400 mt-1">days</p>
                </div>

                <div className="bg-gray-800/50 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Streak Bonus</p>
                  <p className="text-3xl font-black text-green-400">
                    +{streak.current * 10}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">XP/day</p>
                </div>
              </div>

              <Button className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white font-bold">
                Keep the Streak Alive!
              </Button>
            </Card>
          ))}
        </div>
      )}

      {/* Challenges Tab */}
      {selectedTab === 'challenges' && (
        <div className="space-y-4">
          {challenges.map((challenge) => (
            <Card key={challenge.id} className="bg-gray-900 border-gray-800 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3">
                  <div className="p-3 bg-gray-800 rounded-lg">{challenge.icon}</div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-bold text-white">{challenge.name}</p>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-bold ${
                          challenge.difficulty === 'easy'
                            ? 'bg-green-500/20 text-green-400'
                            : challenge.difficulty === 'medium'
                              ? 'bg-yellow-500/20 text-yellow-400'
                              : 'bg-red-500/20 text-red-400'
                        }`}
                      >
                        {challenge.difficulty.charAt(0).toUpperCase() +
                          challenge.difficulty.slice(1)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400">{challenge.description}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-400 whitespace-nowrap ml-4">
                  Ends in {challenge.endsIn}
                </p>
              </div>

              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-gray-400">Progress</p>
                  <p className="text-xs font-bold text-gray-300">
                    {challenge.progress} / {challenge.maxProgress}
                  </p>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                    style={{
                      width: `${(challenge.progress / challenge.maxProgress) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <p className="font-bold text-yellow-400">{challenge.reward}</p>
                <Button className="bg-purple-600 hover:bg-purple-700 text-white font-bold">
                  View Details
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Rewards Shop */}
      <Card className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30 p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Gift className="w-5 h-5" />
          Rewards Shop
        </h3>
        <p className="text-gray-400 mb-4">
          Redeem your XP for exclusive perks and rewards
        </p>
        <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold">
          Browse Rewards
        </Button>
      </Card>
    </div>
  );
}
