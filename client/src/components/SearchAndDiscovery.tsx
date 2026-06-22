import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Search,
  Flame,
  TrendingUp,
  Heart,
  Eye,
  Users,
  Filter,
  Grid,
  List,
  Star,
  Send,
  Zap,
} from 'lucide-react';

interface Creator {
  id: string;
  name: string;
  image: string;
  followers: number;
  totalTips: number;
  views: number;
  engagement: number;
  category: string;
  isLive: boolean;
  tipsThisWeek: number;
  rank: number;
}

interface Content {
  id: string;
  title: string;
  creator: string;
  creatorImage: string;
  thumbnail: string;
  views: number;
  tips: number;
  category: string;
  duration: string;
  rating: number;
}

const mockCreators: Creator[] = [
  {
    id: '1',
    name: 'Luna Starlight',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
    followers: 450000,
    totalTips: 125000,
    views: 15000000,
    engagement: 8.5,
    category: 'Music',
    isLive: true,
    tipsThisWeek: 8500,
    rank: 1,
  },
  {
    id: '2',
    name: 'Alex Nova',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
    followers: 125000,
    totalTips: 45000,
    views: 5000000,
    engagement: 6.2,
    category: 'Gaming',
    isLive: false,
    tipsThisWeek: 3200,
    rank: 2,
  },
  {
    id: '3',
    name: 'Jordan Vibe',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jordan',
    followers: 45000,
    totalTips: 18000,
    views: 2000000,
    engagement: 5.8,
    category: 'Comedy',
    isLive: true,
    tipsThisWeek: 2100,
    rank: 3,
  },
];

const mockContent: Content[] = [
  {
    id: '1',
    title: 'Epic Live Performance',
    creator: 'Luna Starlight',
    creatorImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
    thumbnail: 'https://via.placeholder.com/300x170?text=Performance',
    views: 125000,
    tips: 8500,
    category: 'Music',
    duration: '2:45:30',
    rating: 4.9,
  },
  {
    id: '2',
    title: 'Gaming Marathon',
    creator: 'Alex Nova',
    creatorImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
    thumbnail: 'https://via.placeholder.com/300x170?text=Gaming',
    views: 85000,
    tips: 5200,
    category: 'Gaming',
    duration: '4:20:15',
    rating: 4.7,
  },
];

const categories = [
  'All',
  'Music',
  'Gaming',
  'Comedy',
  'Dance',
  'Art',
  'Fitness',
  'Education',
  'Lifestyle',
  'Sports',
];

interface SearchAndDiscoveryProps {
  onTipCreator?: (creatorId: string, amount: number) => void;
  onViewContent?: (contentId: string) => void;
}

