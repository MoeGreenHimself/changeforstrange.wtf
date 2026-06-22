import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Share2,
  Copy,
  Check,
  Gift,
  TrendingUp,
  Users,
  DollarSign,
  Trophy,
  Link2,
  QrCode,
} from 'lucide-react';

interface ReferralTier {
  level: number;
  name: string;
  referralsNeeded: number;
  rewardPerReferral: number;
  bonusReward?: number;
  icon: React.ReactNode;
  color: string;
}

interface ReferredUser {
  id: string;
  username: string;
  referralDate: number;
  status: 'pending' | 'active' | 'purchased';
  earnings: number;
}

interface ReferralProgramProps {
  referralCode?: string;
  referralLink?: string;
  totalReferrals?: number;
  totalEarnings?: number;
  referredUsers?: ReferredUser[];
  currentTier?: number;
  onCopyLink?: () => void;
}

const referralTiers: ReferralTier[] = [
  {
    level: 1,
    name: 'Starter',
    referralsNeeded: 0,
    rewardPerReferral: 1,
    icon: <Gift className="w-5 h-5" />,
    color: 'from-blue-500 to-cyan-500',
  },
  {
    level: 2,
    name: 'Influencer',
    referralsNeeded: 5,
    rewardPerReferral: 1.5,
    bonusReward: 5,
    icon: <TrendingUp className="w-5 h-5" />,
    color: 'from-purple-500 to-pink-500',
  },
  {
    level: 3,
    name: 'Ambassador',
    referralsNeeded: 15,
    rewardPerReferral: 2,
    bonusReward: 15,
    icon: <Trophy className="w-5 h-5" />,
    color: 'from-yellow-500 to-orange-500',
  },
  {
    level: 4,
    name: 'Elite',
    referralsNeeded: 50,
    rewardPerReferral: 2.5,
    bonusReward: 50,
    icon: <Crown className="w-5 h-5" />,
    color: 'from-pink-500 to-rose-500',
  },
];

