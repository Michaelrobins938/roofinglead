'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  Phone, 
  Calendar, 
  DollarSign, 
  Target,
  Download,
  Filter
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface AnalyticsData {
  dailyStats: Array<{
    date: string;
    dials: number;
    connects: number;
    demos: number;
    closes: number;
    revenue: number;
  }>;
  performanceMetrics: Array<{
    name: string;
    dials: number;
    connects: number;
    demos: number;
    closes: number;
    revenue: number;
  }>;
  funnelData: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  conversionTrends: Array<{
    date: string;
    rate: number;
  }>;
}

const AnalyticsDashboard = () => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [dateRange, setDateRange] = useState('30d');
  const [loading, setLoading] = useState(true);
  const [containerReady, setContainerReady] = useState(false);

  // Mock data initialization
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      const mockData: AnalyticsData = {
        dailyStats: [
          { date: 'Oct 1', dials: 45, connects: 12, demos: 6, closes: 2, revenue: 2500 },
          { date: 'Oct 2', dials: 52, connects: 15, demos: 8, closes: 3, revenue: 3800 },
          { date: 'Oct 3', dials: 38, connects: 10, demos: 5, closes: 1, revenue: 1500 },
          { date: 'Oct 4', dials: 61, connects: 18, demos: 9, closes: 4, revenue: 4200 },
          { date: 'Oct 5', dials: 47, connects: 13, demos: 7, closes: 2, revenue: 2800 },
          { date: 'Oct 6', dials: 39, connects: 11, demos: 6, closes: 3, revenue: 3100 },
          { date: 'Oct 7', dials: 55, connects: 16, demos: 8, closes: 3, revenue: 3700 },
        ],
        performanceMetrics: [
          { name: 'Demo Setter', dials: 156, connects: 42, demos: 18, closes: 8, revenue: 12400 },
          { name: 'Demo Closer', dials: 142, connects: 38, demos: 16, closes: 7, revenue: 11800 },
          { name: 'Closer 1', dials: 89, connects: 24, demos: 12, closes: 5, revenue: 7500 },
          { name: 'Closer 2', dials: 76, connects: 19, demos: 9, closes: 3, revenue: 4500 },
        ],
        funnelData: [
          { name: 'Dials', value: 387, color: '#3b82f6' },
          { name: 'Connects', value: 104, color: '#10b981' },
          { name: 'Demos', value: 46, color: '#f59e0b' },
          { name: 'Closes', value: 20, color: '#ef4444' }
        ],
        conversionTrends: [
          { date: 'Oct 1', rate: 5.2 },
          { date: 'Oct 2', rate: 5.8 },
          { date: 'Oct 3', rate: 4.5 },
          { date: 'Oct 4', rate: 6.6 },
          { date: 'Oct 5', rate: 4.3 },
          { date: 'Oct 6', rate: 7.7 },
          { date: 'Oct 7', rate: 6.8 },
        ]
      };
      setAnalyticsData(mockData);
      setLoading(false);
    }, 800);

    // Set container ready after a short delay
    setTimeout(() => setContainerReady(true), 100);
  }, []);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4497'];

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Analytics Dashboard</CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  if (!analyticsData) {
    return null;
  }

  const totalDials = analyticsData.dailyStats.reduce((sum, day) => sum + day.dials, 0);
  const totalConnects = analyticsData.dailyStats.reduce((sum, day) => sum + day.connects, 0);
  const totalDemos = analyticsData.dailyStats.reduce((sum, day) => sum + day.demos, 0);
  const totalCloses = analyticsData.dailyStats.reduce((sum, day) => sum + day.closes, 0);
  const totalRevenue = analyticsData.dailyStats.reduce((sum, day) => sum + day.revenue, 0);
  const connectRate = totalDials > 0 ? (totalConnects / totalDials) * 100 : 0;
  const demoRate = totalConnects > 0 ? (totalDemos / totalConnects) * 100 : 0;
  // const closeRate = totalDemos > 0 ? (totalCloses / totalDemos) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
          <p className="text-muted-foreground">
            Track performance metrics and sales pipeline
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Dials</p>
              <p className="text-2xl font-bold">{totalDials}</p>
              <p className="text-xs text-green-600">↑ 12% from last period</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100">
              <Phone className="h-6 w-6 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Connect Rate</p>
              <p className="text-2xl font-bold">{connectRate.toFixed(1)}%</p>
              <p className="text-xs text-green-600">↑ 3.2% from last period</p>
            </div>
            <div className="p-3 rounded-full bg-green-100">
              <Target className="h-6 w-6 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Demo Rate</p>
              <p className="text-2xl font-bold">{demoRate.toFixed(1)}%</p>
              <p className="text-xs text-green-600">↑ 1.8% from last period</p>
            </div>
            <div className="p-3 rounded-full bg-yellow-100">
              <Calendar className="h-6 w-6 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Revenue</p>
              <p className="text-2xl font-bold">${totalRevenue.toLocaleString()}</p>
              <p className="text-xs text-green-600">↑ 15.4% from last period</p>
            </div>
            <div className="p-3 rounded-full bg-purple-100">
              <DollarSign className="h-6 w-6 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Activity Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Daily Activity Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              {!containerReady ? (
                <div className="h-full flex items-center justify-center">
                  <div className="animate-pulse h-48 w-full bg-gray-100 rounded"></div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={200}>
                  <AreaChart data={analyticsData.dailyStats}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="dials" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                    <Area type="monotone" dataKey="connects" stackId="2" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                    <Area type="monotone" dataKey="demos" stackId="3" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} />
                    <Area type="monotone" dataKey="closes" stackId="4" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Performance by User */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Performance by User
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              {!containerReady ? (
                <div className="h-full flex items-center justify-center">
                  <div className="animate-pulse h-48 w-full bg-gray-100 rounded"></div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={200}>
                  <BarChart
                    data={analyticsData.performanceMetrics}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis type="category" dataKey="name" />
                    <Tooltip />
                    <Bar dataKey="dials" fill="#3b82f6" name="Dials" />
                    <Bar dataKey="connects" fill="#10b981" name="Connects" />
                    <Bar dataKey="demos" fill="#f59e0b" name="Demos" />
                    <Bar dataKey="closes" fill="#ef4444" name="Closes" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Funnel */}
        <Card>
          <CardHeader>
            <CardTitle>Sales Funnel</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              {!containerReady ? (
                <div className="h-full flex items-center justify-center">
                  <div className="animate-pulse h-32 w-full bg-gray-100 rounded"></div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={200}>
                  <BarChart data={analyticsData.funnelData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" name="Value">
                      {analyticsData.funnelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Conversion Rate Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Conversion Rate Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              {!containerReady ? (
                <div className="h-full flex items-center justify-center">
                  <div className="animate-pulse h-32 w-full bg-gray-100 rounded"></div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={200}>
                  <LineChart data={analyticsData.conversionTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis unit="%" />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="rate"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      activeDot={{ r: 8 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Funnel Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Funnel Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              {!containerReady ? (
                <div className="h-full flex items-center justify-center">
                  <div className="animate-pulse h-32 w-full bg-gray-100 rounded"></div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={200}>
                  <PieChart>
                    <Pie
                      data={analyticsData.funnelData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name}: ${((percent as number) * 100).toFixed(0)}%`}
                    >
                      {analyticsData.funnelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [value, 'Count']} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Analytics Section (if enabled) */}
      {isFeatureEnabled('ADVANCED_ANALYTICS') && (
        <Card>
          <CardHeader>
            <CardTitle>Advanced Analytics</CardTitle>
            <p className="text-sm text-muted-foreground">
              In-depth performance analysis and forecasting
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">Predicted Close Rate</h3>
                <p className="text-2xl font-bold text-green-600">78.4%</p>
                <p className="text-xs text-muted-foreground">Based on current trends</p>
              </div>
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">Lead Velocity</h3>
                <p className="text-2xl font-bold text-blue-600">+12.3%</p>
                <p className="text-xs text-muted-foreground">Growth in lead generation</p>
              </div>
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">Conversion Potential</h3>
                <p className="text-2xl font-bold text-purple-600">$42.7K</p>
                <p className="text-xs text-muted-foreground">Potential revenue in pipeline</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export { AnalyticsDashboard };