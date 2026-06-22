/**
 * WebSocket Connection Manager for Real-time Chat
 * Handles connection state, message queuing, and reconnection logic
 */

export type ConnectionState = 'connected' | 'disconnected' | 'reconnecting' | 'error';

export interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  message: string;
  timestamp: number;
  isModerator: boolean;
  isCreator: boolean;
  badges: string[];
}

export interface WebSocketMessage {
  type: 'message' | 'typing' | 'presence' | 'moderation' | 'system';
  data: any;
  timestamp: number;
}

export interface PresenceUser {
  userId: string;
  username: string;
  isTyping: boolean;
  joinedAt: number;
}

class WebSocketManager {
  private ws: WebSocket | null = null;
  private url: string;
  private messageQueue: WebSocketMessage[] = [];
  private connectionState: ConnectionState = 'disconnected';
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;
  private listeners: Map<string, Set<Function>> = new Map();
  private presenceUsers: Map<string, PresenceUser> = new Map();
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private messageBuffer: ChatMessage[] = [];
  private maxBufferSize = 100;

  constructor(url: string) {
    this.url = url;
  }

  /**
   * Connect to WebSocket server
   */
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          this.connectionState = 'connected';
          this.reconnectAttempts = 0;
          this.emit('connectionStateChange', 'connected');
          this.startHeartbeat();
          this.flushMessageQueue();
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onerror = (error) => {
          this.connectionState = 'error';
          this.emit('connectionStateChange', 'error');
          reject(error);
        };

        this.ws.onclose = () => {
          this.connectionState = 'disconnected';
          this.emit('connectionStateChange', 'disconnected');
          this.stopHeartbeat();
          this.attemptReconnect();
        };
      } catch (error) {
        this.connectionState = 'error';
        reject(error);
      }
    });
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    this.stopHeartbeat();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connectionState = 'disconnected';
    this.emit('connectionStateChange', 'disconnected');
  }

  /**
   * Send message through WebSocket
   */
  send(message: WebSocketMessage): void {
    if (this.connectionState === 'connected' && this.ws) {
      this.ws.send(JSON.stringify(message));
    } else {
      // Queue message for later delivery
      this.messageQueue.push(message);
    }
  }

  /**
   * Send chat message
   */
  sendChatMessage(text: string, creatorId: string): void {
    this.send({
      type: 'message',
      data: {
        text,
        creatorId,
        timestamp: Date.now(),
      },
      timestamp: Date.now(),
    });
  }

  /**
   * Send typing indicator
   */
  sendTypingIndicator(creatorId: string, isTyping: boolean): void {
    this.send({
      type: 'typing',
      data: {
        creatorId,
        isTyping,
      },
      timestamp: Date.now(),
    });
  }

  /**
   * Send moderation action
   */
  sendModerationAction(
    action: 'delete' | 'ban' | 'timeout' | 'pin',
    targetId: string,
    reason?: string
  ): void {
    this.send({
      type: 'moderation',
      data: {
        action,
        targetId,
        reason,
      },
      timestamp: Date.now(),
    });
  }

  /**
   * Handle incoming WebSocket messages
   */
  private handleMessage(data: string): void {
    try {
      const message: WebSocketMessage = JSON.parse(data);

      switch (message.type) {
        case 'message':
          this.handleChatMessage(message.data);
          break;
        case 'typing':
          this.emit('typingIndicator', message.data);
          break;
        case 'presence':
          this.handlePresenceUpdate(message.data);
          break;
        case 'moderation':
          this.emit('moderation', message.data);
          break;
        case 'system':
          this.emit('systemMessage', message.data);
          break;
        default:
          console.warn('Unknown message type:', message.type);
      }
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error);
    }
  }

  /**
   * Handle incoming chat message
   */
  private handleChatMessage(data: any): void {
    const message: ChatMessage = {
      id: data.id || `msg-${Date.now()}`,
      userId: data.userId,
      username: data.username,
      message: data.text,
      timestamp: data.timestamp || Date.now(),
      isModerator: data.isModerator || false,
      isCreator: data.isCreator || false,
      badges: data.badges || [],
    };

    // Add to buffer
    this.messageBuffer.push(message);
    if (this.messageBuffer.length > this.maxBufferSize) {
      this.messageBuffer.shift();
    }

    this.emit('chatMessage', message);
  }

  /**
   * Handle presence updates
   */
  private handlePresenceUpdate(data: any): void {
    if (data.action === 'join') {
      this.presenceUsers.set(data.userId, {
        userId: data.userId,
        username: data.username,
        isTyping: false,
        joinedAt: Date.now(),
      });
    } else if (data.action === 'leave') {
      this.presenceUsers.delete(data.userId);
    }

    this.emit('presenceUpdate', {
      users: Array.from(this.presenceUsers.values()),
      count: this.presenceUsers.size,
    });
  }

  /**
   * Flush queued messages
   */
  private flushMessageQueue(): void {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (message) {
        this.send(message);
      }
    }
  }

  /**
   * Attempt to reconnect
   */
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.connectionState = 'error';
      this.emit('connectionStateChange', 'error');
      this.emit('error', new Error('Max reconnection attempts reached'));
      return;
    }

    this.reconnectAttempts++;
    this.connectionState = 'reconnecting';
    this.emit('connectionStateChange', 'reconnecting');

    setTimeout(() => {
      this.connect().catch((error) => {
        console.error('Reconnection failed:', error);
      });
    }, this.reconnectDelay * this.reconnectAttempts);
  }

  /**
   * Start heartbeat to keep connection alive
   */
  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      if (this.ws && this.connectionState === 'connected') {
        this.send({
          type: 'system',
          data: { action: 'ping' },
          timestamp: Date.now(),
        });
      }
    }, 30000); // Every 30 seconds
  }

  /**
   * Stop heartbeat
   */
  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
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

  /**
   * Get connection state
   */
  getConnectionState(): ConnectionState {
    return this.connectionState;
  }

  /**
   * Get presence users
   */
  getPresenceUsers(): PresenceUser[] {
    return Array.from(this.presenceUsers.values());
  }

  /**
   * Get message buffer
   */
  getMessageBuffer(): ChatMessage[] {
    return [...this.messageBuffer];
  }

  /**
   * Clear message buffer
   */
  clearMessageBuffer(): void {
    this.messageBuffer = [];
  }
}

// Singleton instance
let wsManager: WebSocketManager | null = null;

export function initializeWebSocket(url: string): WebSocketManager {
  if (!wsManager) {
    wsManager = new WebSocketManager(url);
  }
  return wsManager;
}

export function getWebSocketManager(): WebSocketManager {
  if (!wsManager) {
    throw new Error('WebSocket manager not initialized. Call initializeWebSocket first.');
  }
  return wsManager;
}