export function SearchAndDiscovery({
  onTipCreator,
  onViewContent,
}: SearchAndDiscoveryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState<'trending' | 'tips' | 'followers' | 'engagement'>(
    'trending'
  );
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterLive, setFilterLive] = useState(false);

  const filteredCreators = mockCreators.filter((creator) => {
    const matchesSearch = creator.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || creator.category === selectedCategory;
    const matchesLive = !filterLive || creator.isLive;
    return matchesSearch && matchesCategory && matchesLive;
  });

  const sortedCreators = [...filteredCreators].sort((a, b) => {
    switch (sortBy) {
      case 'tips':
        return b.tipsThisWeek - a.tipsThisWeek;
      case 'followers':
        return b.followers - a.followers;
      case 'engagement':
        return b.engagement - a.engagement;
      case 'trending':
      default:
        return b.views - a.views;
    }
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-4xl font-black text-white flex items-center gap-3">
          <Search className="w-10 h-10 text-blue-400" />
          Discover Creators
        </h1>
        <p className="text-gray-400 text-lg">
          Find trending creators, top earners, and emerging talent
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-4 w-6 h-6 text-gray-500" />
        <input
          type="text"
          placeholder="Search creators or content..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-14 pr-4 py-4 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none text-lg"
        />
      </div>

      {/* Filters & Controls */}
      <div className="space-y-4">
        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full font-bold text-sm whitespace-nowrap transition-all ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex gap-2">
            <button
              onClick={() => setFilterLive(!filterLive)}
              className={`px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 transition-all ${
                filterLive
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              <Zap className="w-4 h-4" />
              Live Only
            </button>
          </div>

          <div className="flex gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white font-bold text-sm"
            >
              <option value="trending">Trending</option>
              <option value="tips">Top Tips</option>
              <option value="followers">Most Followers</option>
              <option value="engagement">Engagement</option>
            </select>

            <div className="flex gap-1 bg-gray-800 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded transition-all ${
                  viewMode === 'grid'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded transition-all ${
                  viewMode === 'list'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tip Leaderboard */}
      <Card className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-500/30 p-6">
        <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
          <Flame className="w-6 h-6 text-orange-400" />
          This Week's Top Tipped Creators
        </h3>
        <div className="space-y-2">
          {mockCreators.slice(0, 3).map((creator, idx) => (
            <div key={creator.id} className="flex items-center justify-between bg-gray-800/50 rounded-lg p-3">
              <div className="flex items-center gap-3">
                <div className="text-2xl font-black text-yellow-400 w-8 text-center">
                  #{idx + 1}
                </div>
                <img
                  src={creator.image}
                  alt={creator.name}
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <p className="font-bold text-white">{creator.name}</p>
                  <p className="text-xs text-gray-400">{creator.followers.toLocaleString()} followers</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-black text-yellow-400">${creator.tipsThisWeek.toLocaleString()}</p>
                <p className="text-xs text-gray-400">in tips</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Creators Grid/List */}
      <div>
        <h2 className="text-2xl font-black text-white mb-4">Featured Creators</h2>

        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedCreators.map((creator) => (
              <Card
                key={creator.id}
                className="bg-gray-900 border-gray-800 overflow-hidden hover:border-gray-700 transition-all"
              >
                <div className="relative pb-full">
                  <img
                    src={`https://via.placeholder.com/300x170?text=${creator.name}`}
                    alt={creator.name}
                    className="w-full h-40 object-cover"
                  />
                  {creator.isLive && (
                    <div className="absolute top-2 right-2 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                      <Zap className="w-3 h-3" />
                      LIVE
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex items-start gap-3 mb-3">
                    <img
                      src={creator.image}
                      alt={creator.name}
                      className="w-12 h-12 rounded-full border-2 border-gray-700"
                    />
                    <div className="flex-1">
                      <p className="font-bold text-white">{creator.name}</p>
                      <p className="text-xs text-gray-400">{creator.category}</p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Followers</p>
                      <p className="font-bold text-white text-sm">
                        {(creator.followers / 1000).toFixed(0)}K
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Tips</p>
                      <p className="font-bold text-yellow-400 text-sm">
                        ${(creator.tipsThisWeek / 1000).toFixed(1)}K
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Engagement</p>
                      <p className="font-bold text-blue-400 text-sm">{creator.engagement}%</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm">
                      Follow
                    </Button>
                    <Button
                      onClick={() => onTipCreator?.(creator.id, 10)}
                      className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white font-bold text-sm gap-1"
                    >
                      <Heart className="w-4 h-4" />
                      Tip
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {sortedCreators.map((creator) => (
              <Card key={creator.id} className="bg-gray-900 border-gray-800 p-4 hover:border-gray-700 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <img
                      src={creator.image}
                      alt={creator.name}
                      className="w-16 h-16 rounded-full border-2 border-gray-700"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-bold text-white">{creator.name}</p>
                        {creator.isLive && (
                          <span className="text-xs bg-red-600 text-white px-2 py-0.5 rounded-full font-bold">
                            LIVE
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-400 mb-2">{creator.category}</p>
                      <div className="flex gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {(creator.followers / 1000).toFixed(0)}K followers
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {(creator.views / 1000000).toFixed(1)}M views
                        </span>
                        <span className="flex items-center gap-1">
                          <Heart className="w-3 h-3 text-yellow-400" />
                          ${(creator.tipsThisWeek / 1000).toFixed(1)}K tips
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm">
                      Follow
                    </Button>
                    <Button
                      onClick={() => onTipCreator?.(creator.id, 10)}
                      className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold text-sm gap-1"
                    >
                      <Heart className="w-4 h-4" />
                      Tip
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Trending Content */}
      <div>
        <h2 className="text-2xl font-black text-white mb-4 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-green-400" />
          Trending Now
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mockContent.map((content) => (
            <Card
              key={content.id}
              className="bg-gray-900 border-gray-800 overflow-hidden hover:border-gray-700 transition-all cursor-pointer"
              onClick={() => onViewContent?.(content.id)}
            >
              <div className="relative">
                <img
                  src={content.thumbnail}
                  alt={content.title}
                  className="w-full h-40 object-cover"
                />
                <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-xs font-bold">
                  {content.duration}
                </div>
              </div>

              <div className="p-4">
                <p className="font-bold text-white mb-2 line-clamp-2">{content.title}</p>

                <div className="flex items-center gap-2 mb-3">
                  <img
                    src={content.creatorImage}
                    alt={content.creator}
                    className="w-8 h-8 rounded-full"
                  />
                  <p className="text-sm text-gray-400">{content.creator}</p>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-400 mb-3">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    {(content.views / 1000).toFixed(0)}K views
                  </span>
                  <span className="flex items-center gap-1 text-yellow-400">
                    <Heart className="w-3 h-3" />
                    ${(content.tips / 1000).toFixed(1)}K tips
                  </span>
                  <span className="flex items-center gap-1 text-yellow-400">
                    <Star className="w-3 h-3" />
                    {content.rating}
                  </span>
                </div>

                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm gap-1">
                  <Send className="w-4 h-4" />
                  Watch & Tip
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
