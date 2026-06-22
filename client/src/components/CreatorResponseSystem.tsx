import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  MessageCircle,
  Heart,
  Send,
  MoreVertical,
  Trash2,
  Flag,
  Reply,
  Clock,
  Zap,
} from 'lucide-react';

interface TipWithResponse {
  id: string;
  supporterName: string;
  supporterAvatar?: string;
  tipAmount: number;
  tipMessage: string;
  tipTime: number;
  creatorResponse?: {
    id: string;
    message: string;
    timestamp: number;
    likes: number;
  };
  likes: number;
  isLiked?: boolean;
}

interface CreatorResponseSystemProps {
  tips?: TipWithResponse[];
  isCreator?: boolean;
  onResponseSubmit?: (tipId: string, message: string) => void;
  onResponseDelete?: (tipId: string, responseId: string) => void;
  onTipReport?: (tipId: string) => void;
}

export function CreatorResponseSystem({
  tips = [],
  isCreator = false,
  onResponseSubmit,
  onResponseDelete,
  onTipReport,
}: CreatorResponseSystemProps) {
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [likedResponses, setLikedResponses] = useState<Set<string>>(new Set());

  // Mock tips if not provided
  const mockTips: TipWithResponse[] = [
    {
      id: '1',
      supporterName: 'ProSupporter',
      tipAmount: 50,
      tipMessage: 'Love your content! Keep it up!',
      tipTime: Date.now() - 3600000,
      likes: 12,
      creatorResponse: {
        id: 'resp-1',
        message: 'Thank you so much! Your support means everything to me! 💛',
        timestamp: Date.now() - 3300000,
        likes: 45,
      },
    },
    {
      id: '2',
      supporterName: 'LoyalFan',
      tipAmount: 25,
      tipMessage: 'This is amazing!',
      tipTime: Date.now() - 7200000,
      likes: 8,
    },
    {
      id: '3',
      supporterName: 'NewSupporter',
      tipAmount: 10,
      tipMessage: 'Just discovered you, love it!',
      tipTime: Date.now() - 10800000,
      likes: 5,
    },
  ];

  const displayTips = tips.length > 0 ? tips : mockTips;

  const handleSubmitResponse = (tipId: string) => {
    if (!replyText.trim()) return;

    if (onResponseSubmit) {
      onResponseSubmit(tipId, replyText);
    }

    setReplyText('');
    setReplyingTo(null);
  };

  const toggleResponseLike = (responseId: string) => {
    const newLiked = new Set(likedResponses);
    if (newLiked.has(responseId)) {
      newLiked.delete(responseId);
    } else {
      newLiked.add(responseId);
    }
    setLikedResponses(newLiked);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <MessageCircle className="w-6 h-6 text-yellow-500" />
          Tip Conversations
        </h2>
        <p className="text-gray-400 text-sm mt-1">
          {isCreator
            ? 'Respond to supporter tips and build relationships'
            : 'See how creators respond to tips'}
        </p>
      </div>

      {/* Tips with Responses */}
      <div className="space-y-4">
        {displayTips.map((tip) => (
          <Card key={tip.id} className="bg-gray-900 border-gray-800 overflow-hidden">
            {/* Tip */}
            <div className="p-4 border-b border-gray-800">
              <div className="flex items-start gap-3">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                  {tip.supporterName.charAt(0)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-white">{tip.supporterName}</p>
                      <p className="text-xs text-gray-400">{formatTime(tip.tipTime)}</p>
                    </div>
                    <p className="text-lg font-bold text-yellow-400 flex-shrink-0">
                      ${tip.tipAmount.toFixed(2)}
                    </p>
                  </div>
                  <p className="text-gray-300 text-sm mt-2">{tip.tipMessage}</p>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-3">
                    <button className="flex items-center gap-1 text-gray-400 hover:text-red-500 transition-colors text-xs">
                      <Heart className="w-4 h-4" />
                      <span>{tip.likes}</span>
                    </button>
                    {isCreator && !tip.creatorResponse && (
                      <button
                        onClick={() => setReplyingTo(tip.id)}
                        className="flex items-center gap-1 text-gray-400 hover:text-blue-500 transition-colors text-xs"
                      >
                        <Reply className="w-4 h-4" />
                        Reply
                      </button>
                    )}
                    {!isCreator && (
                      <button
                        onClick={() => onTipReport?.(tip.id)}
                        className="flex items-center gap-1 text-gray-400 hover:text-red-500 transition-colors text-xs ml-auto"
                      >
                        <Flag className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Menu */}
                {isCreator && (
                  <button className="text-gray-400 hover:text-white transition-colors">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Creator Response */}
            {tip.creatorResponse && (
              <div className="p-4 bg-yellow-500/10 border-t border-yellow-500/20">
                <div className="flex items-start gap-3">
                  {/* Creator Badge */}
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold flex-shrink-0 relative">
                    <span className="text-lg">👑</span>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-yellow-500 rounded-full flex items-center justify-center text-xs">
                      ✓
                    </div>
                  </div>

                  {/* Response Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-white">Creator</p>
                      <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full font-bold">
                        Official Response
                      </span>
                      <p className="text-xs text-gray-400 ml-auto">
                        {formatTime(tip.creatorResponse.timestamp)}
                      </p>
                    </div>
                    <p className="text-gray-200 text-sm mt-2">{tip.creatorResponse.message}</p>

                    {/* Response Actions */}
                    <div className="flex items-center gap-2 mt-3">
                      <button
                        onClick={() => toggleResponseLike(tip.creatorResponse!.id)}
                        className={`flex items-center gap-1 text-xs transition-colors ${
                          likedResponses.has(tip.creatorResponse.id)
                            ? 'text-red-500'
                            : 'text-gray-400 hover:text-red-500'
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            likedResponses.has(tip.creatorResponse.id) ? 'fill-current' : ''
                          }`}
                        />
                        <span>{tip.creatorResponse.likes}</span>
                      </button>
                      {isCreator && (
                        <button
                          onClick={() => onResponseDelete?.(tip.id, tip.creatorResponse!.id)}
                          className="flex items-center gap-1 text-gray-400 hover:text-red-500 transition-colors text-xs ml-auto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Reply Form */}
            {isCreator && replyingTo === tip.id && (
              <div className="p-4 bg-gray-800/50 border-t border-gray-800">
                <div className="space-y-3">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write your response..."
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 resize-none focus:outline-none focus:border-yellow-500"
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleSubmitResponse(tip.id)}
                      disabled={!replyText.trim()}
                      className="flex-1 bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-700 disabled:text-gray-500 text-black font-bold gap-2"
                    >
                      <Send className="w-4 h-4" />
                      Send Response
                    </Button>
                    <Button
                      onClick={() => {
                        setReplyingTo(null);
                        setReplyText('');
                      }}
                      variant="outline"
                      className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {displayTips.length === 0 && (
        <Card className="bg-gray-800/50 border-gray-700 border-dashed p-12 text-center">
          <MessageCircle className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400 mb-2">No tips yet</p>
          <p className="text-gray-500 text-sm">
            {isCreator
              ? 'When supporters send tips, you can respond here'
              : 'Tips and responses will appear here'}
          </p>
        </Card>
      )}

      {/* Stats */}
      {displayTips.length > 0 && (
        <Card className="bg-gray-800/50 border-gray-700 p-4 grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-gray-400 mb-1">Total Tips</p>
            <p className="text-2xl font-bold text-white">{displayTips.length}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-1">Responded</p>
            <p className="text-2xl font-bold text-yellow-400">
              {displayTips.filter((t) => t.creatorResponse).length}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-1">Response Rate</p>
            <p className="text-2xl font-bold text-green-400">
              {Math.round(
                (displayTips.filter((t) => t.creatorResponse).length / displayTips.length) * 100
              )}
              %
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
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return new Date(timestamp).toLocaleDateString();
}
