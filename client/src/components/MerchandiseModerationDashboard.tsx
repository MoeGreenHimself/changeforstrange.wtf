import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  Trash2,
  MessageSquare,
  Clock,
  Shield,
  TrendingUp,
  Filter,
  Search,
  MoreVertical,
} from 'lucide-react';

interface MerchandiseReview {
  id: string;
  productName: string;
  creatorName: string;
  creatorId: string;
  description: string;
  price: number;
  image: string;
  category: string;
  submittedAt: number;
  status: 'pending' | 'approved' | 'rejected' | 'appealed';
  flaggedIssues: string[];
  reviewedBy?: string;
  reviewedAt?: number;
  rejectionReason?: string;
  appealMessage?: string;
}

interface MerchandiseModerationDashboardProps {
  onApprove?: (reviewId: string) => void;
  onReject?: (reviewId: string, reason: string) => void;
  onAppeal?: (reviewId: string) => void;
}

const mockReviews: MerchandiseReview[] = [
  {
    id: '1',
    productName: 'Luna Starlight Hoodie',
    creatorName: 'Luna Starlight',
    creatorId: 'creator1',
    description: 'Premium quality hoodie with embroidered logo',
    price: 49.99,
    image: 'https://via.placeholder.com/150x150?text=Hoodie',
    category: 'Apparel',
    submittedAt: Date.now() - 3600000,
    status: 'pending',
    flaggedIssues: [],
  },
  {
    id: '2',
    productName: 'Controversial Political Shirt',
    creatorName: 'Test Creator',
    creatorId: 'creator2',
    description: 'Political campaign merchandise',
    price: 24.99,
    image: 'https://via.placeholder.com/150x150?text=Political',
    category: 'Apparel',
    submittedAt: Date.now() - 7200000,
    status: 'pending',
    flaggedIssues: ['Political Content', 'Brand Conflict'],
  },
  {
    id: '3',
    productName: 'Luna Starlight Mug',
    creatorName: 'Luna Starlight',
    creatorId: 'creator1',
    description: 'Ceramic mug with custom design',
    price: 14.99,
    image: 'https://via.placeholder.com/150x150?text=Mug',
    category: 'Drinkware',
    submittedAt: Date.now() - 86400000,
    status: 'approved',
    flaggedIssues: [],
    reviewedBy: 'admin_user',
    reviewedAt: Date.now() - 82800000,
  },
];

