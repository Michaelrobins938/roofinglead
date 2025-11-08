'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  TrendingUp, 
  AlertTriangle, 
  BarChart3,
  Target,
  Users,
  Phone,
  DollarSign,
  Calendar,
  Bot,
  Activity,
  Clock,
  Eye,
  Filter,
  Download,
  Settings
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface PerformanceTrendPoint {
  date: string;
  calls: number;
  connects: number;
  demos: number;
  revenue: number;
  conversionRate: number;
}

interface Anomaly {
  id: string;
  date: string;
  metric: string;
  actualValue: number;
  expectedValue: number;
  deviation: number; // percentage deviation
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  aiRecommendation: string;
}

interface PerformanceMetric {
  name: string;
  current: number;
  previous: number;
  change: number;
  changeType: 'positive' | 'negative';
}

const PerformanceTrendsChart = () => {
  const [trendData, setTrendData] = useState<PerformanceTrendPoint[]>([]);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [selectedMetric, setSelectedMetric] = useState<string>('all');
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [loading, setLoading] = useState(true);
  const [showAnomalyAnalysis, setShowAnomalyAnalysis] = useState(false);

  // Mock data initialization
  useEffect(() => {
    // Simulate API call to load trend data
    setTimeout(() => {
      // Generate mock trend data for the selected time range
      const dataPoints = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
      
      const mockTrendData: PerformanceTrendPoint[] = Array.from({ length: dataPoints }, (_, i) => {
        const date = new Date();
        if (timeRange === '7d') {
          date.setDate(date.getDate() - (dataPoints - 1 - i));
        } else {
          date.setDate(date.getDate() - (dataPoints - 1 - i));
        }
        
        const baseCalls = 40 + Math.sin(i * 0.3) * 15;
        const baseConnects = baseCalls * 0.25 + Math.random() * 5;
        const baseDemos = baseConnects * 0.3 + Math.random() * 2;
        const baseRevenue = baseDemos * 1200 + Math.random() * 500;
        
        return {
          date: date.toISOString().split('T')[0],
          calls: Math.floor(baseCalls + Math.random() * 20 - 10),
          connects: Math.floor(baseConnects + Math.random() * 5 - 2.5),
          demos: Math.floor(baseDemos + Math.random() * 3 - 1.5),
          revenue: Math.floor(baseRevenue + Math.random() * 1000 - 500),
          conversionRate: parseFloat((Math.random() * 0.1 + 0.22).toFixed(3)) // 22-32%
        };
      });
      
      // Generate mock anomalies (about 1-3 per time period)
      const mockAnomalies: Anomaly[] = [];
      if (dataPoints >= 7) {
        for (let i = 0; i < Math.min(3, Math.floor(dataPoints / 10) + 1); i++) {
          const anomalyDay = Math.floor(Math.random() * dataPoints);
          const metricTypes: (keyof PerformanceTrendPoint)[] = ['calls', 'connects', 'demos', 'revenue'];
          const metricType = metricTypes[Math.floor(Math.random() * metricTypes.length)];
          
          // Skip 'date' and 'conversionRate' for metric types
          if (metricType !== 'date' && metricType !== 'conversionRate') {
            const expectedValue = mockTrendData[anomalyDay][metricType];
            const actualValue = metricType === 'conversionRate' 
              ? expectedValue * (1 + (Math.random() > 0.5 ? 1.5 : -0.8)) // Conversion rate anomalies
              : expectedValue + (Math.random() > 0.5 ? 50 : -40); // Positive or negative anomaly
            
            const deviation = ((actualValue - expectedValue) / expectedValue) * 100;
            
            mockAnomalies.push({
              id: `anomaly-${Date.now()}-${i}`,
              date: mockTrendData[anomalyDay].date,
              metric: metricType,
              actualValue: actualValue,
              expectedValue: expectedValue,
              deviation,
              severity: Math.abs(deviation) > 50 ? 'critical' : 
                       Math.abs(deviation) > 30 ? 'high' : 
                       Math.abs(deviation) > 15 ? 'medium' : 'low',
              description: `Significant ${deviation > 0 ? 'increase' : 'decrease'} in ${metricType}`,
              aiRecommendation: deviation > 0 
                ? `Investigate what caused this increase and attempt to replicate` 
                : `Determine cause of decrease and adjust strategy accordingly`
            });
          }
        }
      }
      
      // Generate mock metrics
      const mockMetrics: PerformanceMetric[] = [
        { 
          name: 'Total Calls', 
          current: mockTrendData.reduce((sum, day) => sum + day.calls, 0), 
          previous: mockTrendData.reduce((sum, day) => sum + day.calls, 0) * 0.95,
          change: 5.2,
          changeType: 'positive'
        },
        { 
          name: 'Connect Rate', 
          current: mockTrendData.reduce((sum, day) => sum + day.connects, 0) / Math.max(1, mockTrendData.reduce((sum, day) => sum + day.calls, 0)),
          previous: 0.25,
          change: 2.3,
          changeType: 'positive'
        },
        { 
          name: 'Demos Booked', 
          current: mockTrendData.reduce((sum, day) => sum + day.demos, 0), 
          previous: mockTrendData.reduce((sum, day) => sum + day.demos, 0) * 0.88,
          change: 12.7,
          changeType: 'positive'
        },
        { 
          name: 'Revenue Generated', 
          current: mockTrendData.reduce((sum, day) => sum + day.revenue, 0), 
          previous: mockTrendData.reduce((sum, day) => sum + day.revenue, 0) * 0.92,
          change: 8.9,
          changeType: 'positive'
        }
      ];
      
      setTrendData(mockTrendData);
      setAnomalies(mockAnomalies);
      setMetrics(mockMetrics);
      setLoading(false);
    }, 800);
  }, [timeRange]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-destructive text-destructive-foreground';
      case 'high': return 'bg-red-500 text-white';
      case 'medium': return 'bg-yellow-500 text-yellow-900';
      case 'low': return 'bg-blue-500 text-blue-900';
      default: return 'bg-gray-500 text-gray-900';
    }
  };

  const getMetricChangeIcon = (changeType: string) => {
    if (changeType === 'positive') {
      return <TrendingUp className="h-4 w-4 text-green-500" />;
    } else {
      return <TrendingDown className="h-4 w-4 text-red-500" />;
    }
  };

  const getMetricChangeColor = (change: number) => {
    return change >= 0 ? 'text-green-600' : 'text-red-600';
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Performance Trends & Anomaly Detection
          </CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Performance Trends & Anomaly Detection
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                AI-powered analysis with real-time anomaly detection
              </p>
            </div>
            <div className="flex gap-2">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </select>
              <Button variant="outline" size="sm" onClick={() => setShowAnomalyAnalysis(!showAnomalyAnalysis)}>
                <AlertTriangle className="h-4 w-4 mr-2" />
                {anomalies.length} Anomalies
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Performance Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {metrics.map((metric, index) => (
              <div key={index} className="border rounded-lg p-4">
                <h3 className="font-medium text-sm text-muted-foreground mb-1">{metric.name}</h3>
                <div className="flex items-baseline justify-between">
                  <p className="text-2xl font-bold">
                    {index === 1 
                      ? `${(metric.current * 100).toFixed(1)}%` 
                      : index === 0 || index === 2 
                        ? metric.current.toLocaleString()
                        : `$${(metric.current).toLocaleString()}`}
                  </p>
                  <div className="flex items-center gap-1">
                    {getMetricChangeIcon(metric.changeType)}
                    <span className={`text-sm font-medium ${getMetricChangeColor(metric.change)}`}>
                      {metric.change >= 0 ? '+' : ''}{metric.change.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  vs previous {timeRange}: {metric.previous.toLocaleString()}
                </p>
              </div>
            ))}
          </div>

          {/* Chart Visualization */}
          <div className="border rounded-lg p-4 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium">Performance Trends</h3>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Phone className="h-4 w-4 mr-2" />
                  Calls
                </Button>
                <Button variant="outline" size="sm">
                  <Users className="h-4 w-4 mr-2" />
                  Connects
                </Button>
                <Button variant="outline" size="sm">
                  <Calendar className="h-4 w-4 mr-2" />
                  Demos
                </Button>
                <Button variant="outline" size="sm">
                  <DollarSign className="h-4 w-4 mr-2" />
                  Revenue
                </Button>
              </div>
            </div>
            
            {/* Mock Chart Visualization */}
            <div className="h-80 flex items-center justify-center bg-muted/30 rounded-lg">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">Performance trend visualization</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Interactive chart showing calls, connects, demos, and revenue over time
                </p>
                
                {/* Placeholder for actual chart */}
                <div className="mt-6 grid grid-cols-7 gap-2 max-w-4xl mx-auto">
                  {trendData.slice(0, 7).map((data, index) => (
                    <div key={index} className="flex flex-col items-center">
                      <div className="text-xs text-muted-foreground mb-1">
                        {new Date(data.date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </div>
                      <div className="flex items-end h-20 gap-0.5">
                        <div 
                          className="w-2 bg-blue-400 rounded-t" 
                          style={{ height: `${(data.calls / 100) * 80}px` }}
                        ></div>
                        <div 
                          className="w-2 bg-green-400 rounded-t" 
                          style={{ height: `${(data.connects / 40) * 80}px` }}
                        ></div>
                        <div 
                          className="w-2 bg-purple-400 rounded-t" 
                          style={{ height: `${(data.demos / 10) * 80}px` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Anomaly Detection Section */}
          {showAnomalyAnalysis && (
            <div className="border rounded-lg p-4 mb-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-medium flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  Detected Anomalies
                </h3>
                <Badge variant="outline">
                  {anomalies.length} anomalies detected
                </Badge>
              </div>
              
              {anomalies.length > 0 ? (
                <div className="space-y-4">
                  {anomalies.map(anomaly => (
                    <div key={anomaly.id} className="flex items-start p-4 border rounded-lg bg-red-50">
                      <div className="mr-4 mt-1">
                        <AlertTriangle className={`h-6 w-6 ${anomaly.severity === 'critical' ? 'text-red-600' : anomaly.severity === 'high' ? 'text-orange-500' : 'text-yellow-500'}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-medium">{anomaly.description}</h4>
                            <p className="text-sm text-muted-foreground mt-1">
                              On {new Date(anomaly.date).toLocaleDateString()} | Metric: {anomaly.metric}
                            </p>
                          </div>
                          <Badge className={getSeverityColor(anomaly.severity)}>
                            {anomaly.severity}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 mt-3">
                          <div>
                            <p className="text-xs text-muted-foreground">Expected Value</p>
                            <p className="font-medium">
                              {typeof anomaly.expectedValue === 'number' 
                                ? anomaly.expectedValue.toLocaleString() 
                                : anomaly.expectedValue}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Actual Value</p>
                            <p className="font-medium">
                              {typeof anomaly.actualValue === 'number' 
                                ? anomaly.actualValue.toLocaleString() 
                                : anomaly.actualValue}
                            </p>
                          </div>
                        </div>
                        
                        <div className="mt-3">
                          <p className="text-xs font-medium text-muted-foreground">AI Recommendation</p>
                          <p className="text-sm">{anomaly.aiRecommendation}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No anomalies detected in the selected period</p>
                  <p className="text-sm">Your performance is within expected parameters</p>
                </div>
              )}
            </div>
          )}

          {/* AI Insights and Predictions */}
          <div className="border rounded-lg p-4">
            <h3 className="font-medium mb-4 flex items-center gap-2">
              <Bot className="h-5 w-5" />
              AI Performance Insights
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Next Period Prediction
                </h4>
                <p className="text-2xl font-bold text-green-600">↑ 12.3%</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Based on current trends and seasonal patterns
                </p>
              </div>
              
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  Optimization Opportunities
                </h4>
                <ul className="text-sm space-y-1">
                  <li className="flex items-start gap-2">
                    <Clock className="h-4 w-4 mt-0.5 text-yellow-500" />
                    <span>Best calling time: 10-11 AM (23% higher connect rate)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Users className="h-4 w-4 mt-0.5 text-green-500" />
                    <span>Optimal call-to-demo ratio: 3.2:1</span>
                  </li>
                </ul>
              </div>
              
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Risk Assessment
                </h4>
                <div className="flex items-center gap-2">
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '25%' }}></div>
                  </div>
                  <span className="text-sm font-medium">Low Risk</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  25% chance of performance dip in next 7 days
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Comparison */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Performance Comparison
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4">
              <h4 className="font-medium mb-3">Current vs Previous Period</h4>
              <div className="space-y-3">
                {[
                  { metric: 'Total Calls', current: trendData.reduce((sum, day) => sum + day.calls, 0), previous: trendData.reduce((sum, day) => sum + day.calls, 0) * 0.95 },
                  { metric: 'Total Connects', current: trendData.reduce((sum, day) => sum + day.connects, 0), previous: trendData.reduce((sum, day) => sum + day.connects, 0) * 0.93 },
                  { metric: 'Demos Booked', current: trendData.reduce((sum, day) => sum + day.demos, 0), previous: trendData.reduce((sum, day) => sum + day.demos, 0) * 0.88 },
                  { metric: 'Revenue', current: trendData.reduce((sum, day) => sum + day.revenue, 0), previous: trendData.reduce((sum, day) => sum + day.revenue, 0) * 0.92 }
                ].map((item, index) => {
                  const change = ((item.current - item.previous) / item.previous) * 100;
                  const isPositive = change >= 0;
                  
                  return (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-sm">{item.metric}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{item.current.toLocaleString()}</span>
                        <Badge variant={isPositive ? "outline" : "destructive"} className={isPositive ? "text-green-600" : "text-red-600"}>
                          {isPositive ? '+' : ''}{change.toFixed(1)}%
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="border rounded-lg p-4">
              <h4 className="font-medium mb-3">By Day of Week</h4>
              <div className="space-y-3">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => (
                  <div key={day} className="flex items-center gap-2">
                    <span className="text-sm w-12">{day}</span>
                    <div className="flex-1 bg-muted rounded-full h-3">
                      <div 
                        className="bg-primary h-3 rounded-full" 
                        style={{ width: `${Math.random() * 80 + 20}%` }}
                      ></div>
                    </div>
                    <span className="text-xs w-12 text-right">
                      {Math.floor(Math.random() * 50 + 30)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { PerformanceTrendsChart };