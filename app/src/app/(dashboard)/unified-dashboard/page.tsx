'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Phone, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Calendar, 
  MessageSquare,
  Bot,
  Zap,
  ArrowUpRight,
  Activity,
  BarChart3,
  Settings,
  Grid3X3,
  Brain,
  Workflow,
  Mail,
  Send,
  PieChart,
  Smartphone,
  Globe,
  Building2,
  Palette,
  Target,
  RefreshCw,
  Filter,
  Search,
  Plus,
  Clock,
  Award,
  FileText
} from 'lucide-react';
import { LeadManagement } from '@/components/features/LeadManagement';
import { LeadGeneration } from '@/components/features/LeadGeneration';
import { CommunicationHub } from '@/components/features/CommunicationHub';
import { AdvancedCalendar } from '@/components/features/AdvancedCalendar';
import { AnalyticsDashboard } from '@/components/features/AnalyticsDashboard';
import { AIPredictiveScoring } from '@/components/features/AIPredictiveScoring';
import { ChannelOptimization } from '@/components/features/ChannelOptimization';
import { WorkflowAutomation } from '@/components/features/WorkflowAutomation';
import { SmartScheduling } from '@/components/features/SmartScheduling';
import { PipelineEnhancement } from '@/components/features/PipelineEnhancement';
import { EnhancedReporting } from '@/components/features/EnhancedReporting';
import { UIUXEnhancement } from '@/components/features/UIUXEnhancement';
import { AgencyWhiteLabel } from '@/components/features/AgencyWhiteLabel';
import { AIEnhancement } from '@/components/features/AIEnhancement';
import { GHLIntegration } from '@/components/features/GHLIntegration';
import { isFeatureEnabled } from '@/lib/feature-flags';
import { LoadingState, LoadingSkeleton } from '@/components/ui/loading-states';

// Mock data interfaces
interface DashboardStats {
  totalCalls: number;
  totalConnects: number;
  totalDemos: number;
  totalRevenue: number;
  todayCalls: number;
  todayConnects: number;
  conversionRate: number;
  avgDealValue: number;
}

interface RecentActivity {
  id: string;
  type: 'call' | 'demo' | 'deal' | 'sms' | 'email';
  account: string;
  description: string;
  timestamp: string;
  status: 'success' | 'pending' | 'failed';
}

interface PerformanceTrendsData {
  x: string;
  y: number;
  connects: number;
  demos: number;
}

const UnifiedDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState<DashboardStats>({
    totalCalls: 0,
    totalConnects: 0,
    totalDemos: 0,
    totalRevenue: 0,
    todayCalls: 0,
    todayConnects: 0,
    conversionRate: 0,
    avgDealValue: 0
  });

  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [performanceTrends, setPerformanceTrends] = useState<PerformanceTrendsData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data initialization
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Mock stats
        setStats({
          totalCalls: 1247,
          totalConnects: 324,
          totalDemos: 89,
          totalRevenue: 42750,
          todayCalls: 42,
          todayConnects: 12,
          conversionRate: 26.0,
          avgDealValue: 1750
        });

        // Mock activity
        const mockActivity: RecentActivity[] = [
          { id: '1', type: 'call', account: 'Tech Solutions Inc.', description: 'Connected with decision maker', timestamp: '2 minutes ago', status: 'success' },
          { id: '2', type: 'demo', account: 'Marketing Pros LLC', description: 'Demo scheduled for tomorrow', timestamp: '15 minutes ago', status: 'success' },
          { id: '3', type: 'email', account: 'Retail Dynamics', description: 'Follow-up email sent', timestamp: '1 hour ago', status: 'success' },
          { id: '4', type: 'deal', account: 'Innovate Co.', description: 'New deal created', timestamp: '3 hours ago', status: 'success' },
          { id: '5', type: 'sms', account: 'Global Services', description: 'SMS campaign sent', timestamp: '5 hours ago', status: 'success' },
        ];
        setRecentActivity(mockActivity);

        // Mock trends data
        const mockTrends: PerformanceTrendsData[] = Array.from({ length: 30 }, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - (29 - i));
          return {
            x: date.toISOString().split('T')[0],
            y: Math.floor(Math.random() * 20) + 5, // Mock call data
            connects: Math.floor(Math.random() * 8) + 2, // Mock connect data
            demos: Math.floor(Math.random() * 5) + 1 // Mock demo data
          };
        });
        setPerformanceTrends(mockTrends);

        setLastUpdated(new Date());
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    // Simulate refresh
    setTimeout(() => {
      setRefreshing(false);
      setLastUpdated(new Date());
    }, 1000);
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hours ago`;
    return `${Math.floor(diffInMinutes / 1440)} days ago`;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'call': return <Phone className="h-4 w-4" />;
      case 'demo': return <Calendar className="h-4 w-4" />;
      case 'deal': return <DollarSign className="h-4 w-4" />;
      case 'sms': return <MessageSquare className="h-4 w-4" />;
      case 'email': return <Mail className="h-4 w-4" />;
      default: return <Zap className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'failed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const renderOverview = () => (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">Sales Operations Dashboard</h1>
            <Badge variant="outline">Lead to Close</Badge>
          </div>
          <p className="text-muted-foreground mt-1">
            Complete sales pipeline from lead generation to client close
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Button variant="outline">
            <Calendar className="h-4 w-4 mr-2" />
            Schedule
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Lead
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search leads, clients, deals, activities..."
          className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Process Stage Indicators */}
      <div className="bg-card rounded-xl border p-6">
        <h3 className="text-lg font-semibold mb-4">Sales Pipeline Status</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{formatNumber(stats.totalCalls)}</div>
            <div className="text-sm text-muted-foreground">Prospects</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{formatNumber(stats.totalConnects)}</div>
            <div className="text-sm text-muted-foreground">Qualified</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{formatNumber(stats.totalDemos)}</div>
            <div className="text-sm text-muted-foreground">Engaged</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-emerald-600">{formatCurrency(stats.totalRevenue)}</div>
            <div className="text-sm text-muted-foreground">Closed</div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lead Pipeline */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Lead Pipeline
              </CardTitle>
              <Button variant="outline" size="sm">
                <Target className="h-4 w-4 mr-2" />
                Prioritize
              </Button>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                {/* Enhanced Lead Pipeline Visualization */}
                <div className="h-full flex items-center justify-center border-2 border-dashed rounded-lg">
                  <div className="text-center">
                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-muted-foreground">Lead Pipeline Visualization</p>
                    <p className="text-sm text-muted-foreground mt-1">See all leads through the sales process</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Recent Activity
            </CardTitle>
            <Button variant="outline" size="sm">
              <Zap className="h-4 w-4 mr-2" />
              Actions
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.length > 0 ? (
                recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <div className={`p-2 rounded-full ${getStatusColor(activity.status)}`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{activity.account}</p>
                      <p className="text-sm text-muted-foreground truncate">{activity.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">{activity.timestamp}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No recent activity</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI-Predictive Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-blue-500" />
            AI-Powered Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4 bg-blue-50">
              <h3 className="font-medium mb-2">Next Action</h3>
              <p className="text-sm">Call Tech Solutions Inc.</p>
              <p className="text-xs text-muted-foreground mt-1">87% close probability</p>
            </div>
            <div className="border rounded-lg p-4 bg-yellow-50">
              <h3 className="font-medium mb-2">Best Time</h3>
              <p className="text-sm">10-11 AM today</p>
              <p className="text-xs text-muted-foreground mt-1">23% higher connect rate</p>
            </div>
            <div className="border rounded-lg p-4 bg-green-50">
              <h3 className="font-medium mb-2">Channel</h3>
              <p className="text-sm">Email for Marketing Pros</p>
              <p className="text-xs text-muted-foreground mt-1">Based on engagement patterns</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Process Stage Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4" />
              Lead Generation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-blue-600">{formatNumber(stats.totalCalls)}</p>
            <p className="text-sm text-muted-foreground">Prospects identified</p>
            <div className="mt-4">
              <Button className="w-full" variant="outline">
                Add New Leads
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4" />
              Qualification
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">{formatNumber(stats.totalConnects)}</p>
            <p className="text-sm text-muted-foreground">Qualified leads</p>
            <div className="mt-4">
              <Button className="w-full" variant="outline">
                Review Leads
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4" />
              Engagement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-purple-600">{formatNumber(stats.totalDemos)}</p>
            <p className="text-sm text-muted-foreground">Active demos</p>
            <div className="mt-4">
              <Button className="w-full" variant="outline">
                Schedule Demos
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <DollarSign className="h-4 w-4" />
              Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-emerald-600">{formatCurrency(stats.totalRevenue)}</p>
            <p className="text-sm text-muted-foreground">Closed deals</p>
            <div className="mt-4">
              <Button className="w-full" variant="outline">
                View Payouts
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            <button className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-muted transition-colors group">
              <div className="p-3 rounded-full bg-blue-100 group-hover:bg-blue-200 transition-colors mb-2">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <span className="text-sm">Leads</span>
            </button>
            <button className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-muted transition-colors group">
              <div className="p-3 rounded-full bg-green-100 group-hover:bg-green-200 transition-colors mb-2">
                <Phone className="h-6 w-6 text-green-600" />
              </div>
              <span className="text-sm">Call</span>
            </button>
            <button className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-muted transition-colors group">
              <div className="p-3 rounded-full bg-purple-100 group-hover:bg-purple-200 transition-colors mb-2">
                <Calendar className="h-6 w-6 text-purple-600" />
              </div>
              <span className="text-sm">Calendar</span>
            </button>
            <button className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-muted transition-colors group">
              <div className="p-3 rounded-full bg-orange-100 group-hover:bg-orange-200 transition-colors mb-2">
                <Target className="h-6 w-6 text-orange-600" />
              </div>
              <span className="text-sm">Pipeline</span>
            </button>
            <button className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-muted transition-colors group">
              <div className="p-3 rounded-full bg-teal-100 group-hover:bg-teal-200 transition-colors mb-2">
                <Bot className="h-6 w-6 text-teal-600" />
              </div>
              <span className="text-sm">AI Advisor</span>
            </button>
            <button className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-muted transition-colors group">
              <div className="p-3 rounded-full bg-indigo-100 group-hover:bg-indigo-200 transition-colors mb-2">
                <BarChart3 className="h-6 w-6 text-indigo-600" />
              </div>
              <span className="text-sm">Analytics</span>
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderAllFeatures = () => (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-2xl font-bold">All-in-One Dashboard</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Widget
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GHLIntegration />
        <div className="space-y-6">
          <LeadManagement />
          <CommunicationHub />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AdvancedCalendar />
        <AnalyticsDashboard />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AIPredictiveScoring />
        <ChannelOptimization />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WorkflowAutomation />
        <SmartScheduling />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PipelineEnhancement />
        <EnhancedReporting />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UIUXEnhancement />
        <AgencyWhiteLabel />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AIEnhancement />
        <Card>
          <CardHeader>
            <CardTitle>Additional Tools</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">More integrated tools coming soon...</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="border-b overflow-x-auto">
        <nav className="flex flex-nowrap gap-x-6 gap-y-2 min-w-max pb-px">
          <Button
            variant={activeTab === 'overview' ? 'default' : 'ghost'}
            className="text-sm whitespace-nowrap"
            onClick={() => setActiveTab('overview')}
          >
            <Grid3X3 className="h-4 w-4 mr-2" />
            Overview
          </Button>
          <Button
            variant={activeTab === 'leads' ? 'default' : 'ghost'}
            className="text-sm whitespace-nowrap"
            onClick={() => setActiveTab('leads')}
          >
            <Users className="h-4 w-4 mr-2" />
            Manage Leads
          </Button>
          <Button
            variant={activeTab === 'lead-discovery' ? 'default' : 'ghost'}
            className="text-sm whitespace-nowrap"
            onClick={() => setActiveTab('lead-discovery')}
          >
            <Target className="h-4 w-4 mr-2" />
            Lead Discovery
          </Button>
          <Button
            variant={activeTab === 'engagement' ? 'default' : 'ghost'}
            className="text-sm whitespace-nowrap"
            onClick={() => setActiveTab('engagement')}
          >
            <Phone className="h-4 w-4 mr-2" />
            Engagement
          </Button>
          <Button
            variant={activeTab === 'pipeline' ? 'default' : 'ghost'}
            className="text-sm whitespace-nowrap"
            onClick={() => setActiveTab('pipeline')}
          >
            <Target className="h-4 w-4 mr-2" />
            Pipeline
          </Button>
          <Button
            variant={activeTab === 'scheduling' ? 'default' : 'ghost'}
            className="text-sm whitespace-nowrap"
            onClick={() => setActiveTab('scheduling')}
          >
            <Calendar className="h-4 w-4 mr-2" />
            Scheduling
          </Button>
          <Button
            variant={activeTab === 'ai-advisor' ? 'default' : 'ghost'}
            className="text-sm whitespace-nowrap"
            onClick={() => setActiveTab('ai-advisor')}
          >
            <Bot className="h-4 w-4 mr-2" />
            AI Advisor
          </Button>
          <Button
            variant={activeTab === 'analytics' ? 'default' : 'ghost'}
            className="text-sm whitespace-nowrap"
            onClick={() => setActiveTab('analytics')}
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </Button>
          <Button
            variant={activeTab === 'reports' ? 'default' : 'ghost'}
            className="text-sm whitespace-nowrap"
            onClick={() => setActiveTab('reports')}
          >
            <FileText className="h-4 w-4 mr-2" />
            Reports
          </Button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverview()}
      
      {activeTab === 'reports' && (
        <div className="p-4">
          <EnhancedReporting />
        </div>
      )}
      
      {activeTab === 'leads' && (
        <div className="p-4">
          <LeadManagement />
        </div>
      )}
      
      {activeTab === 'lead-discovery' && (
        <div className="p-4">
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2">Lead Discovery & Email Enrichment</h2>
            <p className="text-muted-foreground">Find and verify decision-maker emails</p>
          </div>
          <LeadGeneration />
        </div>
      )}
      
      {activeTab === 'pipeline' && (
        <div className="p-4">
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2">Sales Pipeline</h2>
            <p className="text-muted-foreground">Track leads through the sales process</p>
          </div>
          <PipelineEnhancement />
        </div>
      )}
      
      {activeTab === 'lead-gen' && (
        <div className="p-4">
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2">Lead Generation & Email Discovery</h2>
            <p className="text-muted-foreground">Find and verify decision-maker emails</p>
          </div>
          <LeadGeneration />
        </div>
      )}
      
      {activeTab === 'engagement' && (
        <div className="p-4">
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2">Engagement & Communication</h2>
            <p className="text-muted-foreground">Manage calls, messages, and client interactions</p>
          </div>
          <CommunicationHub />
        </div>
      )}
      
      {activeTab === 'scheduling' && (
        <div className="p-4">
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2">Scheduling & Calendar</h2>
            <p className="text-muted-foreground">Manage appointments, demos, and client meetings</p>
          </div>
          <AdvancedCalendar />
        </div>
      )}
      
      {activeTab === 'ai-advisor' && (
        <div className="p-4">
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2">AI-Powered Advisor</h2>
            <p className="text-muted-foreground">Get intelligent recommendations and insights</p>
          </div>
          <AIEnhancement />
        </div>
      )}
      
      {activeTab === 'analytics' && (
        <div className="p-4">
          <AnalyticsDashboard />
        </div>
      )}
    </div>
  );
};

export default UnifiedDashboard;