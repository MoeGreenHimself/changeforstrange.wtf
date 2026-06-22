import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, ChevronRight, X, Play, Settings, Palette } from 'lucide-react';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';

interface TutorialStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  content: React.ReactNode;
  actionText: string;
  actionLink?: string;
}

export function CreatorOnboardingTutorial() {
  const [currentStep, setCurrentStep] = useState(0);
  const [completed, setCompleted] = useState<string[]>([]);
  const [showTutorial, setShowTutorial] = useState(true);

  const tutorialSteps: TutorialStep[] = [
    {
      id: 'upload-video',
      title: 'Upload Your First Video',
      description: 'Start building your audience by uploading engaging content',
      icon: <Play className="w-8 h-8 text-blue-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-300">
            Your first video is crucial! Here's how to get started:
          </p>
          <ul className="space-y-2 text-gray-400">
            <li>• Click "Upload Content" in your dashboard</li>
            <li>• Choose video, shorts, or gallery format</li>
            <li>• Add an engaging title and description</li>
            <li>• Select relevant categories and tags</li>
            <li>• Set privacy (public, subscriber-only, or exclusive)</li>
            <li>• Publish and share with your audience</li>
          </ul>
          <p className="text-sm text-gray-500 mt-4">
            💡 Tip: Use clear titles and descriptions to help viewers find your content
          </p>
        </div>
      ),
      actionText: 'Go to Upload',
      actionLink: '/upload',
    },
    {
      id: 'monetization',
      title: 'Set Up Monetization',
      description: 'Start earning from your content with multiple revenue streams',
      icon: <Settings className="w-8 h-8 text-green-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-300">
            Monetize your content through multiple channels:
          </p>
          <div className="space-y-3">
            <div className="bg-gray-800 p-3 rounded-lg">
              <p className="font-bold text-white">Subscription Tiers</p>
              <p className="text-sm text-gray-400">Create exclusive content for subscribers</p>
            </div>
            <div className="bg-gray-800 p-3 rounded-lg">
              <p className="font-bold text-white">Tips & Direct Support</p>
              <p className="text-sm text-gray-400">Receive direct tips from fans</p>
            </div>
            <div className="bg-gray-800 p-3 rounded-lg">
              <p className="font-bold text-white">Ad Revenue</p>
              <p className="text-sm text-gray-400">Earn from platform ads on your content</p>
            </div>
            <div className="bg-gray-800 p-3 rounded-lg">
              <p className="font-bold text-white">Lovense Integration</p>
              <p className="text-sm text-gray-400">Interactive device integration for tips</p>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-4">
            💡 Tip: Start with subscription tiers to build recurring revenue
          </p>
        </div>
      ),
      actionText: 'Configure Monetization',
      actionLink: '/dashboard/monetization',
    },
    {
      id: 'customize-profile',
      title: 'Customize Your Profile',
      description: 'Make your profile stand out and attract more followers',
      icon: <Palette className="w-8 h-8 text-purple-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-300">
            Your profile is your storefront. Make it memorable:
          </p>
          <ul className="space-y-2 text-gray-400">
            <li>• Update your bio with a compelling description</li>
            <li>• Use a high-quality avatar photo</li>
            <li>• Add a banner image that reflects your brand</li>
            <li>• Link to your social media accounts</li>
            <li>• Add a website or link in your bio</li>
            <li>• Keep your profile information up to date</li>
          </ul>
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 mt-4">
            <p className="text-sm text-blue-300">
              ✨ Pro Tip: Consistency across platforms helps build your brand identity
            </p>
          </div>
        </div>
      ),
      actionText: 'Edit Profile',
      actionLink: '/profile/settings',
    },
  ];

  const handleStepComplete = async () => {
    const step = tutorialSteps[currentStep];
    if (!completed.includes(step.id)) {
      setCompleted([...completed, step.id]);
      toast.success(`✓ ${step.title} completed!`);
    }

    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      toast.success('🎉 Tutorial complete! You\'re ready to start creating!');
      setShowTutorial(false);
    }
  };

  const handleSkip = () => {
    setShowTutorial(false);
    toast.info('You can access this tutorial anytime from your dashboard');
  };

  if (!showTutorial) {
    return null;
  }

  const step = tutorialSteps[currentStep];
  const progress = ((currentStep + 1) / tutorialSteps.length) * 100;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="bg-gray-900 border-gray-800 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gray-900 border-b border-gray-800 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-white mb-1">Creator Onboarding</h2>
            <p className="text-sm text-gray-400">Step {currentStep + 1} of {tutorialSteps.length}</p>
          </div>
          <button
            onClick={handleSkip}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-1 bg-gray-800">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Step Icon & Title */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center">
              {step.icon}
            </div>
            <div>
              <h3 className="text-2xl font-black text-white">{step.title}</h3>
              <p className="text-gray-400">{step.description}</p>
            </div>
          </div>

          {/* Step Content */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
            {step.content}
          </div>

          {/* Completed Steps */}
          {completed.length > 0 && (
            <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
              <p className="text-sm text-green-300">
                ✓ {completed.length} step{completed.length > 1 ? 's' : ''} completed
              </p>
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleSkip}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Skip Tutorial
            </Button>
            {step.actionLink && (
              <Button
                onClick={handleStepComplete}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold gap-2"
              >
                {step.actionText}
                <ChevronRight className="w-4 h-4" />
              </Button>
            )}
            {!step.actionLink && (
              <Button
                onClick={handleStepComplete}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold gap-2"
              >
                {currentStep === tutorialSteps.length - 1 ? 'Complete' : 'Next'}
                <Check className="w-4 h-4" />
              </Button>
            )}
          </div>

          {/* Step Indicators */}
          <div className="flex gap-2 justify-center pt-4">
            {tutorialSteps.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setCurrentStep(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === currentStep
                    ? 'w-8 bg-blue-500'
                    : completed.includes(s.id)
                    ? 'w-2 bg-green-500'
                    : 'w-2 bg-gray-600'
                }`}
              />
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
