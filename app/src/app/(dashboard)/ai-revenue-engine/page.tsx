// src/app/(dashboard)/ai-revenue-engine/page.tsx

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
  Target, 
  Zap, 
  Mail, 
  MessageCircle, 
  Phone, 
  Calendar,
  Bot,
  Activity,
  Lightbulb,
  Search,
  Settings,
  Play,
  Pause,
  RotateCcw,
  Plus
} from 'lucide-react';
import { toast } from 'sonner';
import { AIRevenueEngine } from '@/components/ai-revenue-engine/AIRevenueEngine';

interface RevenueMetric {
  id: string;
  name: string;
  value: string;
  change: string;
  icon: React.ReactNode;
  trend: 'up' | 'down';
}

interface AICampaign {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'draft' | 'completed';
  leadsProcessed: number;
  conversions: number;
  revenueGenerated: number;
  roi: number;
}

export default function AIRevenueEnginePage() {
  const [metrics, setMetrics] = useState<Record<string, any>>({});
  const [campaigns, setCampaigns] = useState<AICampaign[]>([]);
  const [insights, setInsights] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [engineActive, setEngineActive] = useState(false);
  const [integrationStatus, setIntegrationStatus] = useState({
    perplexity: false,
    openai: true,
    calendar: true
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Simulate API calls to load dashboard data
      setTimeout(() => {
        setMetrics({
          totalRevenue: '$124,567',
          projectedRevenue: '$289,345',
          leadsProcessed: '1,247',
          conversionRate: '24.5%',
          avgDealSize: '$4,850',
          roi: '420%'
        });

        setCampaigns([
          {
            id: '1',
            name: 'Indeed Lead Nurturing',
            status: 'active',
            leadsProcessed: 423,
            conversions: 32,
            revenueGenerated: 98500,
            roi: 340
          },
          {
            id: '2',
            name: 'Prioritized Target Outreach',
            status: 'active',
            leadsProcessed: 298,
            conversions: 24,
            revenueGenerated: 72400,
            roi: 290
          },
          {
            id: '3',
            name: 'Competitor Analysis Follow-up',
            status: 'paused',
            leadsProcessed: 156,
            conversions: 8,
            revenueGenerated: 24100,
            roi: 180
          }
        ]);

        setInsights([
          {
            id: '1',
            title: 'Lead Quality Improvement',
            description: 'Indeed leads show 15% higher conversion rate than average',
            impact: 'high',
            category: 'lead-generation',
            recommendation: 'Increase Indeed ad spend by 20%'
          },
          {
            id: '2',
            title: 'Best Times for Outreach',
            description: '10-11AM and 2-3PM show 32% higher connect rates',
            impact: 'high',
            category: 'outreach',
            recommendation: 'Reschedule power hour to these windows'
          },
          {
            id: '3',
            title: 'Vertical-Specific Patterns',
            description: 'Healthcare vertical has 40% higher deal closure rate',
            impact: 'medium',
            category: 'conversion',
            recommendation: 'Focus nurturing on healthcare prospects'
          }
        ]);

        setLoading(false);
      }, 800);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
      setLoading(false);
    }
  };

  const toggleEngine = async () => {
    try {
      if (engineActive) {
        // Pause the engine
        setEngineActive(false);
        toast.info('AI Revenue Engine paused');
      } else {
        // Start the engine
        setEngineActive(true);
        toast.success('AI Revenue Engine started');
        
        // Simulate engine processing
        setTimeout(() => {
          toast.success('AI Revenue Engine is optimizing your revenue processes');
        }, 2000);
      }
    } catch (error) {
      console.error('Error toggling AI engine:', error);
      toast.error('Failed to toggle AI Revenue Engine');
    }
  };

  const runPerplexityAnalysis = async () => {
    try {
      toast.promise(
        new Promise<void>((resolve) => {
          setTimeout(() => {
            toast.success('Market analysis completed');
            resolve();
          }, 2000);
        }),
        {
          loading: 'Running market analysis with Perplexity...',
          success: 'Market analysis completed!',
          error: 'Analysis failed'
        }
      );
    } catch (error) {
      console.error('Error running Perplexity analysis:', error);
      toast.error('Failed to run market analysis');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p>Loading AI Revenue Engine...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Bot className="h-8 w-8 text-blue-500" />
            <h1 className="text-3xl font-bold tracking-tight">AI Revenue Engine</h1>
            <Badge variant={engineActive ? "default" : "secondary"}>
              {engineActive ? 'ACTIVE' : 'INACTIVE'}
            </Badge>
          </div>
          <p className="text-muted-foreground">
            AI-powered revenue optimization and lead processing automation
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            onClick={runPerplexityAnalysis}
            disabled={!integrationStatus.perplexity}
          >
            <Search className="h-4 w-4 mr-2" />
            Market Analysis
          </Button>
          <Button onClick={toggleEngine}>
            {engineActive ? (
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

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalRevenue}</div>
            <p className="text-xs text-muted-foreground">+12% from last month</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Projected Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.projectedRevenue}</div>
            <p className="text-xs text-muted-foreground">+18% target achievement</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Leads Processed</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.leadsProcessed}</div>
            <p className="text-xs text-muted-foreground">+8% from last week</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.conversionRate}</div>
            <p className="text-xs text-muted-foreground">+3.2% improvement</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Deal Size</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.avgDealSize}</div>
            <p className="text-xs text-muted-foreground">+$240 from baseline</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ROI</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.roi}</div>
            <p className="text-xs text-muted-foreground">+25% improvement</p>
          </CardContent>
        </Card>
      </div>

      {/* AI Revenue Engine Component */}
      <AIRevenueEngine />

      {/* Active Campaigns */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Active AI Campaigns
              </CardTitle>
              <CardDescription>
                Current AI-powered outreach campaigns
              </CardDescription>
            </div>
            <Button variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Create Campaign
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {campaigns.map((campaign) => (
              <div 
                key={campaign.id} 
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">{campaign.name}</h3>
                    <Badge variant={campaign.status === 'active' ? 'default' : campaign.status === 'paused' ? 'secondary' : 'outline'}>
                      {campaign.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{campaign.leadsProcessed} leads processed</p>
                </div>
                <div className="grid grid-cols-3 gap-4 text-right">
                  <div>
                    <p className="text-sm text-muted-foreground">Conversions</p>
                    <p className="font-medium">{campaign.conversions}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Revenue</p>
                    <p className="font-medium">${(campaign.revenueGenerated / 1000).toFixed(1)}K</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">ROI</p>
                    <p className="font-medium">{campaign.roi}%</p>
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <Button variant="outline" size="sm">
                    <Settings className="h-4 w-4" />
                  </Button>
                  <Button size="sm">
                    {campaign.status === 'active' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* AI Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            AI-Powered Insights
          </CardTitle>
          <CardDescription>
            Actionable business insights generated by AI analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {insights.map((insight) => (
              <Card key={insight.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    {insight.impact === 'high' ? (
                      <Target className="h-4 w-4 text-red-500" />
                    ) : insight.impact === 'medium' ? (
                      <Target className="h-4 w-4 text-yellow-500" />
                    ) : (
                      <Target className="h-4 w-4 text-green-500" />
                    )}
                    {insight.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">{insight.description}</p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className={
                      insight.impact === 'high' ? 'border-red-200 text-red-600' :
                      insight.impact === 'medium' ? 'border-yellow-200 text-yellow-600' :
                      'border-green-200 text-green-600'
                    }>
                      {insight.impact} impact
                    </Badge>
                    <Button variant="outline" size="sm">
                      Implement
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Integration Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            AI Service Integrations
          </CardTitle>
          <CardDescription>
            Status of connected AI and automation services
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${
                  integrationStatus.openai ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                }`}>
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-medium">OpenAI</h3>
                  <p className="text-sm text-muted-foreground">Large language models</p>
                </div>
              </div>
              <Badge variant={integrationStatus.openai ? "default" : "secondary"}>
                {integrationStatus.openai ? "Connected" : "Disconnected"}
              </Badge>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${
                  integrationStatus.perplexity ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                }`}>
                  <Search className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-medium">Perplexity AI</h3>
                  <p className="text-sm text-muted-foreground">Market research & analysis</p>
                </div>
              </div>
              <Badge variant={integrationStatus.perplexity ? "default" : "secondary"}>
                {integrationStatus.perplexity ? "Connected" : "Disconnected"}
              </Badge>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${
                  integrationStatus.calendar ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                }`}>
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-medium">Calendar</h3>
                  <p className="text-sm text-muted-foreground">Scheduling & meetings</p>
                </div>
              </div>
              <Badge variant={integrationStatus.calendar ? "default" : "secondary"}>
                {integrationStatus.calendar ? "Connected" : "Disconnected"}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}