import { useEffect, useState } from "react";
import { logPerformance } from "./runtime-telemetry";

export type NotificationItem = {
  id: string;
  type: "live" | "comment" | "subscription" | "moderation";
  message: string;
  ts: number;
  read: boolean;
};

export function useNotifications() {
  const [items, setItems] = useState<NotificationItem[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let ws: WebSocket | null = null;

    try {
      // Attempt WebSocket connection (will fail gracefully if unavailable)
      ws = new WebSocket("wss://example.invalid/notifications");

      ws.onopen = () => {
        logPerformance("notifications_connected", 0);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const item: NotificationItem = {
            id: data.id ?? String(Date.now()),
            type: data.type ?? "comment",
            message: data.message ?? "New activity",
            ts: Date.now(),
            read: false,
          };
          setItems((prev) => [item, ...prev]);
        } catch (e) {
          logPerformance("notifications_parse_error", 0);
        }
      };

      ws.onerror = () => {
        logPerformance("notifications_error", 0);
      };

      ws.onclose = () => {
        logPerformance("notifications_closed", 0);
      };
    } catch (e) {
      logPerformance("notifications_connection_failed", 0);
    }

    return () => {
      try {
        if (ws) {
          ws.close();
        }
      } catch {
        // Silently ignore close errors
      }
    };
  }, []);

  const markRead = (id: string) => {
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const clearAll = () => {
    setItems([]);
  };

  return {
    items,
    unreadCount: items.filter((n) => !n.read).length,
    markRead,
    clearAll,
  };
}
