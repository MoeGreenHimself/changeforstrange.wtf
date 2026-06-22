import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Users,
  Send,
  CheckCircle,
  Clock,
  DollarSign,
  Video,
  Share2,
  TrendingUp,
  MessageSquare,
  X,
} from 'lucide-react';

interface CollabRequest {
  id: string;
  creatorName: string;
  creatorImage: string;
  creatorFollowers: number;
  collaborationType: 'duet' | 'collab' | 'joint-stream';
  message: string;
  status: 'pending' | 'accepted' | 'declined';
  sentDate: number;
  proposedRevenueSplit?: number;
}

interface ActiveCollab {
  id: string;
  creatorName: string;
  creatorImage: string;
  collaborationType: 'duet' | 'collab' | 'joint-stream';
  startDate: number;
  revenueSplit: number;
  viewsGenerated: number;
  earningsGenerated: number;
  status: 'ongoing' | 'completed';
}

const mockRequests: CollabRequest[] = [
  {
    id: '1',
    creatorName: 'Luna Starlight',
    creatorImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
    creatorFollowers: 45000,
    collaborationType: 'joint-stream',
    message: 'Hey! I love your content. Want to do a joint live stream? I think our audiences would vibe together!',
    status: 'pending',
    sentDate: Date.now() - 3600000,
    proposedRevenueSplit: 50,
  },
  {
    id: '2',
    creatorName: 'Alex Nova',
    creatorImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
    creatorFollowers: 32000,
    collaborationType: 'duet',
    message: 'Your latest video was fire! Would love to do a duet response. 60/40 split?',
    status: 'pending',
    sentDate: Date.now() - 7200000,
    proposedRevenueSplit: 60,
  },
  {
    id: '3',
    creatorName: 'Jordan Vibe',
    creatorImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jordan',
    creatorFollowers: 28000,
    collaborationType: 'collab',
    message: 'Collab accepted! Looking forward to creating something amazing together.',
    status: 'accepted',
    sentDate: Date.now() - 86400000,
    proposedRevenueSplit: 50,
  },
];

const activeCollabs: ActiveCollab[] = [
  {
    id: '1',
    creatorName: 'Jordan Vibe',
    creatorImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jordan',
    collaborationType: 'collab',
    startDate: Date.now() - 604800000,
    revenueSplit: 50,
    viewsGenerated: 125000,
    earningsGenerated: 3750,
    status: 'completed',
  },
];

interface CreatorCollaborationProps {
  pendingRequests?: CollabRequest[];
  activeCollaborations?: ActiveCollab[];
  onAcceptRequest?: (requestId: string) => void;
  onDeclineRequest?: (requestId: string) => void;
  onSendRequest?: () => void;
}

