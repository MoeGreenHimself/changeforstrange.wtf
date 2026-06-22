import { WebSocketServer, WebSocket } from "ws";

export const wss = new WebSocketServer({ noServer: true });

// Store active connections by channel
const channels: Map<string, Set<WebSocket>> = new Map();

/**
 * Notify live stream start
 */
export function notifyLiveStreamStart(creatorId: string) {
  broadcastToChannel(`live:${creatorId}`, {
    type: "live_stream_start",
    creatorId,
    timestamp: new Date(),
  });
}

/**
 * Notify new comment
 */
export function notifyNewComment(videoId: string, commentId: string) {
  broadcastToChannel(`comments:${videoId}`, {
    type: "new_comment",
    videoId,
    commentId,
    timestamp: new Date(),
  });
}

/**
 * Notify subscription
 */
export function notifySubscription(creatorId: string, subscriberId: string) {
  broadcastToChannel(`subs:${creatorId}`, {
    type: "new_subscription",
    creatorId,
    subscriberId,
    timestamp: new Date(),
  });
}

/**
 * Broadcast message to all clients in a channel
 */
function broadcastToChannel(channel: string, data: any) {
  const clients = channels.get(channel);
  if (!clients) return;

  const message = JSON.stringify(data);
  clients.forEach((client) => {
    if (client.readyState === 1) { // WebSocket.OPEN
      client.send(message);
    }
  });
}

/**
 * Subscribe a client to a channel
 */
export function subscribeToChannel(ws: WebSocket, channel: string) {
  if (!channels.has(channel)) {
    channels.set(channel, new Set());
  }
  channels.get(channel)!.add(ws);

  ws.on("close", () => {
    channels.get(channel)?.delete(ws);
  });
}

/**
 * Handle WebSocket connection
 */
wss.on("connection", (ws: WebSocket) => {
  ws.on("message", (data: Buffer) => {
    try {
      const message = JSON.parse(data.toString());
      if (message.action === "subscribe" && message.channel) {
        subscribeToChannel(ws, message.channel);
      }
    } catch (err) {
      console.error("WebSocket message error:", err);
    }
  });
});
