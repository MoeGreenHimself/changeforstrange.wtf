import { Server as SocketIOServer, Socket } from "socket.io";
import { Server as HTTPServer } from "http";

interface StreamRoom {
  streamId: string;
  creatorId: number;
  viewers: Set<string>;
  messageCount: number;
}

interface UserSocket {
  userId: number;
  streamId?: string;
  isPrivate?: boolean;
}

const activeStreams = new Map<string, StreamRoom>();
const userSockets = new Map<string, UserSocket>();

export function initializeRealtimeSocket(httpServer: HTTPServer) {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || "*",
      credentials: true,
    },
  });

  io.on("connection", (socket: Socket) => {
    console.log(`[WebSocket] User connected: ${socket.id}`);

    // Join stream room
    socket.on("join-stream", (data: { streamId: string; userId: number }) => {
      const { streamId, userId } = data;

      if (!activeStreams.has(streamId)) {
        activeStreams.set(streamId, {
          streamId,
          creatorId: 0,
          viewers: new Set(),
          messageCount: 0,
        });
      }

      const stream = activeStreams.get(streamId)!;
      stream.viewers.add(socket.id);

      userSockets.set(socket.id, { userId, streamId });
      socket.join(`stream:${streamId}`);

      // Broadcast viewer count update
      io.to(`stream:${streamId}`).emit("viewer-count", {
        streamId,
        viewerCount: stream.viewers.size,
      });

      console.log(
        `[WebSocket] User ${userId} joined stream ${streamId}. Viewers: ${stream.viewers.size}`
      );
    });

    // Leave stream room
    socket.on("leave-stream", (data: { streamId: string }) => {
      const { streamId } = data;
      const stream = activeStreams.get(streamId);

      if (stream) {
        stream.viewers.delete(socket.id);

        // Broadcast updated viewer count
        io.to(`stream:${streamId}`).emit("viewer-count", {
          streamId,
          viewerCount: stream.viewers.size,
        });

        // Clean up empty streams
        if (stream.viewers.size === 0) {
          activeStreams.delete(streamId);
        }
      }

      socket.leave(`stream:${streamId}`);
      userSockets.delete(socket.id);
    });

    // Chat message
    socket.on("chat-message", (data: { streamId: string; message: string; userId: number }) => {
      const { streamId, message, userId } = data;
      const stream = activeStreams.get(streamId);

      if (!stream) return;

      stream.messageCount++;

      // Broadcast message to all viewers in stream
      io.to(`stream:${streamId}`).emit("new-message", {
        streamId,
        userId,
        message,
        timestamp: new Date().toISOString(),
        messageId: stream.messageCount,
      });

      console.log(`[WebSocket] Chat in stream ${streamId}: ${message}`);
    });

    // Device control command
    socket.on(
      "device-control",
      (data: {
        streamId: string;
        deviceId: string;
        command: string;
        intensity: number;
      }) => {
        const { streamId, deviceId, command, intensity } = data;

        // Broadcast to creator only
        io.to(`stream:${streamId}:creator`).emit("device-command", {
          streamId,
          deviceId,
          command,
          intensity,
          timestamp: new Date().toISOString(),
        });

        console.log(
          `[WebSocket] Device command in stream ${streamId}: ${command} (${intensity}%)`
        );
      }
    );

    // Tip notification
    socket.on(
      "tip-sent",
      (data: { streamId: string; fromUserId: number; amount: number; message?: string }) => {
        const { streamId, fromUserId, amount, message } = data;

        // Broadcast tip to all viewers
        io.to(`stream:${streamId}`).emit("tip-notification", {
          streamId,
          fromUserId,
          amount,
          message,
          timestamp: new Date().toISOString(),
        });

        console.log(`[WebSocket] Tip in stream ${streamId}: ${amount} coins`);
      }
    );

    // Stream status update
    socket.on(
      "stream-status",
      (data: { streamId: string; status: "live" | "ended"; quality?: string }) => {
        const { streamId, status, quality } = data;

        io.to(`stream:${streamId}`).emit("stream-status-update", {
          streamId,
          status,
          quality,
          timestamp: new Date().toISOString(),
        });

        if (status === "ended") {
          activeStreams.delete(streamId);
        }

        console.log(`[WebSocket] Stream ${streamId} status: ${status}`);
      }
    );

    // Private mode toggle
    socket.on(
      "toggle-private-mode",
      (data: { streamId: string; isPrivate: boolean; privateUserId?: number }) => {
        const { streamId, isPrivate, privateUserId } = data;

        io.to(`stream:${streamId}`).emit("private-mode-update", {
          streamId,
          isPrivate,
          privateUserId,
          timestamp: new Date().toISOString(),
        });

        console.log(`[WebSocket] Stream ${streamId} private mode: ${isPrivate}`);
      }
    );

    // Disconnect
    socket.on("disconnect", () => {
      const userSocket = userSockets.get(socket.id);

      if (userSocket && userSocket.streamId) {
        const stream = activeStreams.get(userSocket.streamId);
        if (stream) {
          stream.viewers.delete(socket.id);

          io.to(`stream:${userSocket.streamId}`).emit("viewer-count", {
            streamId: userSocket.streamId,
            viewerCount: stream.viewers.size,
          });

          if (stream.viewers.size === 0) {
            activeStreams.delete(userSocket.streamId);
          }
        }
      }

      userSockets.delete(socket.id);
      console.log(`[WebSocket] User disconnected: ${socket.id}`);
    });
  });

  return io;
}

// Helper function to get stream info
export function getStreamInfo(streamId: string) {
  const stream = activeStreams.get(streamId);
  return {
    isActive: !!stream,
    viewerCount: stream?.viewers.size || 0,
    messageCount: stream?.messageCount || 0,
  };
}

// Helper function to broadcast to specific stream
export function broadcastToStream(io: SocketIOServer, streamId: string, event: string, data: any) {
  io.to(`stream:${streamId}`).emit(event, data);
}
