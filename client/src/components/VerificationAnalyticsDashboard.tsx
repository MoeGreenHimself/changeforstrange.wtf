import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  TrendingUp,
  Users,
  CheckCircle,
  AlertCircle,
  Clock,
  Zap,
  Shield,
  Eye,
} from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface AnalyticsData {
  totalVerifications: number;
  successfulVerifications: number;
  failedVerifications: number;
  spoofingDetected: number;
  avgProcessingTime: number;
  matchScoreDistribution: Array<{ range: string; count: number }>;
  spoofingDetectionRate: number;
  livenessPassRate: number;
  queueStats: {
    pending: number;
    processing: number;
    completed: number;
    failed: number;
    avgProcessingTime: number;
  };
  dailyTrend: Array<{
    date: string;
    successful: number;
    failed: number;
    spoofing: number;
  }>;
}

export function VerificationAnalyticsDashboard() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMetric, setSelectedMetric] = useState<'all' | 'success' | 'failed' | 'spoofing'>(
    'all'
  );

  useEffect(() => {
    // Fetch analytics data
    const fetchAnalytics = async () => {
      try {
        setIsLoading(true);
        // In a real implementation, this would call a tRPC procedure
        // For now, we'll use mock data
        const mockData: AnalyticsData = {
          totalVerifications: 1250,
          successfulVerifications: 1087,
          failedVerifications: 128,
          spoofingDetected: 35,
          avgProcessingTime: 4500, // milliseconds
          matchScoreDistribution: [
            { range: '0-25%', count: 35 },
            { range: '25-50%', count: 45 },
            { range: '50-75%', count: 128 },
            { range: '75-90%', count: 456 },
            { range: '90-100%', count: 586 },
          ],
          spoofingDetectionRate: (35 / 1250) * 100,
          livenessPassRate: (1087 / 1250) * 100,
          queueStats: {
            pending: 12,
            processing: 3,
            completed: 1087,
            failed: 35,
            avgProcessingTime: 4500,
          },
          dailyTrend: [
            { date: 'Mon', successful: 142, failed: 18, spoofing: 4 },
            { date: 'Tue', successful: 156, failed: 22, spoofing: 5 },
            { date: 'Wed', successful: 168, failed: 16, spoofing: 3 },
            { date: 'Thu', successful: 174, failed: 20, spoofing: 6 },
            { date: 'Fri', successful: 189, failed: 24, spoofing: 8 },
            { date: 'Sat', successful: 128, failed: 14, spoofing: 5 },
            { date: 'Sun', successful: 130, failed: 14, spoofing: 4 },
          ],
        };

        setAnalyticsData(mockData);
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (isLoading || !analyticsData) {
    return (
      <Card className="p-6 bg-card text-card-foreground">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Zap className="h-8 w-8 animate-spin mx-auto mb-2" />
            <p>Loading analytics...</p>
          </div>
        </div>
      </Card>
    );
  }

  const successRate = (analyticsData.successfulVerifications / analyticsData.totalVerifications) * 100;
  const failureRate = (analyticsData.failedVerifications / analyticsData.totalVerifications) * 100;
  const spoofingRate = (analyticsData.spoofingDetected / analyticsData.totalVerifications) * 100;

  const COLORS = ['#10b981', '#ef4444', '#f59e0b', '#8b5cf6', '#3b82f6'];

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 bg-card text-card-foreground border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Verifications</p>
              <p className="text-2xl font-bold mt-1">{analyticsData.totalVerifications}</p>
            </div>
            <Users className="h-8 w-8 text-primary/50" />
          </div>
        </Card>

        <Card className="p-4 bg-card text-card-foreground border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Success Rate</p>
              <p className="text-2xl font-bold mt-1">{successRate.toFixed(1)}%</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <Progress value={successRate} className="mt-2 h-1" />
        </Card>

        <Card className="p-4 bg-card text-card-foreground border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Spoofing Detected</p>
              <p className="text-2xl font-bold mt-1">{analyticsData.spoofingDetected}</p>
            </div>
            <Shield className="h-8 w-8 text-red-600" />
          </div>
          <p className="text-xs text-muted-foreground mt-2">{spoofingRate.toFixed(2)}% rate</p>
        </Card>

        <Card className="p-4 bg-card text-card-foreground border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Avg Processing</p>
              <p className="text-2xl font-bold mt-1">
                {(analyticsData.avgProcessingTime / 1000).toFixed(1)}s
              </p>
            </div>
            <Clock className="h-8 w-8 text-blue-600" />
          </div>
        </Card>
      </div>

      {/* Tabs for Different Views */}
      <Tabs defaultValue="trends" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="distribution">Distribution</TabsTrigger>
          <TabsTrigger value="queue">Queue Status</TabsTrigger>
        </TabsList>

        {/* Daily Trends */}
        <TabsContent value="trends" className="space-y-4">
          <Card className="p-6 bg-card text-card-foreground border border-border">
            <h3 className="text-lg font-semibold mb-4">7-Day Verification Trends</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analyticsData.dailyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: '#f3f4f6' }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="successful"
                  stroke="#10b981"
                  strokeWidth={2}
                  name="Successful"
                />
                <Line
                  type="monotone"
                  dataKey="failed"
                  stroke="#ef4444"
                  strokeWidth={2}
                  name="Failed"
                />
                <Line
                  type="monotone"
                  dataKey="spoofing"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  name="Spoofing"
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </TabsContent>

        {/* Match Score Distribution */}
        <TabsContent value="distribution" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="p-6 bg-card text-card-foreground border border-border">
              <h3 className="text-lg font-semibold mb-4">Match Score Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analyticsData.matchScoreDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="range" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1f2937',
                      border: '1px solid #374151',
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: '#f3f4f6' }}
                  />
                  <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-6 bg-card text-card-foreground border border-border">
              <h3 className="text-lg font-semibold mb-4">Verification Outcomes</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Successful', value: analyticsData.successfulVerifications },
                      { name: 'Failed', value: analyticsData.failedVerifications },
                      { name: 'Spoofing', value: analyticsData.spoofingDetected },
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value, percent }) =>
                      `${name}: ${((percent * 100).toFixed(0))}%`
                    }
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {COLORS.map((color, index) => (
                      <Cell key={`cell-${index}`} fill={color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1f2937',
                      border: '1px solid #374151',
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: '#f3f4f6' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </div>
        </TabsContent>

        {/* Queue Status */}
        <TabsContent value="queue" className="space-y-4">
          <Card className="p-6 bg-card text-card-foreground border border-border">
            <h3 className="text-lg font-semibold mb-6">Verification Queue Status</h3>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Pending</span>
                  <Badge variant="outline">{analyticsData.queueStats.pending}</Badge>
                </div>
                <Progress
                  value={(analyticsData.queueStats.pending / 100) * 100}
                  className="h-2"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Processing</span>
                  <Badge variant="outline">{analyticsData.queueStats.processing}</Badge>
                </div>
                <Progress
                  value={(analyticsData.queueStats.processing / 100) * 100}
                  className="h-2"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Completed</span>
                  <Badge variant="outline">{analyticsData.queueStats.completed}</Badge>
                </div>
                <Progress
                  value={(analyticsData.queueStats.completed / 1100) * 100}
                  className="h-2"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Failed</span>
                  <Badge variant="destructive">{analyticsData.queueStats.failed}</Badge>
                </div>
                <Progress
                  value={(analyticsData.queueStats.failed / 100) * 100}
                  className="h-2"
                />
              </div>

              <div className="pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Average Processing Time</span>
                  <span className="font-semibold">
                    {(analyticsData.queueStats.avgProcessingTime / 1000).toFixed(2)}s
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Detection Metrics */}
      <Card className="p-6 bg-card text-card-foreground border border-border">
        <h3 className="text-lg font-semibold mb-4">Detection Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-background/50 rounded-lg border border-border">
            <div className="flex items-center gap-2 mb-2">
              <Eye className="h-5 w-5 text-blue-600" />
              <span className="text-sm text-muted-foreground">Liveness Pass Rate</span>
            </div>
            <p className="text-2xl font-bold">{analyticsData.livenessPassRate.toFixed(1)}%</p>
          </div>

          <div className="p-4 bg-background/50 rounded-lg border border-border">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="h-5 w-5 text-red-600" />
              <span className="text-sm text-muted-foreground">Spoofing Detection Rate</span>
            </div>
            <p className="text-2xl font-bold">{analyticsData.spoofingDetectionRate.toFixed(2)}%</p>
          </div>

          <div className="p-4 bg-background/50 rounded-lg border border-border">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <span className="text-sm text-muted-foreground">Improvement Trend</span>
            </div>
            <p className="text-2xl font-bold">+2.3%</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
