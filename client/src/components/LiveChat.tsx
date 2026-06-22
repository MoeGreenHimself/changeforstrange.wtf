import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Send,
  Settings,
  Users,
  Shield,
  Smile,
  X,
  Pin,
  Trash2,
  Ban,
  Clock,
  Eye,
  EyeOff,
  MessageSquare,
  TrendingUp,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  avatar: string;
  message: string;
  timestamp: Date;
  isModerator: boolean;
  isCreator: boolean;
  isPinned?: boolean;
  badges: string[];
}

interface ChatSettings {
  theme: 'dark' | 'light' | 'custom';
  slowMode: boolean;
  slowModeInterval: number;
  emoteOnly: boolean;
  followerOnly: boolean;
  subscriberOnly: boolean;
  maxMessageLength: number;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  showUserAvatars: boolean;
  showTimestamps: boolean;
}

interface ChatStats {
  totalMessages: number;
  activeUsers: number;
  messagesPerMinute: number;
  topEmote: string;
}

export function LiveChat({ creatorId }: { creatorId: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      userId: '1',
      username: 'StreamViewer',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop',
      message: 'Great stream today!',
      timestamp: new Date(Date.now() - 5000),
      isModerator: false,
      isCreator: false,
      badges: ['subscriber'],
    },
    {
      id: '2',
      userId: '2',
      username: 'ModeratorUser',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&h=40&fit=crop',
      message: 'Welcome to the chat everyone!',
      timestamp: new Date(Date.now() - 2000),
      isModerator: true,
      isCreator: false,
      badges: ['moderator'],
    },
  ]);

  const [inputValue, setInputValue] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showModeration, setShowModeration] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [chatSettings, setChatSettings] = useState<ChatSettings>({
    theme: 'dark',
    slowMode: false,
    slowModeInterval: 3,
    emoteOnly: false,
    followerOnly: false,
    subscriberOnly: false,
    maxMessageLength: 500,
    backgroundColor: '#1a1a1a',
    textColor: '#ffffff',
    accentColor: '#FFD700',
    showUserAvatars: true,
    showTimestamps: true,
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isCreator, setIsCreator] = useState(true); // Mock - replace with actual user check

  const chatStats: ChatStats = {
    totalMessages: messages.length,
    activeUsers: 342,
    messagesPerMinute: 45,
    topEmote: 'PogU',
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      userId: 'current-user',
      username: 'You',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop',
      message: inputValue,
      timestamp: new Date(),
      isModerator: false,
      isCreator: isCreator,
      badges: isCreator ? ['creator'] : [],
    };

    setMessages([...messages, newMessage]);
    setInputValue('');
  };

  const handleDeleteMessage = (messageId: string) => {
    setMessages(messages.filter((msg) => msg.id !== messageId));
  };

  const handlePinMessage = (messageId: string) => {
    setMessages(
      messages.map((msg) =>
        msg.id === messageId ? { ...msg, isPinned: !msg.isPinned } : msg
      )
    );
  };

  const handleBanUser = (userId: string) => {
    setMessages(messages.filter((msg) => msg.userId !== userId));
  };

  const emojis = ['😀', '😂', '🎉', '❤️', '🔥', '💯', '👍', '🎮', '🎵', '📺'];

  return (
    <div className="flex flex-col h-full bg-gray-900 border-l border-gray-800 rounded-lg overflow-hidden">
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-800 bg-gray-800/50">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-yellow-500" />
          <h3 className="font-bold">Live Chat</h3>
          <span className="text-xs bg-red-500 text-white px-2 py-1 rounded-full">
            {chatStats.activeUsers} online
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowStats(!showStats)}
            className="hover:bg-gray-700"
          >
            <TrendingUp className="w-4 h-4" />
          </Button>

          {isCreator && (
            <>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowModeration(!showModeration)}
                className="hover:bg-gray-700"
              >
                <Shield className="w-4 h-4" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowSettings(!showSettings)}
                className="hover:bg-gray-700"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2 group ${msg.isPinned ? 'bg-yellow-500/10 border-l-2 border-yellow-500 pl-2' : ''}`}
          >
            {/* Avatar */}
            {chatSettings.showUserAvatars && (
              <img
                src={msg.avatar}
                alt={msg.username}
                className="w-8 h-8 rounded-full flex-shrink-0"
              />
            )}

            {/* Message Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                {msg.isPinned && <Pin className="w-3 h-3 text-yellow-500" />}

                <span className={`font-bold text-sm ${msg.isCreator ? 'text-yellow-400' : 'text-white'}`}>
                  {msg.username}
                </span>

                {/* Badges */}
                {msg.badges.map((badge) => (
                  <span
                    key={badge}
                    className={`text-xs px-1.5 py-0.5 rounded ${
                      badge === 'creator'
                        ? 'bg-yellow-500/30 text-yellow-400'
                        : badge === 'moderator'
                          ? 'bg-green-500/30 text-green-400'
                          : 'bg-blue-500/30 text-blue-400'
                    }`}
                  >
                    {badge}
                  </span>
                ))}

                {chatSettings.showTimestamps && (
                  <span className="text-xs text-gray-500 ml-auto">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
              </div>

              <p className="text-sm text-gray-200 break-words">{msg.message}</p>
            </div>

            {/* Moderation Actions */}
            {isCreator && (
              <div className="hidden group-hover:flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 hover:bg-yellow-500/20"
                  onClick={() => handlePinMessage(msg.id)}
                >
                  <Pin className="w-3 h-3" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 hover:bg-red-500/20"
                  onClick={() => handleDeleteMessage(msg.id)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 hover:bg-red-500/20"
                  onClick={() => handleBanUser(msg.userId)}
                >
                  <Ban className="w-3 h-3" />
                </Button>
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <div className="p-4 border-t border-gray-800 bg-gray-800/50 space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value.slice(0, chatSettings.maxMessageLength))}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Send a message..."
            maxLength={chatSettings.maxMessageLength}
            className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-sm text-white placeholder-gray-400 focus:outline-none focus:border-yellow-500"
          />

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="hover:bg-gray-700"
          >
            <Smile className="w-4 h-4" />
          </Button>

          <Button
            onClick={handleSendMessage}
            className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold px-4"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>

        {/* Emoji Picker */}
        {showEmojiPicker && (
          <div className="grid grid-cols-5 gap-2 p-2 bg-gray-700 rounded-lg">
            {emojis.map((emoji) => (
              <button
                key={emoji}
                onClick={() => {
                  setInputValue(inputValue + emoji);
                  setShowEmojiPicker(false);
                }}
                className="text-xl hover:bg-gray-600 p-2 rounded transition-colors"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <p className="text-xs text-gray-500">
          {inputValue.length}/{chatSettings.maxMessageLength}
        </p>
      </div>

      {/* Chat Stats Panel */}
      {showStats && (
        <div className="absolute top-12 right-4 bg-gray-800 border border-gray-700 rounded-lg p-4 w-64 z-50">
          <h4 className="font-bold mb-3">Chat Stats</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Total Messages</span>
              <span className="font-bold">{chatStats.totalMessages}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Active Users</span>
              <span className="font-bold">{chatStats.activeUsers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Msg/Min</span>
              <span className="font-bold">{chatStats.messagesPerMinute}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Top Emote</span>
              <span className="font-bold">{chatStats.topEmote}</span>
            </div>
          </div>
        </div>
      )}

      {/* Moderation Panel */}
      {showModeration && isCreator && (
        <div className="absolute top-12 right-4 bg-gray-800 border border-gray-700 rounded-lg p-4 w-72 z-50">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold">Moderation</h4>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowModeration(false)}
              className="h-6 w-6"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm">Slow Mode</label>
              <input
                type="checkbox"
                checked={chatSettings.slowMode}
                onChange={(e) =>
                  setChatSettings({ ...chatSettings, slowMode: e.target.checked })
                }
                className="w-4 h-4"
              />
            </div>

            {chatSettings.slowMode && (
              <div>
                <label className="text-xs text-gray-400 block mb-1">Interval (seconds)</label>
                <input
                  type="number"
                  value={chatSettings.slowModeInterval}
                  onChange={(e) =>
                    setChatSettings({
                      ...chatSettings,
                      slowModeInterval: parseInt(e.target.value),
                    })
                  }
                  className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm"
                />
              </div>
            )}

            <div className="flex items-center justify-between">
              <label className="text-sm">Emote Only</label>
              <input
                type="checkbox"
                checked={chatSettings.emoteOnly}
                onChange={(e) =>
                  setChatSettings({ ...chatSettings, emoteOnly: e.target.checked })
                }
                className="w-4 h-4"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm">Follower Only</label>
              <input
                type="checkbox"
                checked={chatSettings.followerOnly}
                onChange={(e) =>
                  setChatSettings({ ...chatSettings, followerOnly: e.target.checked })
                }
                className="w-4 h-4"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm">Subscriber Only</label>
              <input
                type="checkbox"
                checked={chatSettings.subscriberOnly}
                onChange={(e) =>
                  setChatSettings({ ...chatSettings, subscriberOnly: e.target.checked })
                }
                className="w-4 h-4"
              />
            </div>
          </div>
        </div>
      )}

      {/* Chat Settings Panel */}
      {showSettings && isCreator && (
        <div className="absolute top-12 right-4 bg-gray-800 border border-gray-700 rounded-lg p-4 w-72 z-50 max-h-96 overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold">Chat Settings</h4>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowSettings(false)}
              className="h-6 w-6"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-4">
            {/* Theme */}
            <div>
              <label className="text-sm font-medium block mb-2">Theme</label>
              <select
                value={chatSettings.theme}
                onChange={(e) =>
                  setChatSettings({ ...chatSettings, theme: e.target.value as any })
                }
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm"
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            {/* Colors */}
            {chatSettings.theme === 'custom' && (
              <>
                <div>
                  <label className="text-sm font-medium block mb-2">Background</label>
                  <input
                    type="color"
                    value={chatSettings.backgroundColor}
                    onChange={(e) =>
                      setChatSettings({
                        ...chatSettings,
                        backgroundColor: e.target.value,
                      })
                    }
                    className="w-full h-8 rounded cursor-pointer"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium block mb-2">Text Color</label>
                  <input
                    type="color"
                    value={chatSettings.textColor}
                    onChange={(e) =>
                      setChatSettings({ ...chatSettings, textColor: e.target.value })
                    }
                    className="w-full h-8 rounded cursor-pointer"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium block mb-2">Accent Color</label>
                  <input
                    type="color"
                    value={chatSettings.accentColor}
                    onChange={(e) =>
                      setChatSettings({ ...chatSettings, accentColor: e.target.value })
                    }
                    className="w-full h-8 rounded cursor-pointer"
                  />
                </div>
              </>
            )}

            {/* Display Options */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm">Show Avatars</label>
                <input
                  type="checkbox"
                  checked={chatSettings.showUserAvatars}
                  onChange={(e) =>
                    setChatSettings({
                      ...chatSettings,
                      showUserAvatars: e.target.checked,
                    })
                  }
                  className="w-4 h-4"
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="text-sm">Show Timestamps</label>
                <input
                  type="checkbox"
                  checked={chatSettings.showTimestamps}
                  onChange={(e) =>
                    setChatSettings({
                      ...chatSettings,
                      showTimestamps: e.target.checked,
                    })
                  }
                  className="w-4 h-4"
                />
              </div>
            </div>

            {/* Max Message Length */}
            <div>
              <label className="text-sm font-medium block mb-2">
                Max Message Length: {chatSettings.maxMessageLength}
              </label>
              <input
                type="range"
                min="100"
                max="1000"
                step="50"
                value={chatSettings.maxMessageLength}
                onChange={(e) =>
                  setChatSettings({
                    ...chatSettings,
                    maxMessageLength: parseInt(e.target.value),
                  })
                }
                className="w-full"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
