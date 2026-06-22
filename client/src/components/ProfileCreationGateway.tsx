import { useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';
import {
  User,
  Sparkles,
  Shield,
  ArrowRight,
  Check,
  Lock,
  Unlock,
  Upload,
  Palette,
  Image,
  Video,
  Music,
  X,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { BiometricVerification } from './BiometricVerification';

interface ProfileCreationGatewayProps {
  userId?: string;
  onCreatorPath?: () => void;
  onConsumerPath?: () => void;
}

export const ProfileCreationGateway = (props: any) => {
  return <ProfileCreationGatewayComponent {...props} />;
};

function ProfileCreationGatewayComponent({
  userId = '1',
  onCreatorPath,
  onConsumerPath,
}: ProfileCreationGatewayProps) {
  const [step, setStep] = useState<'age-verification' | 'path-selection' | 'id-verification' | 'profile-setup'>('age-verification');
  const [selectedPath, setSelectedPath] = useState<'creator' | 'consumer' | null>(null);
  const [ageVerified, setAgeVerified] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);

  // Handle age verification submission
  const handleAgeVerification = () => {
    if (!ageConfirmed) {
      toast.error('You must confirm you are 18+ to continue');
      return;
    }
    setAgeVerified(true);
    setStep('path-selection');
    // Store in localStorage to persist across sessions
    localStorage.setItem('ageVerified', 'true');
  };

  // Handle creator path selection
  const handleCreatorPath = () => {
    if (!agreeToTerms) {
      toast.error('You must agree to the creator terms and conditions');
      return;
    }
    setSelectedPath('creator');
    setStep('id-verification');
    onCreatorPath?.();
  };

  // Handle consumer path selection
  const handleConsumerPath = () => {
    setSelectedPath('consumer');
    setStep('profile-setup');
    onConsumerPath?.();
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* STEP 1: Age Verification Gateway */}
        {step === 'age-verification' && (
          <Card className="bg-gradient-to-br from-red-500/10 to-red-600/10 border-red-500/30 p-12 max-w-2xl mx-auto">
            <div className="text-center space-y-8">
              <div className="w-20 h-20 rounded-full bg-red-500/20 border-2 border-red-500 flex items-center justify-center mx-auto">
                <AlertCircle className="w-10 h-10 text-red-400" />
              </div>

              <div>
                <h1 className="text-4xl font-black text-white mb-4">Age Verification Required</h1>
                <p className="text-xl text-gray-300 mb-6">
                  STRANGE is a platform for mature audiences. You must be 18 years or older to access this platform.
                </p>
              </div>

              {/* Age Confirmation Checkbox */}
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6 text-left">
                <label className="flex items-start gap-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ageConfirmed}
                    onChange={(e) => setAgeConfirmed(e.target.checked)}
                    className="w-6 h-6 mt-1 accent-red-600 cursor-pointer"
                  />
                  <div>
                    <p className="font-bold text-white text-lg">I confirm I am 18 years or older</p>
                    <p className="text-sm text-gray-400 mt-2">
                      By checking this box, you confirm that you are at least 18 years of age and agree to access content intended for mature audiences only.
                    </p>
                  </div>
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <Button
                  onClick={handleAgeVerification}
                  disabled={!ageConfirmed}
                  className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-700 disabled:text-gray-500 text-white font-bold py-3"
                >
                  I Confirm - Continue
                </Button>
                <Button
                  onClick={() => window.location.href = '/'}
                  variant="outline"
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
                >
                  Exit
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* STEP 2: Path Selection */}
        {step === 'path-selection' && (
          <div className="space-y-8">
            {/* Header */}
            <div className="text-center space-y-4">
              <h1 className="text-5xl font-black text-white">Welcome to STRANGE</h1>
              <p className="text-xl text-gray-400">Choose your path and customize your profile</p>
            </div>

            {/* Path Selection Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Creator Path */}
              <Card className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 border-blue-500/30 p-8 hover:border-blue-500/50 transition-all cursor-pointer"
                onClick={handleCreatorPath}
              >
                <div className="space-y-6">
                  <div className="w-16 h-16 rounded-full bg-blue-500/20 border-2 border-blue-500 flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-blue-400" />
                  </div>

                  <div>
                    <h2 className="text-2xl font-black text-white mb-2">Creator Profile</h2>
                    <p className="text-gray-300 mb-4">
                      Monetize your content, build your audience, and showcase your talent
                    </p>
                  </div>

                  {/* Creator Features */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-gray-300">
                      <Unlock className="w-5 h-5 text-blue-400" />
                      <span>Custom avatar & banner</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-300">
                      <Video className="w-5 h-5 text-blue-400" />
                      <span>Upload videos, shorts & galleries</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-300">
                      <Palette className="w-5 h-5 text-blue-400" />
                      <span>Full profile customization</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-300">
                      <Music className="w-5 h-5 text-blue-400" />
                      <span>Earn tips, subscriptions & ad revenue</span>
                    </div>
                  </div>

                  {/* Creator Terms Agreement */}
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreeToTerms}
                        onChange={(e) => {
                          e.stopPropagation();
                          setAgreeToTerms(e.target.checked);
                        }}
                        className="w-5 h-5 mt-0.5 accent-blue-600"
                      />
                      <div>
                        <p className="font-bold text-white">Creator Agreement</p>
                        <p className="text-xs text-gray-400">I agree to STRANGE's creator terms and content guidelines</p>
                      </div>
                    </label>
                  </div>

                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCreatorPath();
                    }}
                    disabled={!agreeToTerms}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 text-white font-bold gap-2 py-3"
                  >
                    Become a Creator
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </div>
              </Card>

              {/* Consumer Path */}
              <Card className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 border-purple-500/30 p-8 hover:border-purple-500/50 transition-all cursor-pointer"
                onClick={handleConsumerPath}
              >
                <div className="space-y-6">
                  <div className="w-16 h-16 rounded-full bg-purple-500/20 border-2 border-purple-500 flex items-center justify-center">
                    <User className="w-8 h-8 text-purple-400" />
                  </div>

                  <div>
                    <h2 className="text-2xl font-black text-white mb-2">Consumer Profile</h2>
                    <p className="text-gray-300 mb-4">
                      Watch, support creators, and enjoy exclusive content
                    </p>
                  </div>

                  {/* Consumer Features */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-gray-300">
                      <Lock className="w-5 h-5 text-purple-400" />
                      <span>STRANGE-branded profile templates</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-300">
                      <Shield className="w-5 h-5 text-purple-400" />
                      <span>Curated avatar & banner options</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-300">
                      <Sparkles className="w-5 h-5 text-purple-400" />
                      <span>Support your favorite creators</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-300">
                      <Check className="w-5 h-5 text-purple-400" />
                      <span>Access exclusive subscriber content</span>
                    </div>
                  </div>

                  <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                    <p className="text-sm text-gray-300">
                      ✓ Age verified - Ready to explore
                    </p>
                  </div>

                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleConsumerPath();
                    }}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold gap-2 py-3"
                  >
                    Continue as Consumer
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* STEP 3: Biometric Verification for Creators */}
        {step === 'id-verification' && selectedPath === 'creator' && (
          <BiometricVerification onVerified={() => setStep('profile-setup')} />
        )}

        {/* STEP 4: Profile Setup */}
        {step === 'profile-setup' && selectedPath === 'creator' && (
          <CreatorProfileSetup userId={userId} />
        )}

        {step === 'profile-setup' && selectedPath === 'consumer' && (
          <ConsumerProfileSetup userId={userId} />
        )}
      </div>
    </div>
  );
}

