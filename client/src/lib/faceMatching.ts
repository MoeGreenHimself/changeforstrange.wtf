import * as faceapi from 'face-api.js';

/**
 * Client-side Face Matching Integration
 * Implements advanced biometric face matching using face-api.js
 * Runs entirely in the browser for privacy and performance
 */

export interface FaceMatchResult {
  matchScore: number;
  confidence: number;
  descriptorDistance: number;
  geometryScore: number;
  textureScore: number;
  livenessScore: number;
  isSpoofing: boolean;
  details: {
    euclideanDistance: number;
    cosineDistance: number;
    eyeDistance: number;
    nosePosition: number;
    faceShape: number;
    skinTexture: number;
    expressionVariance: number;
  };
}

/**
 * Calculate Euclidean distance between two face descriptors
 */
export function calculateEuclideanDistance(desc1: Float32Array, desc2: Float32Array): number {
  if (desc1.length !== desc2.length) {
    throw new Error('Descriptors must have the same length');
  }

  let sum = 0;
  for (let i = 0; i < desc1.length; i++) {
    const diff = desc1[i] - desc2[i];
    sum += diff * diff;
  }

  return Math.sqrt(sum);
}

/**
 * Calculate Cosine distance between two face descriptors
 */
export function calculateCosineDistance(desc1: Float32Array, desc2: Float32Array): number {
  if (desc1.length !== desc2.length) {
    throw new Error('Descriptors must have the same length');
  }

  let dotProduct = 0;
  let mag1 = 0;
  let mag2 = 0;

  for (let i = 0; i < desc1.length; i++) {
    dotProduct += desc1[i] * desc2[i];
    mag1 += desc1[i] * desc1[i];
    mag2 += desc2[i] * desc2[i];
  }

  mag1 = Math.sqrt(mag1);
  mag2 = Math.sqrt(mag2);

  if (mag1 === 0 || mag2 === 0) {
    return 2;
  }

  const cosine = dotProduct / (mag1 * mag2);
  return 1 - cosine;
}

/**
 * Get center point of landmark array
 */
function getLandmarkCenter(landmarks: faceapi.Point[]): faceapi.Point {
  const avgX = landmarks.reduce((sum, p) => sum + p.x, 0) / landmarks.length;
  const avgY = landmarks.reduce((sum, p) => sum + p.y, 0) / landmarks.length;
  return new faceapi.Point(avgX, avgY);
}

/**
 * Calculate Euclidean distance between two points
 */
function euclideanDist(p1: faceapi.Point, p2: faceapi.Point): number {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Analyze facial geometry for matching
 */
export function analyzeFacialGeometry(
  landmarks1: faceapi.FaceLandmarks68,
  landmarks2: faceapi.FaceLandmarks68
): { score: number; details: Record<string, number> } {
  const details: Record<string, number> = {};

  // Eye distance
  const leftEye1 = getLandmarkCenter(landmarks1.getLeftEye());
  const rightEye1 = getLandmarkCenter(landmarks1.getRightEye());
  const leftEye2 = getLandmarkCenter(landmarks2.getLeftEye());
  const rightEye2 = getLandmarkCenter(landmarks2.getRightEye());

  const eyeDistance1 = euclideanDist(leftEye1, rightEye1);
  const eyeDistance2 = euclideanDist(leftEye2, rightEye2);
  details.eyeDistance = 1 - Math.min(Math.abs(eyeDistance1 - eyeDistance2) / Math.max(eyeDistance1, eyeDistance2), 1);

  // Nose position
  const nose1 = landmarks1.getNose()[4];
  const nose2 = landmarks2.getNose()[4];
  const noseToLeftEye1 = euclideanDist(nose1, leftEye1);
  const noseToLeftEye2 = euclideanDist(nose2, leftEye2);
  details.nosePosition = 1 - Math.min(Math.abs(noseToLeftEye1 - noseToLeftEye2) / Math.max(noseToLeftEye1, noseToLeftEye2), 1);

  // Face shape (jaw width)
  const jawLeft1 = landmarks1.getJawOutline()[0];
  const jawRight1 = landmarks1.getJawOutline()[landmarks1.getJawOutline().length - 1];
  const jawLeft2 = landmarks2.getJawOutline()[0];
  const jawRight2 = landmarks2.getJawOutline()[landmarks2.getJawOutline().length - 1];

  const jawWidth1 = euclideanDist(jawLeft1, jawRight1);
  const jawWidth2 = euclideanDist(jawLeft2, jawRight2);
  details.faceShape = 1 - Math.min(Math.abs(jawWidth1 - jawWidth2) / Math.max(jawWidth1, jawWidth2), 1);

  // Mouth shape
  const mouth1 = landmarks1.getMouth();
  const mouth2 = landmarks2.getMouth();
  const mouthWidth1 = euclideanDist(mouth1[0], mouth1[6]);
  const mouthWidth2 = euclideanDist(mouth2[0], mouth2[6]);
  details.mouthShape = 1 - Math.min(Math.abs(mouthWidth1 - mouthWidth2) / Math.max(mouthWidth1, mouthWidth2), 1);

  const geometryScore = (details.eyeDistance + details.nosePosition + details.faceShape + details.mouthShape) / 4;

  return { score: geometryScore, details };
}

/**
 * Analyze skin texture for liveness detection
 */
export function analyzeSkinTexture(canvas: HTMLCanvasElement): number {
  try {
    const ctx = canvas.getContext('2d');
    if (!ctx) return 0.5;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    let sumDiff = 0;
    let count = 0;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      if (i + 8 < data.length) {
        const nextR = data[i + 4];
        const nextG = data[i + 5];
        const nextB = data[i + 6];

        const diff = Math.abs(r - nextR) + Math.abs(g - nextG) + Math.abs(b - nextB);
        sumDiff += diff;
        count++;
      }
    }

    const avgDiff = sumDiff / count;
    const textureScore = Math.min(avgDiff / 100, 1);

    return Math.max(0, Math.min(1, textureScore));
  } catch (error) {
    console.error('Error analyzing skin texture:', error);
    return 0.5;
  }
}

