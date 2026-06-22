/**
 * RTMP Server Configuration for OBS Studio Integration
 * 
 * OBS Studio Settings:
 * - Service: Custom RTMP Server
 * - Server: rtmp://your-domain.com/live
 * - Stream Key: [Creator's Stream Key from database]
 * - Bitrate: 2500-6000 kbps (adjustable)
 * - Resolution: 1920x1080 (1080p) or 1280x720 (720p)
 * - FPS: 30 or 60
 */

export const RTMP_CONFIG = {
  // RTMP Server listening port
  PORT: process.env.RTMP_PORT || 1935,

  // RTMP Server domain
  DOMAIN: process.env.RTMP_DOMAIN || "localhost",

  // Maximum concurrent streams
  MAX_STREAMS: 1000,

  // Stream timeout (ms) - disconnect if no data received
  STREAM_TIMEOUT: 60000,

  // Maximum bitrate per stream (kbps)
  MAX_BITRATE: 10000,

  // Minimum bitrate per stream (kbps)
  MIN_BITRATE: 500,

  // Enable authentication
  ENABLE_AUTH: true,

  // Stream recording directory
  RECORDING_DIR: process.env.RECORDING_DIR || "/tmp/streams",

  // HLS output directory (for adaptive bitrate)
  HLS_DIR: process.env.HLS_DIR || "/tmp/hls",

  // HLS segment duration (seconds)
  HLS_SEGMENT_DURATION: 2,

  // HLS playlist size (number of segments)
  HLS_PLAYLIST_SIZE: 10,

  // Enable transcoding for quality tiers
  ENABLE_TRANSCODING: true,

  // Transcoding profiles (bitrate, resolution, fps)
  TRANSCODING_PROFILES: [
    { name: "1080p", bitrate: 6000, width: 1920, height: 1080, fps: 60 },
    { name: "720p", bitrate: 3500, width: 1280, height: 720, fps: 60 },
    { name: "480p", bitrate: 1500, width: 854, height: 480, fps: 30 },
    { name: "360p", bitrate: 800, width: 640, height: 360, fps: 30 },
  ],

  // Enable adaptive bitrate (ABR)
  ENABLE_ABR: true,

  // Webhook for stream events
  WEBHOOK_URL: process.env.WEBHOOK_URL || null,
};

export const RTMP_ENDPOINTS = {
  // RTMP ingest URL for OBS
  INGEST: `rtmp://${RTMP_CONFIG.DOMAIN}:${RTMP_CONFIG.PORT}/live`,

  // HLS playback URL for viewers
  HLS_PLAYBACK: `https://${RTMP_CONFIG.DOMAIN}/hls`,

  // DASH playback URL for viewers
  DASH_PLAYBACK: `https://${RTMP_CONFIG.DOMAIN}/dash`,
};
