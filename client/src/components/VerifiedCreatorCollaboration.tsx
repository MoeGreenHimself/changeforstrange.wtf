import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Shield,
  Send,
  CheckCircle,
  Clock,
  AlertCircle,
  Search,
  Star,
  Users,
  MessageSquare,
  Lock,
  Unlock,
} from 'lucide-react';

interface VerifiedCreator {
  id: string;
  name: string;
  image: string;
  followers: number;
  verificationTier: 'bronze' | 'silver' | 'gold';
  engagementRate: number;
  collaborationScore: number;
  recentCollabs: number;
  isAvailable: boolean;
}

interface VerificationBadge {
  tier: 'bronze' | 'silver' | 'gold';
  label: string;
  requirements: string[];
  color: string;
  icon: React.ReactNode;
}

const verificationBadges: VerificationBadge[] = [
  {
    tier: 'bronze',
    label: 'Bronze Verified',
    requirements: ['1,000+ followers', '10+ uploads', '90%+ compliance score'],
    color: 'from-amber-600 to-yellow-600',
    icon: <Shield className="w-5 h-5 text-amber-400" />,
  },
  {
    tier: 'silver',
    label: 'Silver Verified',
    requirements: ['10,000+ followers', '50+ uploads', '95%+ compliance score', '3+ successful collabs'],
    color: 'from-gray-400 to-gray-500',
    icon: <Shield className="w-5 h-5 text-gray-300" />,
  },
  {
    tier: 'gold',
    label: 'Gold Verified',
    requirements: ['100,000+ followers', '200+ uploads', '98%+ compliance score', '10+ successful collabs'],
    color: 'from-yellow-400 to-yellow-600',
    icon: <Shield className="w-5 h-5 text-yellow-300" />,
  },
];

const mockVerifiedCreators: VerifiedCreator[] = [
  {
    id: '1',
    name: 'Luna Starlight',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
    followers: 450000,
    verificationTier: 'gold',
    engagementRate: 8.5,
    collaborationScore: 94,
    recentCollabs: 12,
    isAvailable: true,
  },
  {
    id: '2',
    name: 'Alex Nova',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
    followers: 125000,
    verificationTier: 'silver',
    engagementRate: 6.2,
    collaborationScore: 87,
    recentCollabs: 5,
    isAvailable: true,
  },
  {
    id: '3',
    name: 'Jordan Vibe',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jordan',
    followers: 45000,
    verificationTier: 'bronze',
    engagementRate: 5.8,
    collaborationScore: 82,
    recentCollabs: 2,
    isAvailable: false,
  },
];

interface VerifiedCreatorCollaborationProps {
  currentUserVerificationTier?: 'bronze' | 'silver' | 'gold' | 'unverified';
  verifiedCreators?: VerifiedCreator[];
  onSendRequest?: (creatorId: string, type: string, split: number) => void;
}

