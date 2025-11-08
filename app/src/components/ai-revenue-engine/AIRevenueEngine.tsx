// src/components/ai-revenue-engine/AIRevenueEngine.tsx

'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  Users, 
  Bot, 
  Zap, 
  Target,
  Calendar,
  MessageCircle,
  Phone,
  Mail,
  Activity,
  Play,
  Pause,
  RotateCcw,
  Search,
  Filter,
  Download,
  Upload,
  Settings,
  Brain,
  Lightbulb,
  TrendingDown
} from 'lucide-react';
import { toast } from 'sonner';

interface AIRevenueEngineProps {
  className?: string;
}

interface RevenueMetrics {
  totalRevenue: number;
  projectedRevenue: number;
  leadsProcessed: number;
  conversionRate: number;
  avgDealSize: number;
  roi: number;
}

interface RevenueTrend {
  date: string;
  revenue: number;
  leads: number;
}

interface AIInsight {
  id: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  category: 'lead' | 'conversion' | 'revenue' | 'efficiency';
  recommendation: string;
}

interface PerplexityIntegration {
  isEnabled: boolean;
  apiKey?: string;
  lastSync?: string;
  searchQueries: number;
  insightsGenerated: number;
}

export const AIRevenueEngine = ({ className }: AIRevenueEngineProps) => {
  const [isRunning, setIsRunning] = useState(false);
  const [metrics, setMetrics] = useState<RevenueMetrics>({
    totalRevenue: 0,
    projectedRevenue: 0,
    leadsProcessed: 0,
    conversionRate: 0,
    avgDealSize: 0,
    roi: 0
  });
  const [trends, setTrends] = useState<RevenueTrend[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [perplexityConfig, setPerplexityConfig] = useState<PerplexityIntegration>({
    isEnabled: false,
    lastSync: undefined,
    searchQueries: 0,
    insightsGenerated: 0
  });
  const [loading, setLoading] = useState(true);
  const [integrationLoading, setIntegrationLoading] = useState(false);

  // Simulate loading data
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      
      // Simulate API call to get revenue metrics
      setTimeout(() => {
        setMetrics({
          totalRevenue: 124567,
          projectedRevenue: 289345,
          leadsProcessed: 1247,
          conversionRate: 24.5,
          avgDealSize: 4850,
          roi: 420
        });
        
        setTrends([
          { date: 'Jan', revenue: 85000, leads: 92 },
          { date: 'Feb', revenue: 92000, leads: 105 },
          { date: 'Mar', revenue: 108000, leads: 118 },
          { date: 'Apr', revenue: 98000, leads: 112 },
          { date: 'May', revenue: 115000, leads: 128 },
          { date: 'Jun', revenue: 124567, leads: 135 }
        ]);
        
        setInsights([
          {
            id: '1',
            title: 'Lead Quality Improvement',
            description: 'Analysis shows 15% increase in lead quality from Indeed sources',
            impact: 'high',
            category: 'lead',
            recommendation: 'Increase budget allocation to Indeed campaigns by 20%'
          },
          {
            id: '2',
            title: 'Best Conversion Times',
            description: 'Peak conversion rates between 10-11 AM and 2-3 PM',
            impact: 'high',
            category: 'conversion',
            recommendation: 'Schedule outreach during peak conversion windows'
          },
          {
            id: '3',
            title: 'Deal Size Optimization',
            description: 'Deals from healthcare verticals average 30% higher value',
            impact: 'medium',
            category: 'revenue',
            recommendation: 'Focus nurturing efforts on healthcare prospects'
          },
          {
            id: '4',
            title: 'Call Timing Efficiency',
            description: 'Reduced call duration by 8% while maintaining connect rate',
            impact: 'medium',
            category: 'efficiency',
            recommendation: 'Continue using optimized call scripts'
          }
        ]);
        
        setLoading(false);
      }, 1000);
    };

    loadData();
  }, []);

  const startEngine = async () => {
    try {
      setIntegrationLoading(true);
      
      // Simulate starting the AI revenue engine
      setTimeout(() => {
        setIsRunning(true);
        setIntegrationLoading(false);
        toast.success('AI Revenue Engine started successfully');
      }, 800);
    } catch (error) {
      console.error('Error starting AI Revenue Engine:', error);
      toast.error('Failed to start AI Revenue Engine');
      setIntegrationLoading(false);
    }
  };

  const pauseEngine = async () => {
    try {
      setIntegrationLoading(true);
      
      // Simulate pausing the AI revenue engine
      setTimeout(() => {
        setIsRunning(false);
        setIntegrationLoading(false);
        toast.info('AI Revenue Engine paused');
      }, 600);
    } catch (error) {
      console.error('Error pausing AI Revenue Engine:', error);
      toast.error('Failed to pause AI Revenue Engine');
      setIntegrationLoading(false);
    }
  };

  const runPerplexityAnalysis = async () => {
    try {
      setIntegrationLoading(true);
      
      // Simulate Perplexity integration analysis
      setTimeout(() => {
        setPerplexityConfig(prev => ({
          ...prev,
          lastSync: new Date().toISOString(),
          searchQueries: prev.searchQueries + 5,
          insightsGenerated: prev.insightsGenerated + 3
        }));
        
        // Add new insights from Perplexity
        const newInsights: AIInsight[] = [
          {
            id: `perplexity-${Date.now()}`,
            title: 'Market Trend Analysis',
            description: 'Perplexity analysis reveals emerging trends in healthcare appointment booking',
            impact: 'high',
            category: 'revenue',
            recommendation: 'Adjust messaging to emphasize convenience and telehealth options'
          },
          {
            id: `perplexity-${Date.now() + 1}`,
            title: 'Competitor Pricing Insight',
            description: 'Analysis shows competitors are offering 15% higher commissions for healthcare vertical',
            impact: 'medium',
            category: 'revenue',
            recommendation: 'Review commission structure for healthcare deals'
          }
        ];
        
        setInsights(prev => [...newInsights, ...prev.slice(0, 6)]);
        setIntegrationLoading(false);
        toast.success('Perplexity analysis completed');
      }, 2000);
    } catch (error) {
      console.error('Error running Perplexity analysis:', error);
      toast.error('Failed to run Perplexity analysis');
      setIntegrationLoading(false);
    }
  };

  const togglePerplexityIntegration = () => {
    setPerplexityConfig(prev => ({
      ...prev,
      isEnabled: !prev.isEnabled
    }));
    
    if (!perplexityConfig.isEnabled) {
      toast.success('Perplexity integration enabled');
    } else {
      toast.info('Perplexity integration disabled');
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'lead': return <Users className="h-4 w-4" />;
      case 'conversion': return <Target className="h-4 w-4" />;
      case 'revenue': return <DollarSign className="h-4 w-4" />;
      case 'efficiency': return <Zap className="h-4 w-4" />;
      default: return <Lightbulb className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            AI Revenue Engine
          </CardTitle>
          <CardDescription>
            Loading revenue metrics and AI insights...
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
            <p>Loading AI Revenue Engine...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-blue-500" />
              <CardTitle>AI Revenue Engine</CardTitle>
              <Badge variant={isRunning ? 'default' : 'secondary'}>
                {isRunning ? 'Active' : 'Idle'}
              </Badge>
            </div>
            <CardDescription>
              AI-powered revenue optimization and lead processing
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={togglePerplexityIntegration}
              className="flex items-center gap-2"
            >
              <Search className="h-4 w-4" />
              Perplexity {perplexityConfig.isEnabled ? 'ON' : 'OFF'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => runPerplexityAnalysis()}
              disabled={!perplexityConfig.isEnabled || integrationLoading}
            >
              <Lightbulb className="h-4 w-4 mr-2" />
              Run Analysis
            </Button>
            <Button
              size="sm"
              onClick={isRunning ? pauseEngine : startEngine}
              disabled={integrationLoading}
            >
              {integrationLoading ? (
                <>
                  <RotateCcw className="h-4 w-4 mr-2 animate-spin" />
                  {isRunning ? 'Pausing...' : 'Starting...'}
                </>
              ) : isRunning ? (
                <>
                  <Pause className="h-4 w-4 mr-2" />
                  Pause Engine
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Start Engine
                </>
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Revenue Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className="h-4 w-4 text-blue-600" />
              <p className="text-xs text-blue-600 font-medium">Total Revenue</p>
            </div>
            <p className="text-xl font-bold">${(metrics.totalRevenue / 1000).toFixed(1)}K</p>
            <p className="text-xs text-blue-500">+12% from last month</p>
          </div>
          
          <div className="p-3 bg-green-50 rounded-lg border border-green-100">
            <div className="flex items-center gap-2 mb-1">
              <Target className="h-4 w-4 text-green-600" />
              <p className="text-xs text-green-600 font-medium">Projected</p>
            </div>
            <p className="text-xl font-bold">${(metrics.projectedRevenue / 1000).toFixed(1)}K</p>
            <p className="text-xs text-green-500">+18% target</p>
          </div>
          
          <div className="p-3 bg-purple-50 rounded-lg border border-purple-100">
            <div className="flex items-center gap-2 mb-1">
              <Users className="h-4 w-4 text-purple-600" />
              <p className="text-xs text-purple-600 font-medium">Leads Processed</p>
            </div>
            <p className="text-xl font-bold">{metrics.leadsProcessed}</p>
            <p className="text-xs text-purple-500">+8% from last week</p>
          </div>
          
          <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-100">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="h-4 w-4 text-yellow-600" />
              <p className="text-xs text-yellow-600 font-medium">Conversion</p>
            </div>
            <p className="text-xl font-bold">{metrics.conversionRate}%</p>
            <p className="text-xs text-yellow-500">+2.3% improvement</p>
          </div>
          
          <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100">
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className="h-4 w-4 text-indigo-600" />
              <p className="text-xs text-indigo-600 font-medium">Avg Deal</p>
            </div>
            <p className="text-xl font-bold">${metrics.avgDealSize.toLocaleString()}</p>
            <p className="text-xs text-indigo-500">+$240 from baseline</p>
          </div>
          
          <div className="p-3 bg-teal-50 rounded-lg border border-teal-100">
            <div className="flex items-center gap-2 mb-1">
              <Zap className="h-4 w-4 text-teal-600" />
              <p className="text-xs text-teal-600 font-medium">ROI</p>
            </div>
            <p className="text-xl font-bold">{metrics.roi}%</p>
            <p className="text-xs text-teal-500">+25% improvement</p>
          </div>
        </div>

        {/* Revenue Trend Chart */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">Revenue Trend</h3>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
          <div className="h-40 flex items-end gap-2 pt-4 border rounded-lg bg-muted/30 p-4">
            {trends.map((trend, index) => (
              <div key={index} className="flex flex-col items-center flex-1">
                <div 
                  className="w-full bg-gradient-to-t from-blue-500 to-blue-300 rounded-t hover:opacity-75 transition-opacity"
                  style={{ height: `${(trend.revenue / 150000) * 100}%` }}
                ></div>
                <span className="text-xs mt-2 text-muted-foreground">{trend.date}</span>
                <span className="text-xs font-medium">${(trend.revenue / 1000).toFixed(0)}K</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI Insights */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">AI-Powered Insights</h3>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Configure AI
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights.map((insight) => (
              <div 
                key={insight.id} 
                className="border rounded-lg p-4 hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className={`p-2 rounded-lg ${
                      insight.impact === 'high' ? 'bg-red-100 text-red-600' :
                      insight.impact === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                      'bg-green-100 text-green-600'
                    }`}>
                      {getCategoryIcon(insight.category)}
                    </div>
                    <div>
                      <h4 className="font-medium">{insight.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{insight.description}</p>
                      <p className="text-sm mt-2 font-medium">Recommendation: {insight.recommendation}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className={getImpactColor(insight.impact)}>
                    {insight.impact}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Perplexity Integration Status */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">Perplexity AI Integration</h3>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {perplexityConfig.isEnabled ? 'Enabled' : 'Disabled'}
              </span>
              <Button
                size="sm"
                variant={perplexityConfig.isEnabled ? "destructive" : "default"}
                onClick={togglePerplexityIntegration}
              >
                {perplexityConfig.isEnabled ? 'Disable' : 'Enable'}
              </Button>
            </div>
          </div>
          {perplexityConfig.isEnabled ? (
            <div className="border rounded-lg p-4 bg-blue-50">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Last Analysis</p>
                  <p className="font-medium">
                    {perplexityConfig.lastSync 
                      ? new Date(perplexityConfig.lastSync).toLocaleString() 
                      : 'Never'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Search Queries</p>
                  <p className="font-medium">{perplexityConfig.searchQueries}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Insights Generated</p>
                  <p className="font-medium">{perplexityConfig.insightsGenerated}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${isRunning ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                    <span className="text-sm">
                      {isRunning ? 'Analyzing market trends' : 'Ready'}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-3">
                Perplexity AI enhances advisor recommendations with real-time market research and competitive intelligence.
              </p>
            </div>
          ) : (
            <div className="border rounded-lg p-4 text-center text-muted-foreground">
              <Search className="h-10 w-10 mx-auto mb-2 opacity-50" />
              <p>Perplexity AI integration is disabled</p>
              <p className="text-sm">Enable to get real-time market insights and competitive analysis</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};