import * as faceapi from 'face-api.js';

/**
 * Real-Time Liveness Detection
 * Detects head movement, blinking, and other liveness indicators
 * Prevents video replay and spoofing attacks
 */

export interface LivenessChallenge {
  type: 'blink' | 'nod' | 'smile' | 'turn';
  description: string;
  duration: number; // milliseconds
  threshold: number; // confidence threshold (0-1)
}

export interface LivenessResult {
  isLive: boolean;
  confidence: number;
  detections: {
    blinkDetected: boolean;
    headMovement: boolean;
    smileDetected: boolean;
    eyeAspectRatio: number;
    headPitch: number;
    headYaw: number;
    headRoll: number;
  };
}

/**
 * Calculate eye aspect ratio (EAR) for blink detection
 * Based on Tereza Soukupová and Jan Tereza's eye blink detection algorithm
 */
export function calculateEyeAspectRatio(eyeLandmarks: faceapi.Point[]): number {
  if (eyeLandmarks.length < 6) return 0;

  // Calculate distances between eye landmarks
  const p1 = eyeLandmarks[1];
  const p2 = eyeLandmarks[2];
  const p3 = eyeLandmarks[3];
  const p4 = eyeLandmarks[4];
  const p5 = eyeLandmarks[0];
  const p6 = eyeLandmarks[5];

  const dist1 = Math.hypot(p2.x - p6.x, p2.y - p6.y);
  const dist2 = Math.hypot(p3.x - p5.x, p3.y - p5.y);
  const dist3 = Math.hypot(p1.x - p4.x, p1.y - p4.y);

  const ear = (dist1 + dist2) / (2 * dist3);
  return ear;
}

/**
 * Detect blink by analyzing eye aspect ratio over time
 */
export function detectBlink(earHistory: number[], threshold: number = 0.2): boolean {
  if (earHistory.length < 3) return false;

  const recentEAR = earHistory.slice(-3);
  const avgEAR = recentEAR.reduce((a, b) => a + b) / recentEAR.length;

  // Blink detected if EAR drops significantly
  return avgEAR < threshold;
}

/**
 * Calculate head pose angles from face landmarks
 * Returns pitch (up/down), yaw (left/right), roll (tilt)
 */
export function calculateHeadPose(
  landmarks: faceapi.FaceLandmarks68
): { pitch: number; yaw: number; roll: number } {
  const nose = landmarks.getNose()[4];
  const leftEye = landmarks.getLeftEye()[0];
  const rightEye = landmarks.getRightEye()[3];
  const mouth = landmarks.getMouth()[6];

  // Calculate horizontal angle (yaw)
  const eyeCenter = {
    x: (leftEye.x + rightEye.x) / 2,
    y: (leftEye.y + rightEye.y) / 2,
  };

  const yaw = Math.atan2(nose.x - eyeCenter.x, nose.y - eyeCenter.y);

  // Calculate vertical angle (pitch)
  const pitch = Math.atan2(mouth.y - eyeCenter.y, mouth.x - eyeCenter.x);

  // Calculate roll using eye positions
  const eyeAngle = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);
  const roll = eyeAngle;

  return {
    pitch: (pitch * 180) / Math.PI,
    yaw: (yaw * 180) / Math.PI,
    roll: (roll * 180) / Math.PI,
  };
}

/**
 * Detect head movement by comparing consecutive frames
 */
export function detectHeadMovement(
  currentPose: { pitch: number; yaw: number; roll: number },
  previousPose: { pitch: number; yaw: number; roll: number },
  threshold: number = 5
): boolean {
  const pitchChange = Math.abs(currentPose.pitch - previousPose.pitch);
  const yawChange = Math.abs(currentPose.yaw - previousPose.yaw);
  const rollChange = Math.abs(currentPose.roll - previousPose.roll);

  return pitchChange > threshold || yawChange > threshold || rollChange > threshold;
}

/**
 * Detect smile by analyzing mouth landmarks
 */
export function detectSmile(landmarks: faceapi.FaceLandmarks68): boolean {
  const mouth = landmarks.getMouth();
  if (mouth.length < 12) return false;

  // Calculate mouth corners
  const leftCorner = mouth[0];
  const rightCorner = mouth[6];
  const topCenter = mouth[2];
  const bottomCenter = mouth[8];

  // Calculate mouth width and height
  const width = Math.hypot(rightCorner.x - leftCorner.x, rightCorner.y - leftCorner.y);
  const height = Math.hypot(bottomCenter.x - topCenter.x, bottomCenter.y - topCenter.y);

  // Smile detected if mouth is wider than tall
  const smileRatio = width / height;
  return smileRatio > 2.5;
}

