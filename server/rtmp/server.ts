import { Server as RTMPServer } from "rtmp-server";
// @ts-ignore - rtmp-server lacks type definitions
import { authenticateStreamKey, logStreamStart, logStreamEnd, validateStreamMetadata } from "./auth";
import { EventEmitter } from "events";

/**
 * RTMP Server for OBS Studio integration
 * Handles incoming RTMP streams, validates stream keys, and manages HLS output
 */

class RTMPStreamServer extends EventEmitter {
  private server: any;
  private port: number;
  private activeStreams: Map<string, any> = new Map();

  constructor(port: number = 1935) {
    super();
    this.port = port;
  }

  /**
   * Start RTMP server
   */
  async start(): Promise<void> {
    try {
      this.server = new RTMPServer({
        port: this.port,
        chunk_size: 60000,
        gop_cache: true,
        ping: 30,
        ping_timeout: 60,
      });

      // Handle new connections
      this.server.on("connection", (client: any) => {
        console.log(`[RTMP] New connection from ${client.id}`);

        client.on("connect", async (cmd: any) => {
          console.log(`[RTMP] Connect command from ${client.id}`, cmd);
          client.sendStatus({
            level: "status",
            code: "NetConnection.Connect.Success",
            description: "Connection succeeded.",
            objectEncoding: 0,
          });
        });

        client.on("publish", async (stream: any) => {
          console.log(`[RTMP] Publish request: ${stream.name}`);

          // Extract stream key from stream name
          const streamKey = stream.name;

          // Authenticate stream key
          const auth = await authenticateStreamKey(streamKey);

          if (!auth.valid) {
            console.warn(`[RTMP] Invalid stream key: ${streamKey}`);
            stream.reject();
            return;
          }

          console.log(`[RTMP] Stream authenticated for creator: ${auth.creatorId}`);

          // Track active stream
          this.activeStreams.set(streamKey, {
            creatorId: auth.creatorId,
            streamKeyId: auth.streamKeyId,
            startTime: Date.now(),
            bytesReceived: 0,
            framesReceived: 0,
          });

          // Log stream start
          await logStreamStart(auth.creatorId!, auth.streamKeyId!, {});

          // Accept stream
          stream.accept();

          // Handle stream data
          stream.on("data", (data: any) => {
            const streamInfo = this.activeStreams.get(streamKey);
            if (streamInfo) {
              streamInfo.bytesReceived += data.length;
              streamInfo.framesReceived++;
            }
          });

          // Handle stream end
          stream.on("end", async () => {
            console.log(`[RTMP] Stream ended: ${streamKey}`);

            const streamInfo = this.activeStreams.get(streamKey);
            if (streamInfo) {
              const duration = Date.now() - streamInfo.startTime;

              // Log stream end
              await logStreamEnd(
                streamInfo.creatorId,
                streamInfo.streamKeyId,
                duration,
                {
                  totalBytes: streamInfo.bytesReceived,
                  totalFrames: streamInfo.framesReceived,
                }
              );

              this.activeStreams.delete(streamKey);
            }
          });

          // Handle stream errors
          stream.on("error", (error: any) => {
            console.error(`[RTMP] Stream error: ${error.message}`);
            this.activeStreams.delete(streamKey);
          });
        });

        // Handle client disconnect
        client.on("disconnect", () => {
          console.log(`[RTMP] Client disconnected: ${client.id}`);
        });

        // Handle errors
        client.on("error", (error: any) => {
          console.error(`[RTMP] Client error: ${error.message}`);
        });
      });

      // Handle server errors
      this.server.on("error", (error: any) => {
        console.error(`[RTMP Server] Error: ${error.message}`);
        this.emit("error", error);
      });

      console.log(`[RTMP Server] Started on port ${this.port}`);
      this.emit("started");
    } catch (error) {
      console.error("[RTMP Server] Failed to start:", error);
      throw error;
    }
  }

  /**
   * Stop RTMP server
   */
  async stop(): Promise<void> {
    try {
      if (this.server) {
        this.server.close();
        console.log("[RTMP Server] Stopped");
      }
    } catch (error) {
      console.error("[RTMP Server] Error stopping:", error);
    }
  }

  /**
   * Get active streams
   */
  getActiveStreams(): Array<{ streamKey: string; creatorId: number; startTime: number }> {
    const streams: Array<{ streamKey: string; creatorId: number; startTime: number }> = [];
    this.activeStreams.forEach((info: any, streamKey: string) => {
      streams.push({
        streamKey,
        creatorId: info.creatorId,
        startTime: info.startTime,
      });
    });
    return streams;
  }

  /**
   * Get stream info
   */
  getStreamInfo(streamKey: string): any {
    return this.activeStreams.get(streamKey);
  }

  /**
   * Check if stream is active
   */
  isStreamActive(streamKey: string): boolean {
    return this.activeStreams.has(streamKey);
  }
}

// Export singleton instance
let rtmpServer: RTMPStreamServer | null = null;

export function getRTMPServer(): RTMPStreamServer {
  if (!rtmpServer) {
    rtmpServer = new RTMPStreamServer(parseInt(process.env.RTMP_PORT || "1935"));
  }
  return rtmpServer;
}

export async function startRTMPServer(): Promise<void> {
  const server = getRTMPServer();
  await server.start();
}

export async function stopRTMPServer(): Promise<void> {
  if (rtmpServer) {
    await rtmpServer.stop();
    rtmpServer = null;
  }
}

export { RTMPStreamServer };
