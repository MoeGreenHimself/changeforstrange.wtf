import { useParams } from 'wouter';
import { useEffect, useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/_core/hooks/useAuth';
import { toast } from 'sonner';
import {
  Heart,
  Share2,
  MessageCircle,
  Check,
  Loader2,
  AlertCircle,
  MapPin,
  Link as LinkIcon,
  Mail,
} from 'lucide-react';

export default function PublicProfile() {
  const { userId } = useParams<{ userId: string }>();
  const { user: currentUser } = useAuth();
  const [isFollowing, setIsFollowing] = useState(false);

  const userIdNum = parseInt(userId || '0', 10);

  // Fetch profile data
  const { data: profile, isLoading: profileLoading } = trpc.profiles.getProfile.useQuery(
    { userId: userIdNum },
    { enabled: !!userId }
  );

  // Fetch verification status
  const { data: verificationStatus } = trpc.verifications.getMyVerificationStatus.useQuery(
    undefined,
    { enabled: currentUser?.id === userIdNum }
  );

  // Fetch follow status
  const { data: followData } = trpc.profiles.isFollowing.useQuery(
    { userId: userIdNum },
    { enabled: !!currentUser && currentUser.id !== userIdNum }
  );

  // Follow/Unfollow mutations
  const followMutation = trpc.profiles.followUser.useMutation({
    onSuccess: () => {
      setIsFollowing(true);
      toast.success('Following creator');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to follow');
    },
  });

  const unfollowMutation = trpc.profiles.unfollowUser.useMutation({
    onSuccess: () => {
      setIsFollowing(false);
      toast.success('Unfollowed creator');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to unfollow');
    },
  });

  useEffect(() => {
    if (followData?.isFollowing) {
      setIsFollowing(true);
    }
  }, [followData]);

  const handleFollowToggle = () => {
    if (!currentUser) {
      toast.error('Please log in to follow creators');
      return;
    }

    if (isFollowing) {
      unfollowMutation.mutate({ userId: userIdNum });
    } else {
      followMutation.mutate({ userId: userIdNum });
    }
  };

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <Card className="bg-gray-900 border-gray-800 p-8 max-w-md w-full text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-black text-white mb-2">Profile Not Found</h2>
          <p className="text-gray-400 mb-6">This creator profile doesn't exist or has been removed.</p>
          <Button className="w-full bg-blue-600 hover:bg-blue-700">
            Back to Home
          </Button>
        </Card>
      </div>
    );
  }

  const isVerified = verificationStatus?.verified || false;
  const followerCount = profile.followerCount || 0;

  return (
    <div className="min-h-screen bg-black">
      {/* Banner */}
      <div className="relative h-64 bg-gradient-to-r from-blue-600 to-purple-600 overflow-hidden">
        {profile.banner ? (
          <img
            src={profile.banner}
            alt="Banner"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-blue-600 to-purple-600" />
        )}
      </div>

      {/* Profile Content */}
      <div className="max-w-4xl mx-auto px-4 -mt-32 relative z-10 pb-12">
        <div className="flex flex-col md:flex-row gap-8 mb-8">
          {/* Avatar */}
          <div className="flex-shrink-0">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt="Avatar"
                className="w-40 h-40 rounded-full border-4 border-black object-cover"
              />
            ) : (
              <div className="w-40 h-40 rounded-full border-4 border-black bg-gray-800 flex items-center justify-center">
                <span className="text-4xl font-black text-gray-600">C</span>
              </div>
            )}
          </div>

          {/* Profile Info */}
          <div className="flex-1 flex flex-col justify-end">
            <div className="mb-4">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-4xl font-black text-white">Creator Profile</h1>
                {isVerified && (
                  <div className="flex items-center gap-1 bg-blue-600/20 border border-blue-500 rounded-full px-3 py-1">
                    <Check className="w-4 h-4 text-blue-400" />
                    <span className="text-xs font-bold text-blue-400">Verified</span>
                  </div>
                )}
              </div>
              <p className="text-gray-400 text-lg">User #{profile.userId}</p>
            </div>

            {/* Bio */}
            {profile.bio && (
              <p className="text-gray-300 mb-4 max-w-2xl">{profile.bio}</p>
            )}

            {/* Stats */}
            <div className="flex gap-6 mb-6">
              <div>
                <p className="text-2xl font-black text-white">{profile.followerCount || 0}</p>
                <p className="text-sm text-gray-400">Followers</p>
              </div>
              <div>
                <p className="text-2xl font-black text-white">{profile.totalViews || 0}</p>
                <p className="text-sm text-gray-400">Total Views</p>
              </div>
            </div>

            {/* Social Links */}
            {(profile.twitter || profile.instagram || profile.website) && (
              <div className="flex gap-3 mb-6">
                {profile.website && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-blue-400 transition-colors"
                  >
                    <LinkIcon className="w-5 h-5" />
                  </a>
                )}
                {profile.twitter && (
                  <a
                    href={`https://twitter.com/${profile.twitter}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-blue-400 transition-colors"
                  >
                    <Mail className="w-5 h-5" />
                  </a>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              {currentUser?.id !== userIdNum && (
                <>
                  <Button
                    onClick={handleFollowToggle}
                    disabled={followMutation.isPending || unfollowMutation.isPending}
                    className={`flex-1 gap-2 ${
                      isFollowing
                        ? 'bg-gray-700 hover:bg-gray-600 text-white'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    {followMutation.isPending || unfollowMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Heart className="w-4 h-4" />
                    )}
                    {isFollowing ? 'Following' : 'Follow'}
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 gap-2 border-gray-600 text-gray-300 hover:bg-gray-800"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Message
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="border-gray-600 text-gray-300 hover:bg-gray-800"
                  >
                    <Share2 className="w-4 h-4" />
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Verification Status for Own Profile */}
        {currentUser?.id === userIdNum && (
          <Card className="bg-gray-900 border-gray-800 p-6 mb-8">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-white mb-2">Creator Verification Status</h3>
                <p className="text-gray-400">
                  {verificationStatus?.status === 'approved' && (
                    <span className="text-green-400">✓ Your account is verified</span>
                  )}
                  {verificationStatus?.status === 'pending' && (
                    <span className="text-yellow-400">⏳ Verification pending review</span>
                  )}
                  {verificationStatus?.status === 'rejected' && (
                    <span className="text-red-400">✗ Verification rejected: {verificationStatus.rejectionReason}</span>
                  )}
                  {verificationStatus?.status === 'not_submitted' && (
                    <span className="text-gray-400">No verification submitted yet</span>
                  )}
                </p>
              </div>
              {verificationStatus?.status === 'not_submitted' && (
                <Button className="bg-blue-600 hover:bg-blue-700">
                  Submit Verification
                </Button>
              )}
            </div>
          </Card>
        )}

        {/* Content Tabs */}
        <div className="border-b border-gray-800 mb-8">
          <div className="flex gap-8">
            <button className="py-4 px-2 border-b-2 border-blue-600 text-white font-bold">
              Videos
            </button>
            <button className="py-4 px-2 border-b-2 border-transparent text-gray-400 hover:text-white font-bold">
              Shorts
            </button>
            <button className="py-4 px-2 border-b-2 border-transparent text-gray-400 hover:text-white font-bold">
              Gallery
            </button>
          </div>
        </div>

        {/* Content Grid Placeholder */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card
              key={i}
              className="bg-gray-900 border-gray-800 aspect-video flex items-center justify-center hover:border-gray-700 transition-colors cursor-pointer"
            >
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-gray-800 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">Content placeholder</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