/**
 * Detect potential spoofing attempts
 */
export function detectSpoofing(
  detectionScore: number,
  textureScore: number,
  expressionVariance: number
): { isSpoofing: boolean; confidence: number } {
  const spoofingIndicators: number[] = [];

  // Low texture variance suggests printed photo
  if (textureScore < 0.3) {
    spoofingIndicators.push(0.7);
  }

  // No expression changes suggests static image
  if (expressionVariance < 0.1) {
    spoofingIndicators.push(0.6);
  }

  // Extremely high detection confidence can indicate photo
  if (detectionScore > 0.95) {
    spoofingIndicators.push(0.3);
  }

  const spoofingConfidence = spoofingIndicators.length > 0 ? Math.max(...spoofingIndicators) : 0;

  return {
    isSpoofing: spoofingConfidence > 0.6,
    confidence: spoofingConfidence,
  };
}

/**
 * Advanced face matching algorithm
 * Combines multiple metrics for robust matching
 */
export async function matchFaces(
  idCanvas: HTMLCanvasElement,
  selfieCanvas: HTMLCanvasElement
): Promise<FaceMatchResult> {
  try {
    // Extract descriptors from ID image
    const idDetections = await faceapi
      .detectSingleFace(idCanvas, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptor()
      .withFaceExpressions();

    if (!idDetections) {
      return createErrorResult();
    }

    // Extract descriptors from selfie image
    const selfieDetections = await faceapi
      .detectSingleFace(selfieCanvas, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptor()
      .withFaceExpressions();

    if (!selfieDetections) {
      return createErrorResult();
    }

    // Calculate descriptor distances
    const euclideanDistance = calculateEuclideanDistance(
      idDetections.descriptor,
      selfieDetections.descriptor
    );
    const cosineDistance = calculateCosineDistance(
      idDetections.descriptor,
      selfieDetections.descriptor
    );

    // Normalize distances
    const normalizedEuclidean = Math.min(euclideanDistance / 0.6, 1);
    const descriptorScore = 1 - normalizedEuclidean;

    // Analyze facial geometry
    const { score: geometryScore, details: geometryDetails } = analyzeFacialGeometry(
      idDetections.landmarks,
      selfieDetections.landmarks
    );

    // Analyze skin texture
    const textureScore = analyzeSkinTexture(selfieCanvas);

    // Calculate expression variance
    const idExpressions = Object.values(idDetections.expressions);
    const selfieExpressions = Object.values(selfieDetections.expressions);
    const expressionVariance = Math.abs(
      Math.max(...selfieExpressions) - Math.max(...idExpressions)
    );

    // Detect spoofing
    const spoofingResult = detectSpoofing(
      selfieDetections.detection.score,
      textureScore,
      expressionVariance
    );

    // Weighted scoring
    const weights = {
      descriptor: 0.4,
      geometry: 0.3,
      texture: 0.15,
      liveness: 0.15,
    };

    const livenessScore = 1 - spoofingResult.confidence;

    const matchScore =
      descriptorScore * weights.descriptor +
      geometryScore * weights.geometry +
      textureScore * weights.texture +
      livenessScore * weights.liveness;

    const confidence = Math.min(
      (descriptorScore + geometryScore + textureScore + livenessScore) / 4,
      1
    );

    return {
      matchScore: matchScore * 100,
      confidence: confidence * 100,
      descriptorDistance: euclideanDistance,
      geometryScore: geometryScore * 100,
      textureScore: textureScore * 100,
      livenessScore: livenessScore * 100,
      isSpoofing: spoofingResult.isSpoofing,
      details: {
        euclideanDistance,
        cosineDistance,
        eyeDistance: geometryDetails.eyeDistance * 100,
        nosePosition: geometryDetails.nosePosition * 100,
        faceShape: geometryDetails.faceShape * 100,
        skinTexture: textureScore * 100,
        expressionVariance: expressionVariance * 100,
      },
    };
  } catch (error) {
    console.error('Error matching faces:', error);
    return createErrorResult();
  }
}

/**
 * Create error result
 */
function createErrorResult(): FaceMatchResult {
  return {
    matchScore: 0,
    confidence: 0,
    descriptorDistance: 1,
    geometryScore: 0,
    textureScore: 0,
    livenessScore: 0,
    isSpoofing: true,
    details: {
      euclideanDistance: 1,
      cosineDistance: 2,
      eyeDistance: 0,
      nosePosition: 0,
      faceShape: 0,
      skinTexture: 0,
      expressionVariance: 0,
    },
  };
}
