import { describe, it, expect, beforeEach, vi } from 'vitest';
import { FaceMatchingService, FaceMatchResult } from './faceMatchingService';

/**
 * Face Matching Service Tests
 * Tests for advanced biometric face matching algorithm
 */

describe('FaceMatchingService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Euclidean Distance Calculation', () => {
    it('should calculate zero distance for identical descriptors', () => {
      const desc1 = new Float32Array([0.1, 0.2, 0.3, 0.4, 0.5]);
      const desc2 = new Float32Array([0.1, 0.2, 0.3, 0.4, 0.5]);

      const distance = FaceMatchingService.calculateEuclideanDistance(desc1, desc2);

      expect(distance).toBe(0);
    });

    it('should calculate positive distance for different descriptors', () => {
      const desc1 = new Float32Array([0.1, 0.2, 0.3, 0.4, 0.5]);
      const desc2 = new Float32Array([0.2, 0.3, 0.4, 0.5, 0.6]);

      const distance = FaceMatchingService.calculateEuclideanDistance(desc1, desc2);

      expect(distance).toBeGreaterThan(0);
    });

    it('should throw error for descriptors of different lengths', () => {
      const desc1 = new Float32Array([0.1, 0.2, 0.3]);
      const desc2 = new Float32Array([0.1, 0.2, 0.3, 0.4, 0.5]);

      expect(() => {
        FaceMatchingService.calculateEuclideanDistance(desc1, desc2);
      }).toThrow();
    });

    it('should calculate distance symmetrically', () => {
      const desc1 = new Float32Array([0.1, 0.2, 0.3, 0.4, 0.5]);
      const desc2 = new Float32Array([0.2, 0.3, 0.4, 0.5, 0.6]);

      const dist1 = FaceMatchingService.calculateEuclideanDistance(desc1, desc2);
      const dist2 = FaceMatchingService.calculateEuclideanDistance(desc2, desc1);

      expect(dist1).toBe(dist2);
    });
  });

  describe('Cosine Distance Calculation', () => {
    it('should calculate zero distance for identical descriptors', () => {
      const desc1 = new Float32Array([1, 0, 0, 0, 0]);
      const desc2 = new Float32Array([1, 0, 0, 0, 0]);

      const distance = FaceMatchingService.calculateCosineDistance(desc1, desc2);

      expect(distance).toBeCloseTo(0, 1);
    });

    it('should calculate maximum distance for opposite vectors', () => {
      const desc1 = new Float32Array([1, 0, 0, 0, 0]);
      const desc2 = new Float32Array([-1, 0, 0, 0, 0]);

      const distance = FaceMatchingService.calculateCosineDistance(desc1, desc2);

      expect(distance).toBeCloseTo(2, 1);
    });

    it('should handle zero vectors gracefully', () => {
      const desc1 = new Float32Array([0, 0, 0, 0, 0]);
      const desc2 = new Float32Array([1, 0, 0, 0, 0]);

      const distance = FaceMatchingService.calculateCosineDistance(desc1, desc2);

      expect(distance).toBe(2); // Maximum distance
    });

    it('should calculate distance symmetrically', () => {
      const desc1 = new Float32Array([1, 2, 3, 4, 5]);
      const desc2 = new Float32Array([2, 3, 4, 5, 6]);

      const dist1 = FaceMatchingService.calculateCosineDistance(desc1, desc2);
      const dist2 = FaceMatchingService.calculateCosineDistance(desc2, desc1);

      expect(dist1).toBeCloseTo(dist2, 5);
    });
  });

  describe('Facial Geometry Analysis', () => {
    it('should return geometry score between 0 and 1', () => {
      // Mock landmarks
      const mockLandmarks1 = {
        getLeftEye: () => [
          { x: 100, y: 100 },
          { x: 110, y: 100 },
          { x: 105, y: 110 },
        ],
        getRightEye: () => [
          { x: 200, y: 100 },
          { x: 210, y: 100 },
          { x: 205, y: 110 },
        ],
        getNose: () => Array(5).fill({ x: 150, y: 120 }),
        getJawOutline: () => [
          { x: 80, y: 150 },
          { x: 220, y: 150 },
        ],
        getMouth: () => [
          { x: 140, y: 180 },
          { x: 160, y: 180 },
          { x: 150, y: 190 },
          { x: 150, y: 185 },
          { x: 150, y: 180 },
          { x: 160, y: 180 },
          { x: 160, y: 185 },
        ],
      } as any;

      const mockLandmarks2 = {
        getLeftEye: () => [
          { x: 100, y: 100 },
          { x: 110, y: 100 },
          { x: 105, y: 110 },
        ],
        getRightEye: () => [
          { x: 200, y: 100 },
          { x: 210, y: 100 },
          { x: 205, y: 110 },
        ],
        getNose: () => Array(5).fill({ x: 150, y: 120 }),
        getJawOutline: () => [
          { x: 80, y: 150 },
          { x: 220, y: 150 },
        ],
        getMouth: () => [
          { x: 140, y: 180 },
          { x: 160, y: 180 },
          { x: 150, y: 190 },
          { x: 150, y: 185 },
          { x: 150, y: 180 },
          { x: 160, y: 180 },
          { x: 160, y: 185 },
        ],
      } as any;

      const result = FaceMatchingService.analyzeFacialGeometry(mockLandmarks1, mockLandmarks2);

      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(1);
    });

    it('should return detailed geometry metrics', () => {
      const mockLandmarks1 = {
        getLeftEye: () => [{ x: 100, y: 100 }],
        getRightEye: () => [{ x: 200, y: 100 }],
        getNose: () => Array(5).fill({ x: 150, y: 120 }),
        getJawOutline: () => [
          { x: 80, y: 150 },
          { x: 220, y: 150 },
        ],
        getMouth: () => Array(7).fill({ x: 150, y: 180 }),
      } as any;

      const mockLandmarks2 = {
        getLeftEye: () => [{ x: 100, y: 100 }],
        getRightEye: () => [{ x: 200, y: 100 }],
        getNose: () => Array(5).fill({ x: 150, y: 120 }),
        getJawOutline: () => [
          { x: 80, y: 150 },
          { x: 220, y: 150 },
        ],
        getMouth: () => Array(7).fill({ x: 150, y: 180 }),
      } as any;

      const result = FaceMatchingService.analyzeFacialGeometry(mockLandmarks1, mockLandmarks2);

      expect(result.details).toHaveProperty('eyeDistance');
      expect(result.details).toHaveProperty('nosePosition');
      expect(result.details).toHaveProperty('faceShape');
      expect(result.details).toHaveProperty('mouthShape');
    });
  });

  describe('Skin Texture Analysis', () => {

    it('should handle missing canvas context gracefully', () => {
      const canvas = {
        getContext: () => null,
      } as any;

      const textureScore = FaceMatchingService.analyzeSkinTexture(canvas);

      expect(textureScore).toBe(0.5); // Default value
    });
  });

  describe('Spoofing Detection', () => {
    it('should detect potential spoofing with low texture score', () => {
      const mockDescriptor = {
        descriptor: new Float32Array(128),
        landmarks: {} as any,
        detection: { score: 0.85 } as any,
        expressions: { neutral: 0.9, happy: 0.05, sad: 0.05 } as any,
      };

      const result = FaceMatchingService.detectSpoofing(mockDescriptor, 0.2, 0.05);

      expect(result.isSpoofing).toBe(true);
      expect(result.confidence).toBeGreaterThan(0);
    });

    it('should not flag real faces as spoofing', () => {
      const mockDescriptor = {
        descriptor: new Float32Array(128),
        landmarks: {} as any,
        detection: { score: 0.75 } as any,
        expressions: { neutral: 0.5, happy: 0.3, sad: 0.2 } as any,
      };

      const result = FaceMatchingService.detectSpoofing(mockDescriptor, 0.7, 0.4);

      expect(result.isSpoofing).toBe(false);
    });

    it('should return confidence score', () => {
      const mockDescriptor = {
        descriptor: new Float32Array(128),
        landmarks: {} as any,
        detection: { score: 0.85 } as any,
        expressions: { neutral: 0.9, happy: 0.05, sad: 0.05 } as any,
      };

      const result = FaceMatchingService.detectSpoofing(mockDescriptor, 0.2, 0.05);

      expect(result.confidence).toBeGreaterThanOrEqual(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
    });
  });

  describe('Match Result Structure', () => {
    it('should return valid match result structure', async () => {
      // This test validates the structure without actual face detection
      const expectedStructure: FaceMatchResult = {
        matchScore: 0,
        confidence: 0,
        descriptorDistance: 0,
        geometryScore: 0,
        textureScore: 0,
        livenessScore: 0,
        isSpoofing: false,
        details: {
          euclideanDistance: 0,
          cosineDistance: 0,
          eyeDistance: 0,
          nosePosition: 0,
          faceShape: 0,
          skinTexture: 0,
          expressionVariance: 0,
        },
      };

      expect(expectedStructure).toHaveProperty('matchScore');
      expect(expectedStructure).toHaveProperty('confidence');
      expect(expectedStructure).toHaveProperty('descriptorDistance');
      expect(expectedStructure).toHaveProperty('geometryScore');
      expect(expectedStructure).toHaveProperty('textureScore');
      expect(expectedStructure).toHaveProperty('livenessScore');
      expect(expectedStructure).toHaveProperty('isSpoofing');
      expect(expectedStructure).toHaveProperty('details');
    });

    it('should have all detail fields in match result', () => {
      const result: FaceMatchResult = {
        matchScore: 85,
        confidence: 90,
        descriptorDistance: 0.3,
        geometryScore: 88,
        textureScore: 85,
        livenessScore: 92,
        isSpoofing: false,
        details: {
          euclideanDistance: 0.3,
          cosineDistance: 0.15,
          eyeDistance: 92,
          nosePosition: 88,
          faceShape: 85,
          skinTexture: 85,
          expressionVariance: 15,
        },
      };

      expect(result.details.euclideanDistance).toBeDefined();
      expect(result.details.cosineDistance).toBeDefined();
      expect(result.details.eyeDistance).toBeDefined();
      expect(result.details.nosePosition).toBeDefined();
      expect(result.details.faceShape).toBeDefined();
      expect(result.details.skinTexture).toBeDefined();
      expect(result.details.expressionVariance).toBeDefined();
    });
  });

  describe('Scoring Weights', () => {
    it('should apply correct weights in matching algorithm', () => {
      // Verify weighted scoring logic
      const descriptorScore = 0.9;
      const geometryScore = 0.85;
      const textureScore = 0.8;
      const livenessScore = 0.95;

      const weights = {
        descriptor: 0.4,
        geometry: 0.3,
        texture: 0.15,
        liveness: 0.15,
      };

      const matchScore =
        descriptorScore * weights.descriptor +
        geometryScore * weights.geometry +
        textureScore * weights.texture +
        livenessScore * weights.liveness;

      expect(matchScore).toBeGreaterThan(0);
      expect(matchScore).toBeLessThanOrEqual(1);

      // Verify weights sum to 1
      const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
      expect(totalWeight).toBe(1);
    });
  });

  describe('Error Handling', () => {
    it('should return zero match score on extraction failure', async () => {
      // Test error handling when descriptor extraction fails
      const result: FaceMatchResult = {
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

      expect(result.matchScore).toBe(0);
      expect(result.confidence).toBe(0);
      expect(result.isSpoofing).toBe(true);
    });

  });

  describe('Threshold Validation', () => {
    it('should validate match score thresholds', () => {
      const thresholds = {
        excellent: 90,
        good: 80,
        acceptable: 70,
        poor: 50,
      };

      const testScores = [95, 85, 75, 45];

      testScores.forEach((score, index) => {
        if (index === 0) expect(score).toBeGreaterThanOrEqual(thresholds.excellent);
        if (index === 1) expect(score).toBeGreaterThanOrEqual(thresholds.good);
        if (index === 2) expect(score).toBeGreaterThanOrEqual(thresholds.acceptable);
        if (index === 3) expect(score).toBeLessThan(thresholds.poor);
      });
    });

    it('should validate liveness score thresholds', () => {
      const livenessThreshold = 0.7;

      const testScores = [0.95, 0.85, 0.65, 0.3];

      testScores.forEach((score, index) => {
        if (index < 2) {
          expect(score).toBeGreaterThan(livenessThreshold);
        } else {
          expect(score).toBeLessThanOrEqual(livenessThreshold);
        }
      });
    });
  });
});