/**
 * Perform real-time liveness detection on video stream
 */
export async function performLivenessDetection(
  videoElement: HTMLVideoElement,
  challenge: LivenessChallenge,
  onProgress?: (progress: number) => void
): Promise<LivenessResult> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }

  canvas.width = videoElement.videoWidth;
  canvas.height = videoElement.videoHeight;

  const startTime = Date.now();
  const earHistory: number[] = [];
  const headPoseHistory: Array<{ pitch: number; yaw: number; roll: number }> = [];
  let blinkDetected = false;
  let headMovement = false;
  let smileDetected = false;

  return new Promise((resolve, reject) => {
    const checkFrame = async () => {
      try {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / challenge.duration, 1);

        if (onProgress) {
          onProgress(progress);
        }

        // Draw video frame to canvas
        ctx.drawImage(videoElement, 0, 0);

        // Detect face and landmarks
        const detections = await faceapi
          .detectSingleFace(canvas, new faceapi.TinyFaceDetectorOptions())
          .withFaceLandmarks()
          .withFaceExpressions();

        if (!detections) {
          if (elapsed < challenge.duration) {
            setTimeout(checkFrame, 100);
          } else {
            resolve({
              isLive: false,
              confidence: 0,
              detections: {
                blinkDetected,
                headMovement,
                smileDetected,
                eyeAspectRatio: 0,
                headPitch: 0,
                headYaw: 0,
                headRoll: 0,
              },
            });
          }
          return;
        }

        // Calculate eye aspect ratio
        const leftEye = detections.landmarks.getLeftEye();
        const rightEye = detections.landmarks.getRightEye();
        const leftEAR = calculateEyeAspectRatio(leftEye);
        const rightEAR = calculateEyeAspectRatio(rightEye);
        const avgEAR = (leftEAR + rightEAR) / 2;

        earHistory.push(avgEAR);

        // Detect blink
        if (detectBlink(earHistory)) {
          blinkDetected = true;
        }

        // Calculate head pose
        const headPose = calculateHeadPose(detections.landmarks);
        headPoseHistory.push(headPose);

        // Detect head movement
        if (headPoseHistory.length > 1) {
          const previousPose = headPoseHistory[headPoseHistory.length - 2];
          if (detectHeadMovement(headPose, previousPose)) {
            headMovement = true;
          }
        }

        // Detect smile
        if (detectSmile(detections.landmarks)) {
          smileDetected = true;
        }

        // Check if challenge is complete
        if (elapsed >= challenge.duration) {
          // Determine if liveness check passed
          let livenessScore = 0;

          switch (challenge.type) {
            case 'blink':
              livenessScore = blinkDetected ? 1 : 0;
              break;
            case 'nod':
              livenessScore = headMovement ? 1 : 0;
              break;
            case 'smile':
              livenessScore = smileDetected ? 1 : 0;
              break;
            case 'turn':
              livenessScore = headMovement ? 1 : 0;
              break;
          }

          const isLive = livenessScore >= challenge.threshold;

          resolve({
            isLive,
            confidence: livenessScore,
            detections: {
              blinkDetected,
              headMovement,
              smileDetected,
              eyeAspectRatio: avgEAR,
              headPitch: headPose.pitch,
              headYaw: headPose.yaw,
              headRoll: headPose.roll,
            },
          });
        } else {
          setTimeout(checkFrame, 100);
        }
      } catch (error) {
        console.error('Liveness detection error:', error);
        reject(error);
      }
    };

    checkFrame();
  });
}

/**
 * Get liveness challenges for user
 */
export function getLivenessChallenges(): LivenessChallenge[] {
  return [
    {
      type: 'blink',
      description: 'Please blink naturally',
      duration: 3000,
      threshold: 0.8,
    },
    {
      type: 'nod',
      description: 'Please nod your head (move up and down)',
      duration: 4000,
      threshold: 0.8,
    },
    {
      type: 'smile',
      description: 'Please smile',
      duration: 3000,
      threshold: 0.8,
    },
    {
      type: 'turn',
      description: 'Please turn your head left and right',
      duration: 4000,
      threshold: 0.8,
    },
  ];
}

/**
 * Select random liveness challenges
 */
export function selectRandomChallenges(count: number = 2): LivenessChallenge[] {
  const allChallenges = getLivenessChallenges();
  const selected: LivenessChallenge[] = [];

  for (let i = 0; i < count && allChallenges.length > 0; i++) {
    const randomIndex = Math.floor(Math.random() * allChallenges.length);
    selected.push(allChallenges[randomIndex]);
    allChallenges.splice(randomIndex, 1);
  }

  return selected;
}
