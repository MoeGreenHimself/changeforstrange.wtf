import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Sparkles,
  Zap,
  DollarSign,
  Image,
  FileText,
  Crown,
  ArrowRight,
  Check,
  X,
} from 'lucide-react';

interface NFTMintingOption {
  type: 'cockcoins' | 'eth';
  name: string;
  description: string;
  price: string;
  currency: string;
  supply: string;
  features: string[];
  icon: React.ReactNode;
  recommended?: boolean;
}

interface NFTMintingOptionProps {
  contentId?: string;
  contentTitle?: string;
  contentImage?: string;
  onMintClick?: (type: 'cockcoins' | 'eth') => void;
  onSkip?: () => void;
}

const mintingOptions: NFTMintingOption[] = [
  {
    type: 'cockcoins',
    name: 'Limited Edition Series',
    description: 'Mint multiple copies of your content as collectible NFTs',
    price: 'Custom',
    currency: 'CockCoins',
    supply: '10-1000 copies',
    features: [
      'Set custom supply (10-1000)',
      'Collectors can trade on marketplace',
      'Earn royalties on secondary sales',
      'Bulk minting discount',
      'Community engagement boost',
    ],
    icon: <Zap className="w-8 h-8 text-yellow-400" />,
  },
  {
    type: 'eth',
    name: '1-of-1 Exclusive NFT',
    description: 'Mint a unique, one-of-a-kind NFT on Ethereum blockchain',
    price: 'Custom',
    currency: 'ETH',
    supply: '1 unique copy',
    features: [
      'True one-of-a-kind digital asset',
      'Ethereum blockchain security',
      'Highest collector value',
      'Permanent ownership record',
      'Premium marketplace exposure',
      'Lifetime royalties on resales',
    ],
    icon: <Crown className="w-8 h-8 text-purple-400" />,
    recommended: true,
  },
];

