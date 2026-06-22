import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  CheckCircle,
  Clock,
  AlertCircle,
  Star,
  TrendingUp,
  Users,
  Eye,
  Heart,
  Award,
  Lock,
  Unlock,
  FileText,
  Upload,
  Send,
} from 'lucide-react';

interface VerificationTier {
  level: 'bronze' | 'silver' | 'gold';
  badge: string;
  name: string;
  requirements: {
    minFollowers: number;
    minViews: number;
    minEngagement: number;
    minAccountAge: number; // days
  };
  benefits: string[];
  color: string;
}

interface CreatorVerificationProps {
  creatorId?: string;
  creatorName?: string;
  currentStats?: {
    followers: number;
    views: number;
    engagement: number;
    accountAge: number;
  };
  verificationStatus?: 'unverified' | 'pending' | 'verified' | 'rejected';
  verificationTier?: 'bronze' | 'silver' | 'gold';
  onSubmitVerification?: (tier: string) => void;
}

const verificationTiers: VerificationTier[] = [
  {
    level: 'bronze',
    badge: '🥉',
    name: 'Bronze Creator',
    requirements: {
      minFollowers: 1000,
      minViews: 50000,
      minEngagement: 2,
      minAccountAge: 30,
    },
    benefits: [
      'Verification badge on profile',
      'Creator analytics dashboard',
      'Priority support',
      'Early access to new features',
    ],
    color: 'from-amber-700 to-yellow-600',
  },
  {
    level: 'silver',
    badge: '🥈',
    name: 'Silver Creator',
    requirements: {
      minFollowers: 10000,
      minViews: 500000,
      minEngagement: 5,
      minAccountAge: 60,
    },
    benefits: [
      'All Bronze benefits',
      'Featured on creator spotlight',
      'Custom creator page',
      'Advanced monetization tools',
      'Dedicated account manager',
    ],
    color: 'from-gray-400 to-slate-500',
  },
  {
    level: 'gold',
    badge: '🥇',
    name: 'Gold Creator',
    requirements: {
      minFollowers: 50000,
      minViews: 5000000,
      minEngagement: 8,
      minAccountAge: 180,
    },
    benefits: [
      'All Silver benefits',
      'Premium creator badge',
      'Direct platform support hotline',
      'Revenue share optimization',
      'Exclusive creator events',
      'Co-marketing opportunities',
    ],
    color: 'from-yellow-400 to-yellow-600',
  },
];

