import { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { AlertCircle, CheckCircle, Loader2, Camera } from 'lucide-react';
import {
  performLivenessDetection,
  selectRandomChallenges,
  type LivenessChallenge,
  type LivenessResult,
} from '@/lib/livenessDetection';

interface LivenessChallengeProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  onComplete: (result: LivenessResult) => void;
  onCancel: () => void;
}

export function LivenessChallengeComponent({
  videoRef,
  onComplete,
  onCancel,
}: LivenessChallengeProps) {
  const [challenges, setChallenges] = useState<LivenessChallenge[]>([]);
  const [currentChallengeIndex, setCurrentChallengeIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<LivenessResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Initialize challenges on mount
    const selectedChallenges = selectRandomChallenges(2);
    setChallenges(selectedChallenges);
  }, []);

  const handleStartChallenge = async () => {
    if (!videoRef.current || !challenges.length) {
      setError('Camera not ready or no challenges available');
      return;
    }

    setIsRunning(true);
    setError(null);

    try {
      const challenge = challenges[currentChallengeIndex];

      const result = await performLivenessDetection(
        videoRef.current,
        challenge,
        (p) => setProgress(p * 100)
      );

      setResults([...results, result]);

      if (!result.isLive) {
        setError(`Liveness check failed for "${challenge.description}". Please try again.`);
        setIsRunning(false);
        setProgress(0);
        return;
      }

      // Move to next challenge or complete
      if (currentChallengeIndex < challenges.length - 1) {
        setCurrentChallengeIndex(currentChallengeIndex + 1);
        setProgress(0);
        setIsRunning(false);
        toast.success(`Challenge passed! Next: ${challenges[currentChallengeIndex + 1].description}`);
      } else {
        // All challenges passed
        const finalResult = {
          isLive: true,
          confidence: results.reduce((sum, r) => sum + r.confidence, 0) / (results.length + 1),
          detections: result.detections,
        };
        onComplete(finalResult);
      }
    } catch (err) {
      console.error('Liveness detection error:', err);
      setError('Failed to perform liveness check. Please try again.');
      setIsRunning(false);
    }
  };

  if (!challenges.length) {
    return (
      <Card className="p-6 bg-card text-card-foreground">
        <div className="flex items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="ml-2">Initializing liveness detection...</span>
        </div>
      </Card>
    );
  }

  const currentChallenge = challenges[currentChallengeIndex];
  const completedChallenges = results.length;
  const totalChallenges = challenges.length;

  return (
    <Card className="p-6 bg-card text-card-foreground space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-2">Liveness Verification</h3>
        <p className="text-sm text-muted-foreground">
          Challenge {completedChallenges + 1} of {totalChallenges}
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">Progress</span>
          <span className="text-sm text-muted-foreground">{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <div className="bg-background/50 border border-border rounded-lg p-4 text-center">
        <p className="text-base font-medium mb-2">{currentChallenge.description}</p>
        <p className="text-sm text-muted-foreground">
          Duration: {currentChallenge.duration / 1000} seconds
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-3 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
          <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      <div className="space-y-2">
        <Button
          onClick={handleStartChallenge}
          disabled={isRunning}
          className="w-full"
          size="lg"
        >
          {isRunning ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Running Challenge...
            </>
          ) : (
            <>
              <Camera className="h-4 w-4 mr-2" />
              Start Challenge
            </>
          )}
        </Button>

        <Button onClick={onCancel} variant="outline" className="w-full" disabled={isRunning}>
          Cancel
        </Button>
      </div>

      {completedChallenges > 0 && (
        <div className="space-y-2 pt-4 border-t border-border">
          <p className="text-sm font-medium">Completed Challenges:</p>
          <div className="space-y-1">
            {results.map((result, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                {result.isLive ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-destructive" />
                )}
                <span>
                  {challenges[index].description} - {Math.round(result.confidence * 100)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
