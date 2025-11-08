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
  Clock,
  Target,
  Award,
  RefreshCw,
  Activity,
  BarChart3,
  PieChart,
  Filter,
  Plus,
  Search,
  Settings,
  Grid3X3
} from 'lucide-react';
import { LeadManagement } from '@/components/features/LeadManagement';
import { CommunicationHub } from '@/components/features/CommunicationHub';
import { AdvancedCalendar } from '@/components/features/AdvancedCalendar';
import { AnalyticsDashboard } from '@/components/features/AnalyticsDashboard';
import { isFeatureEnabled } from '@/lib/feature-flags';
import AIAgentWidget from '@/components/dashboard/AIAgentWidget';

// Import existing dashboard components if they exist
import { 
  LoadingState, 
  LoadingSkeleton, 
  LoadingSpinner 
} from '@/components/ui/loading-states';
import { useToast } from '@/components/ui/toast-system';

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

const EnhancedDashboardPage = () => {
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
  const { success, error: showError } = useToast();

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
        showError('Dashboard Error', 'Failed to load dashboard data');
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
      success('Dashboard refreshed successfully');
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
      case 'email': return <MessageSquare className="h-4 w-4" />;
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">Enhanced Dashboard</h1>
            <Badge variant="outline">GHL Enhanced</Badge>
          </div>
          <p className="text-muted-foreground mt-1">
            Advanced sales management with Go High Level features
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Lead
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Calls</p>
                <p className="text-2xl font-bold">{formatNumber(stats.totalCalls)}</p>
                <p className="text-xs text-green-600">+12% from last period</p>
              </div>
              <div className="p-3 rounded-full bg-blue-100">
                <Phone className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Connects</p>
                <p className="text-2xl font-bold">{formatNumber(stats.totalConnects)}</p>
                <p className="text-xs text-green-600">+8% from last period</p>
              </div>
              <div className="p-3 rounded-full bg-green-100">
                <Users className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Demos Booked</p>
                <p className="text-2xl font-bold">{formatNumber(stats.totalDemos)}</p>
                <p className="text-xs text-green-600">+15% from last period</p>
              </div>
              <div className="p-3 rounded-full bg-purple-100">
                <Calendar className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Revenue</p>
                <p className="text-2xl font-bold">{formatCurrency(stats.totalRevenue)}</p>
                <p className="text-xs text-green-600">+18% from last period</p>
              </div>
              <div className="p-3 rounded-full bg-emerald-100">
                <DollarSign className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Trends */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Performance Trends
              </CardTitle>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                {/* In a real app, this would be a chart component */}
                <div className="h-full flex items-center justify-center border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground">Performance trend visualization</p>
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
            <Button variant="outline" size="sm" asChild>
              <a href="/reports">View All</a>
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

      {/* AI Revenue Engine Widget */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            AI Revenue Engine
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AIAgentWidget />
        </CardContent>
      </Card>

      {/* Feature Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <LeadManagement />
        <CommunicationHub />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AdvancedCalendar />
        <AnalyticsDashboard />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex space-x-8 px-4">
          <Button
            variant={activeTab === 'overview' ? 'default' : 'ghost'}
            className="text-sm"
            onClick={() => setActiveTab('overview')}
          >
            <Grid3X3 className="h-4 w-4 mr-2" />
            Overview
          </Button>
          <Button
            variant={activeTab === 'leads' ? 'default' : 'ghost'}
            className="text-sm"
            onClick={() => setActiveTab('leads')}
          >
            <Users className="h-4 w-4 mr-2" />
            Leads
          </Button>
          <Button
            variant={activeTab === 'calendar' ? 'default' : 'ghost'}
            className="text-sm"
            onClick={() => setActiveTab('calendar')}
          >
            <Calendar className="h-4 w-4 mr-2" />
            Calendar
          </Button>
          <Button
            variant={activeTab === 'analytics' ? 'default' : 'ghost'}
            className="text-sm"
            onClick={() => setActiveTab('analytics')}
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </Button>
          <Button
            variant={activeTab === 'reports' ? 'default' : 'ghost'}
            className="text-sm"
            onClick={() => setActiveTab('reports')}
          >
            <PieChart className="h-4 w-4 mr-2" />
            Reports
          </Button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverview()}
      
      {activeTab === 'leads' && (
        <div className="p-4">
          <LeadManagement />
        </div>
      )}
      
      {activeTab === 'calendar' && (
        <div className="p-4">
          <AdvancedCalendar />
        </div>
      )}
      
      {activeTab === 'analytics' && (
        <div className="p-4">
          <AnalyticsDashboard />
        </div>
      )}
      
      {activeTab === 'reports' && (
        <div className="p-4">
          <Card>
            <CardHeader>
              <CardTitle>Reports & Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Comprehensive reporting interface coming soon...</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default EnhancedDashboardPage;