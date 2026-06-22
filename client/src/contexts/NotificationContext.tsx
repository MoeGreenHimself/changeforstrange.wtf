import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { toast } from "sonner";

export type NotificationType = "video_upload" | "creator_verified" | "new_follower" | "comment" | "live_stream" | "system";

export interface Notification {
  id: number;
  userId: number;
  type: NotificationType;
  title: string;
  message?: string;
  relatedVideoId?: number;
  relatedUserId?: number;
  isRead: boolean;
  createdAt: Date;
}

export interface NotificationPreferences {
  id: number;
  userId: number;
  inAppToasts: boolean | number;
  pushNotifications: boolean | number;
  emailNotifications: boolean | number;
  notificationCenter: boolean | number;
  videoUploadNotifications: boolean | number;
  creatorVerifiedNotifications: boolean | number;
  newFollowerNotifications: boolean | number;
  commentNotifications: boolean | number;
  liveStreamNotifications: boolean | number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

interface NotificationContextType {
  notifications: Notification[];
  preferences: NotificationPreferences | null;
  unreadCount: number;
  showNotification: (type: NotificationType, title: string, message?: string) => void;
  markAsRead: (notificationId: number) => void;
  deleteNotification: (notificationId: number) => void;
  updatePreferences: (prefs: Partial<NotificationPreferences>) => void;
  loadNotifications: () => void;
  loadPreferences: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const showNotification = useCallback((type: NotificationType, title: string, message?: string) => {
    // Show in-app toast if enabled
    if (preferences?.inAppToasts) {
      toast.success(title, { description: message });
    }

    // Show browser push notification if enabled
    if (preferences?.pushNotifications && "Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body: message });
    }
  }, [preferences]);

  const markAsRead = useCallback((notificationId: number) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
    );
  }, []);

  const deleteNotification = useCallback((notificationId: number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
  }, []);

  const updatePreferences = useCallback((prefs: Partial<NotificationPreferences>) => {
    setPreferences((prev) => (prev ? { ...prev, ...prefs } : null));
  }, []);

  const loadNotifications = useCallback(() => {
    // This will be called from the component using the hook
    // Actual loading will be done via tRPC in the component
  }, []);

  const loadPreferences = useCallback(() => {
    // This will be called from the component using the hook
    // Actual loading will be done via tRPC in the component
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        preferences,
        unreadCount,
        showNotification,
        markAsRead,
        deleteNotification,
        updatePreferences,
        loadNotifications,
        loadPreferences,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used within NotificationProvider");
  }
  return context;
}