export function VerifiedCreatorCollaboration({
  currentUserVerificationTier = 'silver',
  verifiedCreators = [],
  onSendRequest,
}: VerifiedCreatorCollaborationProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCollabType, setSelectedCollabType] = useState<'duet' | 'collab' | 'joint-stream'>(
    'collab'
  );
  const [revenueSplit, setRevenueSplit] = useState(50);
  const [selectedCreator, setSelectedCreator] = useState<VerifiedCreator | null>(null);
  const [showRequestForm, setShowRequestForm] = useState(false);

  const displayCreators = verifiedCreators.length > 0 ? verifiedCreators : mockVerifiedCreators;
  const filteredCreators = displayCreators.filter((creator) =>
    creator.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isVerified = currentUserVerificationTier !== 'unverified';
  const currentBadge = verificationBadges.find((b) => b.tier === currentUserVerificationTier);

  const getVerificationColor = (tier: string) => {
    switch (tier) {
      case 'gold':
        return 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/50';
      case 'silver':
        return 'from-gray-400/20 to-gray-500/20 border-gray-400/50';
      case 'bronze':
        return 'from-amber-600/20 to-yellow-600/20 border-amber-600/50';
      default:
        return 'from-gray-500/20 to-gray-600/20 border-gray-500/50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <h2 className="text-3xl font-black text-white flex items-center gap-2">
          <Shield className="w-8 h-8 text-blue-400" />
          Verified Creator Collaborations
        </h2>
        <p className="text-gray-400">
          Connect with verified creators for official collaborations with legal agreements
        </p>
      </div>

      {/* Verification Status */}
      {!isVerified ? (
        <Card className="bg-gradient-to-r from-orange-500/20 to-red-500/20 border-orange-500/30 p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-bold text-white mb-2 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-400" />
                Verification Required
              </p>
              <p className="text-gray-300 mb-4">
                You need to be a verified creator to send collaboration requests. Complete your
                verification to unlock this feature.
              </p>
              <Button className="bg-orange-600 hover:bg-orange-700 text-white font-bold">
                Start Verification
              </Button>
            </div>
            <Lock className="w-8 h-8 text-orange-400 flex-shrink-0" />
          </div>
        </Card>
      ) : (
        <Card className={`bg-gradient-to-r ${currentBadge?.color} border-2 p-6`}>
          <div className="flex items-start justify-between">
            <div>
              <p className="font-bold text-white mb-2 flex items-center gap-2">
                {currentBadge?.icon}
                {currentBadge?.label}
              </p>
              <p className="text-gray-300 text-sm">
                You're verified and can collaborate with other verified creators. Your collaboration
                requests will include legal agreements.
              </p>
            </div>
            <Unlock className="w-8 h-8 text-green-400 flex-shrink-0" />
          </div>
        </Card>
      )}

      {/* Search */}
      {isVerified && (
        <div className="relative">
          <Search className="absolute left-4 top-3 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search verified creators..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
          />
        </div>
      )}

      {/* Verified Creators List */}
      {isVerified && (
        <div className="space-y-4">
          {filteredCreators.length === 0 ? (
            <Card className="bg-gray-900 border-gray-800 p-8 text-center">
              <p className="text-gray-400">No verified creators found</p>
            </Card>
          ) : (
            filteredCreators.map((creator) => (
              <Card
                key={creator.id}
                className={`bg-gradient-to-r ${getVerificationColor(creator.verificationTier)} p-6 cursor-pointer transition-all hover:border-opacity-100`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <img
                      src={creator.image}
                      alt={creator.name}
                      className="w-16 h-16 rounded-full border-2 border-gray-700"
                    />
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-bold text-white text-lg">{creator.name}</p>
                        {verificationBadges
                          .find((b) => b.tier === creator.verificationTier)
                          ?.icon}
                      </div>
                      <p className="text-sm text-gray-400">
                        {(creator.followers / 1000).toFixed(0)}K followers
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p
                      className={`text-sm font-bold mb-1 ${
                        creator.isAvailable ? 'text-green-400' : 'text-yellow-400'
                      }`}
                    >
                      {creator.isAvailable ? 'Available' : 'Limited Availability'}
                    </p>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-1">Engagement</p>
                    <p className="font-bold text-white">{creator.engagementRate}%</p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-1">Collab Score</p>
                    <p className="font-bold text-blue-400">{creator.collaborationScore}/100</p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-1">Recent Collabs</p>
                    <p className="font-bold text-purple-400">{creator.recentCollabs}</p>
                  </div>
                </div>

                {/* Action */}
                <Button
                  onClick={() => {
                    setSelectedCreator(creator);
                    setShowRequestForm(true);
                  }}
                  disabled={!creator.isAvailable}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold gap-2"
                >
                  <Send className="w-4 h-4" />
                  Send Collaboration Request
                </Button>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Request Form Modal */}
      {showRequestForm && selectedCreator && isVerified && (
        <Card className="bg-gray-900 border-gray-800 p-6 fixed inset-0 m-4 max-w-2xl mx-auto my-auto z-50 max-h-96 overflow-y-auto">
          <h3 className="text-2xl font-bold text-white mb-4">
            Collaboration Request with {selectedCreator.name}
          </h3>

          <div className="space-y-4 mb-6">
            {/* Collaboration Type */}
            <div>
              <label className="block text-white font-bold mb-3">Collaboration Type</label>
              <div className="grid grid-cols-3 gap-2">
                {(['duet', 'collab', 'joint-stream'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedCollabType(type)}
                    className={`p-3 rounded-lg font-bold text-sm transition-all ${
                      selectedCollabType === type
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    {type === 'duet' && 'Duet'}
                    {type === 'collab' && 'Collaboration'}
                    {type === 'joint-stream' && 'Joint Stream'}
                  </button>
                ))}
              </div>
            </div>

            {/* Revenue Split */}
            <div>
              <label className="block text-white font-bold mb-3">Revenue Split</label>
              <div className="space-y-3">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={revenueSplit}
                  onChange={(e) => setRevenueSplit(parseInt(e.target.value))}
                  className="w-full"
                />
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-1">Your Share</p>
                    <p className="text-2xl font-black text-green-400">{revenueSplit}%</p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-1">{selectedCreator.name}'s Share</p>
                    <p className="text-2xl font-black text-blue-400">{100 - revenueSplit}%</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Agreement Notice */}
            <Card className="bg-blue-500/10 border-blue-500/30 p-4">
              <p className="text-sm text-blue-300 flex items-start gap-2">
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>
                  A co-performer agreement will be generated and require digital signatures from both
                  parties before the collaboration is finalized.
                </span>
              </p>
            </Card>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={() => {
                onSendRequest?.(selectedCreator.id, selectedCollabType, revenueSplit);
                setShowRequestForm(false);
              }}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold"
            >
              Send Request & Generate Agreement
            </Button>
            <Button
              onClick={() => setShowRequestForm(false)}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {/* Verification Requirements */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white">Verification Tiers</h3>
        {verificationBadges.map((badge) => (
          <Card
            key={badge.tier}
            className={`bg-gradient-to-r ${badge.color} border-2 p-6`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                {badge.icon}
                <p className="font-bold text-white">{badge.label}</p>
              </div>
            </div>
            <div className="space-y-2">
              {badge.requirements.map((req, idx) => (
                <p key={idx} className="text-sm text-gray-200 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                  {req}
                </p>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
