/**
 * In-app Notification System
 * Handles notifications, preferences, and delivery
 */

export type NotificationType =
  | 'follow'
  | 'tip'
  | 'comment'
  | 'stream_start'
  | 'subscription'
  | 'mention'
  | 'system'
  | 'moderation';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  icon?: string;
  actionUrl?: string;
  read: boolean;
  timestamp: number;
  userId: string;
  sourceUserId?: string;
  sourceUsername?: string;
  sourceAvatar?: string;
}

export interface NotificationPreferences {
  follow: boolean;
  tip: boolean;
  comment: boolean;
  stream_start: boolean;
  subscription: boolean;
  mention: boolean;
  system: boolean;
  moderation: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  desktopNotifications: boolean;
  emailNotifications: boolean;
}

export interface NotificationStats {
  total: number;
  unread: number;
  byType: Record<NotificationType, number>;
}

class NotificationSystem {
  private notifications: Notification[] = [];
  private preferences: NotificationPreferences = {
    follow: true,
    tip: true,
    comment: true,
    stream_start: true,
    subscription: true,
    mention: true,
    system: true,
    moderation: true,
    soundEnabled: true,
    vibrationEnabled: true,
    desktopNotifications: true,
    emailNotifications: false,
  };
  private listeners: Map<string, Set<Function>> = new Map();
  private maxNotifications = 100;
  private storageKey = 'change-for-strange-notifications';
  private preferencesKey = 'change-for-strange-notification-prefs';

  constructor() {
    this.loadFromStorage();
  }

  /**
   * Create and add notification
   */
  addNotification(
    type: NotificationType,
    title: string,
    message: string,
    options?: {
      icon?: string;
      actionUrl?: string;
      sourceUserId?: string;
      sourceUsername?: string;
      sourceAvatar?: string;
    }
  ): Notification {
    // Check if notification type is enabled
    if (!this.preferences[type]) {
      return null as any;
    }

    const notification: Notification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      title,
      message,
      icon: options?.icon,
      actionUrl: options?.actionUrl,
      read: false,
      timestamp: Date.now(),
      userId: '', // Set by caller
      sourceUserId: options?.sourceUserId,
      sourceUsername: options?.sourceUsername,
      sourceAvatar: options?.sourceAvatar,
    };

    // Add to beginning of array
    this.notifications.unshift(notification);

    // Keep only recent notifications
    if (this.notifications.length > this.maxNotifications) {
      this.notifications = this.notifications.slice(0, this.maxNotifications);
    }

    this.saveToStorage();
    this.emit('notificationAdded', notification);

    // Show browser notification if enabled
    if (this.preferences.desktopNotifications && 'Notification' in window) {
      this.showBrowserNotification(notification);
    }

    // Play sound if enabled
    if (this.preferences.soundEnabled) {
      this.playNotificationSound();
    }

    // Vibrate if enabled
    if (this.preferences.vibrationEnabled && 'vibrate' in navigator) {
      navigator.vibrate(200);
    }

    return notification;
  }

  /**
   * Mark notification as read
   */
  markAsRead(notificationId: string): void {
    const notification = this.notifications.find((n) => n.id === notificationId);
    if (notification) {
      notification.read = true;
      this.saveToStorage();
      this.emit('notificationRead', notification);
    }
  }

  /**
   * Mark all notifications as read
   */
  markAllAsRead(): void {
    this.notifications.forEach((n) => {
      n.read = true;
    });
    this.saveToStorage();
    this.emit('allNotificationsRead');
  }

  /**
   * Delete notification
   */
  deleteNotification(notificationId: string): void {
    this.notifications = this.notifications.filter((n) => n.id !== notificationId);
    this.saveToStorage();
    this.emit('notificationDeleted', notificationId);
  }

  /**
   * Clear all notifications
   */
  clearAll(): void {
    this.notifications = [];
    this.saveToStorage();
    this.emit('notificationsCleared');
  }

  /**
   * Get all notifications
   */
  getNotifications(): Notification[] {
    return [...this.notifications];
  }

  /**
   * Get unread notifications
   */
  getUnreadNotifications(): Notification[] {
    return this.notifications.filter((n) => !n.read);
  }

  /**
   * Get notifications by type
   */
  getNotificationsByType(type: NotificationType): Notification[] {
    return this.notifications.filter((n) => n.type === type);
  }

  /**
   * Get notification stats
   */
  getStats(): NotificationStats {
    const stats: NotificationStats = {
      total: this.notifications.length,
      unread: this.notifications.filter((n) => !n.read).length,
      byType: {
        follow: 0,
        tip: 0,
        comment: 0,
        stream_start: 0,
        subscription: 0,
        mention: 0,
        system: 0,
        moderation: 0,
      },
    };

    this.notifications.forEach((n) => {
      stats.byType[n.type]++;
    });

    return stats;
  }

  /**
   * Update notification preferences
   */
  updatePreferences(preferences: Partial<NotificationPreferences>): void {
    this.preferences = { ...this.preferences, ...preferences };
    this.savePreferencesToStorage();
    this.emit('preferencesUpdated', this.preferences);
  }

  /**
   * Get notification preferences
   */
  getPreferences(): NotificationPreferences {
    return { ...this.preferences };
  }

  /**
   * Request desktop notification permission
   */
  async requestDesktopPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('Desktop notifications not supported');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }

  /**
   * Show browser notification
   */
  private showBrowserNotification(notification: Notification): void {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: notification.icon,
        tag: notification.id,
        badge: '/icon-badge.png',
      });
    }
  }

  /**
   * Play notification sound
   */
  private playNotificationSound(): void {
    try {
      const audio = new Audio('/sounds/notification.mp3');
      audio.volume = 0.5;
      audio.play().catch(() => {
        // Silently fail if audio can't play
      });
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * Save notifications to localStorage
   */
  private saveToStorage(): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.notifications));
    } catch (error) {
      console.error('Failed to save notifications to storage:', error);
    }
  }

  /**
   * Load notifications from localStorage
   */
  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        this.notifications = JSON.parse(stored);
      }

      const prefsStored = localStorage.getItem(this.preferencesKey);
      if (prefsStored) {
        this.preferences = { ...this.preferences, ...JSON.parse(prefsStored) };
      }
    } catch (error) {
      console.error('Failed to load notifications from storage:', error);
    }
  }

  /**
   * Save preferences to localStorage
   */
  private savePreferencesToStorage(): void {
    try {
      localStorage.setItem(this.preferencesKey, JSON.stringify(this.preferences));
    } catch (error) {
      console.error('Failed to save preferences to storage:', error);
    }
  }

  /**
   * Register event listener
   */
  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  /**
   * Remove event listener
   */
  off(event: string, callback: Function): void {
    const listeners = this.listeners.get(event);
    if (listeners) {
      listeners.delete(callback);
    }
  }

  /**
   * Emit event
   */
  private emit(event: string, data?: any): void {
    const listeners = this.listeners.get(event);
    if (listeners) {
      listeners.forEach((callback) => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in listener for event "${event}":`, error);
        }
      });
    }
  }
}

// Singleton instance
let notificationSystem: NotificationSystem | null = null;

export function initializeNotificationSystem(): NotificationSystem {
  if (!notificationSystem) {
    notificationSystem = new NotificationSystem();
  }
  return notificationSystem;
}

export function getNotificationSystem(): NotificationSystem {
  if (!notificationSystem) {
    notificationSystem = new NotificationSystem();
  }
  return notificationSystem;
}
