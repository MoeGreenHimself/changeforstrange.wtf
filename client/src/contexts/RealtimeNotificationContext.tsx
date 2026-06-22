import React, { createContext, useContext, useEffect, useState } from "react";
import { useWebSocket } from "@/hooks/useWebSocket";
import { toast } from "sonner";

interface LiveNotification {
  id: string;
  creatorId: number;
  creatorName?: string;
  streamTitle: string;
  type: "live" | "upload";
  contentType?: string;
  timestamp: string;
}

interface RealtimeNotificationContextType {
  notifications: LiveNotification[];
  addNotification: (notif: LiveNotification) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

const RealtimeNotificationContext = createContext<RealtimeNotificationContextType | undefined>(
  undefined
);

export function RealtimeNotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [notifications, setNotifications] = useState<LiveNotification[]>([]);
  const { on } = useWebSocket();

  useEffect(() => {
    // Listen for live notifications
    const unsubscribeLive = on("creator:live:notification", (data) => {
      const notification: LiveNotification = {
        id: `live-${data.creatorId}-${Date.now()}`,
        creatorId: data.creatorId,
        streamTitle: data.streamTitle,
        type: "live",
        timestamp: data.timestamp,
      };

      setNotifications((prev) => [notification, ...prev]);

      // Show toast
      toast.success(`${data.streamTitle} is now live!`, {
        description: "Click to watch",
        action: {
          label: "Watch",
          onClick: () => {
            window.location.href = `/live/${data.creatorId}`;
          },
        },
      });
    });

    // Listen for upload notifications
    const unsubscribeUpload = on("creator:upload:notification", (data) => {
      const notification: LiveNotification = {
        id: `upload-${data.creatorId}-${Date.now()}`,
        creatorId: data.creatorId,
        streamTitle: data.title,
        type: "upload",
        contentType: data.contentType,
        timestamp: data.timestamp,
      };

      setNotifications((prev) => [notification, ...prev]);

      // Show toast
      toast.info(`New ${data.contentType} from creator!`, {
        description: data.title,
        action: {
          label: "View",
          onClick: () => {
            window.location.href = `/creator/${data.creatorId}`;
          },
        },
      });
    });

    return () => {
      unsubscribeLive();
      unsubscribeUpload();
    };
  }, [on]);

  const addNotification = (notif: LiveNotification) => {
    setNotifications((prev) => [notif, ...prev]);
  };

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  return (
    <RealtimeNotificationContext.Provider
      value={{
        notifications,
        addNotification,
        removeNotification,
        clearNotifications,
      }}
    >
      {children}
    </RealtimeNotificationContext.Provider>
  );
}

export function useRealtimeNotifications() {
  const context = useContext(RealtimeNotificationContext);
  if (!context) {
    throw new Error(
      "useRealtimeNotifications must be used within RealtimeNotificationProvider"
    );
  }
  return context;
}
