import { Server as SocketIOServer, Socket } from "socket.io";
import { Server as HTTPServer } from "http";
import { sdk } from "../_core/sdk";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "secret");

export interface SocketUser {
  id?: number;
  email?: string;
  role?: string;
  [key: string]: any;
}

export interface SocketContext {
  user: SocketUser | null;
  socket: Socket;
}

// Store active connections
const activeConnections = new Map<number, Set<Socket>>();
const creatorRooms = new Map<number, Set<Socket>>();

export function initializeSocketServer(httpServer: HTTPServer) {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.VITE_FRONTEND_URL || "*",
      credentials: true,
    },
    transports: ["websocket", "polling"],
  });

  // Middleware for authentication
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error("Authentication token required"));
      }

      // Verify JWT token
      try {
        const verified = await jwtVerify(token, JWT_SECRET);
        socket.data.user = verified.payload;
        next();
      } catch (error) {
        return next(new Error("Invalid token"));
      }
    } catch (error) {
      next(new Error("Authentication failed"));
    }
  });

  // Connection handler
  io.on("connection", (socket: Socket) => {
    const userId = socket.data.user?.id;
    console.log(`User ${userId} connected: ${socket.id}`);

    // Track active connections
    if (userId) {
      if (!activeConnections.has(userId)) {
        activeConnections.set(userId, new Set());
      }
      activeConnections.get(userId)!.add(socket);
    }

    // Join user-specific room
    if (userId) {
      socket.join(`user:${userId}`);
    }

    // Handle creator going live
    socket.on("creator:live", (data: { creatorId: number; streamTitle: string }) => {
      const { creatorId, streamTitle } = data;

      // Add to creator room
      socket.join(`creator:${creatorId}`);
      if (!creatorRooms.has(creatorId)) {
        creatorRooms.set(creatorId, new Set());
      }
      creatorRooms.get(creatorId)!.add(socket);

      // Notify all followers
      io.to(`creator:${creatorId}:followers`).emit("creator:live:notification", {
        creatorId,
        streamTitle,
        timestamp: new Date().toISOString(),
      });

      console.log(`Creator ${creatorId} is now live: ${streamTitle}`);
    });

    // Handle creator ending stream
    socket.on("creator:stream:end", (data: { creatorId: number }) => {
      const { creatorId } = data;
      socket.leave(`creator:${creatorId}`);

      const rooms = creatorRooms.get(creatorId);
      if (rooms) {
        rooms.delete(socket);
        if (rooms.size === 0) {
          creatorRooms.delete(creatorId);
        }
      }

      console.log(`Creator ${creatorId} stream ended`);
    });

    // Handle content upload notification
    socket.on("creator:upload", (data: { creatorId: number; contentType: string; title: string }) => {
      const { creatorId, contentType, title } = data;

      // Notify all followers
      io.to(`creator:${creatorId}:followers`).emit("creator:upload:notification", {
        creatorId,
        contentType,
        title,
        timestamp: new Date().toISOString(),
      });

      console.log(`Creator ${creatorId} uploaded ${contentType}: ${title}`);
    });

    // Handle user following creator
    socket.on("user:follow:creator", (data: { creatorId: number; userId: number }) => {
      const { creatorId, userId } = data;
      socket.join(`creator:${creatorId}:followers`);
      console.log(`User ${userId} following creator ${creatorId}`);
    });

    // Handle user unfollowing creator
    socket.on("user:unfollow:creator", (data: { creatorId: number; userId: number }) => {
      const { creatorId, userId } = data;
      socket.leave(`creator:${creatorId}:followers`);
      console.log(`User ${userId} unfollowing creator ${creatorId}`);
    });

    // Handle chat message in live stream
    socket.on("stream:chat", (data: { streamId: number; message: string; creatorId: number }) => {
      const { streamId, message, creatorId } = data;
      const userId = socket.data.user?.id;

      io.to(`stream:${streamId}`).emit("stream:chat:message", {
        userId,
        message,
        timestamp: new Date().toISOString(),
      });
    });

    // Handle device control command
    socket.on("device:control", (data: { streamId: number; deviceId: number; command: string; intensity: number }) => {
      const { streamId, deviceId, command, intensity } = data;

      // Send to creator's stream room
      io.to(`stream:${streamId}`).emit("device:control:command", {
        deviceId,
        command,
        intensity,
        timestamp: new Date().toISOString(),
      });

      console.log(`Device ${deviceId} control: ${command} at ${intensity}%`);
    });

    // Handle private session request
    socket.on("session:private:request", (data: { creatorId: number; userId: number }) => {
      const { creatorId, userId } = data;

      // Notify creator of private session request
      io.to(`creator:${creatorId}`).emit("session:private:request", {
        userId,
        timestamp: new Date().toISOString(),
      });

      console.log(`Private session requested: User ${userId} -> Creator ${creatorId}`);
    });

    // Handle private session acceptance
    socket.on("session:private:accept", (data: { creatorId: number; userId: number; sessionId: string }) => {
      const { creatorId, userId, sessionId } = data;

      // Create private room
      const privateRoom = `session:private:${sessionId}`;
      socket.join(privateRoom);

      // Notify user
      io.to(`user:${userId}`).emit("session:private:accepted", {
        creatorId,
        sessionId,
        timestamp: new Date().toISOString(),
      });

      console.log(`Private session accepted: ${sessionId}`);
    });

    // Handle peek into private session
    socket.on("session:private:peek", (data: { sessionId: string; userId: number }) => {
      const { sessionId, userId } = data;
      const peekRoom = `session:private:${sessionId}:peek`;
      socket.join(peekRoom);

      console.log(`User ${userId} peeking into session ${sessionId}`);
    });

    // Disconnect handler
    socket.on("disconnect", () => {
      if (userId) {
        const userSockets = activeConnections.get(userId);
        if (userSockets) {
          userSockets.delete(socket);
          if (userSockets.size === 0) {
            activeConnections.delete(userId);
          }
        }
      }

      console.log(`User ${userId} disconnected: ${socket.id}`);
    });

    // Error handler
    socket.on("error", (error) => {
      console.error(`Socket error for user ${userId}:`, error);
    });
  });

  return io;
}

/**
 * Notify all followers of a creator about going live
 */
export function notifyCreatorLive(
  io: SocketIOServer,
  creatorId: number,
  streamTitle: string
) {
  io.to(`creator:${creatorId}:followers`).emit("creator:live:notification", {
    creatorId,
    streamTitle,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Notify all followers of a creator about new content
 */
export function notifyCreatorUpload(
  io: SocketIOServer,
  creatorId: number,
  contentType: string,
  title: string
) {
  io.to(`creator:${creatorId}:followers`).emit("creator:upload:notification", {
    creatorId,
    contentType,
    title,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Send message to specific user
 */
export function sendToUser(io: SocketIOServer, userId: number, event: string, data: any) {
  io.to(`user:${userId}`).emit(event, data);
}

/**
 * Send message to creator's followers
 */
export function sendToCreatorFollowers(
  io: SocketIOServer,
  creatorId: number,
  event: string,
  data: any
) {
  io.to(`creator:${creatorId}:followers`).emit(event, data);
}

/**
 * Get active connections for a user
 */
export function getUserConnections(userId: number): Socket[] {
  const sockets = activeConnections.get(userId);
  return sockets ? Array.from(sockets) : [];
}

/**
 * Get all active creator streams
 */
export function getActiveCreatorStreams(): number[] {
  return Array.from(creatorRooms.keys());
}
