import { useEffect, useRef, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "@/_core/hooks/useAuth";

export interface WebSocketEvents {
  "creator:live:notification": (data: {
    creatorId: number;
    streamTitle: string;
    timestamp: string;
  }) => void;
  "creator:upload:notification": (data: {
    creatorId: number;
    contentType: string;
    title: string;
    timestamp: string;
  }) => void;
  "stream:chat:message": (data: {
    userId: number;
    message: string;
    timestamp: string;
  }) => void;
  "device:control:command": (data: {
    deviceId: number;
    command: string;
    intensity: number;
    timestamp: string;
  }) => void;
  "session:private:request": (data: {
    userId: number;
    timestamp: string;
  }) => void;
  "session:private:accepted": (data: {
    creatorId: number;
    sessionId: string;
    timestamp: string;
  }) => void;
}

export function useWebSocket() {
  const { user, isAuthenticated } = useAuth();
  const socketRef = useRef<Socket | null>(null);
  const connectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  // Initialize WebSocket connection
  useEffect(() => {
    if (!isAuthenticated || !user) {
      return;
    }

    // Prevent multiple connections
    if (socketRef.current?.connected) {
      return;
    }

    const connectSocket = async () => {
      try {
        // Get JWT token from localStorage or cookie
        const token = localStorage.getItem("auth_token") || getCookie("session");

        if (!token) {
          console.warn("No auth token available for WebSocket connection");
          return;
        }

        const socket = io(window.location.origin, {
          auth: {
            token,
          },
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: maxReconnectAttempts,
          transports: ["websocket", "polling"],
        });

        socket.on("connect", () => {
          console.log("WebSocket connected:", socket.id);
          connectAttempts.current = 0;
        });

        socket.on("disconnect", (reason) => {
          console.log("WebSocket disconnected:", reason);
        });

        socket.on("connect_error", (error) => {
          console.error("WebSocket connection error:", error);
          connectAttempts.current++;
        });

        socketRef.current = socket;
      } catch (error) {
        console.error("Failed to initialize WebSocket:", error);
      }
    };

    connectSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [isAuthenticated, user]);

  // Subscribe to event
  const on = useCallback(
    <K extends keyof WebSocketEvents>(
      event: K,
      handler: WebSocketEvents[K]
    ) => {
      if (socketRef.current) {
        socketRef.current.on(event, handler as any);
      }

      return () => {
        if (socketRef.current) {
          socketRef.current.off(event, handler as any);
        }
      };
    },
    []
  );

  // Emit event
  const emit = useCallback(
    (event: string, data: any) => {
      if (socketRef.current?.connected) {
        socketRef.current.emit(event, data);
      } else {
        console.warn("WebSocket not connected, cannot emit:", event);
      }
    },
    []
  );

  // Follow creator
  const followCreator = useCallback(
    (creatorId: number) => {
      emit("user:follow:creator", {
        creatorId,
        userId: user?.id,
      });
    },
    [emit, user]
  );

  // Unfollow creator
  const unfollowCreator = useCallback(
    (creatorId: number) => {
      emit("user:unfollow:creator", {
        creatorId,
        userId: user?.id,
      });
    },
    [emit, user]
  );

  // Send chat message
  const sendChatMessage = useCallback(
    (streamId: number, message: string, creatorId: number) => {
      emit("stream:chat", {
        streamId,
        message,
        creatorId,
      });
    },
    [emit]
  );

  // Send device control command
  const sendDeviceControl = useCallback(
    (streamId: number, deviceId: number, command: string, intensity: number) => {
      emit("device:control", {
        streamId,
        deviceId,
        command,
        intensity,
      });
    },
    [emit]
  );

  // Request private session
  const requestPrivateSession = useCallback(
    (creatorId: number) => {
      emit("session:private:request", {
        creatorId,
        userId: user?.id,
      });
    },
    [emit, user]
  );

  // Accept private session
  const acceptPrivateSession = useCallback(
    (userId: number, sessionId: string) => {
      emit("session:private:accept", {
        userId,
        sessionId,
        creatorId: user?.id,
      });
    },
    [emit, user]
  );

  // Peek into private session
  const peekPrivateSession = useCallback(
    (sessionId: string) => {
      emit("session:private:peek", {
        sessionId,
        userId: user?.id,
      });
    },
    [emit, user]
  );

  return {
    socket: socketRef.current,
    isConnected: socketRef.current?.connected || false,
    on,
    emit,
    followCreator,
    unfollowCreator,
    sendChatMessage,
    sendDeviceControl,
    requestPrivateSession,
    acceptPrivateSession,
    peekPrivateSession,
  };
}

// Helper function to get cookie value
function getCookie(name: string): string | null {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop()?.split(";").shift() || null;
  }
  return null;
}