export function MerchandiseModerationDashboard({
  onApprove,
  onReject,
  onAppeal,
}: MerchandiseModerationDashboardProps) {
  const [reviews, setReviews] = useState<MerchandiseReview[]>(mockReviews);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'appealed'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReview, setSelectedReview] = useState<MerchandiseReview | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectionForm, setShowRejectionForm] = useState(false);

  const filteredReviews = reviews.filter((review) => {
    const matchesFilter = selectedFilter === 'all' || review.status === selectedFilter;
    const matchesSearch =
      review.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.creatorName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const stats = {
    pending: reviews.filter((r) => r.status === 'pending').length,
    approved: reviews.filter((r) => r.status === 'approved').length,
    rejected: reviews.filter((r) => r.status === 'rejected').length,
    appealed: reviews.filter((r) => r.status === 'appealed').length,
  };

  const handleApprove = (reviewId: string) => {
    setReviews(
      reviews.map((r) =>
        r.id === reviewId
          ? {
              ...r,
              status: 'approved',
              reviewedBy: 'current_admin',
              reviewedAt: Date.now(),
            }
          : r
      )
    );
    onApprove?.(reviewId);
    setSelectedReview(null);
  };

  const handleReject = (reviewId: string) => {
    if (!rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    setReviews(
      reviews.map((r) =>
        r.id === reviewId
          ? {
              ...r,
              status: 'rejected',
              rejectionReason,
              reviewedBy: 'current_admin',
              reviewedAt: Date.now(),
            }
          : r
      )
    );
    onReject?.(reviewId, rejectionReason);
    setShowRejectionForm(false);
    setRejectionReason('');
    setSelectedReview(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'approved':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'rejected':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'appealed':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-5 h-5" />;
      case 'rejected':
        return <XCircle className="w-5 h-5" />;
      case 'appealed':
        return <AlertCircle className="w-5 h-5" />;
      default:
        return <Clock className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-4xl font-black text-white flex items-center gap-3">
          <Shield className="w-10 h-10 text-blue-400" />
          Merchandise Moderation
        </h1>
        <p className="text-gray-400">Review and approve creator merchandise submissions</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 border-yellow-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Pending Review</p>
          <p className="text-3xl font-black text-yellow-400">{stats.pending}</p>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/20 to-green-600/20 border-green-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Approved</p>
          <p className="text-3xl font-black text-green-400">{stats.approved}</p>
        </Card>

        <Card className="bg-gradient-to-br from-red-500/20 to-red-600/20 border-red-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Rejected</p>
          <p className="text-3xl font-black text-red-400">{stats.rejected}</p>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 border-blue-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Appeals</p>
          <p className="text-3xl font-black text-blue-400">{stats.appealed}</p>
        </Card>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by product name or creator..."
            className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex gap-2">
          {(['all', 'pending', 'approved', 'rejected', 'appealed'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                selectedFilter === filter
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-3">
        {filteredReviews.length === 0 ? (
          <Card className="bg-gray-900 border-gray-800 p-12 text-center">
            <Shield className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">No merchandise to review</p>
          </Card>
        ) : (
          filteredReviews.map((review) => (
            <Card
              key={review.id}
              className="bg-gray-900 border-gray-800 p-4 hover:border-gray-700 transition-all cursor-pointer"
              onClick={() => setSelectedReview(review)}
            >
              <div className="flex gap-4">
                {/* Product Image */}
                <img
                  src={review.image}
                  alt={review.productName}
                  className="w-20 h-20 rounded-lg object-cover"
                />

                {/* Product Info */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-bold text-white mb-1">{review.productName}</p>
                      <p className="text-sm text-gray-400">
                        by {review.creatorName} • ${review.price.toFixed(2)}
                      </p>
                    </div>
                    <div className={`flex items-center gap-1 px-3 py-1 rounded-full border ${getStatusColor(review.status)}`}>
                      {getStatusIcon(review.status)}
                      <span className="text-xs font-bold capitalize">{review.status}</span>
                    </div>
                  </div>

                  {/* Flagged Issues */}
                  {review.flaggedIssues.length > 0 && (
                    <div className="flex gap-2 mb-2 flex-wrap">
                      {review.flaggedIssues.map((issue) => (
                        <span
                          key={issue}
                          className="bg-red-500/20 text-red-400 text-xs px-2 py-1 rounded border border-red-500/30"
                        >
                          ⚠️ {issue}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Submission Time */}
                  <p className="text-xs text-gray-500">
                    Submitted {new Date(review.submittedAt).toLocaleDateString()}
                  </p>
                </div>

                {/* Action Button */}
                <div className="flex items-center">
                  <button className="text-gray-400 hover:text-gray-300">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Detail Modal */}
      {selectedReview && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <Card className="bg-gray-900 border-gray-800 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-black text-white mb-2">{selectedReview.productName}</h2>
                  <p className="text-gray-400">by {selectedReview.creatorName}</p>
                </div>
                <button
                  onClick={() => {
                    setSelectedReview(null);
                    setShowRejectionForm(false);
                  }}
                  className="text-gray-400 hover:text-gray-300"
                >
                  ✕
                </button>
              </div>

              {/* Product Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <img
                    src={selectedReview.image}
                    alt={selectedReview.productName}
                    className="w-full rounded-lg"
                  />
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-400 mb-1">Price</p>
                    <p className="text-xl font-black text-yellow-400">${selectedReview.price.toFixed(2)}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-400 mb-1">Category</p>
                    <p className="text-white font-bold">{selectedReview.category}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-400 mb-1">Status</p>
                    <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border ${getStatusColor(selectedReview.status)}`}>
                      {getStatusIcon(selectedReview.status)}
                      <span className="text-sm font-bold capitalize">{selectedReview.status}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <p className="text-sm text-gray-400 mb-2">Description</p>
                <p className="text-gray-300">{selectedReview.description}</p>
              </div>

              {/* Flagged Issues */}
              {selectedReview.flaggedIssues.length > 0 && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                  <p className="font-bold text-red-400 mb-2">⚠️ Flagged Issues</p>
                  <ul className="space-y-1 text-sm text-red-300">
                    {selectedReview.flaggedIssues.map((issue) => (
                      <li key={issue}>• {issue}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Rejection Reason (if rejected) */}
              {selectedReview.status === 'rejected' && selectedReview.rejectionReason && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                  <p className="font-bold text-red-400 mb-2">Rejection Reason</p>
                  <p className="text-sm text-red-300">{selectedReview.rejectionReason}</p>
                </div>
              )}

              {/* Rejection Form */}
              {showRejectionForm && selectedReview.status === 'pending' && (
                <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 space-y-3">
                  <p className="font-bold text-white">Rejection Reason</p>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Explain why this product is being rejected..."
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-red-500 focus:outline-none h-20"
                  />
                </div>
              )}

              {/* Actions */}
              {selectedReview.status === 'pending' && (
                <div className="flex gap-3">
                  {!showRejectionForm ? (
                    <>
                      <Button
                        onClick={() => handleApprove(selectedReview.id)}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </Button>
                      <Button
                        onClick={() => setShowRejectionForm(true)}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        onClick={() => handleReject(selectedReview.id)}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold"
                      >
                        Confirm Rejection
                      </Button>
                      <Button
                        onClick={() => {
                          setShowRejectionForm(false);
                          setRejectionReason('');
                        }}
                        variant="outline"
                        className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
                      >
                        Cancel
                      </Button>
                    </>
                  )}
                </div>
              )}

              {selectedReview.status === 'rejected' && (
                <Button
                  onClick={() => onAppeal?.(selectedReview.id)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  View Appeal
                </Button>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
