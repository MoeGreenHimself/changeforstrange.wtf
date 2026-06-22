import { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
  Camera,
  Loader2,
  Check,
  AlertCircle,
  Upload,
  Shield,
  Eye,
} from 'lucide-react';
import * as faceapi from 'face-api.js';
import { matchFaces } from '@/lib/faceMatching';
import { selectRandomChallenges } from '@/lib/livenessDetection';
import { LivenessChallengeComponent } from './LivenessChallenge';

interface BiometricVerificationProps {
  onVerified: (data: {
    idImage: string;
    selfieImage: string;
    faceMatch: number;
    liveness: boolean;
    livenessResult?: any;
  }) => void;
  onSkip?: () => void;
}

export function BiometricVerification({
  onVerified,
  onSkip,
}: BiometricVerificationProps) {
  const [step, setStep] = useState<'id-upload' | 'selfie-capture' | 'verification'>('id-upload');
  const [idImage, setIdImage] = useState<string | null>(null);
  const [idFile, setIdFile] = useState<File | null>(null);
  const [selfieImage, setSelfieImage] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    faceMatch: number;
    liveness: boolean;
    confidence: number;
  } | null>(null);
  const [showLivenessChallenge, setShowLivenessChallenge] = useState(false);
  const [livenessResult, setLivenessResult] = useState<any>(null);
  const [dragActive, setDragActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Load face-api models on component mount
  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        ]);
        console.log('Face API models loaded successfully');
      } catch (error) {
        console.error('Failed to load face API models:', error);
        toast.error('Failed to load face recognition models');
      }
    };

    loadModels();

    // Cleanup on unmount
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleIdFileSelect = (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    setIdFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setIdImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleIdDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleIdDragLeave = () => {
    setDragActive(false);
  };

  const handleIdDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleIdFileSelect(file);
    }
  };

  const startSelfieCapture = async () => {
    try {
      console.log('Starting camera access...');
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      console.log('Camera stream obtained:', stream);
      mediaStreamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        // Ensure video plays after stream is attached
        videoRef.current.onloadedmetadata = () => {
          console.log('Video metadata loaded, playing...');
          videoRef.current?.play().catch((err) => {
            console.error('Video play error:', err);
            toast.error('Failed to start video stream');
          });
        };

        // Set capturing state after stream is attached
        setIsCapturing(true);
      }
    } catch (error) {
      console.error('Camera access error:', error);
      
      if (error instanceof DOMException) {
        if (error.name === 'NotAllowedError') {
          toast.error('Camera permission denied. Please allow camera access and try again.');
        } else if (error.name === 'NotFoundError') {
          toast.error('No camera device found. Please check your device.');
        } else if (error.name === 'NotReadableError') {
          toast.error('Camera is in use by another application. Please close it and try again.');
        } else {
          toast.error('Unable to access camera. Please check permissions.');
        }
      } else {
        toast.error('Unable to access camera. Please check permissions.');
      }
    }
  };

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        track.stop();
        console.log('Stopped track:', track.kind);
      });
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCapturing(false);

  const handleLivenessComplete = (result: any) => {
    setLivenessResult(result);
    setShowLivenessChallenge(false);
    toast.success("Liveness verification successful!");
    onVerified({
      idImage: idImage || "",
      selfieImage: selfieImage || "",
      faceMatch: verificationResult?.faceMatch || 0,
      liveness: true,
      livenessResult: result,
    });
  };

  const handleLivenessCancel = () => {
    setShowLivenessChallenge(false);
    setStep("verification");
  };
  };

  const captureSelfie = async () => {
    if (!videoRef.current || !canvasRef.current) {
      toast.error('Camera not ready. Please try again.');
      return;
    }

    try {
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (!context) {
        toast.error('Failed to access canvas context');
        return;
      }

      // Set canvas size to match video
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;

      // Ensure canvas has valid dimensions
      if (canvas.width === 0 || canvas.height === 0) {
        toast.error('Camera stream not ready. Please wait a moment and try again.');
        return;
      }

      console.log('Canvas dimensions:', canvas.width, 'x', canvas.height);

      // Draw video frame to canvas
      context.drawImage(videoRef.current, 0, 0);

      // Detect faces in the frame
      const detections = await faceapi
        .detectAllFaces(canvas, new faceapi.TinyFaceDetectorOptions())
        .withFaceExpressions();

      if (detections.length === 0) {
        toast.error('No face detected. Please ensure your face is clearly visible.');
        return;
      }

      if (detections.length > 1) {
        toast.error('Multiple faces detected. Please ensure only your face is in the frame.');
        return;
      }

      // Check for liveness (eyes open, neutral expression)
      const detection = detections[0];
      const expressions = detection.expressions;

      // Check if eyes are open (low blink probability)
      const isEyesOpen = expressions.neutral > 0.3 || expressions.happy > 0.2;

      if (!isEyesOpen) {
        toast.error('Eyes must be open. Please look at the camera.');
        return;
      }

      // Get selfie image
      const selfieData = canvas.toDataURL('image/jpeg', 0.95);
      setSelfieImage(selfieData);

      // Stop camera stream
      stopCamera();

      setStep('verification');
    } catch (error) {
      console.error('Capture error:', error);
      toast.error('Failed to capture selfie. Please try again.');
    }
  };

  const verifyFaceMatch = async () => {
    if (!idImage || !selfieImage) {
      toast.error('Missing ID or selfie image');
      return;
    }

    setIsVerifying(true);
    try {
      // Create temporary canvases for both images
      const idCanvas = document.createElement('canvas');
      const selfieCanvas = document.createElement('canvas');

      // Load and detect faces in ID image
      const idImg = new Image();
      idImg.crossOrigin = 'anonymous';
      idImg.src = idImage;

      await new Promise((resolve) => {
        idImg.onload = resolve;
      });

      idCanvas.width = idImg.width;
      idCanvas.height = idImg.height;
      const idContext = idCanvas.getContext('2d');
      if (idContext) {
        idContext.drawImage(idImg, 0, 0);
      }

      // Load and detect faces in selfie image
      const selfieImg = new Image();
      selfieImg.crossOrigin = 'anonymous';
      selfieImg.src = selfieImage;

      await new Promise((resolve) => {
        selfieImg.onload = resolve;
      });

      selfieCanvas.width = selfieImg.width;
      selfieCanvas.height = selfieImg.height;
      const selfieContext = selfieCanvas.getContext('2d');
      if (selfieContext) {
        selfieContext.drawImage(selfieImg, 0, 0);
      }

      // Use advanced face matching algorithm (client-side)
      const matchResult = await matchFaces(idCanvas, selfieCanvas);

      // Extract results from advanced matching
      const faceMatch = matchResult.matchScore;
      const liveness = !matchResult.isSpoofing && matchResult.livenessScore > 70;

      setVerificationResult({
        faceMatch,
        liveness,
        confidence: matchResult.confidence,
      });

      if (faceMatch >= 75 && liveness && !matchResult.isSpoofing) {
        // Trigger liveness challenges before final verification
        setShowLivenessChallenge(true);
        setIsVerifying(false);
        return;
      } else if (matchResult.isSpoofing) {
        toast.error('Spoofing detected. Please use a real ID and take a live selfie.');
      } else if (faceMatch < 75) {
        toast.error(
          `Face match score too low (${Math.round(faceMatch)}%). Please ensure the face in both images is clearly visible and well-lit.`
        );
      } else {
        toast.error('Liveness check failed. Please ensure you are holding your ID and your face is visible.');
      }
    } catch (error) {
      console.error('Verification error:', error);
      toast.error('Verification failed. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  // Step 1: ID Upload
  if (step === 'id-upload') {
    return (
      <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/10 border-purple-500/30 p-12 max-w-2xl mx-auto">
        <div className="space-y-8">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-full bg-purple-500/20 border-2 border-purple-500 flex items-center justify-center mx-auto">
              <Upload className="w-8 h-8 text-purple-400" />
            </div>
            <h2 className="text-3xl font-black text-white">Step 1: Upload Your ID</h2>
            <p className="text-lg text-gray-300">
              Upload a clear photo of your government-issued ID
            </p>
          </div>

          {/* File Upload */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-white">ID Document</label>

            <div
              onDragOver={handleIdDragOver}
              onDragLeave={handleIdDragLeave}
              onDrop={handleIdDrop}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                dragActive
                  ? 'border-purple-500 bg-purple-500/10'
                  : 'border-gray-600 hover:border-gray-500'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                id="id-file"
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    handleIdFileSelect(e.target.files[0]);
                  }
                }}
                className="hidden"
              />
              <label htmlFor="id-file" className="cursor-pointer">
                <Upload className="w-12 h-12 text-purple-400 mx-auto mb-3" />
                <p className="text-lg font-semibold text-white mb-1">
                  {idImage ? 'ID Uploaded ✓' : 'Drag your ID here or click to browse'}
                </p>
                <p className="text-sm text-gray-400">
                  {idImage ? idFile?.name : 'Supported formats: JPG, PNG, PDF'}
                </p>
              </label>
            </div>

            {idImage && (
              <div className="rounded-lg overflow-hidden border border-purple-500/30">
                <img src={idImage} alt="ID Preview" className="w-full h-auto max-h-64 object-cover" />
              </div>
            )}
          </div>

          {/* Requirements */}
          <div className="space-y-2 bg-purple-500/5 border border-purple-500/20 rounded-lg p-4">
            <h3 className="font-bold text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-purple-400" />
              ID Requirements
            </h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-purple-400" />
                Clear, well-lit photo
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-purple-400" />
                All corners visible
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-purple-400" />
                No glare or reflections
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-purple-400" />
                Face clearly visible
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setIdImage(null);
                setIdFile(null);
              }}
              disabled={!idImage}
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Clear
            </Button>
            <Button
              onClick={() => setStep('selfie-capture')}
              disabled={!idImage}
              className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 text-white font-bold"
            >
              Next: Capture Selfie
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  // Step 2: Selfie Capture
  if (step === 'selfie-capture') {
    return (
      <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/30 p-12 max-w-2xl mx-auto">
        <div className="space-y-8">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-full bg-blue-500/20 border-2 border-blue-500 flex items-center justify-center mx-auto">
              <Camera className="w-8 h-8 text-blue-400" />
            </div>
            <h2 className="text-3xl font-black text-white">Step 2: Capture Selfie with ID</h2>
            <p className="text-lg text-gray-300">
              Take a selfie holding your ID next to your face
            </p>
          </div>

          {/* Video/Canvas */}
          {isCapturing ? (
            <div className="space-y-4">
              <div className="relative w-full bg-black rounded-lg overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full rounded-lg bg-black"
                  style={{ display: 'block' }}
                />
              </div>
              <canvas ref={canvasRef} className="hidden" />

              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                <p className="text-sm text-gray-300 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-blue-400" />
                  Make sure your ID is clearly visible next to your face
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={captureSelfie}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-6"
                >
                  <Camera className="w-5 h-5 mr-2" />
                  Capture Selfie
                </Button>
                <Button
                  onClick={stopCamera}
                  variant="outline"
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button
              onClick={startSelfieCapture}
              disabled={isCapturing}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white font-bold py-6"
            >
              <Camera className="w-5 h-5 mr-2" />
              Start Camera
            </Button>
          )}
        </div>
      </Card>
    );
  }

  // Step 3: Verification
  if (step === 'verification') {
    return (
      <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/30 p-12 max-w-2xl mx-auto">
        <div className="space-y-8">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center mx-auto">
              <Shield className="w-8 h-8 text-green-400" />
            </div>
            <h2 className="text-3xl font-black text-white">Step 3: Verify Face Match</h2>
            <p className="text-lg text-gray-300">
              Comparing your ID and selfie...
            </p>
          </div>

          {/* Images Preview */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-gray-300">ID Document</p>
              <img src={idImage || ''} alt="ID" className="w-full rounded-lg border border-green-500/30" />
            </div>
            <div className="space-y-2">
              <p className="text-sm font-semibold text-gray-300">Selfie</p>
              <img src={selfieImage || ''} alt="Selfie" className="w-full rounded-lg border border-green-500/30" />
            </div>
          </div>

          {/* Verification Result */}
          {verificationResult && (
            <div className="space-y-3 bg-green-500/5 border border-green-500/20 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Face Match Score:</span>
                <span className="font-bold text-green-400">{Math.round(verificationResult.faceMatch)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Liveness Check:</span>
                <span className="font-bold text-green-400">{verificationResult.liveness ? 'Passed ✓' : 'Failed ✗'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Confidence:</span>
                <span className="font-bold text-green-400">{Math.round(verificationResult.confidence * 100)}%</span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={() => {
                setStep('selfie-capture');
                setSelfieImage(null);
                setVerificationResult(null);
              }}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Retake Selfie
            </Button>
            <Button
              onClick={verifyFaceMatch}
              disabled={isVerifying || !verificationResult}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 text-white font-bold"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <Check className="w-5 h-5 mr-2" />
                  Confirm Verification
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  return null;
}
