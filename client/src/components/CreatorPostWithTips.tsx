import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Heart,
  MessageCircle,
  Share2,
  Gift,
  TrendingUp,
  Clock,
  Target,
  ChevronDown,
} from 'lucide-react';
import { InteractiveTipModal } from './InteractiveTipModal';

interface CreatorPost {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorAvatar?: string;
  title: string;
  content: string;
  image?: string;
  createdAt: number;
  tipGoal?: number;
  currentTips?: number;
  tipCount?: number;
  likes?: number;
  comments?: number;
  isLocked?: boolean;
  requiredTier?: string;
}

interface TipWithComment {
  id: string;
  username: string;
  avatar?: string;
  amount: number;
  message: string;
  timestamp: number;
  isCreatorResponse?: boolean;
}

interface CreatorPostWithTipsProps {
  post: CreatorPost;
  tips?: TipWithComment[];
  onTipSent?: (amount: number, message: string) => void;
  currentUserTier?: string;
}

export function CreatorPostWithTips({
  post,
  tips = [],
  onTipSent,
  currentUserTier,
}: CreatorPostWithTipsProps) {
  const [showTipModal, setShowTipModal] = useState(false);
  const [showAllTips, setShowAllTips] = useState(false);
  const [liked, setLiked] = useState(false);

  // Mock tips if not provided
  const mockTips: TipWithComment[] = [
    {
      id: '1',
      username: 'ProSupporter',
      amount: 50,
      message: 'Love your content! Keep it up!',
      timestamp: Date.now() - 3600000,
    },
    {
      id: '2',
      username: 'LoyalFan',
      amount: 25,
      message: 'This is amazing!',
      timestamp: Date.now() - 7200000,
    },
    {
      id: '3',
      username: 'CreatorResponse',
      amount: 0,
      message: 'Thank you so much for the support! 💛',
      timestamp: Date.now() - 1800000,
      isCreatorResponse: true,
    },
    {
      id: '4',
      username: 'NewSupporter',
      amount: 10,
      message: 'Just discovered you, love it!',
      timestamp: Date.now() - 10800000,
    },
  ];

  const displayTips = tips.length > 0 ? tips : mockTips;
  const visibleTips = showAllTips ? displayTips : displayTips.slice(0, 3);
  const tipGoalProgress = post.tipGoal ? (post.currentTips || 0) / post.tipGoal : 0;
  const isLocked = post.isLocked && currentUserTier !== post.requiredTier;

  return (
    <div className="space-y-6">
      {/* Main Post Card */}
      <Card className="bg-gray-900 border-gray-800 overflow-hidden">
        {/* Creator Header */}
        <div className="flex items-center gap-3 p-4 border-b border-gray-800 bg-gray-800/50">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center text-white font-bold">
            {post.creatorName.charAt(0)}
          </div>
          <div className="flex-1">
            <p className="font-bold text-white">{post.creatorName}</p>
            <p className="text-xs text-gray-400">{formatTime(post.createdAt)}</p>
          </div>
        </div>

        {/* Post Content */}
        <div className="p-6 space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">{post.title}</h2>
            <p className="text-gray-300 leading-relaxed">{post.content}</p>
          </div>

          {/* Post Image */}
          {post.image && (
            <div className="relative rounded-lg overflow-hidden bg-gray-800 aspect-video">
              <img
                src={post.image}
                alt={post.title}
                className="w-full h-full object-cover"
              />
              {isLocked && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <div className="text-center">
                    <Lock className="w-12 h-12 text-yellow-500 mx-auto mb-2" />
                    <p className="text-white font-bold">Exclusive Content</p>
                    <p className="text-sm text-gray-300">Subscribe to view</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tip Goal Progress */}
          {post.tipGoal && (
            <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-yellow-500" />
                  <span className="font-bold text-white">Tip Goal</span>
                </div>
                <span className="text-sm text-gray-300">
                  ${post.currentTips || 0} / ${post.tipGoal}
                </span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden border border-yellow-500/30">
                <div
                  className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 transition-all duration-300"
                  style={{ width: `${Math.min(tipGoalProgress * 100, 100)}%` }}
                />
              </div>
              <p className="text-xs text-gray-400 mt-2">
                {post.tipCount || 0} supporters have tipped
              </p>
            </div>
          )}
        </div>

        {/* Action Bar */}
        <div className="flex items-center justify-between p-4 border-t border-gray-800 bg-gray-800/50">
          <div className="flex items-center gap-4 text-gray-400">
            <button
              onClick={() => setLiked(!liked)}
              className={`flex items-center gap-1 transition-colors ${
                liked ? 'text-red-500' : 'hover:text-red-500'
              }`}
            >
              <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
              <span className="text-sm">{post.likes || 0}</span>
            </button>
            <button className="flex items-center gap-1 hover:text-blue-500 transition-colors">
              <MessageCircle className="w-5 h-5" />
              <span className="text-sm">{post.comments || 0}</span>
            </button>
            <button className="flex items-center gap-1 hover:text-green-500 transition-colors">
              <Share2 className="w-5 h-5" />
            </button>
          </div>

          <Button
            onClick={() => setShowTipModal(true)}
            className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-black font-bold gap-2"
          >
            <Gift className="w-4 h-4" />
            Send Tip
          </Button>
        </div>
      </Card>

      {/* Tips Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Gift className="w-5 h-5 text-yellow-500" />
            Tips ({displayTips.length})
          </h3>
          {displayTips.length > 3 && (
            <button
              onClick={() => setShowAllTips(!showAllTips)}
              className="text-yellow-500 hover:text-yellow-400 text-sm font-bold flex items-center gap-1"
            >
              {showAllTips ? 'Show Less' : 'Show All'}
              <ChevronDown
                className={`w-4 h-4 transition-transform ${showAllTips ? 'rotate-180' : ''}`}
              />
            </button>
          )}
        </div>

        <div className="space-y-3">
          {visibleTips.map((tip) => (
            <Card
              key={tip.id}
              className={`p-4 border ${
                tip.isCreatorResponse
                  ? 'bg-yellow-500/10 border-yellow-500/30'
                  : 'bg-gray-800/50 border-gray-700'
              }`}
            >
              <div className="flex items-start gap-3">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                  {tip.username.charAt(0)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-white">{tip.username}</p>
                      {tip.isCreatorResponse && (
                        <p className="text-xs text-yellow-400 font-semibold">Creator Response</p>
                      )}
                    </div>
                    {!tip.isCreatorResponse && (
                      <p className="text-lg font-bold text-yellow-400 flex-shrink-0">
                        ${tip.amount.toFixed(2)}
                      </p>
                    )}
                  </div>
                  <p className="text-gray-300 text-sm mt-1">{tip.message}</p>
                  <p className="text-xs text-gray-500 mt-2">{formatTime(tip.timestamp)}</p>
                </div>
              </div>
            </Card>
          ))}

          {displayTips.length === 0 && (
            <Card className="bg-gray-800/50 border-gray-700 border-dashed p-8 text-center">
              <Gift className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No tips yet</p>
              <p className="text-gray-500 text-sm">Be the first to support this creator!</p>
            </Card>
          )}
        </div>
      </div>

      {/* Tip Modal */}
      <InteractiveTipModal
        isOpen={showTipModal}
        onClose={() => setShowTipModal(false)}
        creatorId={post.creatorId}
        creatorName={post.creatorName}
        onTipSent={onTipSent}
      />
    </div>
  );
}

function Lock({ className }: { className: string }) {
  return (
    <svg
      className={className}
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M12 1C6.48 1 2 5.48 2 11v10c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V11c0-5.52-4.48-10-10-10zm0 2c4.41 0 8 3.59 8 8v10H4V11c0-4.41 3.59-8 8-8zm3.5 9c.83 0 1.5.67 1.5 1.5S16.33 15 15.5 15 14 14.33 14 13.5s.67-1.5 1.5-1.5zm-7 0c.83 0 1.5.67 1.5 1.5S9.33 15 8.5 15 7 14.33 7 13.5 7.67 12 8.5 12z" />
    </svg>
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