export function CreatorCollaboration({
  pendingRequests = [],
  activeCollaborations = [],
  onAcceptRequest,
  onDeclineRequest,
  onSendRequest,
}: CreatorCollaborationProps) {
  const [selectedTab, setSelectedTab] = useState<'requests' | 'active' | 'history'>('requests');
  const [showRequestForm, setShowRequestForm] = useState(false);

  const displayRequests = pendingRequests.length > 0 ? pendingRequests : mockRequests;
  const displayCollabs = activeCollaborations.length > 0 ? activeCollaborations : activeCollabs;

  const getCollabTypeLabel = (type: string) => {
    switch (type) {
      case 'duet':
        return 'Duet';
      case 'collab':
        return 'Collaboration';
      case 'joint-stream':
        return 'Joint Stream';
      default:
        return type;
    }
  };

  const getCollabTypeIcon = (type: string) => {
    switch (type) {
      case 'joint-stream':
        return <Video className="w-5 h-5 text-red-400" />;
      case 'duet':
        return <Share2 className="w-5 h-5 text-blue-400" />;
      default:
        return <Users className="w-5 h-5 text-purple-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-white flex items-center gap-2">
          <Users className="w-8 h-8 text-purple-400" />
          Creator Collaborations
        </h2>
        <Button
          onClick={() => setShowRequestForm(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white font-bold gap-2"
        >
          <Send className="w-4 h-4" />
          Send Collab Request
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-800">
        {(['requests', 'active', 'history'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setSelectedTab(tab)}
            className={`px-4 py-3 font-bold border-b-2 transition-colors ${
              selectedTab === tab
                ? 'border-purple-500 text-purple-400'
                : 'border-transparent text-gray-400 hover:text-gray-300'
            }`}
          >
            {tab === 'requests' && 'Requests'}
            {tab === 'active' && 'Active'}
            {tab === 'history' && 'History'}
          </button>
        ))}
      </div>

      {/* Requests Tab */}
      {selectedTab === 'requests' && (
        <div className="space-y-4">
          {displayRequests.filter((r) => r.status === 'pending').length === 0 ? (
            <Card className="bg-gray-900 border-gray-800 p-8 text-center">
              <p className="text-gray-400 mb-4">No pending collaboration requests</p>
              <Button
                onClick={() => setShowRequestForm(true)}
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold"
              >
                Send a Request
              </Button>
            </Card>
          ) : (
            displayRequests
              .filter((r) => r.status === 'pending')
              .map((request) => (
                <Card key={request.id} className="bg-gray-900 border-gray-800 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4">
                      <img
                        src={request.creatorImage}
                        alt={request.creatorName}
                        className="w-16 h-16 rounded-full"
                      />
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-bold text-white text-lg">{request.creatorName}</p>
                          <span className="text-xs bg-purple-500/20 text-purple-400 px-2 py-1 rounded-full font-bold">
                            {getCollabTypeLabel(request.collaborationType)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-400">
                          {(request.creatorFollowers / 1000).toFixed(0)}K followers
                        </p>
                        <p className="text-xs text-gray-500 mt-2">
                          Sent {new Date(request.sentDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    {getCollabTypeIcon(request.collaborationType)}
                  </div>

                  <p className="text-gray-300 mb-4 p-3 bg-gray-800/50 rounded-lg">
                    "{request.message}"
                  </p>

                  {request.proposedRevenueSplit && (
                    <div className="bg-gray-800/50 rounded-lg p-3 mb-4">
                      <p className="text-sm text-gray-400 mb-2">Proposed Revenue Split</p>
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-sm font-bold text-white">You</p>
                            <p className="text-sm font-bold text-green-400">
                              {request.proposedRevenueSplit}%
                            </p>
                          </div>
                          <div className="w-full bg-gray-700 rounded-full h-2">
                            <div
                              className="h-full bg-green-500 rounded-full"
                              style={{ width: `${request.proposedRevenueSplit}%` }}
                            />
                          </div>
                        </div>
                        <div className="ml-4 text-right">
                          <p className="text-sm font-bold text-gray-400">
                            {100 - request.proposedRevenueSplit}%
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Button
                      onClick={() => onAcceptRequest?.(request.id)}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold gap-2"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Accept
                    </Button>
                    <Button
                      onClick={() => onDeclineRequest?.(request.id)}
                      variant="outline"
                      className="flex-1 border-red-600/50 text-red-400 hover:bg-red-500/10 font-bold"
                    >
                      Decline
                    </Button>
                  </div>
                </Card>
              ))
          )}
        </div>
      )}

      {/* Active Tab */}
      {selectedTab === 'active' && (
        <div className="space-y-4">
          {displayCollabs.filter((c) => c.status === 'ongoing').length === 0 ? (
            <Card className="bg-gray-900 border-gray-800 p-8 text-center">
              <p className="text-gray-400">No active collaborations</p>
            </Card>
          ) : (
            displayCollabs
              .filter((c) => c.status === 'ongoing')
              .map((collab) => (
                <Card key={collab.id} className="bg-gray-900 border-gray-800 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={collab.creatorImage}
                        alt={collab.creatorName}
                        className="w-12 h-12 rounded-full"
                      />
                      <div>
                        <p className="font-bold text-white">{collab.creatorName}</p>
                        <p className="text-xs text-gray-400">
                          {getCollabTypeLabel(collab.collaborationType)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-400">Revenue Split</p>
                      <p className="text-lg font-bold text-purple-400">{collab.revenueSplit}%</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-gray-800/50 rounded-lg p-4">
                      <p className="text-gray-400 text-sm mb-1">Views Generated</p>
                      <p className="text-2xl font-black text-blue-400">
                        {(collab.viewsGenerated / 1000).toFixed(0)}K
                      </p>
                    </div>
                    <div className="bg-gray-800/50 rounded-lg p-4">
                      <p className="text-gray-400 text-sm mb-1">Earnings Generated</p>
                      <p className="text-2xl font-black text-green-400">
                        ${collab.earningsGenerated.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold gap-2">
                    <MessageSquare className="w-4 h-4" />
                    Message Collaborator
                  </Button>
                </Card>
              ))
          )}
        </div>
      )}

      {/* History Tab */}
      {selectedTab === 'history' && (
        <div className="space-y-4">
          {displayCollabs.filter((c) => c.status === 'completed').length === 0 ? (
            <Card className="bg-gray-900 border-gray-800 p-8 text-center">
              <p className="text-gray-400">No completed collaborations yet</p>
            </Card>
          ) : (
            displayCollabs
              .filter((c) => c.status === 'completed')
              .map((collab) => (
                <Card key={collab.id} className="bg-gray-900 border-gray-800 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={collab.creatorImage}
                        alt={collab.creatorName}
                        className="w-12 h-12 rounded-full"
                      />
                      <div>
                        <p className="font-bold text-white">{collab.creatorName}</p>
                        <p className="text-xs text-gray-400">
                          Completed{' '}
                          {new Date(collab.startDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <CheckCircle className="w-6 h-6 text-green-400" />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-gray-800/50 rounded-lg p-3">
                      <p className="text-xs text-gray-400 mb-1">Type</p>
                      <p className="font-bold text-white">
                        {getCollabTypeLabel(collab.collaborationType)}
                      </p>
                    </div>
                    <div className="bg-gray-800/50 rounded-lg p-3">
                      <p className="text-xs text-gray-400 mb-1">Views</p>
                      <p className="font-bold text-blue-400">
                        {(collab.viewsGenerated / 1000).toFixed(0)}K
                      </p>
                    </div>
                    <div className="bg-gray-800/50 rounded-lg p-3">
                      <p className="text-xs text-gray-400 mb-1">Earnings</p>
                      <p className="font-bold text-green-400">
                        ${collab.earningsGenerated.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </Card>
              ))
          )}
        </div>
      )}

      {/* Collab Request Form Modal */}
      {showRequestForm && (
        <Card className="bg-gray-900 border-gray-800 p-6 fixed inset-0 m-4 max-w-2xl mx-auto my-auto z-50 max-h-96 overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-bold text-white">Send Collaboration Request</h3>
            <button
              onClick={() => setShowRequestForm(false)}
              className="text-gray-400 hover:text-gray-300"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-white font-bold mb-2">Creator Name</label>
              <input
                type="text"
                placeholder="Search for a creator..."
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500"
              />
            </div>

            <div>
              <label className="block text-white font-bold mb-2">Collaboration Type</label>
              <div className="grid grid-cols-3 gap-2">
                {['duet', 'collab', 'joint-stream'].map((type) => (
                  <button
                    key={type}
                    className="p-3 bg-gray-800 hover:bg-gray-700 rounded-lg text-white font-bold text-sm"
                  >
                    {getCollabTypeLabel(type)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-white font-bold mb-2">Message</label>
              <textarea
                placeholder="Tell them why you want to collaborate..."
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 h-24"
              />
            </div>

            <div>
              <label className="block text-white font-bold mb-2">Proposed Revenue Split</label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="0"
                  max="100"
                  defaultValue="50"
                  className="flex-1"
                />
                <p className="font-bold text-purple-400 min-w-12">50%</p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => setShowRequestForm(false)}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold"
              >
                Send Request
              </Button>
              <Button
                onClick={() => setShowRequestForm(false)}
                variant="outline"
                className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
