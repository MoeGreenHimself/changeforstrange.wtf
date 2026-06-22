import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  Flag,
  User,
  MessageSquare,
  Clock,
  TrendingDown,
  BarChart3,
  Filter,
} from 'lucide-react';

interface FlaggedContent {
  id: string;
  contentType: 'video' | 'comment' | 'stream' | 'image';
  creatorName: string;
  creatorImage: string;
  title: string;
  flagReason: string;
  flagCount: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  flaggedDate: number;
  status: 'pending' | 'reviewed' | 'approved' | 'removed';
  thumbnail?: string;
}

interface CreatorCompliance {
  id: string;
  creatorName: string;
  creatorImage: string;
  followers: number;
  violations: number;
  warnings: number;
  status: 'compliant' | 'warning' | 'suspended';
  lastViolation?: number;
  complianceScore: number;
}

const flaggedContents: FlaggedContent[] = [
  {
    id: '1',
    contentType: 'stream',
    creatorName: 'StreamMaster99',
    creatorImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=StreamMaster',
    title: 'Late Night Stream - Explicit Content',
    flagReason: 'Explicit language and content',
    flagCount: 12,
    severity: 'high',
    flaggedDate: Date.now() - 3600000,
    status: 'pending',
  },
  {
    id: '2',
    contentType: 'comment',
    creatorName: 'TrollUser42',
    creatorImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Troll',
    title: 'Hateful comment on Luna Starlight video',
    flagReason: 'Hate speech and harassment',
    flagCount: 8,
    severity: 'critical',
    flaggedDate: Date.now() - 7200000,
    status: 'pending',
  },
  {
    id: '3',
    contentType: 'video',
    creatorName: 'ContentCreator88',
    creatorImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Content',
    title: 'Unboxing Video - Potentially Misleading',
    flagReason: 'Misleading advertising/sponsored content',
    flagCount: 5,
    severity: 'medium',
    flaggedDate: Date.now() - 86400000,
    status: 'reviewed',
  },
];

const creatorCompliance: CreatorCompliance[] = [
  {
    id: '1',
    creatorName: 'StreamMaster99',
    creatorImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=StreamMaster',
    followers: 125000,
    violations: 3,
    warnings: 2,
    status: 'warning',
    lastViolation: Date.now() - 86400000,
    complianceScore: 65,
  },
  {
    id: '2',
    creatorName: 'Luna Starlight',
    creatorImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
    followers: 450000,
    violations: 0,
    warnings: 0,
    status: 'compliant',
    complianceScore: 100,
  },
  {
    id: '3',
    creatorName: 'TrollUser42',
    creatorImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Troll',
    followers: 8000,
    violations: 5,
    warnings: 3,
    status: 'suspended',
    lastViolation: Date.now() - 3600000,
    complianceScore: 20,
  },
];

interface ModerationDashboardProps {
  flaggedContent?: FlaggedContent[];
  creatorCompliance?: CreatorCompliance[];
  onApproveContent?: (contentId: string) => void;
  onRemoveContent?: (contentId: string) => void;
  onWarnCreator?: (creatorId: string) => void;
  onSuspendCreator?: (creatorId: string) => void;
}

