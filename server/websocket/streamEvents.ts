import { Server as SocketIOServer } from "socket.io";
import { notifyFollowersLiveStream, notifyFollowersNewContent } from "../db/notifications";
import { getDb } from "../db";
import { users } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

/**
 * Handle creator going live - emit to followers and create notifications
 */
export async function handleCreatorLive(
  io: SocketIOServer,
  creatorId: number,
  streamTitle: string
) {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    // Get creator info
    const creator = await db.select().from(users).where(eq(users.id, creatorId)).limit(1);
    const creatorName = creator[0]?.email || "Unknown Creator";

    // Notify followers via WebSocket
    io.to(`creator:${creatorId}:followers`).emit("creator:live:notification", {
      creatorId,
      creatorName,
      streamTitle,
      timestamp: new Date().toISOString(),
    });

    // Create database notifications for followers
    await notifyFollowersLiveStream(creatorId, creatorName);

    console.log(`Creator ${creatorId} (${creatorName}) is now live: ${streamTitle}`);
  } catch (error) {
    console.error("Error handling creator live event:", error);
  }
}

/**
 * Handle creator uploading new content - emit to followers and create notifications
 */
export async function handleCreatorUpload(
  io: SocketIOServer,
  creatorId: number,
  contentType: "video" | "short" | "gif",
  contentTitle: string,
  videoId?: number
) {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    // Get creator info
    const creator = await db.select().from(users).where(eq(users.id, creatorId)).limit(1);
    const creatorName = creator[0]?.email || "Unknown Creator";

    // Notify followers via WebSocket
    io.to(`creator:${creatorId}:followers`).emit("creator:upload:notification", {
      creatorId,
      creatorName,
      contentType,
      title: contentTitle,
      videoId,
      timestamp: new Date().toISOString(),
    });

    // Create database notifications for followers
    await notifyFollowersNewContent(creatorId, creatorName, contentType, contentTitle, videoId);

    console.log(
      `Creator ${creatorId} (${creatorName}) uploaded ${contentType}: ${contentTitle}`
    );
  } catch (error) {
    console.error("Error handling creator upload event:", error);
  }
}

/**
 * Broadcast chat message to stream viewers
 */
export function broadcastChatMessage(
  io: SocketIOServer,
  streamId: number,
  userId: number,
  username: string,
  message: string
) {
  io.to(`stream:${streamId}`).emit("stream:chat:message", {
    userId,
    username,
    message,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Broadcast device control command to stream viewers
 */
export function broadcastDeviceControl(
  io: SocketIOServer,
  streamId: number,
  deviceId: number,
  command: string,
  intensity: number
) {
  io.to(`stream:${streamId}`).emit("device:control:command", {
    deviceId,
    command,
    intensity,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Notify user of private session request
 */
export function notifyPrivateSessionRequest(
  io: SocketIOServer,
  creatorId: number,
  userId: number,
  username: string
) {
  io.to(`creator:${creatorId}`).emit("session:private:request", {
    userId,
    username,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Notify user of accepted private session
 */
export function notifyPrivateSessionAccepted(
  io: SocketIOServer,
  userId: number,
  creatorId: number,
  sessionId: string
) {
  io.to(`user:${userId}`).emit("session:private:accepted", {
    creatorId,
    sessionId,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Get list of active creators currently streaming
 */
export function getActiveCreators(io: SocketIOServer): string[] {
  const sockets = io.sockets.sockets;
  const activeCreators = new Set<string>();

  sockets.forEach((socket) => {
    socket.rooms.forEach((room) => {
      if (room.startsWith("creator:") && room.includes(":live")) {
        activeCreators.add(room);
      }
    });
  });

  return Array.from(activeCreators);
}

/**
 * Get viewer count for a stream
 */
export function getStreamViewerCount(io: SocketIOServer, streamId: number): number {
  const room = io.sockets.adapter.rooms.get(`stream:${streamId}`);
  return room ? room.size : 0;
}

/**
 * Get follower count for a creator
 */
export function getCreatorFollowerCount(io: SocketIOServer, creatorId: number): number {
  const room = io.sockets.adapter.rooms.get(`creator:${creatorId}:followers`);
  return room ? room.size : 0;
}
