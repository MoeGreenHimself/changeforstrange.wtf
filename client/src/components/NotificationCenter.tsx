import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Bell,
  X,
  Check,
  Trash2,
  Settings,
  Heart,
  MessageCircle,
  Gift,
  Users,
  Zap,
  AlertTriangle,
} from 'lucide-react';
import { getNotificationSystem, Notification, NotificationType } from '@/lib/notification-system';

const notificationIcons: Record<NotificationType, React.ReactNode> = {
  follow: <Users className="w-4 h-4" />,
  tip: <Gift className="w-4 h-4" />,
  comment: <MessageCircle className="w-4 h-4" />,
  stream_start: <Zap className="w-4 h-4" />,
  subscription: <Heart className="w-4 h-4" />,
  mention: <MessageCircle className="w-4 h-4" />,
  system: <Bell className="w-4 h-4" />,
  moderation: <AlertTriangle className="w-4 h-4" />,
};

const notificationColors: Record<NotificationType, string> = {
  follow: 'bg-blue-500/10 border-blue-500/30',
  tip: 'bg-yellow-500/10 border-yellow-500/30',
  comment: 'bg-purple-500/10 border-purple-500/30',
  stream_start: 'bg-green-500/10 border-green-500/30',
  subscription: 'bg-pink-500/10 border-pink-500/30',
  mention: 'bg-orange-500/10 border-orange-500/30',
  system: 'bg-gray-500/10 border-gray-500/30',
  moderation: 'bg-red-500/10 border-red-500/30',
};

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [stats, setStats] = useState({ total: 0, unread: 0 });
  const [filter, setFilter] = useState<NotificationType | 'all'>('all');

  const notificationSystem = getNotificationSystem();

  useEffect(() => {
    // Load initial notifications
    setNotifications(notificationSystem.getNotifications());
    updateStats();

    // Listen for notification changes
    const handleNotificationAdded = () => {
      setNotifications(notificationSystem.getNotifications());
      updateStats();
    };

    const handleNotificationRead = () => {
      setNotifications(notificationSystem.getNotifications());
      updateStats();
    };

    const handleNotificationDeleted = () => {
      setNotifications(notificationSystem.getNotifications());
      updateStats();
    };

    notificationSystem.on('notificationAdded', handleNotificationAdded);
    notificationSystem.on('notificationRead', handleNotificationRead);
    notificationSystem.on('notificationDeleted', handleNotificationDeleted);

    return () => {
      notificationSystem.off('notificationAdded', handleNotificationAdded);
      notificationSystem.off('notificationRead', handleNotificationRead);
      notificationSystem.off('notificationDeleted', handleNotificationDeleted);
    };
  }, [notificationSystem]);

  const updateStats = () => {
    const s = notificationSystem.getStats();
    setStats({ total: s.total, unread: s.unread });
  };

  const filteredNotifications =
    filter === 'all'
      ? notifications
      : notifications.filter((n) => n.type === filter);

  const handleMarkAsRead = (id: string) => {
    notificationSystem.markAsRead(id);
  };

  const handleDelete = (id: string) => {
    notificationSystem.deleteNotification(id);
  };

  const handleMarkAllAsRead = () => {
    notificationSystem.markAllAsRead();
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to clear all notifications?')) {
      notificationSystem.clearAll();
    }
  };

  return (
    <div className="relative">
      {/* Bell Icon Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-400 hover:text-white transition-colors"
      >
        <Bell className="w-6 h-6" />
        {stats.unread > 0 && (
          <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {stats.unread > 9 ? '9+' : stats.unread}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {isOpen && (
        <Card className="absolute right-0 top-12 w-96 bg-gray-900 border-gray-800 shadow-2xl z-50 max-h-[600px] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-800">
            <h3 className="font-bold text-white">Notifications</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-1 p-3 border-b border-gray-800 overflow-x-auto">
            {['all', 'follow', 'tip', 'comment', 'stream_start'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f as NotificationType | 'all')}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  filter === f
                    ? 'bg-yellow-500 text-black'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {f === 'all' ? 'All' : f.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* Notification List */}
          <div className="flex-1 overflow-y-auto">
            {filteredNotifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell className="w-12 h-12 text-gray-600 mx-auto mb-3 opacity-50" />
                <p className="text-gray-400 text-sm">No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-800">
                {filteredNotifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-4 hover:bg-gray-800/50 transition-colors cursor-pointer border-l-4 ${
                      notif.read ? 'border-gray-700' : 'border-yellow-500'
                    }`}
                    onClick={() => {
                      if (!notif.read) {
                        handleMarkAsRead(notif.id);
                      }
                      if (notif.actionUrl) {
                        window.location.href = notif.actionUrl;
                      }
                    }}
                  >
                    <div className="flex gap-3">
                      {/* Icon */}
                      <div
                        className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white ${
                          notificationColors[notif.type]
                        }`}
                      >
                        {notificationIcons[notif.type]}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className={`font-bold ${notif.read ? 'text-gray-300' : 'text-white'}`}>
                              {notif.title}
                            </p>
                            <p className="text-sm text-gray-400 line-clamp-2">{notif.message}</p>
                          </div>
                          {!notif.read && (
                            <div className="w-2 h-2 bg-yellow-500 rounded-full flex-shrink-0 mt-1" />
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatTime(notif.timestamp)}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-1 flex-shrink-0">
                        {!notif.read && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMarkAsRead(notif.id);
                            }}
                            className="p-1 text-gray-400 hover:text-yellow-500 transition-colors"
                            title="Mark as read"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(notif.id);
                          }}
                          className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-gray-800 p-3 flex gap-2">
            <Button
              onClick={handleMarkAllAsRead}
              variant="ghost"
              size="sm"
              className="flex-1 text-xs text-gray-400 hover:text-white"
            >
              Mark all read
            </Button>
            <Button
              onClick={handleClearAll}
              variant="ghost"
              size="sm"
              className="flex-1 text-xs text-gray-400 hover:text-red-500"
            >
              Clear all
            </Button>
            <Button
              onClick={() => setShowPreferences(!showPreferences)}
              variant="ghost"
              size="sm"
              className="text-xs text-gray-400 hover:text-white"
            >
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      )}

      {/* Preferences Modal */}
      {showPreferences && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md bg-gray-900 border-gray-800">
            <div className="flex items-center justify-between p-4 border-b border-gray-800">
              <h3 className="font-bold text-white">Notification Preferences</h3>
              <button
                onClick={() => setShowPreferences(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              {Object.entries({
                follow: 'New Followers',
                tip: 'Tips Received',
                comment: 'New Comments',
                stream_start: 'Stream Notifications',
                subscription: 'Subscriptions',
                mention: 'Mentions',
                system: 'System Updates',
                moderation: 'Moderation Alerts',
              }).map(([key, label]) => (
                <label key={key} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    defaultChecked={true}
                    className="w-4 h-4 rounded border-gray-700 bg-gray-800 text-yellow-500"
                  />
                  <span className="text-sm text-gray-300">{label}</span>
                </label>
              ))}

              <div className="border-t border-gray-700 pt-4 space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    defaultChecked={true}
                    className="w-4 h-4 rounded border-gray-700 bg-gray-800 text-yellow-500"
                  />
                  <span className="text-sm text-gray-300">Sound Alerts</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    defaultChecked={false}
                    className="w-4 h-4 rounded border-gray-700 bg-gray-800 text-yellow-500"
                  />
                  <span className="text-sm text-gray-300">Desktop Notifications</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    defaultChecked={false}
                    className="w-4 h-4 rounded border-gray-700 bg-gray-800 text-yellow-500"
                  />
                  <span className="text-sm text-gray-300">Email Notifications</span>
                </label>
              </div>
            </div>

            <div className="border-t border-gray-800 p-4">
              <Button
                onClick={() => setShowPreferences(false)}
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold"
              >
                Save Preferences
              </Button>
            </div>
          </Card>
        </div>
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