export function CreatorVerification({
  creatorId = 'creator-001',
  creatorName = 'Your Channel',
  currentStats = {
    followers: 15000,
    views: 1200000,
    engagement: 6.5,
    accountAge: 120,
  },
  verificationStatus = 'unverified',
  verificationTier,
  onSubmitVerification,
}: CreatorVerificationProps) {
  const [selectedTier, setSelectedTier] = useState<'bronze' | 'silver' | 'gold' | null>(null);
  const [showVerificationForm, setShowVerificationForm] = useState(false);
  const [formData, setFormData] = useState({
    businessName: '',
    businessEmail: '',
    taxId: '',
    bankAccount: '',
    documents: [] as string[],
  });

  const checkRequirementMet = (requirement: keyof VerificationTier['requirements'], value: number) => {
    if (!selectedTier) return false;
    const tier = verificationTiers.find((t) => t.level === selectedTier);
    if (!tier) return false;
    return currentStats[requirement as keyof typeof currentStats] >= tier.requirements[requirement];
  };

  const getEligibleTiers = () => {
    return verificationTiers.filter((tier) => {
      const req = tier.requirements;
      return (
        currentStats.followers >= req.minFollowers &&
        currentStats.views >= req.minViews &&
        currentStats.engagement >= req.minEngagement &&
        currentStats.accountAge >= req.minAccountAge
      );
    });
  };

  const eligibleTiers = getEligibleTiers();
  const highestEligibleTier = eligibleTiers[eligibleTiers.length - 1];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-white flex items-center gap-2">
          <Award className="w-8 h-8 text-yellow-500" />
          Creator Verification
        </h2>
        <p className="text-gray-400 text-sm mt-1">Get verified and unlock exclusive creator benefits</p>
      </div>

      {/* Current Status */}
      <Card
        className={`p-6 border-2 ${
          verificationStatus === 'verified'
            ? 'bg-green-500/10 border-green-500/30'
            : verificationStatus === 'pending'
              ? 'bg-blue-500/10 border-blue-500/30'
              : 'bg-gray-800/50 border-gray-700'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {verificationStatus === 'verified' ? (
              <CheckCircle className="w-8 h-8 text-green-400" />
            ) : verificationStatus === 'pending' ? (
              <Clock className="w-8 h-8 text-blue-400" />
            ) : (
              <AlertCircle className="w-8 h-8 text-gray-400" />
            )}
            <div>
              <p className="text-gray-400 text-sm">Verification Status</p>
              <p className="text-xl font-bold text-white capitalize">{verificationStatus}</p>
              {verificationTier && (
                <p className="text-sm text-yellow-400 mt-1">
                  Tier: {verificationTiers.find((t) => t.level === verificationTier)?.name}
                </p>
              )}
            </div>
          </div>

          {verificationStatus === 'unverified' && (
            <Button
              onClick={() => setShowVerificationForm(true)}
              className="bg-yellow-600 hover:bg-yellow-700 text-black font-bold"
            >
              Apply for Verification
            </Button>
          )}
        </div>
      </Card>

      {/* Current Stats */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-bold text-white mb-4">Your Stats</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-800/50 rounded-lg p-4">
            <p className="text-xs text-gray-400 mb-1">Followers</p>
            <p className="text-2xl font-bold text-white">{(currentStats.followers / 1000).toFixed(0)}K</p>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4">
            <p className="text-xs text-gray-400 mb-1">Total Views</p>
            <p className="text-2xl font-bold text-white">
              {(currentStats.views / 1000000).toFixed(1)}M
            </p>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4">
            <p className="text-xs text-gray-400 mb-1">Engagement Rate</p>
            <p className="text-2xl font-bold text-yellow-400">{currentStats.engagement.toFixed(1)}%</p>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4">
            <p className="text-xs text-gray-400 mb-1">Account Age</p>
            <p className="text-2xl font-bold text-white">{currentStats.accountAge} days</p>
          </div>
        </div>
      </Card>

      {/* Verification Tiers */}
      <div>
        <h3 className="text-lg font-bold text-white mb-4">Verification Tiers</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {verificationTiers.map((tier) => {
            const isEligible = eligibleTiers.some((t) => t.level === tier.level);
            const isHighest = highestEligibleTier?.level === tier.level;

            return (
              <button
                key={tier.level}
                onClick={() => isEligible && setSelectedTier(tier.level)}
                className="text-left"
              >
                <Card
                  className={`bg-gradient-to-br ${tier.color} p-6 relative overflow-hidden transition-all ${
                    isEligible ? 'hover:scale-105 cursor-pointer' : 'opacity-50'
                  } ${selectedTier === tier.level ? 'ring-2 ring-white' : ''}`}
                >
                  <div className="absolute inset-0 bg-black/20" />
                  <div className="relative">
                    {/* Badge */}
                    <p className="text-4xl mb-2">{tier.badge}</p>

                    {/* Name */}
                    <h4 className="text-xl font-bold text-white mb-2">{tier.name}</h4>

                    {/* Status */}
                    <div className="mb-4">
                      {isEligible ? (
                        <span className="text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded-full font-bold">
                          ✓ Eligible
                        </span>
                      ) : (
                        <span className="text-xs bg-gray-700/50 text-gray-300 px-2 py-1 rounded-full font-bold">
                          Locked
                        </span>
                      )}
                    </div>

                    {/* Requirements */}
                    <div className="space-y-2 mb-4">
                      <p className="text-xs font-bold text-white/80 mb-2">Requirements:</p>
                      <RequirementCheck
                        label="Followers"
                        current={currentStats.followers}
                        required={tier.requirements.minFollowers}
                        format={(v) => `${(v / 1000).toFixed(0)}K`}
                      />
                      <RequirementCheck
                        label="Views"
                        current={currentStats.views}
                        required={tier.requirements.minViews}
                        format={(v) => `${(v / 1000000).toFixed(1)}M`}
                      />
                      <RequirementCheck
                        label="Engagement"
                        current={currentStats.engagement}
                        required={tier.requirements.minEngagement}
                        format={(v) => `${v.toFixed(1)}%`}
                      />
                      <RequirementCheck
                        label="Account Age"
                        current={currentStats.accountAge}
                        required={tier.requirements.minAccountAge}
                        format={(v) => `${v} days`}
                      />
                    </div>

                    {/* Benefits */}
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-white/80 mb-2">Benefits:</p>
                      {tier.benefits.slice(0, 2).map((benefit, idx) => (
                        <p key={idx} className="text-xs text-white/70">
                          ✓ {benefit}
                        </p>
                      ))}
                      {tier.benefits.length > 2 && (
                        <p className="text-xs text-white/50 mt-1">
                          +{tier.benefits.length - 2} more benefits
                        </p>
                      )}
                    </div>
                  </div>
                </Card>
              </button>
            );
          })}
        </div>
      </div>

      {/* Verification Form */}
      {showVerificationForm && selectedTier && (
        <Card className="bg-gray-900 border-gray-800 p-6">
          <h3 className="text-xl font-bold text-white mb-4">Verification Application</h3>

          <div className="space-y-4">
            {/* Business Info */}
            <div>
              <label className="block text-sm font-bold text-white mb-2">Business Name</label>
              <input
                type="text"
                value={formData.businessName}
                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                placeholder="Your business or creator name"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-white mb-2">Business Email</label>
              <input
                type="email"
                value={formData.businessEmail}
                onChange={(e) => setFormData({ ...formData, businessEmail: e.target.value })}
                placeholder="business@example.com"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500"
              />
            </div>

            {/* Tax ID */}
            <div>
              <label className="block text-sm font-bold text-white mb-2">Tax ID / SSN</label>
              <input
                type="password"
                value={formData.taxId}
                onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                placeholder="••••••••"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500"
              />
            </div>

            {/* Bank Account */}
            <div>
              <label className="block text-sm font-bold text-white mb-2">Bank Account (for payouts)</label>
              <input
                type="password"
                value={formData.bankAccount}
                onChange={(e) => setFormData({ ...formData, bankAccount: e.target.value })}
                placeholder="••••••••"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500"
              />
            </div>

            {/* Document Upload */}
            <div>
              <label className="block text-sm font-bold text-white mb-2 flex items-center gap-2">
                <Upload className="w-4 h-4" />
                Supporting Documents
              </label>
              <p className="text-xs text-gray-400 mb-2">
                Upload government ID, business license, or other verification documents
              </p>
              <div className="border-2 border-dashed border-gray-700 rounded-lg p-6 text-center hover:border-yellow-500 transition-colors cursor-pointer">
                <FileText className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                <p className="text-sm text-gray-400">Click to upload or drag and drop</p>
              </div>
            </div>

            {/* Agreement */}
            <div className="bg-gray-800/50 rounded-lg p-4">
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" className="mt-1" />
                <span className="text-xs text-gray-300">
                  I confirm that the information provided is accurate and complete. I understand that false
                  information may result in account suspension.
                </span>
              </label>
            </div>

            {/* Buttons */}
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  if (onSubmitVerification) {
                    onSubmitVerification(selectedTier);
                  }
                  setShowVerificationForm(false);
                }}
                className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-black font-bold gap-2"
              >
                <Send className="w-4 h-4" />
                Submit Application
              </Button>
              <Button
                onClick={() => setShowVerificationForm(false)}
                variant="outline"
                className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Tier Details */}
      {selectedTier && (
        <Card className="bg-gray-900 border-gray-800 p-6">
          {verificationTiers
            .filter((t) => t.level === selectedTier)
            .map((tier) => (
              <div key={tier.level} className="space-y-4">
                <h4 className="text-xl font-bold text-white">{tier.name} Benefits</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {tier.benefits.map((benefit, idx) => (
                    <div key={idx} className="flex items-start gap-2 bg-gray-800/50 p-3 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-gray-300">{benefit}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </Card>
      )}
    </div>
  );
}

function RequirementCheck({
  label,
  current,
  required,
  format,
}: {
  label: string;
  current: number;
  required: number;
  format: (v: number) => string;
}) {
  const met = current >= required;
  return (
    <div className="flex items-center justify-between text-xs">
      <span className={met ? 'text-green-300' : 'text-gray-400'}>{label}</span>
      <span className={met ? 'text-green-400 font-bold' : 'text-gray-500'}>
        {format(current)} / {format(required)}
      </span>
    </div>
  );
}
