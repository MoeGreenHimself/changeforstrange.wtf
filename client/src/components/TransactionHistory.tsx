import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ArrowUpRight,
  ArrowDownLeft,
  Gift,
  Heart,
  Download,
  Filter,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface Transaction {
  id: string;
  type: 'purchase' | 'tip' | 'subscription' | 'payout' | 'refund';
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  description: string;
  timestamp: number;
  relatedUser?: {
    id: string;
    username: string;
    avatar?: string;
  };
}

const transactionIcons = {
  purchase: <ArrowDownLeft className="w-5 h-5" />,
  tip: <Gift className="w-5 h-5" />,
  subscription: <Heart className="w-5 h-5" />,
  payout: <ArrowUpRight className="w-5 h-5" />,
  refund: <ArrowUpRight className="w-5 h-5" />,
};

const transactionColors = {
  purchase: 'text-blue-400 bg-blue-500/10',
  tip: 'text-yellow-400 bg-yellow-500/10',
  subscription: 'text-pink-400 bg-pink-500/10',
  payout: 'text-green-400 bg-green-500/10',
  refund: 'text-red-400 bg-red-500/10',
};

const statusColors = {
  pending: 'text-yellow-400 bg-yellow-500/10',
  completed: 'text-green-400 bg-green-500/10',
  failed: 'text-red-400 bg-red-500/10',
  refunded: 'text-gray-400 bg-gray-500/10',
};

export function TransactionHistory({ transactions = [] }: { transactions?: Transaction[] }) {
  const [filter, setFilter] = useState<'all' | Transaction['type']>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Mock data if not provided
  const mockTransactions: Transaction[] = [
    {
      id: 'txn-001',
      type: 'purchase',
      amount: 49.99,
      currency: 'USD',
      status: 'completed',
      description: 'Purchased 500 CockCoins + 100 bonus',
      timestamp: Date.now() - 86400000,
    },
    {
      id: 'txn-002',
      type: 'tip',
      amount: 25.0,
      currency: 'USD',
      status: 'completed',
      description: 'Tip sent to creator',
      timestamp: Date.now() - 172800000,
      relatedUser: {
        id: 'creator-1',
        username: 'JackDStranger',
        avatar: '/avatars/jack.jpg',
      },
    },
    {
      id: 'txn-003',
      type: 'subscription',
      amount: 9.99,
      currency: 'USD',
      status: 'completed',
      description: 'Monthly subscription to VIP tier',
      timestamp: Date.now() - 259200000,
      relatedUser: {
        id: 'creator-2',
        username: 'StrangeCreator',
      },
    },
    {
      id: 'txn-004',
      type: 'payout',
      amount: 250.0,
      currency: 'USD',
      status: 'completed',
      description: 'Payout to bank account',
      timestamp: Date.now() - 345600000,
    },
    {
      id: 'txn-005',
      type: 'refund',
      amount: 25.0,
      currency: 'USD',
      status: 'completed',
      description: 'Refund for cancelled subscription',
      timestamp: Date.now() - 432000000,
    },
  ];

  const displayTransactions = transactions.length > 0 ? transactions : mockTransactions;

  const filteredTransactions = useMemo(() => {
    if (filter === 'all') {
      return displayTransactions;
    }
    return displayTransactions.filter((t) => t.type === filter);
  }, [displayTransactions, filter]);

  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalSpent = displayTransactions
    .filter((t) => ['purchase', 'tip', 'subscription'].includes(t.type))
    .reduce((sum, t) => sum + t.amount, 0);

  const totalEarned = displayTransactions
    .filter((t) => t.type === 'payout')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gray-800/50 border-gray-700 p-4">
          <p className="text-gray-400 text-sm mb-1">Total Transactions</p>
          <p className="text-2xl font-bold text-white">{displayTransactions.length}</p>
        </Card>
        <Card className="bg-blue-500/10 border-blue-500/30 p-4">
          <p className="text-blue-400 text-sm mb-1">Total Spent</p>
          <p className="text-2xl font-bold text-blue-400">${totalSpent.toFixed(2)}</p>
        </Card>
        <Card className="bg-green-500/10 border-green-500/30 p-4">
          <p className="text-green-400 text-sm mb-1">Total Earned</p>
          <p className="text-2xl font-bold text-green-400">${totalEarned.toFixed(2)}</p>
        </Card>
      </div>

      {/* Filter and Export */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <div className="flex gap-2">
            {['all', 'purchase', 'tip', 'subscription', 'payout', 'refund'].map((f) => (
              <button
                key={f}
                onClick={() => {
                  setFilter(f as 'all' | Transaction['type']);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  filter === f
                    ? 'bg-yellow-500 text-black'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <Button variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800 gap-2">
          <Download className="w-4 h-4" />
          Export CSV
        </Button>
      </div>

      {/* Transactions Table */}
      <Card className="bg-gray-900 border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-800/50">
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-400">Type</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-400">Description</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-400">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-400">Status</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-400">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {paginatedTransactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                    No transactions found
                  </td>
                </tr>
              ) : (
                paginatedTransactions.map((txn) => (
                  <tr key={txn.id} className="hover:bg-gray-800/50 transition-colors">
                    {/* Type */}
                    <td className="px-6 py-4">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          transactionColors[txn.type]
                        }`}
                      >
                        {transactionIcons[txn.type]}
                      </div>
                    </td>

                    {/* Description */}
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-white font-medium">{txn.description}</p>
                        {txn.relatedUser && (
                          <p className="text-xs text-gray-400">
                            {txn.relatedUser.username}
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="px-6 py-4">
                      <p
                        className={`font-bold ${
                          txn.type === 'payout' ? 'text-green-400' : 'text-white'
                        }`}
                      >
                        {txn.type === 'payout' ? '+' : '-'}${txn.amount.toFixed(2)}
                      </p>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          statusColors[txn.status]
                        }`}
                      >
                        {txn.status.charAt(0).toUpperCase() + txn.status.slice(1)}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {new Date(txn.timestamp).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-gray-800">
            <p className="text-sm text-gray-400">
              Page {currentPage} of {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                variant="outline"
                className="border-gray-700 text-gray-300 hover:bg-gray-800 disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                variant="outline"
                className="border-gray-700 text-gray-300 hover:bg-gray-800 disabled:opacity-50"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
