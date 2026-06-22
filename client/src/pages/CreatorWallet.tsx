import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  TrendingUp,
  DollarSign,
  Users,
  Eye,
  EyeOff,
  Download,
  Settings,
  Calendar,
  BarChart3,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  CheckCircle,
  AlertCircle,
  Zap,
} from 'lucide-react';

interface EarningSource {
  id: string;
  source: 'subscriptions' | 'tips' | 'exclusive' | 'merchandise' | 'nft';
  amount: number;
  percentage: number;
  icon: React.ReactNode;
  color: string;
}

interface Withdrawal {
  id: string;
  amount: number;
  method: string;
  date: Date;
  status: 'completed' | 'pending' | 'failed';
}

export default function CreatorWallet() {
  const [showBalance, setShowBalance] = useState(true);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year' | 'all'>('month');
  const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);

  // Mock data
  const totalEarnings = 12450;
  const availableBalance = 8750;
  const pendingBalance = 2100;
  const monthlyEarnings = 3200;
  const monthlyGrowth = 15.5;

  const earningSources: EarningSource[] = [
    {
      id: '1',
      source: 'subscriptions',
      amount: 6200,
      percentage: 49.8,
      icon: <Users className="w-5 h-5" />,
      color: 'from-blue-500 to-blue-600',
    },
    {
      id: '2',
      source: 'tips',
      amount: 3100,
      percentage: 24.9,
      icon: <Zap className="w-5 h-5" />,
      color: 'from-yellow-500 to-yellow-600',
    },
    {
      id: '3',
      source: 'exclusive',
      amount: 1800,
      percentage: 14.5,
      icon: <Eye className="w-5 h-5" />,
      color: 'from-purple-500 to-purple-600',
    },
    {
      id: '4',
      source: 'merchandise',
      amount: 900,
      percentage: 7.2,
      icon: <DollarSign className="w-5 h-5" />,
      color: 'from-green-500 to-green-600',
    },
    {
      id: '5',
      source: 'nft',
      amount: 450,
      percentage: 3.6,
      icon: <BarChart3 className="w-5 h-5" />,
      color: 'from-pink-500 to-pink-600',
    },
  ];

  const recentWithdrawals: Withdrawal[] = [
    {
      id: '1',
      amount: 2000,
      method: 'Bank Transfer',
      date: new Date('2026-02-01'),
      status: 'completed',
    },
    {
      id: '2',
      amount: 1500,
      method: 'PayPal',
      date: new Date('2026-01-25'),
      status: 'completed',
    },
    {
      id: '3',
      amount: 1000,
      method: 'Crypto Wallet',
      date: new Date('2026-01-18'),
      status: 'pending',
    },
  ];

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
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Creator Earnings</h1>
            <p className="text-gray-400">Manage your income and withdrawals</p>
          </div>
          <Button variant="outline" className="border-gray-700 flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Payment Settings
          </Button>
        </div>

        {/* Main Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {/* Total Earnings */}
          <Card className="bg-gradient-to-br from-purple-500/20 to-purple-600/10 border-purple-500/30 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Earnings</p>
                <h2 className="text-3xl font-bold text-purple-400">
                  {showBalance ? `$${(totalEarnings / 100).toFixed(2)}` : '••••'}
                </h2>
              </div>
              <button onClick={() => setShowBalance(!showBalance)} className="text-gray-500 hover:text-gray-300">
                {showBalance ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
            </div>
            <p className="text-xs text-gray-500">All time</p>
          </Card>

          {/* Available Balance */}
          <Card className="bg-gradient-to-br from-green-500/20 to-green-600/10 border-green-500/30 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">Available Balance</p>
                <h2 className="text-3xl font-bold text-green-400">${(availableBalance / 100).toFixed(2)}</h2>
              </div>
              <DollarSign className="w-8 h-8 text-green-500" />
            </div>
            <p className="text-xs text-gray-500">Ready to withdraw</p>
          </Card>

          {/* Pending Balance */}
          <Card className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/10 border-yellow-500/30 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">Pending Balance</p>
                <h2 className="text-3xl font-bold text-yellow-400">${(pendingBalance / 100).toFixed(2)}</h2>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
            <p className="text-xs text-gray-500">Processing</p>
          </Card>

          {/* Monthly Growth */}
          <Card className="bg-gradient-to-br from-blue-500/20 to-blue-600/10 border-blue-500/30 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">This Month</p>
                <h2 className="text-3xl font-bold text-blue-400">${(monthlyEarnings / 100).toFixed(2)}</h2>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-500" />
            </div>
            <p className="text-xs text-green-400">↑ {monthlyGrowth}% vs last month</p>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mb-8">
          <Button
            onClick={() => setShowWithdrawalModal(true)}
            className="bg-green-500 hover:bg-green-600 text-black font-bold flex items-center gap-2"
          >
            <ArrowUpRight className="w-5 h-5" />
            Withdraw Earnings
          </Button>
          <Button variant="outline" className="border-gray-700 flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export Report
          </Button>
        </div>

        {/* Earnings Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Pie Chart Alternative - Earning Sources */}
          <Card className="bg-gray-900 border-gray-800 p-6 lg:col-span-2">
            <h2 className="text-xl font-bold mb-6">Earnings by Source</h2>

            <div className="space-y-4">
              {earningSources.map((source) => (
                <div key={source.id}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${source.color} flex items-center justify-center text-white`}>
                        {source.icon}
                      </div>
                      <div>
                        <p className="font-medium capitalize">{source.source.replace('_', ' ')}</p>
                        <p className="text-xs text-gray-500">${(source.amount / 100).toFixed(2)}</p>
                      </div>
                    </div>
                    <p className="font-bold text-lg">{source.percentage.toFixed(1)}%</p>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-2">
                    <div
                      className={`bg-gradient-to-r ${source.color} h-2 rounded-full`}
                      style={{ width: `${source.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick Stats */}
          <Card className="bg-gray-900 border-gray-800 p-6">
            <h2 className="text-xl font-bold mb-6">Quick Stats</h2>

            <div className="space-y-4">
              <div className="p-3 bg-gray-800 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Active Subscribers</p>
                <p className="text-2xl font-bold">342</p>
              </div>

              <div className="p-3 bg-gray-800 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Total Tips Received</p>
                <p className="text-2xl font-bold">1,245</p>
              </div>

              <div className="p-3 bg-gray-800 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Avg. Tip Amount</p>
                <p className="text-2xl font-bold">$3.65</p>
              </div>

              <div className="p-3 bg-gray-800 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Conversion Rate</p>
                <p className="text-2xl font-bold">8.2%</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Recent Withdrawals */}
        <Card className="bg-gray-900 border-gray-800">
          <div className="p-6 border-b border-gray-800">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Recent Withdrawals</h2>
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
              >
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
                <option value="all">All Time</option>
              </select>
            </div>
          </div>

          {/* Withdrawal List */}
          <div className="divide-y divide-gray-800">
            {recentWithdrawals.length > 0 ? (
              recentWithdrawals.map((withdrawal) => (
                <div key={withdrawal.id} className="p-4 hover:bg-gray-800/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center bg-green-500/20 text-green-400">
                        <ArrowUpRight className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-medium">{withdrawal.method}</p>
                        <p className="text-xs text-gray-500">{withdrawal.date.toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-400">${(withdrawal.amount / 100).toFixed(2)}</p>
                      <div className={`flex items-center gap-1 text-xs ${getStatusColor(withdrawal.status)}`}>
                        {getStatusIcon(withdrawal.status)}
                        <span className="capitalize">{withdrawal.status}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">
                <DollarSign className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No withdrawals yet</p>
              </div>
            )}
          </div>

          {/* View All Button */}
          {recentWithdrawals.length > 0 && (
            <div className="p-4 border-t border-gray-800 text-center">
              <Button variant="ghost" className="text-green-400 hover:text-green-300">
                View All Withdrawals
              </Button>
            </div>
          )}
        </Card>

        {/* Info Section */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-gray-900 border-gray-800 p-6">
            <h3 className="font-bold mb-3">Withdrawal Methods</h3>
            <ul className="text-sm text-gray-400 space-y-2">
              <li>✓ Bank Transfer (2-3 business days)</li>
              <li>✓ PayPal (Instant)</li>
              <li>✓ Crypto Wallet (Instant)</li>
              <li>✓ Check by Mail (5-7 business days)</li>
            </ul>
          </Card>

          <Card className="bg-gray-900 border-gray-800 p-6">
            <h3 className="font-bold mb-3">Earnings Tips</h3>
            <ul className="text-sm text-gray-400 space-y-2">
              <li>• Subscriptions are your most reliable income</li>
              <li>• Engage with your audience for more tips</li>
              <li>• Exclusive content drives premium subscriptions</li>
              <li>• Consistent uploads increase earnings</li>
            </ul>
          </Card>
        </div>
      </div>

      {/* Withdrawal Modal */}
      {showWithdrawalModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <Card className="bg-gray-900 border-gray-800 max-w-md w-full">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-6">Withdraw Earnings</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Withdrawal Amount</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                    <input
                      type="number"
                      placeholder="0.00"
                      max={availableBalance / 100}
                      className="w-full pl-7 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-green-500"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Available: ${(availableBalance / 100).toFixed(2)}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Withdrawal Method</label>
                  <select className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-green-500">
                    <option>Bank Transfer</option>
                    <option>PayPal</option>
                    <option>Crypto Wallet</option>
                    <option>Check by Mail</option>
                  </select>
                </div>

                <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <p className="text-sm text-green-400">
                    <strong>Note:</strong> Withdrawals are processed within 2-3 business days depending on your chosen method.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex gap-4">
                <Button
                  onClick={() => setShowWithdrawalModal(false)}
                  variant="outline"
                  className="flex-1 border-gray-700"
                >
                  Cancel
                </Button>
                <Button className="flex-1 bg-green-500 hover:bg-green-600 text-black font-bold">
                  Request Withdrawal
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