export function ReferralProgram({
  referralCode = 'JACK2024',
  referralLink = 'https://strange.com/ref/JACK2024',
  totalReferrals = 12,
  totalEarnings = 45.5,
  referredUsers = [],
  currentTier = 1,
  onCopyLink,
}: ReferralProgramProps) {
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  // Mock referred users
  const mockReferredUsers: ReferredUser[] = [
    {
      id: '1',
      username: 'NewUser123',
      referralDate: Date.now() - 86400000,
      status: 'active',
      earnings: 15,
    },
    {
      id: '2',
      username: 'CoolViewer',
      referralDate: Date.now() - 172800000,
      status: 'purchased',
      earnings: 12.5,
    },
    {
      id: '3',
      username: 'FreshSupporter',
      referralDate: Date.now() - 259200000,
      status: 'active',
      earnings: 10,
    },
    {
      id: '4',
      username: 'JoinedRecently',
      referralDate: Date.now() - 3600000,
      status: 'pending',
      earnings: 0,
    },
  ];

  const displayReferredUsers = referredUsers.length > 0 ? referredUsers : mockReferredUsers;
  const currentTierData = referralTiers[currentTier - 1];
  const nextTierData = referralTiers[currentTier];

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    if (onCopyLink) {
      onCopyLink();
    }
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-white flex items-center gap-2">
          <Share2 className="w-8 h-8 text-yellow-500" />
          Referral Program
        </h2>
        <p className="text-gray-400 text-sm mt-1">
          Earn CockCoins by inviting friends to join the platform
        </p>
      </div>

      {/* Referral Link Card */}
      <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 p-6">
        <h3 className="text-lg font-bold text-white mb-4">Your Referral Link</h3>

        <div className="space-y-3">
          {/* Link Display */}
          <div className="flex gap-2">
            <input
              type="text"
              value={referralLink}
              readOnly
              className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-300 font-mono text-sm"
            />
            <Button
              onClick={handleCopyLink}
              className="bg-yellow-600 hover:bg-yellow-700 text-black font-bold gap-2"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy
                </>
              )}
            </Button>
          </div>

          {/* Referral Code */}
          <div className="bg-gray-800/50 rounded-lg p-3 text-center">
            <p className="text-xs text-gray-400 mb-1">Your Referral Code</p>
            <p className="text-2xl font-black text-yellow-400">{referralCode}</p>
          </div>

          {/* Share Buttons */}
          <div className="grid grid-cols-4 gap-2">
            {['Twitter', 'Discord', 'Email', 'QR'].map((platform) => (
              <Button
                key={platform}
                onClick={() => platform === 'QR' && setShowQR(!showQR)}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-700 text-sm"
              >
                {platform === 'QR' ? <QrCode className="w-4 h-4" /> : platform}
              </Button>
            ))}
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-blue-500/10 border-blue-500/30 p-6">
          <div className="flex items-start justify-between mb-2">
            <p className="text-gray-400 text-sm font-medium">Total Referrals</p>
            <Users className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-3xl font-bold text-white">{totalReferrals}</p>
          <p className="text-xs text-blue-400 mt-2">
            {nextTierData
              ? `${nextTierData.referralsNeeded - totalReferrals} until ${nextTierData.name}`
              : 'Max tier reached!'}
          </p>
        </Card>

        <Card className="bg-yellow-500/10 border-yellow-500/30 p-6">
          <div className="flex items-start justify-between mb-2">
            <p className="text-gray-400 text-sm font-medium">Total Earnings</p>
            <DollarSign className="w-5 h-5 text-yellow-500" />
          </div>
          <p className="text-3xl font-bold text-white">${totalEarnings.toFixed(2)}</p>
          <p className="text-xs text-yellow-400 mt-2">Available to withdraw</p>
        </Card>

        <Card className="bg-purple-500/10 border-purple-500/30 p-6">
          <div className="flex items-start justify-between mb-2">
            <p className="text-gray-400 text-sm font-medium">Current Tier</p>
            <Trophy className="w-5 h-5 text-purple-500" />
          </div>
          <p className="text-3xl font-bold text-white">{currentTierData.name}</p>
          <p className="text-xs text-purple-400 mt-2">
            ${currentTierData.rewardPerReferral.toFixed(2)} per referral
          </p>
        </Card>
      </div>

      {/* Tier Progress */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-bold text-white mb-4">Tier Progress</h3>

        <div className="space-y-4">
          {referralTiers.map((tier, idx) => {
            const isCurrentTier = idx < currentTier;
            const isNextTier = idx === currentTier;
            const progress = isNextTier
              ? (totalReferrals / tier.referralsNeeded) * 100
              : isCurrentTier
                ? 100
                : 0;

            return (
              <div key={tier.level}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`text-white ${isCurrentTier || isNextTier ? '' : 'opacity-50'}`}>
                      {tier.icon}
                    </div>
                    <div>
                      <p
                        className={`font-bold ${
                          isCurrentTier || isNextTier ? 'text-white' : 'text-gray-500'
                        }`}
                      >
                        {tier.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {tier.referralsNeeded} referrals • ${tier.rewardPerReferral.toFixed(2)}/ref
                      </p>
                    </div>
                  </div>
                  {isCurrentTier && (
                    <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full font-bold">
                      Active
                    </span>
                  )}
                </div>

                <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${tier.color} transition-all duration-300`}
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Referred Users */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-bold text-white mb-4">Your Referrals</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left py-3 px-4 font-bold text-gray-400">User</th>
                <th className="text-left py-3 px-4 font-bold text-gray-400">Date</th>
                <th className="text-center py-3 px-4 font-bold text-gray-400">Status</th>
                <th className="text-right py-3 px-4 font-bold text-gray-400">Earnings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {displayReferredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                        {user.username.charAt(0)}
                      </div>
                      <span className="text-white font-medium">{user.username}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-400">{formatDate(user.referralDate)}</td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-bold ${
                        user.status === 'active'
                          ? 'bg-green-500/20 text-green-400'
                          : user.status === 'purchased'
                            ? 'bg-blue-500/20 text-blue-400'
                            : 'bg-gray-700/50 text-gray-400'
                      }`}
                    >
                      {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-yellow-400">
                    ${user.earnings.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Withdrawal */}
      <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white mb-1">Ready to Withdraw?</h3>
            <p className="text-gray-400 text-sm">
              You have ${totalEarnings.toFixed(2)} available to withdraw
            </p>
          </div>
          <Button className="bg-green-600 hover:bg-green-700 text-white font-bold">
            Withdraw Earnings
          </Button>
        </div>
      </Card>
    </div>
  );
}

function Crown({ className }: { className: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}