function CreatorProfileSetup({ userId }: { userId: string }) {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<'info' | 'avatar' | 'banner' | 'complete'>('info');
  const [formData, setFormData] = useState({
    bio: '',
    avatar: '' as string | File,
    avatarPreview: '',
    banner: '' as string | File,
    bannerPreview: '',
  });

  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const uploadImageMutation = trpc.profiles.uploadProfileImage.useMutation({
    onSuccess: (data) => {
      toast.success(`${data.imageType} uploaded successfully`);
      setUploading(false);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to upload image');
      setUploading(false);
    },
  });

  const updateProfileMutation = trpc.profiles.updateProfile.useMutation({
    onSuccess: () => {
      toast.success('Profile updated successfully');
      setStep('complete');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update profile');
    },
  });

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Avatar must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const preview = event.target?.result as string;
      setFormData((prev) => ({
        ...prev,
        avatarPreview: preview,
        avatar: file,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleBannerChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Banner must be less than 10MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const preview = event.target?.result as string;
      setFormData((prev) => ({
        ...prev,
        bannerPreview: preview,
        banner: file,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
        if (!formData.bio.trim()) {
          toast.error('Please enter a bio');
          return;
        }

    setUploading(true);

    try {
      // Upload avatar if selected
      if (formData.avatar && typeof formData.avatar !== 'string') {
        const avatarData = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(formData.avatar as File);
        });

        await uploadImageMutation.mutateAsync({
          imageData: avatarData,
          imageType: 'avatar',
          mimeType: (formData.avatar as File).type,
        });
      }

      // Upload banner if selected
      if (formData.banner && typeof formData.banner !== 'string') {
        const bannerData = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(formData.banner as File);
        });

        await uploadImageMutation.mutateAsync({
          imageData: bannerData,
          imageType: 'banner',
          mimeType: (formData.banner as File).type,
        });
      }

      // Update profile
      await updateProfileMutation.mutateAsync({
        bio: formData.bio,
      });

      setStep('complete');
    } catch (error) {
      console.error('Error submitting profile:', error);
      toast.error('Failed to create profile');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card className="bg-gray-900 border-gray-800 p-8 max-w-2xl mx-auto">
      {step === 'complete' && (
        <div className="text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center mx-auto">
            <Check className="w-10 h-10 text-green-400" />
          </div>
          <div>
            <h3 className="text-3xl font-black text-white mb-2">Profile Complete!</h3>
            <p className="text-gray-300 mb-6">Your creator profile is ready. Start uploading content and building your audience.</p>
          </div>
          <Button
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3"
            onClick={() => setLocation('/dashboard')}
          >
            Go to Dashboard
          </Button>
        </div>
      )}

      {step !== 'complete' && (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-black text-white mb-2">Create Your Creator Profile</h2>
            <p className="text-gray-400">Step {step === 'info' ? 1 : step === 'avatar' ? 2 : 3} of 3</p>
          </div>

          {/* Display Name & Bio */}
          {step === 'info' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-white mb-2">Bio / About You</label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
                  placeholder="Tell your audience about yourself"
                  rows={4}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>
              <Button
                onClick={() => setStep('avatar')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2"
              >
                Next: Upload Avatar
              </Button>
            </div>
          )}

          {/* Avatar Upload */}
          {step === 'avatar' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-white mb-4">Profile Avatar</label>
                {formData.avatarPreview ? (
                  <div className="relative">
                    <img
                      src={formData.avatarPreview}
                      alt="Avatar preview"
                      className="w-40 h-40 rounded-full object-cover mx-auto border-2 border-blue-500"
                    />
                    <button
                      onClick={() => setFormData((prev) => ({ ...prev, avatarPreview: '', avatar: '' }))}
                      className="absolute top-0 right-0 bg-red-600 rounded-full p-2 text-white hover:bg-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      const files = e.dataTransfer.files;
                      if (files[0]) {
                        const event = {
                          target: { files },
                        } as unknown as React.ChangeEvent<HTMLInputElement>;
                        handleAvatarChange(event);
                      }
                    }}
                    onClick={() => avatarInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                      dragActive ? 'border-blue-500 bg-blue-500/10' : 'border-gray-600 hover:border-gray-500'
                    }`}
                  >
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-white font-bold">Drag & drop or click to upload</p>
                    <p className="text-xs text-gray-400">Max 5MB</p>
                  </div>
                )}
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={() => setStep('info')}
                  variant="outline"
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
                >
                  Back
                </Button>
                <Button
                  onClick={() => setStep('banner')}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold"
                >
                  Next: Upload Banner
                </Button>
              </div>
            </div>
          )}

          {/* Banner Upload */}
          {step === 'banner' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-white mb-4">Profile Banner (Optional)</label>
                {formData.bannerPreview ? (
                  <div className="relative">
                    <img
                      src={formData.bannerPreview}
                      alt="Banner preview"
                      className="w-full h-40 rounded-lg object-cover border-2 border-blue-500"
                    />
                    <button
                      onClick={() => setFormData((prev) => ({ ...prev, bannerPreview: '', banner: '' }))}
                      className="absolute top-2 right-2 bg-red-600 rounded-full p-2 text-white hover:bg-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      const files = e.dataTransfer.files;
                      if (files[0]) {
                        const event = {
                          target: { files },
                        } as unknown as React.ChangeEvent<HTMLInputElement>;
                        handleBannerChange(event);
                      }
                    }}
                    onClick={() => bannerInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                      dragActive ? 'border-blue-500 bg-blue-500/10' : 'border-gray-600 hover:border-gray-500'
                    }`}
                  >
                    <Image className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-white font-bold">Drag & drop or click to upload</p>
                    <p className="text-xs text-gray-400">Max 10MB (Optional)</p>
                  </div>
                )}
                <input
                  ref={bannerInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleBannerChange}
                  className="hidden"
                />
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={() => setStep('avatar')}
                  variant="outline"
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
                >
                  Back
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={uploading}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 text-white font-bold"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Creating Profile...
                    </>
                  ) : (
                    'Create Profile'
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

function ConsumerProfileSetup({ userId }: { userId: string }) {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<'username' | 'avatar' | 'complete'>('username');
  const [formData, setFormData] = useState({
    bio: '',
    avatar: '' as string | File,
    avatarPreview: '',
  });

  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const avatarInputRef = useRef<HTMLInputElement>(null);

  const uploadImageMutation = trpc.profiles.uploadProfileImage.useMutation({
    onSuccess: (data) => {
      toast.success(`${data.imageType} uploaded successfully`);
      setUploading(false);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to upload image');
      setUploading(false);
    },
  });

  const updateProfileMutation = trpc.profiles.updateProfile.useMutation({
    onSuccess: () => {
      toast.success('Profile created successfully');
      setStep('complete');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to create profile');
    },
  });

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Avatar must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const preview = event.target?.result as string;
      setFormData((prev) => ({
        ...prev,
        avatarPreview: preview,
        avatar: file,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!formData.bio.trim()) {
          toast.error('Please enter a bio');
          return;
        }

    setUploading(true);

    try {
      // Upload avatar if selected
      if (formData.avatar && typeof formData.avatar !== 'string') {
        const avatarData = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(formData.avatar as File);
        });

        await uploadImageMutation.mutateAsync({
          imageData: avatarData,
          imageType: 'avatar',
          mimeType: (formData.avatar as File).type,
        });
      }

      // Update profile
      await updateProfileMutation.mutateAsync({
        bio: formData.bio,
      });

      setStep('complete');
    } catch (error) {
      console.error('Error submitting profile:', error);
      toast.error('Failed to create profile');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card className="bg-gray-900 border-gray-800 p-8 max-w-2xl mx-auto">
      {step === 'complete' && (
        <div className="text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center mx-auto">
            <Check className="w-10 h-10 text-green-400" />
          </div>
          <div>
            <h3 className="text-3xl font-black text-white mb-2">Profile Complete!</h3>
            <p className="text-gray-300 mb-6">Welcome to STRANGE! Start exploring creators and content.</p>
          </div>
          <Button
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3"
            onClick={() => setLocation('/home')}
          >
            Go to Home
          </Button>
        </div>
      )}

      {step !== 'complete' && (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-black text-white mb-2">Create Your Consumer Profile</h2>
            <p className="text-gray-400">Step {step === 'username' ? 1 : 2} of 2</p>
          </div>

          {/* Display Name */}
          {step === 'username' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-white mb-2">Bio / About You</label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
                  placeholder="Tell us about yourself"
                  rows={3}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 resize-none"
                />
              </div>
              <Button
                onClick={() => setStep('avatar')}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2"
              >
                Next: Upload Avatar
              </Button>
            </div>
          )}

          {/* Avatar Upload */}
          {step === 'avatar' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-white mb-4">Profile Avatar (Optional)</label>
                {formData.avatarPreview ? (
                  <div className="relative">
                    <img
                      src={formData.avatarPreview}
                      alt="Avatar preview"
                      className="w-40 h-40 rounded-full object-cover mx-auto border-2 border-purple-500"
                    />
                    <button
                      onClick={() => setFormData((prev) => ({ ...prev, avatarPreview: '', avatar: '' }))}
                      className="absolute top-0 right-0 bg-red-600 rounded-full p-2 text-white hover:bg-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      const files = e.dataTransfer.files;
                      if (files[0]) {
                        const event = {
                          target: { files },
                        } as unknown as React.ChangeEvent<HTMLInputElement>;
                        handleAvatarChange(event);
                      }
                    }}
                    onClick={() => avatarInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                      dragActive ? 'border-purple-500 bg-purple-500/10' : 'border-gray-600 hover:border-gray-500'
                    }`}
                  >
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-white font-bold">Drag & drop or click to upload</p>
                    <p className="text-xs text-gray-400">Max 5MB (Optional)</p>
                  </div>
                )}
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={() => setStep('username')}
                  variant="outline"
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
                >
                  Back
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={uploading}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 text-white font-bold"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Creating Profile...
                    </>
                  ) : (
                    'Create Profile'
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}


// ID Verification Step Component for Creators
function IDVerificationStep({ userId, onVerified }: { userId: string; onVerified: () => void }) {
  const [idFile, setIdFile] = useState<File | null>(null);
  const [idPreview, setIdPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const uploadMutation = trpc.verifications.submitVerification.useMutation({
    onSuccess: () => {
      toast.success('ID verification submitted! Our team will review it within 24-48 hours.');
      setIdFile(null);
      setIdPreview(null);
      onVerified();
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to submit ID verification');
      setIsSubmitting(false);
    },
  });

  const handleFileSelect = (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      toast.error('Please upload an image or PDF file');
      return;
    }

    setIdFile(file);

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setIdPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setIdPreview(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleSubmit = async () => {
    if (!idFile) {
      toast.error('Please select an ID document');
      return;
    }

    setIsSubmitting(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;

        try {
          await uploadMutation.mutateAsync({
            idDocumentType: 'national_id',
            idDocumentData: base64,
            mimeType: idFile.type,
          });
        } catch (error) {
          console.error('Upload error:', error);
          setIsSubmitting(false);
        }
      };
      reader.readAsDataURL(idFile);
    } catch (error) {
      toast.error('Failed to process file');
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/30 p-12 max-w-2xl mx-auto">
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-full bg-blue-500/20 border-2 border-blue-500 flex items-center justify-center mx-auto">
            <Shield className="w-8 h-8 text-blue-400" />
          </div>
          <h2 className="text-3xl font-black text-white">Creator ID Verification</h2>
          <p className="text-lg text-gray-300">
            Verify your identity to unlock creator features and build trust with your audience
          </p>
        </div>

        {/* Requirements */}
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-6 space-y-3">
          <h3 className="font-bold text-white flex items-center gap-2">
            <Check className="w-5 h-5 text-blue-400" />
            Requirements
          </h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              Valid government-issued ID (passport, driver's license, national ID)
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              Clear, legible photo of both sides
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              Must match your account information
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              Reviewed within 24-48 hours
            </li>
          </ul>
        </div>

        {/* File Upload */}
        <div className="space-y-3">
          <label className="text-sm font-bold text-white">Upload ID Document</label>

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              dragActive
                ? 'border-blue-500 bg-blue-500/10'
                : 'border-gray-600 hover:border-gray-500'
            }`}
          >
            <input
              type="file"
              id="id-file"
              accept="image/*,.pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
              className="hidden"
            />

            {idPreview ? (
              <div className="space-y-3">
                <img src={idPreview} alt="ID preview" className="max-h-48 mx-auto rounded" />
                <p className="text-sm text-gray-400">{idFile?.name}</p>
              </div>
            ) : (
              <label htmlFor="id-file" className="cursor-pointer space-y-2">
                <Upload className="w-8 h-8 mx-auto text-blue-400" />
                <div>
                  <p className="font-bold text-white">Drag and drop your ID here</p>
                  <p className="text-sm text-gray-400">or click to browse (PNG, JPG, PDF - Max 10MB)</p>
                </div>
              </label>
            )}
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-4">
          <p className="text-xs text-gray-400">
            Your ID document is encrypted and securely stored. We only use it for verification purposes and never share it with third parties. Your privacy is our priority.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => {
              setIdFile(null);
              setIdPreview(null);
            }}
            disabled={!idFile || isSubmitting}
            className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
          >
            Clear
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!idFile || isSubmitting}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white font-bold"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Submitting...
              </>
            ) : (
              'Submit for Verification'
            )}
          </Button>
        </div>

        {/* Skip Option */}
        <div className="text-center">
          <p className="text-sm text-gray-400 mb-2">
            You can skip this now and verify later from your creator dashboard
          </p>
          <Button
            variant="ghost"
            onClick={onVerified}
            className="text-gray-400 hover:text-gray-300"
          >
            Skip for Now
          </Button>
        </div>
      </div>
    </Card>
  );
}