export function ModerationDashboard({
  flaggedContent = [],
  creatorCompliance: complianceData = [],
  onApproveContent,
  onRemoveContent,
  onWarnCreator,
  onSuspendCreator,
}: ModerationDashboardProps) {
  const [selectedTab, setSelectedTab] = useState<'flagged' | 'creators' | 'analytics'>(
    'flagged'
  );
  const [selectedSeverity, setSelectedSeverity] = useState<'all' | 'critical' | 'high' | 'medium' | 'low'>('all');

  const displayFlaggedContent = flaggedContent.length > 0 ? flaggedContent : flaggedContents;
  const displayCompliance = complianceData.length > 0 ? complianceData : creatorCompliance;

  const filteredContent = displayFlaggedContent.filter((content) => {
    if (selectedSeverity === 'all') return true;
    return content.severity === selectedSeverity;
  });

  const pendingCount = displayFlaggedContent.filter((c) => c.status === 'pending').length;
  const criticalCount = displayFlaggedContent.filter((c) => c.severity === 'critical').length;
  const suspendedCount = displayCompliance.filter((c) => c.status === 'suspended').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-black text-white flex items-center gap-2 mb-2">
          <Shield className="w-8 h-8 text-red-400" />
          Moderation Dashboard
        </h2>
        <p className="text-gray-400">Manage community safety and creator compliance</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-red-500/20 to-orange-500/20 border-red-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Pending Review</p>
          <p className="text-3xl font-black text-red-400">{pendingCount}</p>
          <p className="text-xs text-red-300 mt-2">Requires action</p>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500/20 to-yellow-500/20 border-orange-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Critical Flags</p>
          <p className="text-3xl font-black text-orange-400">{criticalCount}</p>
          <p className="text-xs text-orange-300 mt-2">High priority</p>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-500/20 to-amber-500/20 border-yellow-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Creators on Warning</p>
          <p className="text-3xl font-black text-yellow-400">
            {displayCompliance.filter((c) => c.status === 'warning').length}
          </p>
          <p className="text-xs text-yellow-300 mt-2">Need monitoring</p>
        </Card>

        <Card className="bg-gradient-to-br from-red-500/20 to-pink-500/20 border-red-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Suspended Creators</p>
          <p className="text-3xl font-black text-pink-400">{suspendedCount}</p>
          <p className="text-xs text-pink-300 mt-2">Account restricted</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-800">
        {(['flagged', 'creators', 'analytics'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setSelectedTab(tab)}
            className={`px-4 py-3 font-bold border-b-2 transition-colors ${
              selectedTab === tab
                ? 'border-red-500 text-red-400'
                : 'border-transparent text-gray-400 hover:text-gray-300'
            }`}
          >
            {tab === 'flagged' && `Flagged Content (${pendingCount})`}
            {tab === 'creators' && 'Creator Compliance'}
            {tab === 'analytics' && 'Analytics'}
          </button>
        ))}
      </div>

      {/* Flagged Content Tab */}
      {selectedTab === 'flagged' && (
        <div className="space-y-4">
          {/* Filter */}
          <div className="flex gap-2">
            {(['all', 'critical', 'high', 'medium', 'low'] as const).map((severity) => (
              <button
                key={severity}
                onClick={() => setSelectedSeverity(severity)}
                className={`px-3 py-2 rounded-lg font-bold text-sm transition-all ${
                  selectedSeverity === severity
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {severity.charAt(0).toUpperCase() + severity.slice(1)}
              </button>
            ))}
          </div>

          {/* Content List */}
          {filteredContent.length === 0 ? (
            <Card className="bg-gray-900 border-gray-800 p-8 text-center">
              <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
              <p className="text-gray-400">No flagged content in this category</p>
            </Card>
          ) : (
            filteredContent.map((content) => (
              <Card key={content.id} className="bg-gray-900 border-gray-800 p-6">
                <div className="flex gap-4 mb-4">
                  {content.thumbnail && (
                    <img
                      src={content.thumbnail}
                      alt={content.title}
                      className="w-24 h-24 rounded-lg object-cover"
                    />
                  )}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`text-xs px-2 py-1 rounded-full font-bold ${
                              content.severity === 'critical'
                                ? 'bg-red-500/20 text-red-400'
                                : content.severity === 'high'
                                  ? 'bg-orange-500/20 text-orange-400'
                                  : content.severity === 'medium'
                                    ? 'bg-yellow-500/20 text-yellow-400'
                                    : 'bg-blue-500/20 text-blue-400'
                            }`}
                          >
                            {content.severity.toUpperCase()}
                          </span>
                          <span className="text-xs bg-gray-800 text-gray-300 px-2 py-1 rounded-full">
                            {content.contentType}
                          </span>
                        </div>
                        <p className="font-bold text-white">{content.title}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-red-400 flex items-center gap-1">
                          <Flag className="w-4 h-4" />
                          {content.flagCount} flags
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                      <img
                        src={content.creatorImage}
                        alt={content.creatorName}
                        className="w-6 h-6 rounded-full"
                      />
                      <p className="text-sm text-gray-400">{content.creatorName}</p>
                    </div>

                    <p className="text-sm text-gray-400 mb-3">
                      <strong>Reason:</strong> {content.flagReason}
                    </p>

                    {content.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button
                          onClick={() => onApproveContent?.(content.id)}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold gap-2"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Approve
                        </Button>
                        <Button
                          onClick={() => onRemoveContent?.(content.id)}
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold gap-2"
                        >
                          <XCircle className="w-4 h-4" />
                          Remove
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Creator Compliance Tab */}
      {selectedTab === 'creators' && (
        <div className="space-y-4">
          {displayCompliance.map((creator) => (
            <Card key={creator.id} className="bg-gray-900 border-gray-800 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4">
                  <img
                    src={creator.creatorImage}
                    alt={creator.creatorName}
                    className="w-16 h-16 rounded-full"
                  />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-bold text-white text-lg">{creator.creatorName}</p>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-bold ${
                          creator.status === 'compliant'
                            ? 'bg-green-500/20 text-green-400'
                            : creator.status === 'warning'
                              ? 'bg-yellow-500/20 text-yellow-400'
                              : 'bg-red-500/20 text-red-400'
                        }`}
                      >
                        {creator.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400">
                      {(creator.followers / 1000).toFixed(0)}K followers
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3 mb-4">
                <div className="bg-gray-800/50 rounded-lg p-3">
                  <p className="text-xs text-gray-400 mb-1">Compliance Score</p>
                  <p className="text-2xl font-black text-purple-400">{creator.complianceScore}%</p>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-3">
                  <p className="text-xs text-gray-400 mb-1">Violations</p>
                  <p className="text-2xl font-black text-red-400">{creator.violations}</p>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-3">
                  <p className="text-xs text-gray-400 mb-1">Warnings</p>
                  <p className="text-2xl font-black text-yellow-400">{creator.warnings}</p>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-3">
                  <p className="text-xs text-gray-400 mb-1">Last Violation</p>
                  <p className="text-sm font-bold text-gray-300">
                    {creator.lastViolation
                      ? new Date(creator.lastViolation).toLocaleDateString()
                      : 'None'}
                  </p>
                </div>
              </div>

              {creator.status !== 'compliant' && (
                <div className="flex gap-2">
                  <Button
                    onClick={() => onWarnCreator?.(creator.id)}
                    variant="outline"
                    className="flex-1 border-yellow-600/50 text-yellow-400 hover:bg-yellow-500/10 font-bold"
                  >
                    Send Warning
                  </Button>
                  <Button
                    onClick={() => onSuspendCreator?.(creator.id)}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold"
                  >
                    Suspend Account
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Analytics Tab */}
      {selectedTab === 'analytics' && (
        <div className="space-y-4">
          <Card className="bg-gray-900 border-gray-800 p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Moderation Metrics
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-800/50 rounded-lg p-4">
                <p className="text-gray-400 text-sm mb-2">Avg Review Time</p>
                <p className="text-2xl font-black text-white">2.4h</p>
              </div>
              <div className="bg-gray-800/50 rounded-lg p-4">
                <p className="text-gray-400 text-sm mb-2">Approval Rate</p>
                <p className="text-2xl font-black text-green-400">78%</p>
              </div>
              <div className="bg-gray-800/50 rounded-lg p-4">
                <p className="text-gray-400 text-sm mb-2">Removal Rate</p>
                <p className="text-2xl font-black text-red-400">22%</p>
              </div>
              <div className="bg-gray-800/50 rounded-lg p-4">
                <p className="text-gray-400 text-sm mb-2">Appeal Rate</p>
                <p className="text-2xl font-black text-yellow-400">12%</p>
              </div>
            </div>
          </Card>

          <Card className="bg-gray-900 border-gray-800 p-6">
            <h3 className="text-lg font-bold text-white mb-4">Most Common Violations</h3>
            <div className="space-y-3">
              {[
                { reason: 'Explicit Language', count: 34, percentage: 28 },
                { reason: 'Harassment/Hate Speech', count: 26, percentage: 21 },
                { reason: 'Misleading Content', count: 19, percentage: 16 },
                { reason: 'Copyright Violation', count: 18, percentage: 15 },
                { reason: 'Spam', count: 15, percentage: 12 },
              ].map((violation) => (
                <div key={violation.reason}>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-gray-300">{violation.reason}</p>
                    <p className="font-bold text-white">{violation.count} cases</p>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="h-full bg-red-500 rounded-full"
                      style={{ width: `${violation.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
