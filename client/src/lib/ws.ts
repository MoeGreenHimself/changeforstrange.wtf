/**
 * Subscribe to a WebSocket channel
 */
export function subscribeToChannel(
  channel: string,
  onMessage: (data: any) => void
): () => void {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const ws = new WebSocket(`${protocol}//${window.location.host}`);

  ws.onopen = () => {
    ws.send(
      JSON.stringify({
        action: "subscribe",
        channel,
      })
    );
  };

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch (err) {
      console.error("WebSocket message parse error:", err);
    }
  };

  ws.onerror = (err) => {
    console.error("WebSocket error:", err);
  };

  // Return unsubscribe function
  return () => {
    ws.close();
  };
}

/**
 * Subscribe to live stream notifications
 */
export function subscribeToLiveStream(
  creatorId: string,
  onLive: () => void
): () => void {
  return subscribeToChannel(`live:${creatorId}`, (data) => {
    if (data.type === "live_stream_start") {
      onLive();
    }
  });
}

/**
 * Subscribe to comment notifications
 */
export function subscribeToComments(
  videoId: string,
  onNewComment: (commentId: string) => void
): () => void {
  return subscribeToChannel(`comments:${videoId}`, (data) => {
    if (data.type === "new_comment") {
      onNewComment(data.commentId);
    }
  });
}

/**
 * Subscribe to subscription notifications
 */
export function subscribeToSubscriptions(
  creatorId: string,
  onNewSubscription: (subscriberId: string) => void
): () => void {
  return subscribeToChannel(`subs:${creatorId}`, (data) => {
    if (data.type === "new_subscription") {
      onNewSubscription(data.subscriberId);
    }
  });
}
