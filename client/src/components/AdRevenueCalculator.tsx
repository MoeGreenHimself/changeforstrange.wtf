import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { BarChart3, TrendingUp, DollarSign, Zap } from 'lucide-react';

interface RevenueScenario {
  views: number;
  cpm: number;
  creatorShare: number;
  performanceBonus: number;
  totalEarnings: number;
}

export function AdRevenueCalculator() {
  const [monthlyViews, setMonthlyViews] = useState(500000);
  const [selectedCPM, setSelectedCPM] = useState(3.5);
  const [creatorTier, setCreatorTier] = useState('rising');

  const tiers = {
    emerging: { baseShare: 70, bonus: 5, minCPM: 2.5 },
    rising: { baseShare: 75, bonus: 7, minCPM: 3.5 },
    top: { baseShare: 80, bonus: 10, minCPM: 5.0 },
    elite: { baseShare: 85, bonus: 15, minCPM: 7.5 },
  };

  const currentTier = tiers[creatorTier as keyof typeof tiers];
  const cpm = Math.max(selectedCPM, currentTier.minCPM);

  const baseEarnings = (monthlyViews / 1000) * cpm;
  const creatorEarnings = baseEarnings * (currentTier.baseShare / 100);
  const bonusEarnings = creatorEarnings * (currentTier.bonus / 100);
  const totalEarnings = creatorEarnings + bonusEarnings;

  const youtubeEarnings = baseEarnings * 0.55;
  const twitchEarnings = baseEarnings * 0.55;
  const tiktokEarnings = (monthlyViews / 1000) * 0.5 * 0.2;

  const advantageVsYoutube = totalEarnings - youtubeEarnings;
  const percentageAdvantage = ((advantageVsYoutube / youtubeEarnings) * 100).toFixed(0);

  const scenarios: RevenueScenario[] = [
    {
      views: 100000,
      cpm,
      creatorShare: currentTier.baseShare,
      performanceBonus: currentTier.bonus,
      totalEarnings: (100000 / 1000) * cpm * ((currentTier.baseShare + currentTier.bonus) / 100),
    },
    {
      views: 500000,
      cpm,
      creatorShare: currentTier.baseShare,
      performanceBonus: currentTier.bonus,
      totalEarnings: (500000 / 1000) * cpm * ((currentTier.baseShare + currentTier.bonus) / 100),
    },
    {
      views: 1000000,
      cpm,
      creatorShare: currentTier.baseShare,
      performanceBonus: currentTier.bonus,
      totalEarnings:
        (1000000 / 1000) * cpm * ((currentTier.baseShare + currentTier.bonus) / 100),
    },
    {
      views: 5000000,
      cpm,
      creatorShare: currentTier.baseShare,
      performanceBonus: currentTier.bonus,
      totalEarnings:
        (5000000 / 1000) * cpm * ((currentTier.baseShare + currentTier.bonus) / 100),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-white flex items-center gap-2 mb-2">
          <BarChart3 className="w-8 h-8 text-purple-400" />
          Ad Revenue Calculator
        </h2>
        <p className="text-gray-400">See how much you can earn with STRANGE vs other platforms</p>
      </div>

      {/* Controls */}
      <Card className="bg-gray-900 border-gray-800 p-6 space-y-6">
        {/* Tier Selection */}
        <div>
          <label className="block text-white font-bold mb-3">Creator Tier</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {Object.entries(tiers).map(([key, tier]) => (
              <button
                key={key}
                onClick={() => setCreatorTier(key)}
                className={`p-3 rounded-lg font-bold transition-all ${
                  creatorTier === key
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                <p className="text-xs capitalize">{key}</p>
                <p className="text-sm">{tier.baseShare}%</p>
              </button>
            ))}
          </div>
        </div>

        {/* Monthly Views Slider */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="block text-white font-bold">Monthly Views</label>
            <p className="text-2xl font-black text-purple-400">
              {(monthlyViews / 1000000).toFixed(1)}M
            </p>
          </div>
          <Slider
            value={[monthlyViews]}
            onValueChange={(value) => setMonthlyViews(value[0])}
            min={10000}
            max={10000000}
            step={10000}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>10K</span>
            <span>10M</span>
          </div>
        </div>

        {/* CPM Slider */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="block text-white font-bold">CPM (Cost Per Mille)</label>
            <p className="text-2xl font-black text-blue-400">${cpm.toFixed(2)}</p>
          </div>
          <Slider
            value={[selectedCPM]}
            onValueChange={(value) => setSelectedCPM(value[0])}
            min={0.5}
            max={15}
            step={0.1}
            className="w-full"
          />
          <p className="text-xs text-gray-400 mt-2">
            Minimum for your tier: ${currentTier.minCPM}
          </p>
        </div>
      </Card>

      {/* Main Results */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Your Monthly Earnings</p>
          <p className="text-4xl font-black text-purple-400 mb-2">
            ${totalEarnings.toFixed(2)}
          </p>
          <p className="text-xs text-gray-400">
            {currentTier.baseShare}% base + {currentTier.bonus}% bonus
          </p>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">vs YouTube</p>
          <p className="text-4xl font-black text-green-400 mb-2">
            +${advantageVsYoutube.toFixed(2)}
          </p>
          <p className="text-xs text-green-300">{percentageAdvantage}% more earnings</p>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Annual Earnings</p>
          <p className="text-4xl font-black text-yellow-400 mb-2">
            ${(totalEarnings * 12).toFixed(0)}
          </p>
          <p className="text-xs text-yellow-300">Based on current projections</p>
        </Card>
      </div>

      {/* Breakdown */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-bold text-white mb-4">Earnings Breakdown</h3>
        <div className="space-y-3">
          <div className="bg-gray-800/50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-300">Total Ad Revenue (CPM)</p>
              <p className="font-bold text-white">${baseEarnings.toFixed(2)}</p>
            </div>
            <p className="text-xs text-gray-500">
              {(monthlyViews / 1000).toFixed(0)}K views × ${cpm.toFixed(2)} CPM
            </p>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-300">Your Share ({currentTier.baseShare}%)</p>
              <p className="font-bold text-white">${creatorEarnings.toFixed(2)}</p>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
              <div
                className="h-full bg-purple-500 rounded-full"
                style={{ width: `${currentTier.baseShare}%` }}
              />
            </div>
          </div>

          <div className="bg-yellow-500/10 rounded-lg p-4 border border-yellow-500/30">
            <div className="flex items-center justify-between mb-2">
              <p className="text-yellow-300 font-bold">Performance Bonus (+{currentTier.bonus}%)</p>
              <p className="font-bold text-yellow-400">${bonusEarnings.toFixed(2)}</p>
            </div>
            <p className="text-xs text-yellow-600">Earned for hitting engagement targets</p>
          </div>

          <div className="bg-green-500/10 rounded-lg p-4 border border-green-500/30 mt-4">
            <div className="flex items-center justify-between">
              <p className="text-green-300 font-bold text-lg">Total Monthly Earnings</p>
              <p className="font-black text-green-400 text-2xl">${totalEarnings.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Comparison Table */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-bold text-white mb-4">Platform Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="px-4 py-3 text-left font-bold text-gray-400">Platform</th>
                <th className="px-4 py-3 text-right font-bold text-gray-400">Monthly Earnings</th>
                <th className="px-4 py-3 text-right font-bold text-gray-400">Annual Earnings</th>
                <th className="px-4 py-3 text-right font-bold text-gray-400">vs STRANGE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              <tr className="bg-purple-500/10">
                <td className="px-4 py-3 font-bold text-purple-400">STRANGE</td>
                <td className="px-4 py-3 text-right font-bold text-purple-400">
                  ${totalEarnings.toFixed(2)}
                </td>
                <td className="px-4 py-3 text-right font-bold text-purple-400">
                  ${(totalEarnings * 12).toFixed(0)}
                </td>
                <td className="px-4 py-3 text-right font-bold text-purple-400">—</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-gray-300">YouTube</td>
                <td className="px-4 py-3 text-right text-gray-300">${youtubeEarnings.toFixed(2)}</td>
                <td className="px-4 py-3 text-right text-gray-300">
                  ${(youtubeEarnings * 12).toFixed(0)}
                </td>
                <td className="px-4 py-3 text-right text-red-400 font-bold">
                  -${(youtubeEarnings - totalEarnings).toFixed(2)}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-gray-300">Twitch</td>
                <td className="px-4 py-3 text-right text-gray-300">${twitchEarnings.toFixed(2)}</td>
                <td className="px-4 py-3 text-right text-gray-300">
                  ${(twitchEarnings * 12).toFixed(0)}
                </td>
                <td className="px-4 py-3 text-right text-red-400 font-bold">
                  -${(twitchEarnings - totalEarnings).toFixed(2)}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-gray-300">TikTok</td>
                <td className="px-4 py-3 text-right text-gray-300">${tiktokEarnings.toFixed(2)}</td>
                <td className="px-4 py-3 text-right text-gray-300">
                  ${(tiktokEarnings * 12).toFixed(0)}
                </td>
                <td className="px-4 py-3 text-right text-red-400 font-bold">
                  -${(tiktokEarnings - totalEarnings).toFixed(2)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {/* Scenario Projections */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-bold text-white mb-4">Growth Scenarios</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {scenarios.map((scenario) => (
            <div key={scenario.views} className="bg-gray-800/50 rounded-lg p-4">
              <p className="text-gray-400 text-sm mb-2">
                {(scenario.views / 1000000).toFixed(1)}M monthly views
              </p>
              <p className="text-2xl font-black text-green-400 mb-2">
                ${scenario.totalEarnings.toFixed(2)}/month
              </p>
              <p className="text-xs text-gray-500">
                ${(scenario.totalEarnings * 12).toFixed(0)}/year
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* CTA */}
      <div className="text-center">
        <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold text-lg px-8 py-6">
          <Zap className="w-5 h-5" />
          Start Earning Now
        </Button>
      </div>
    </div>
  );
}
