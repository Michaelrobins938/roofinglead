'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
  BarChart3, 
  TrendingUp, 
  Users, 
  Phone, 
  Calendar, 
  DollarSign, 
  Target,
  Download,
  Settings,
  Bot,
  Filter,
  Presentation,
  Monitor
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface PerformanceData {
  dailyStats: Array<{
    date: string;
    dials: number;
    connects: number;
    demos: number;
    closes: number;
    revenue: number;
  }>;
  userPerformance: Array<{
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

interface AIInsight {
  id: string;
  title: string;
  description: string;
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  action: string;
  createdAt: string;
}

const EnhancedReporting = () => {
  const [performanceData, setPerformanceData] = useState<PerformanceData | null>(null);
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);
  const [dateRange, setDateRange] = useState('30d');
  const [loading, setLoading] = useState(true);
  const [activeReport, setActiveReport] = useState('overview');
  const [isGenerating, setIsGenerating] = useState(false);
  const [containerReady, setContainerReady] = useState(false);

  // Mock data initialization
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      const mockData: PerformanceData = {
        dailyStats: [
          { date: 'Oct 1', dials: 45, connects: 12, demos: 6, closes: 2, revenue: 2500 },
          { date: 'Oct 2', dials: 52, connects: 15, demos: 8, closes: 3, revenue: 3800 },
          { date: 'Oct 3', dials: 38, connects: 10, demos: 5, closes: 1, revenue: 1500 },
          { date: 'Oct 4', dials: 61, connects: 18, demos: 9, closes: 4, revenue: 4200 },
          { date: 'Oct 5', dials: 47, connects: 13, demos: 7, closes: 2, revenue: 2800 },
          { date: 'Oct 6', dials: 39, connects: 11, demos: 6, closes: 3, revenue: 3100 },
          { date: 'Oct 7', dials: 55, connects: 16, demos: 8, closes: 3, revenue: 3700 },
        ],
        userPerformance: [
          { name: 'Demo Setter', dials: 156, connects: 42, demos: 18, closes: 8, revenue: 24800 },
          { name: 'Demo Closer', dials: 142, connects: 38, demos: 16, closes: 7, revenue: 23600 },
          { name: 'Closer 1', dials: 89, connects: 24, demos: 12, closes: 5, revenue: 15000 },
          { name: 'Closer 2', dials: 76, connects: 19, demos: 9, closes: 3, revenue: 9000 },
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

      const mockInsights: AIInsight[] = [
        {
          id: '1',
          title: 'Demo Booking Efficiency',
          description: 'Demo booking rate increased by 23% in the last week',
          impact: 'HIGH',
          action: 'Maintain current demo scheduling efforts',
          createdAt: '2024-10-15T08:30:00Z'
        },
        {
          id: '2',
          title: 'Connect Rate Optimization',
          description: 'Best connect rate at 10-11 AM, 25% higher than other times',
          impact: 'MEDIUM',
          action: 'Schedule more calls during optimal time window',
          createdAt: '2024-10-15T09:15:00Z'
        },
        {
          id: '3',
          title: 'Vertical Performance',
          description: 'Technology vertical shows 35% higher close rate than average',
          impact: 'HIGH',
          action: 'Focus more efforts on technology sector',
          createdAt: '2024-10-15T10:00:00Z'
        },
        {
          id: '4',
          title: 'Follow-up Timing',
          description: '24-hour follow-up after demo shows 12% higher conversion',
          impact: 'MEDIUM',
          action: 'Implement automated 24-hour follow-up sequence',
          createdAt: '2024-10-14T16:45:00Z'
        }
      ];

      setPerformanceData(mockData);
      setAiInsights(mockInsights);
      setLoading(false);
    }, 800);

    // Set container ready after a short delay
    setTimeout(() => setContainerReady(true), 100);
  }, []);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4497'];

  const handleGenerateReport = () => {
    setIsGenerating(true);
    // Simulate report generation
    setTimeout(() => {
      setIsGenerating(false);
      alert('Presentation-ready report generated successfully!');
    }, 1500);
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'HIGH': return 'text-red-600 bg-red-100';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-100';
      case 'LOW': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Enhanced Reporting
          </CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  if (!performanceData) {
    return null;
  }

  const totalDials = performanceData.dailyStats.reduce((sum, day) => sum + day.dials, 0);
  const totalConnects = performanceData.dailyStats.reduce((sum, day) => sum + day.connects, 0);
  const totalDemos = performanceData.dailyStats.reduce((sum, day) => sum + day.demos, 0);
  const totalCloses = performanceData.dailyStats.reduce((sum, day) => sum + day.closes, 0);
  const totalRevenue = performanceData.dailyStats.reduce((sum, day) => sum + day.revenue, 0);
  const connectRate = totalDials > 0 ? (totalConnects / totalDials) * 100 : 0;
  const demoRate = totalConnects > 0 ? (totalDemos / totalConnects) * 100 : 0;
  // const closeRate = totalDemos > 0 ? (totalCloses / totalDemos) * 100 : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Enhanced Analytics & Reporting
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                AI-generated insights with interactive, drill-down analytics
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
                Filters
              </Button>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Customize
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Navigation Tabs */}
          <div className="border-b mb-6">
            <nav className="flex space-x-8">
              <Button
                variant={activeReport === 'overview' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveReport('overview')}
              >
                Overview
              </Button>
              <Button
                variant={activeReport === 'insights' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveReport('insights')}
              >
                <Bot className="h-4 w-4 mr-2" />
                AI Insights
              </Button>
              <Button
                variant={activeReport === 'presentation' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveReport('presentation')}
              >
                <Presentation className="h-4 w-4 mr-2" />
                Presentation
              </Button>
              <Button
                variant={activeReport === 'interactive' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveReport('interactive')}
              >
                <Monitor className="h-4 w-4 mr-2" />
                Interactive
              </Button>
            </nav>
          </div>

          {/* Overview Tab */}
          {activeReport === 'overview' && (
            <div className="space-y-6">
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
                          <AreaChart data={performanceData.dailyStats}>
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
                            data={performanceData.userPerformance}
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
                          <BarChart data={performanceData.funnelData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="value" name="Value">
                              {performanceData.funnelData.map((entry, index) => (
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
                          <LineChart data={performanceData.conversionTrends}>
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
                              data={performanceData.funnelData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            >
                              {performanceData.funnelData.map((entry, index) => (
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
            </div>
          )}

          {/* AI Insights Tab */}
          {activeReport === 'insights' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Bot className="h-5 w-5 text-blue-500" />
                  AI-Generated Insights
                </h3>
                <Button variant="outline">
                  <Bot className="h-4 w-4 mr-2" />
                  Generate Insights
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {aiInsights.map(insight => (
                  <div key={insight.id} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium">{insight.title}</h3>
                      <Badge className={getImpactColor(insight.impact)}>
                        {insight.impact}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{insight.description}</p>
                    <div className="flex justify-between items-center">
                      <div className="text-xs text-muted-foreground">
                        {new Date(insight.createdAt).toLocaleDateString()}
                      </div>
                      <Button size="sm" variant="outline" className="text-xs">
                        <TrendingUp className="h-3 w-3 mr-1" />
                        {insight.action}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              
              {isFeatureEnabled('AI_INSIGHTS') && (
                <Card>
                  <CardHeader>
                    <CardTitle>AI Recommendations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 border rounded bg-blue-50">
                        <h4 className="font-medium mb-2">Performance Optimization</h4>
                        <p className="text-sm">
                          Based on your data, scheduling more calls between 10-11 AM could increase conversions by 23%.
                        </p>
                      </div>
                      <div className="p-4 border rounded bg-green-50">
                        <h4 className="font-medium mb-2">Lead Qualification</h4>
                        <p className="text-sm">
                          Technology vertical shows 35% higher close rates. Consider focusing 60% of efforts in this area.
                        </p>
                      </div>
                      <div className="p-4 border rounded bg-yellow-50">
                        <h4 className="font-medium mb-2">Follow-up Timing</h4>
                        <p className="text-sm">
                          24-hour follow-up after demos increases booking rates by 12%. Consider implementing automated sequences.
                        </p>
                      </div>
                      <div className="p-4 border rounded bg-purple-50">
                        <h4 className="font-medium mb-2">Conversion Tracking</h4>
                        <p className="text-sm">
                          The demo → close conversion rate is 22% below industry average. Investigate potential roadblocks.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Presentation Tab */}
          {activeReport === 'presentation' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Presentation className="h-5 w-5" />
                  Presentation-Ready Reports
                </h3>
                <div className="flex gap-2">
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export PDF
                  </Button>
                  <Button variant="outline">
                    <Presentation className="h-4 w-4 mr-2" />
                    Export PPT
                  </Button>
                  <Button onClick={handleGenerateReport} disabled={isGenerating}>
                    {isGenerating ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 mr-2" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Bot className="h-4 w-4 mr-2" />
                        Generate Report
                      </>
                    )}
                  </Button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Executive Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 flex items-center justify-center border-2 border-dashed rounded-lg">
                      <div className="text-center">
                        <Presentation className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                        <p className="text-muted-foreground">Executive summary visualization</p>
                        <p className="text-sm text-muted-foreground mt-1">Total Pipeline: $68.9K</p>
                        <p className="text-sm text-muted-foreground">Close Rate: 17.4%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Team Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 flex items-center justify-center border-2 border-dashed rounded-lg">
                      <div className="text-center">
                        <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                        <p className="text-muted-foreground">Team performance metrics</p>
                        <p className="text-sm text-muted-foreground mt-1">Top Performer: Demo Setter</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <Card>
                <CardHeader>
                  <CardTitle>Customizable Dashboard</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {['KPIs', 'Trends', 'Comparison', 'Details'].map((section, idx) => (
                      <div key={idx} className="border rounded-lg p-4">
                        <h3 className="font-medium mb-2">{section}</h3>
                        <div className="h-32 border-2 border-dashed rounded-lg flex items-center justify-center text-muted-foreground">
                          {section} Chart
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Interactive Analytics Tab */}
          {activeReport === 'interactive' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Monitor className="h-5 w-5" />
                  Interactive Drill-Down Analytics
                </h3>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
                  <Button variant="outline" size="sm">
                    <Settings className="h-4 w-4 mr-2" />
                    Configure
                  </Button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Filters Panel */}
                <div className="lg:col-span-1 space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Filters</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium mb-1 block">Vertical</label>
                          <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                            <option>All Verticals</option>
                            <option>Technology</option>
                            <option>Marketing</option>
                            <option>Retail</option>
                            <option>Service</option>
                          </select>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium mb-1 block">User</label>
                          <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                            <option>All Users</option>
                            <option>Demo Setter</option>
                            <option>Demo Closer</option>
                            <option>Closer 1</option>
                            <option>Closer 2</option>
                          </select>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium mb-1 block">Date Range</label>
                          <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                            <option>Last 7 days</option>
                            <option>Last 30 days</option>
                            <option>Last 90 days</option>
                            <option>Custom Range</option>
                          </select>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Quick Insights</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="p-3 border rounded bg-blue-50">
                          <p className="font-medium text-sm">Top Performing Vertical</p>
                          <p className="text-sm">Technology</p>
                          <p className="text-xs text-muted-foreground">35% higher close rate</p>
                        </div>
                        <div className="p-3 border rounded bg-green-50">
                          <p className="font-medium text-sm">Best Time Window</p>
                          <p className="text-sm">10:00 - 11:00 AM</p>
                          <p className="text-xs text-muted-foreground">23% higher connect rate</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                
                {/* Interactive Chart */}
                <div className="lg:col-span-2 space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Performance by Vertical</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-96">
                        {!containerReady ? (
                          <div className="h-full flex items-center justify-center">
                            <div className="animate-pulse h-64 w-full bg-gray-100 rounded"></div>
                          </div>
                        ) : (
                          <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={200}>
                            <BarChart
                              data={[
                                { name: 'Technology', dials: 120, connects: 45, demos: 22, closes: 8 },
                                { name: 'Marketing', dials: 95, connects: 28, demos: 15, closes: 4 },
                                { name: 'Retail', dials: 78, connects: 22, demos: 10, closes: 3 },
                                { name: 'Service', dials: 110, connects: 32, demos: 14, closes: 5 }
                              ]}
                            >
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="name" />
                              <YAxis />
                              <Tooltip />
                              <Bar dataKey="dials" stackId="a" fill="#3b82f6" name="Dials" />
                              <Bar dataKey="connects" stackId="a" fill="#10b981" name="Connects" />
                              <Bar dataKey="demos" stackId="a" fill="#f59e0b" name="Demos" />
                              <Bar dataKey="closes" stackId="a" fill="#ef4444" name="Closes" />
                            </BarChart>
                          </ResponsiveContainer>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export { EnhancedReporting };