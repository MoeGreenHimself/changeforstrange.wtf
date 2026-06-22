import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Wallet,
  TrendingUp,
  Send,
  Plus,
  Filter,
  Download,
  Eye,
  EyeOff,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

interface Transaction {
  id: string;
  type: 'deposit' | 'purchase' | 'tip' | 'subscription' | 'refund';
  amount: number;
  description: string;
  date: Date;
  status: 'completed' | 'pending' | 'failed';
  icon: React.ReactNode;
}

export default function UserWallet() {
  const [showBalance, setShowBalance] = useState(true);
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [showDepositModal, setShowDepositModal] = useState(false);

  // Mock data
  const balance = 2450;
  const pendingBalance = 125;
  const totalSpent = 5200;

  const transactions: Transaction[] = [
    {
      id: '1',
      type: 'deposit',
      amount: 500,
      description: 'Purchased 500 CockCoins',
      date: new Date('2026-02-04'),
      status: 'completed',
      icon: <Plus className="w-5 h-5" />,
    },
    {
      id: '2',
      type: 'tip',
      amount: -50,
      description: 'Tip to @creator_name',
      date: new Date('2026-02-03'),
      status: 'completed',
      icon: <Send className="w-5 h-5" />,
    },
    {
      id: '3',
      type: 'subscription',
      amount: -29.99,
      description: 'Monthly subscription - Premium Creator',
      date: new Date('2026-02-02'),
      status: 'completed',
      icon: <ArrowDownLeft className="w-5 h-5" />,
    },
    {
      id: '4',
      type: 'purchase',
      amount: -100,
      description: 'Exclusive content unlock',
      date: new Date('2026-02-01'),
      status: 'completed',
      icon: <ArrowDownLeft className="w-5 h-5" />,
    },
    {
      id: '5',
      type: 'refund',
      amount: 25,
      description: 'Refund - Cancelled subscription',
      date: new Date('2026-01-31'),
      status: 'pending',
      icon: <Clock className="w-5 h-5" />,
    },
  ];

  const filteredTransactions = transactions.filter((tx) => {
    if (filterType === 'income') return tx.amount > 0;
    if (filterType === 'expense') return tx.amount < 0;
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-400';
      case 'pending':
        return 'text-yellow-400';
      case 'failed':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-black text-white py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">My Wallet</h1>
          <p className="text-gray-400">Manage your CockCoins and transactions</p>
        </div>

        {/* Balance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {/* Main Balance */}
          <Card className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/10 border-yellow-500/30 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">Available Balance</p>
                <div className="flex items-center gap-2">
                  <h2 className="text-3xl font-bold text-yellow-400">
                    {showBalance ? balance.toLocaleString() : '••••'}
                  </h2>
                  <button
                    onClick={() => setShowBalance(!showBalance)}
                    className="text-gray-500 hover:text-gray-300"
                  >
                    {showBalance ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <Wallet className="w-8 h-8 text-yellow-500" />
            </div>
            <p className="text-xs text-gray-500">CockCoins</p>
          </Card>

          {/* Pending Balance */}
          <Card className="bg-gradient-to-br from-blue-500/20 to-blue-600/10 border-blue-500/30 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">Pending Balance</p>
                <h2 className="text-3xl font-bold text-blue-400">{pendingBalance.toLocaleString()}</h2>
              </div>
              <Clock className="w-8 h-8 text-blue-500" />
            </div>
            <p className="text-xs text-gray-500">Processing</p>
          </Card>

          {/* Total Spent */}
          <Card className="bg-gradient-to-br from-purple-500/20 to-purple-600/10 border-purple-500/30 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Spent</p>
                <h2 className="text-3xl font-bold text-purple-400">{totalSpent.toLocaleString()}</h2>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-500" />
            </div>
            <p className="text-xs text-gray-500">All time</p>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mb-8">
          <Button
            onClick={() => setShowDepositModal(true)}
            className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Buy CockCoins
          </Button>
          <Button variant="outline" className="border-gray-700 flex items-center gap-2">
            <Send className="w-5 h-5" />
            Send CockCoins
          </Button>
          <Button variant="outline" className="border-gray-700 flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export History
          </Button>
        </div>

        {/* Transactions Section */}
        <Card className="bg-gray-900 border-gray-800">
          <div className="p-6 border-b border-gray-800">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Transaction History</h2>
              <div className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-gray-400" />
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as any)}
                  className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-yellow-500"
                >
                  <option value="all">All Transactions</option>
                  <option value="income">Income</option>
                  <option value="expense">Expenses</option>
                </select>
              </div>
            </div>
          </div>

          {/* Transaction List */}
          <div className="divide-y divide-gray-800">
            {filteredTransactions.length > 0 ? (
              filteredTransactions.map((tx) => (
                <div key={tx.id} className="p-4 hover:bg-gray-800/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          tx.amount > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                        }`}
                      >
                        {tx.amount > 0 ? (
                          <ArrowDownLeft className="w-5 h-5" />
                        ) : (
                          <ArrowUpRight className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{tx.description}</p>
                        <p className="text-xs text-gray-500">{tx.date.toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${tx.amount > 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {tx.amount > 0 ? '+' : ''}{tx.amount.toFixed(2)}
                      </p>
                      <div className={`flex items-center gap-1 text-xs ${getStatusColor(tx.status)}`}>
                        {getStatusIcon(tx.status)}
                        <span className="capitalize">{tx.status}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">
                <Wallet className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No transactions yet</p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {filteredTransactions.length > 0 && (
            <div className="p-4 border-t border-gray-800 flex items-center justify-between">
              <p className="text-sm text-gray-400">Showing {filteredTransactions.length} transactions</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="border-gray-700">
                  Previous
                </Button>
                <Button variant="outline" size="sm" className="border-gray-700">
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* Info Section */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-gray-900 border-gray-800 p-6">
            <h3 className="font-bold mb-3">Quick Tips</h3>
            <ul className="text-sm text-gray-400 space-y-2">
              <li>• CockCoins never expire</li>
              <li>• Use coins for tips, subscriptions, and exclusive content</li>
              <li>• Bulk purchases save you up to 40%</li>
              <li>• Transactions are instant</li>
            </ul>
          </Card>

          <Card className="bg-gray-900 border-gray-800 p-6">
            <h3 className="font-bold mb-3">Need Help?</h3>
            <p className="text-sm text-gray-400 mb-4">
              Have questions about your wallet or transactions?
            </p>
            <Button variant="outline" className="w-full border-gray-700">
              Contact Support
            </Button>
          </Card>
        </div>
      </div>

      {/* Deposit Modal */}
      {showDepositModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <Card className="bg-gray-900 border-gray-800 max-w-md w-full">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-6">Buy CockCoins</h2>

              <div className="space-y-4">
                {[
                  { coins: 100, price: 9.99, save: 0 },
                  { coins: 500, price: 39.99, save: 20 },
                  { coins: 1000, price: 69.99, save: 30 },
                  { coins: 5000, price: 299.99, save: 40 },
                ].map((pkg) => (
                  <button
                    key={pkg.coins}
                    className="w-full p-4 border border-gray-700 rounded-lg hover:border-yellow-500 hover:bg-yellow-500/5 transition-colors text-left"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold">{pkg.coins.toLocaleString()} CockCoins</p>
                        <p className="text-sm text-gray-400">${pkg.price}</p>
                      </div>
                      {pkg.save > 0 && (
                        <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded text-sm font-bold">
                          Save {pkg.save}%
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-6 flex gap-4">
                <Button
                  onClick={() => setShowDepositModal(false)}
                  variant="outline"
                  className="flex-1 border-gray-700"
                >
                  Cancel
                </Button>
                <Button className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-bold">
                  Continue to Payment
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
