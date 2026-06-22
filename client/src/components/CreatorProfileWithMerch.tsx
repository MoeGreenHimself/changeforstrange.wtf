import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Heart,
  Share2,
  Bell,
  MessageSquare,
  Gift,
  ShoppingBag,
  Users,
  Eye,
  TrendingUp,
  Star,
  Verified,
  Edit,
  Settings,
  MoreVertical,
} from 'lucide-react';

interface CreatorProfile {
  id: string;
  name: string;
  username: string;
  bio: string;
  avatar: string;
  banner: string;
  followers: number;
  following: number;
  totalViews: number;
  totalTips: number;
  isVerified: boolean;
  verificationTier: 'bronze' | 'silver' | 'gold';
  isFollowing: boolean;
  merchandise: Array<{
    id: string;
    name: string;
    price: number;
    image: string;
    externalLink: string;
  }>;
}

interface CreatorProfileWithMerchProps {
  creator?: CreatorProfile;
  isOwnProfile?: boolean;
  onFollow?: (creatorId: string) => void;
  onTip?: (creatorId: string, amount: number) => void;
  onMessage?: (creatorId: string) => void;
  onEditProfile?: () => void;
}

const mockCreator: CreatorProfile = {
  id: '1',
  name: 'Luna Starlight',
  username: 'lunastarlight',
  bio: '✨ Premium content creator | Music & Performance | Subscribe for exclusive content',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
  banner: 'https://via.placeholder.com/1200x300?text=Luna+Starlight+Banner',
  followers: 450000,
  following: 1250,
  totalViews: 15000000,
  totalTips: 125000,
  isVerified: true,
  verificationTier: 'gold',
  isFollowing: false,
  merchandise: [
    {
      id: '1',
      name: 'Luna Starlight Hoodie',
      price: 49.99,
      image: 'https://via.placeholder.com/150x150?text=Hoodie',
      externalLink: 'https://merch.example.com/hoodie',
    },
    {
      id: '2',
      name: 'Luna Starlight Mug',
      price: 14.99,
      image: 'https://via.placeholder.com/150x150?text=Mug',
      externalLink: 'https://merch.example.com/mug',
    },
    {
      id: '3',
      name: 'Luna Starlight T-Shirt',
      price: 24.99,
      image: 'https://via.placeholder.com/150x150?text=T-Shirt',
      externalLink: 'https://merch.example.com/tshirt',
    },
  ],
};

