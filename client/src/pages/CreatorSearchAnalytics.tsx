import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Loader2, TrendingUp, Eye, MousePointerClick, Users } from "lucide-react";

interface TimeRange {
  value: number;
  label: string;
}

const TIME_RANGES: TimeRange[] = [
  { value: 7, label: "7 Days" },
  { value: 30, label: "30 Days" },
  { value: 90, label: "90 Days" },
];

export default function CreatorSearchAnalytics() {
  const [timeRange, setTimeRange] = useState(30);
  const [selectedTerm, setSelectedTerm] = useState<string | null>(null);

  // Fetch top search terms
  const { data: topTermsData, isLoading: topTermsLoading } = trpc.analytics.getTopSearchTerms.useQuery(
    { limit: 20, offset: 0 },
    { enabled: true }
  );

  // Fetch performance summary
  const { data: summaryData, isLoading: summaryLoading } = trpc.analytics.getPerformanceSummary.useQuery(
    { days: timeRange },
    { enabled: true }
  );

  // Fetch daily performance
  const { data: dailyData, isLoading: dailyLoading } = trpc.analytics.getDailyPerformance.useQuery(
    { startDate: undefined, endDate: undefined },
    { enabled: true }
  );

  // Fetch trends for selected term
  const { data: trendsData, isLoading: trendsLoading } = trpc.analytics.getSearchTermTrends.useQuery(
    { searchTerm: selectedTerm || "", startDate: undefined, endDate: undefined },
    { enabled: !!selectedTerm }
  );

  const topTerms = topTermsData?.data || [];
  const summary = summaryData?.data || {};
  const daily = dailyData?.data || [];
  const trends = trendsData?.data || [];

  // Prepare chart data for daily performance
  const dailyChartData = useMemo(() => {
    return daily.map((day: any) => ({
      date: day.date,
      impressions: day.totalImpressions || 0,
      clicks: day.totalClicks || 0,
      ctr: parseFloat(day.ctr) || 0,
    }));
  }, [daily]);

  // Prepare chart data for trends
  const trendsChartData = useMemo(() => {
    return trends.map((trend: any) => ({
      date: trend.date,
      impressions: trend.impressions || 0,
      clicks: trend.clicks || 0,
      ctr: parseFloat(trend.ctr) || 0,
    }));
  }, [trends]);

  const isLoading = topTermsLoading || summaryLoading || dailyLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Search Analytics</h1>
          <p className="text-muted-foreground">Track which search terms drive the most traffic to your content</p>
        </div>

        {/* Time Range Selector */}
        <div className="mb-6 flex gap-2">
          {TIME_RANGES.map((range) => (
            <Button
              key={range.value}
              variant={timeRange === range.value ? "default" : "outline"}
              onClick={() => setTimeRange(range.value)}
              size="sm"
            >
              {range.label}
            </Button>
          ))}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Impressions</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.totalImpressions?.toLocaleString() || 0}</div>
              <p className="text-xs text-muted-foreground">Videos shown in search results</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Clicks</CardTitle>
              <MousePointerClick className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.totalClicks?.toLocaleString() || 0}</div>
              <p className="text-xs text-muted-foreground">Users clicked your videos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg CTR</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(summary.avgCTR || 0).toFixed(2)}%</div>
              <p className="text-xs text-muted-foreground">Click-through rate</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Unique Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.totalUniqueUsers?.toLocaleString() || 0}</div>
              <p className="text-xs text-muted-foreground">People who saw your content</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="terms">Top Search Terms</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Daily Performance</CardTitle>
                <CardDescription>Impressions and clicks over time</CardDescription>
              </CardHeader>
              <CardContent>
                {dailyChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={dailyChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="impressions" stroke="#8884d8" name="Impressions" />
                      <Line type="monotone" dataKey="clicks" stroke="#82ca9d" name="Clicks" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No data available
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Top Search Terms Tab */}
          <TabsContent value="terms" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Top Search Terms</CardTitle>
                <CardDescription>Search terms driving the most traffic to your content</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topTerms.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-2 px-2 font-semibold">Search Term</th>
                            <th className="text-right py-2 px-2 font-semibold">Clicks</th>
                            <th className="text-right py-2 px-2 font-semibold">Impressions</th>
                            <th className="text-right py-2 px-2 font-semibold">CTR</th>
                            <th className="text-right py-2 px-2 font-semibold">Avg Position</th>
                            <th className="text-right py-2 px-2 font-semibold">Users</th>
                          </tr>
                        </thead>
                        <tbody>
                          {topTerms.map((term: any, idx: number) => (
                            <tr
                              key={idx}
                              className="border-b hover:bg-accent cursor-pointer"
                              onClick={() => setSelectedTerm(term.searchTerm)}
                            >
                              <td className="py-2 px-2 font-medium">{term.searchTerm}</td>
                              <td className="text-right py-2 px-2">{term.totalClicks?.toLocaleString() || 0}</td>
                              <td className="text-right py-2 px-2">{term.totalImpressions?.toLocaleString() || 0}</td>
                              <td className="text-right py-2 px-2">{(term.ctr || 0).toFixed(2)}%</td>
                              <td className="text-right py-2 px-2">{(term.avgPosition || 0).toFixed(1)}</td>
                              <td className="text-right py-2 px-2">{term.uniqueUsers?.toLocaleString() || 0}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No search term data available yet
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Trends Tab */}
          <TabsContent value="trends" className="space-y-4">
            {selectedTerm ? (
              <Card>
                <CardHeader>
                  <CardTitle>Trends for "{selectedTerm}"</CardTitle>
                  <CardDescription>Performance over time</CardDescription>
                </CardHeader>
                <CardContent>
                  {trendsLoading ? (
                    <div className="flex items-center justify-center h-[300px]">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : trendsChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={trendsChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="impressions" fill="#8884d8" name="Impressions" />
                        <Bar dataKey="clicks" fill="#82ca9d" name="Clicks" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                      No trend data available for this term
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8 text-muted-foreground">
                    Select a search term from the "Top Search Terms" tab to view trends
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