export function NFTMintingOption({
  contentId = 'content-123',
  contentTitle = 'My Exclusive Content',
  contentImage,
  onMintClick,
  onSkip,
}: NFTMintingOptionProps) {
  const [selectedOption, setSelectedOption] = useState<'cockcoins' | 'eth' | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-black text-white flex items-center justify-center gap-2">
          <Sparkles className="w-8 h-8 text-purple-400" />
          Mint Your Content as NFT
        </h2>
        <p className="text-gray-400 text-lg">
          Turn your creation into a collectible digital asset (optional)
        </p>
      </div>

      {/* Content Preview */}
      {contentImage && (
        <Card className="bg-gray-900 border-gray-800 p-6">
          <div className="flex gap-6 items-center">
            <div className="w-32 h-32 rounded-lg bg-gray-800 overflow-hidden flex-shrink-0">
              <img
                src={contentImage}
                alt={contentTitle}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <p className="text-sm text-gray-400 mb-1">Content to Mint</p>
              <p className="text-2xl font-bold text-white mb-3">{contentTitle}</p>
              <p className="text-gray-400 text-sm">
                Choose how you want to monetize this content as an NFT
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Minting Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {mintingOptions.map((option) => (
          <Card
            key={option.type}
            className={`p-6 cursor-pointer transition-all border-2 ${
              selectedOption === option.type
                ? 'bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500'
                : 'bg-gray-900 border-gray-800 hover:border-gray-700'
            } ${option.recommended ? 'ring-2 ring-yellow-400/50' : ''}`}
            onClick={() => setSelectedOption(option.type)}
          >
            {option.recommended && (
              <div className="mb-4 inline-block px-3 py-1 bg-yellow-500/20 border border-yellow-500/50 rounded-full">
                <p className="text-xs font-bold text-yellow-400">Recommended</p>
              </div>
            )}

            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  {option.icon}
                  <p className="text-xl font-bold text-white">{option.name}</p>
                </div>
                <p className="text-sm text-gray-400">{option.description}</p>
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-gray-800/50 rounded-lg p-4 mb-4">
              <p className="text-xs text-gray-400 mb-1">Pricing</p>
              <p className="text-2xl font-black text-white mb-1">{option.price}</p>
              <p className="text-sm font-bold text-purple-400">{option.currency}</p>
            </div>

            {/* Supply */}
            <div className="bg-gray-800/50 rounded-lg p-4 mb-4">
              <p className="text-xs text-gray-400 mb-1">Supply</p>
              <p className="text-lg font-bold text-white">{option.supply}</p>
            </div>

            {/* Features */}
            <div className="space-y-2 mb-4">
              {option.features.slice(0, 3).map((feature, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-300">{feature}</p>
                </div>
              ))}
              {option.features.length > 3 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowDetails(true);
                  }}
                  className="text-sm text-purple-400 hover:text-purple-300 font-bold"
                >
                  +{option.features.length - 3} more features
                </button>
              )}
            </div>

            {/* Selection Indicator */}
            {selectedOption === option.type && (
              <div className="flex items-center justify-center gap-2 text-purple-400 font-bold">
                <Check className="w-5 h-5" />
                Selected
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Details Modal */}
      {showDetails && selectedOption && (
        <Card className="bg-gray-900 border-gray-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white">
              {mintingOptions.find((o) => o.type === selectedOption)?.name} - All Features
            </h3>
            <button
              onClick={() => setShowDetails(false)}
              className="text-gray-400 hover:text-gray-300"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="space-y-2">
            {mintingOptions
              .find((o) => o.type === selectedOption)
              ?.features.map((feature, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <p className="text-gray-300">{feature}</p>
                </div>
              ))}
          </div>
        </Card>
      )}

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/30 p-4">
          <p className="text-sm font-bold text-yellow-300 mb-2">CockCoins Option</p>
          <p className="text-sm text-gray-300">
            Perfect for building community engagement and creating collectible series. Fans can trade
            on the STRANGE marketplace.
          </p>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30 p-4">
          <p className="text-sm font-bold text-purple-300 mb-2">ETH Option</p>
          <p className="text-sm text-gray-300">
            Ideal for premium 1-of-1 content. Ethereum blockchain ensures permanent ownership and
            maximum collector value.
          </p>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          onClick={() => onMintClick?.(selectedOption || 'cockcoins')}
          disabled={!selectedOption}
          className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Sparkles className="w-5 h-5" />
          {selectedOption ? `Mint as ${selectedOption.toUpperCase()}` : 'Select an Option'}
          <ArrowRight className="w-5 h-5" />
        </Button>

        <Button
          onClick={onSkip}
          variant="outline"
          className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800 font-bold py-3"
        >
          Skip for Now
        </Button>
      </div>

      {/* FAQ */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-bold text-white mb-4">NFT Minting FAQ</h3>
        <div className="space-y-4">
          <div>
            <p className="font-bold text-white mb-2">Is NFT minting required?</p>
            <p className="text-sm text-gray-400">
              No, it's completely optional. You can skip this and continue earning through ads, tips,
              and subscriptions.
            </p>
          </div>

          <div>
            <p className="font-bold text-white mb-2">What's the difference between CockCoins and ETH?</p>
            <p className="text-sm text-gray-400">
              CockCoins NFTs are on our platform and great for community engagement. ETH NFTs are on
              the Ethereum blockchain, offering permanent ownership and higher collector value.
            </p>
          </div>

          <div>
            <p className="font-bold text-white mb-2">Do I earn royalties?</p>
            <p className="text-sm text-gray-400">
              Yes! You earn a percentage of every secondary sale of your NFT, forever. This is set at
              10% by default but can be customized.
            </p>
          </div>

          <div>
            <p className="font-bold text-white mb-2">Can I mint the same content multiple times?</p>
            <p className="text-sm text-gray-400">
              You can mint as CockCoins (multiple copies) or as ETH (1-of-1). Choose based on your
              strategy.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