export function CreatorProfileWithMerch({
  creator = mockCreator,
  isOwnProfile = false,
  onFollow,
  onTip,
  onMessage,
  onEditProfile,
}: CreatorProfileWithMerchProps) {
  const [isFollowing, setIsFollowing] = useState(creator.isFollowing);
  const [showTipOptions, setShowTipOptions] = useState(false);

  const handleFollow = () => {
    setIsFollowing(!isFollowing);
    onFollow?.(creator.id);
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'gold':
        return 'text-yellow-400';
      case 'silver':
        return 'text-gray-300';
      case 'bronze':
        return 'text-orange-400';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="relative">
        <img
          src={creator.banner}
          alt={creator.name}
          className="w-full h-48 md:h-64 object-cover rounded-lg"
        />
        {isOwnProfile && (
          <button className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white p-2 rounded-lg">
            <Edit className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Profile Header */}
      <div className="flex flex-col md:flex-row gap-6 -mt-16 px-4 md:px-0">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <img
            src={creator.avatar}
            alt={creator.name}
            className="w-32 h-32 rounded-full border-4 border-gray-900 bg-gray-900"
          />
        </div>

        {/* Info & Actions */}
        <div className="flex-1 flex flex-col justify-end gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-3xl md:text-4xl font-black text-white">{creator.name}</h1>
              {creator.isVerified && (
                <Verified className={`w-8 h-8 ${getTierColor(creator.verificationTier)}`} />
              )}
            </div>
            <p className="text-gray-400 mb-3">@{creator.username}</p>
            <p className="text-gray-300 max-w-2xl">{creator.bio}</p>
          </div>

          {/* Stats */}
          <div className="flex gap-6 text-sm">
            <div>
              <p className="text-gray-400 mb-1">Followers</p>
              <p className="text-xl font-black text-white">{(creator.followers / 1000).toFixed(0)}K</p>
            </div>
            <div>
              <p className="text-gray-400 mb-1">Total Views</p>
              <p className="text-xl font-black text-blue-400">
                {(creator.totalViews / 1000000).toFixed(1)}M
              </p>
            </div>
            <div>
              <p className="text-gray-400 mb-1">Total Tips</p>
              <p className="text-xl font-black text-yellow-400">
                ${(creator.totalTips / 1000).toFixed(0)}K
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 flex-wrap">
            {isOwnProfile ? (
              <>
                <Button
                  onClick={onEditProfile}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold gap-2"
                >
                  <Edit className="w-4 h-4" />
                  Edit Profile
                </Button>
                <Button
                  variant="outline"
                  className="border-gray-600 text-gray-300 hover:bg-gray-800 gap-2"
                >
                  <Settings className="w-4 h-4" />
                  Settings
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={handleFollow}
                  className={`font-bold gap-2 ${
                    isFollowing
                      ? 'bg-gray-700 hover:bg-gray-600 text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  {isFollowing ? 'Following' : 'Follow'}
                </Button>

                <div className="relative">
                  <Button
                    onClick={() => setShowTipOptions(!showTipOptions)}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold gap-2"
                  >
                    <Gift className="w-4 h-4" />
                    Send Tip
                  </Button>

                  {showTipOptions && (
                    <div className="absolute top-full mt-2 right-0 bg-gray-900 border border-gray-800 rounded-lg shadow-lg z-10">
                      {[5, 10, 25, 50, 100].map((amount) => (
                        <button
                          key={amount}
                          onClick={() => {
                            onTip?.(creator.id, amount);
                            setShowTipOptions(false);
                          }}
                          className="block w-full px-4 py-2 text-left text-white hover:bg-gray-800 first:rounded-t-lg last:rounded-b-lg"
                        >
                          ${amount}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <Button
                  onClick={() => onMessage?.(creator.id)}
                  variant="outline"
                  className="border-gray-600 text-gray-300 hover:bg-gray-800 gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  Message
                </Button>

                <Button
                  variant="outline"
                  className="border-gray-600 text-gray-300 hover:bg-gray-800 gap-2"
                >
                  <Share2 className="w-4 h-4" />
                  Share
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-gray-800 px-4 md:px-0">
        <div className="flex gap-8 overflow-x-auto">
          <button className="px-4 py-3 font-bold text-white border-b-2 border-blue-500 whitespace-nowrap">
            Videos
          </button>
          <button className="px-4 py-3 font-bold text-gray-400 hover:text-gray-300 whitespace-nowrap">
            Posts
          </button>
          <button className="px-4 py-3 font-bold text-gray-400 hover:text-gray-300 whitespace-nowrap">
            Live Streams
          </button>
          {creator.merchandise.length > 0 && (
            <button className="px-4 py-3 font-bold text-gray-400 hover:text-gray-300 whitespace-nowrap flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              Merchandise
            </button>
          )}
        </div>
      </div>

      {/* Merchandise Section - Only visible on creator profile */}
      {creator.merchandise.length > 0 && (
        <div className="px-4 md:px-0">
          <Card className="bg-gray-900 border-gray-800 p-6">
            <h2 className="text-2xl font-black text-white mb-4 flex items-center gap-2">
              <ShoppingBag className="w-6 h-6 text-blue-400" />
              {creator.name}'s Merchandise
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {creator.merchandise.map((product) => (
                <div
                  key={product.id}
                  className="bg-gray-800/50 rounded-lg overflow-hidden hover:border-gray-700 transition-all border border-gray-800"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-32 object-cover"
                  />
                  <div className="p-3">
                    <p className="font-bold text-white mb-1 line-clamp-2">{product.name}</p>
                    <p className="text-lg font-black text-yellow-400 mb-3">${product.price.toFixed(2)}</p>
                    <a
                      href={product.externalLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-3 rounded-lg text-sm flex items-center justify-center gap-1"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Shop Now
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs text-gray-500 mt-4">
              💡 Support {creator.name} by purchasing their merchandise. All proceeds go directly to the creator.
            </p>
          </Card>
        </div>
      )}

      {/* Video Grid Placeholder */}
      <div className="px-4 md:px-0">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="bg-gray-900 border-gray-800 overflow-hidden hover:border-gray-700 transition-all">
              <div className="aspect-video bg-gray-800" />
              <div className="p-3">
                <p className="text-sm text-gray-400">Video {i}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
