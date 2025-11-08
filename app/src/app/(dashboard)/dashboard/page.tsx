"use client";

import { useState, useEffect } from 'react';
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
  Target,
  Award,
  Activity,
  BarChart3,
  Workflow
} from 'lucide-react';
import { FeatureShowcase } from '@/components/common/FeatureShowcase';
import { PerformanceTrendsChart } from '@/components/charts/PerformanceTrendsChart';
import { RealTimeLeaderboard } from '@/components/productivity/RealTimeLeaderboard';
import { ActivityStreamer } from '@/components/productivity/ActivityStreamer';
import { NextBestAction } from '@/components/productivity/NextBestAction';
import { DailyGoalsWidget } from '@/components/productivity/DailyGoalsWidget';
import { SalesScriptsWidget } from '@/components/sales/SalesScriptsWidget';
import { TargetingScorer } from '@/components/sales/TargetingScorer';
import { SalesKPITracker } from '@/components/sales/SalesKPITracker';
import { VoicemailScriptWidget } from '@/components/sales/VoicemailScriptWidget';
import { DashboardSkeleton } from '@/components/dashboard/DashboardSkeleton';
import { DashboardError } from '@/components/dashboard/DashboardError';
import AIAgentWidget from '@/components/dashboard/AIAgentWidget';
import { useRouter } from 'next/navigation';

type AccountSummary = {
  id: string;
  accountName?: string;
  amount?: number;
  createdAt?: string;
};

type DealSummary = AccountSummary;

type PayoutRecord = {
  id: string;
  accountName?: string;
  demoBooked?: number;
  demoAttended?: number;
  closed?: number;
  createdAt?: string;
};

interface DashboardData {
  accounts: { data?: AccountSummary[] } | null;
  deals: { data?: DealSummary[] } | null;
  payouts: { data?: PayoutRecord[] } | null;
}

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
  type: 'call' | 'demo' | 'deal' | 'sms';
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

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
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
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();


  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();
    
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Timeout after 15 seconds instead of 10
        const timeout = setTimeout(() => {
          if (isMounted) {
            controller.abort();
            setError(new Error('Request timeout after 15 seconds'));
          }
        }, 15000);

        const [accountsRes, dealsRes, payoutsRes] = await Promise.all([
          fetch('/api/accounts?limit=100', { 
            signal: controller.signal,
            next: { revalidate: 60 } 
          }),
          fetch('/api/deals?limit=100', { 
            signal: controller.signal,
            next: { revalidate: 60 } 
          }),
          fetch('/api/payouts?limit=50', { 
            signal: controller.signal,
            next: { revalidate: 60 } 
          })
        ]);

        clearTimeout(timeout);

        // Check for HTTP errors
        if (!accountsRes.ok) throw new Error('Failed to load accounts');
        if (!dealsRes.ok) throw new Error('Failed to load deals');
        if (!payoutsRes.ok) throw new Error('Failed to load payouts');

        const [accounts, deals, payouts]: DashboardData["accounts" | "deals" | "payouts"][] = await Promise.all([
          accountsRes.json(),
          dealsRes.json(),
          payoutsRes.json()
        ]);
        
        if (isMounted) {
          setData({
            accounts: accounts ?? null,
            deals: deals ?? null,
            payouts: payouts ?? null
          });
        }
      } catch (err) {
        if (isMounted) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            return;
          }
          setError(err instanceof Error ? err : new Error('Unknown error'));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (data) {
      const payouts = data.payouts?.data ?? [];
      const deals = data.deals?.data ?? [];
      const totalDeals = deals.length;
      
      // Calculate stats from payouts data
      const totalCalls = payouts.reduce((sum, payout) =>
        sum + (payout.demoBooked ?? 0) + (payout.demoAttended ?? 0) + (payout.closed ?? 0),
      0);

      const connects = payouts.reduce((sum, payout) =>
        sum + (payout.demoAttended ?? 0),
      0);

      const demos = payouts.reduce((sum, payout) =>
        sum + (payout.demoBooked ?? 0),
      0);

      const totalRevenue = deals.reduce((sum, deal) => sum + (deal.amount ?? 0), 0);
      const avgDealValue = totalDeals > 0 ? totalRevenue / totalDeals : 0;
      
      // Calculate today's stats
      const today = new Date().toISOString().split('T')[0];
      // Since we don't have individual call data, estimate today's calls based on recent payouts
      const todayCalls = payouts.filter((payout) => 
        payout.createdAt?.startsWith(today)
      ).length;
      
      const conversionRate = totalCalls > 0 ? (totalDeals / totalCalls) * 100 : 0;

      setStats({
        totalCalls: totalCalls,
        totalConnects: connects,
        totalDemos: demos,
        totalRevenue: totalRevenue,
        todayCalls: todayCalls,
        todayConnects: Math.floor(todayCalls * 0.27),
        conversionRate: conversionRate,
        avgDealValue: avgDealValue
      });

      // Set performance trends data - generate mock data for now since we don't have trends API
      const mockTrends = Array.from({ length: 30 }, (_, i) => {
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

      // Generate recent activity from real data
      const activities: RecentActivity[] = [];
      
      // Add recent calls from payouts data
      if (payouts.length) {
        payouts.slice(0, 2).forEach((payout) => {
          activities.push({
            id: `call-${payout.id}`,
            type: 'call',
            account: payout.accountName || 'Unknown Account',
            description: 'Call completed',
            timestamp: formatTimeAgo(payout.createdAt),
            status: 'success'
          });
        });
      }

      // Add recent deals
      if (deals.length) {
        deals.slice(0, 2).forEach((deal) => {
          activities.push({
            id: `deal-${deal.id}`,
            type: 'deal',
            account: deal.accountName || 'Unknown Account',
            description: `New deal created - $${deal.amount?.toLocaleString() || '0'} value`,
            timestamp: formatTimeAgo(deal.createdAt),
            status: 'success'
          });
        });
      }

      setRecentActivity(activities);
    }
  }, [data]);

  const handleRetry = () => {
    setError(null);
    setIsLoading(true);
    // Use router.refresh() instead of window.reload() for Next.js 13+
    router.refresh();
  };

  if (isLoading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={handleRetry} />;

  return (
    <div className="space-y-8 animate-in fade-in-0 duration-700">
      {/* Modern Header */}
      <div className="text-center py-6">
        <div className="inline-flex items-center px-6 py-2 bg-gradient-to-r from-[rgba(198,164,98,0.18)] via-[rgba(148,120,77,0.2)] to-[rgba(36,42,48,0.4)] border border-[rgba(198,164,98,0.25)] rounded-full backdrop-blur-sm mb-4">
          <div className="w-2 h-2 bg-[rgba(198,164,98,0.9)] rounded-full animate-pulse mr-3"></div>
          <span className="text-sm font-medium text-[rgba(236,232,225,0.9)]">System Online</span>
        </div>
        <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-[#f7f2e7] via-[#d8c4a2] to-[#a38555] bg-clip-text text-transparent mb-3">
          Forsythe Command Center
        </h1>
        <p className="text-lg text-[rgba(236,232,225,0.7)] max-w-2xl mx-auto leading-relaxed">
          AI-powered automation meets human intelligence. Transform your sales pipeline with precision and scale.
        </p>
        <div className="flex items-center justify-center gap-6 mt-6 text-sm text-[rgba(236,232,225,0.55)]">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-[rgba(16,185,129,0.8)] rounded-full"></div>
            Real-time Updates
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-[rgba(198,164,98,0.85)] rounded-full"></div>
            AI-Powered
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-[rgba(72,85,99,0.9)] rounded-full"></div>
            Human-Centric
          </div>
        </div>
      </div>

      {/* KPI Dashboard - Modern Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="group relative bg-gradient-to-br from-[rgba(17,19,22,0.95)] to-[rgba(11,13,22,0.9)] backdrop-blur-sm border border-border/70 rounded-2xl p-6 hover:border-[rgba(16,185,129,0.45)] transition-all duration-300 hover:shadow-2xl hover:shadow-[rgba(16,185,129,0.15)]">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-[rgba(16,185,129,0.15)] group-hover:bg-[rgba(16,185,129,0.25)] transition-colors">
              <Phone className="h-6 w-6 text-[rgba(16,185,129,0.95)]" />
            </div>
            <TrendingUp className="h-4 w-4 text-[rgba(16,185,129,0.95)]" />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Total Calls</p>
            <p className="text-3xl font-bold text-text">{formatNumber(stats.totalCalls)}</p>
            <p className="text-xs text-[rgba(16,185,129,0.85)]">+{stats.todayCalls} today</p>
          </div>
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[rgba(16,185,129,0.18)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="group relative bg-gradient-to-br from-[rgba(17,19,22,0.95)] to-[rgba(11,13,22,0.9)] backdrop-blur-sm border border-border/70 rounded-2xl p-6 hover:border-[rgba(16,185,129,0.45)] transition-all duration-300 hover:shadow-2xl hover:shadow-[rgba(16,185,129,0.15)]">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-[rgba(16,185,129,0.15)] group-hover:bg-[rgba(16,185,129,0.25)] transition-colors">
              <Users className="h-6 w-6 text-[rgba(16,185,129,0.95)]" />
            </div>
            <TrendingUp className="h-4 w-4 text-[rgba(16,185,129,0.95)]" />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Connections</p>
            <p className="text-3xl font-bold text-text">{formatNumber(stats.totalConnects)}</p>
            <p className="text-xs text-[rgba(16,185,129,0.85)]">{stats.conversionRate.toFixed(1)}% rate</p>
          </div>
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[rgba(16,185,129,0.18)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="group relative bg-gradient-to-br from-[rgba(17,19,22,0.95)] to-[rgba(11,13,22,0.9)] backdrop-blur-sm border border-border/70 rounded-2xl p-6 hover:border-[rgba(198,164,98,0.45)] transition-all duration-300 hover:shadow-2xl hover:shadow-[rgba(198,164,98,0.2)]">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-[rgba(198,164,98,0.18)] group-hover:bg-[rgba(198,164,98,0.26)] transition-colors">
              <Calendar className="h-6 w-6 text-gold" />
            </div>
            <Award className="h-4 w-4 text-gold" />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Demos Booked</p>
            <p className="text-3xl font-bold text-text">{formatNumber(stats.totalDemos)}</p>
            <p className="text-xs text-gold/80">Active schedules</p>
          </div>
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[rgba(198,164,98,0.16)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="group relative bg-gradient-to-br from-[rgba(17,19,22,0.95)] to-[rgba(11,13,22,0.9)] backdrop-blur-sm border border-border/70 rounded-2xl p-6 hover:border-[rgba(198,164,98,0.45)] transition-all duration-300 hover:shadow-2xl hover:shadow-[rgba(198,164,98,0.2)]">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-yellow-500/20 rounded-xl group-hover:bg-yellow-500/30 transition-colors">
              <DollarSign className="h-6 w-6 text-gold" />
            </div>
            <Target className="h-4 w-4 text-gold" />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Revenue</p>
            <p className="text-3xl font-bold text-text">{formatCurrency(stats.totalRevenue)}</p>
            <p className="text-xs text-gold/80">${formatCurrency(stats.avgDealValue)} avg</p>
          </div>
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[rgba(198,164,98,0.16)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>
      </div>

      {/* Productivity Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="lg:col-span-1">
          <DailyGoalsWidget />
        </div>
        <div className="lg:col-span-2">
          <NextBestAction />
        </div>
        <div className="lg:col-span-1">
          <ActivityStreamer />
        </div>
      </div>

      {/* AI Revenue Engine Widget */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6">
        <div className="col-span-1">
          <AIAgentWidget />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Performance Chart */}
        <div className="lg:col-span-2">
          <div className="elegant-card animate-slide-up" style={{ animationDelay: '0.5s' }}>
            <div className="mb-6">
              <h3 className="flex items-center gap-2 text-lg font-semibold heading-luxury">
                <TrendingUp className="h-5 w-5 text-gold" />
                Performance Trends
              </h3>
              <p className="text-sm text-muted-foreground font-elegant">
                Calls, connects, and demos over the last 30 days
              </p>
            </div>
            <div>
              <PerformanceTrendsChart data={performanceTrends} />
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <div className="elegant-card animate-slide-up" style={{ animationDelay: '0.6s' }}>
            <div className="mb-6">
              <h3 className="flex items-center gap-2 text-lg font-semibold heading-luxury">
                <Activity className="h-5 w-5 text-gold" />
                Recent Activity
              </h3>
              <p className="text-sm text-muted-foreground font-elegant">
                Latest actions and updates
              </p>
            </div>
            <div>
              <div className="space-y-4">
                {recentActivity.length > 0 ? (
                  recentActivity.map((activity, index) => (
                    <div 
                      key={activity.id} 
                      className="flex items-start space-x-3 animate-fade-in"
                      style={{ animationDelay: `${0.7 + index * 0.1}s` }}
                    >
                      <div className={`p-2 rounded-full ${getStatusColor(activity.status)} micro-bounce`}>
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground">
                          {activity.account}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {activity.description}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {activity.timestamp}
                        </p>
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
              <button 
                className="btn-elegant w-full mt-4"
                onClick={() => window.location.href = '/reports'}
              >
                View All Activity
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Leaderboard */}
      <RealTimeLeaderboard period="TODAY" />

      {/* Quick Actions */}
      <div className="luxury-card animate-slide-up" style={{ animationDelay: '0.7s' }}>
        <div className="mb-6">
          <h3 className="flex items-center text-lg font-semibold heading-luxury">
            <Zap className="h-5 w-5 mr-2 animate-pulse-slow" />
            Quick Actions
          </h3>
          <p className="text-muted-foreground font-elegant">
            Jump into your most common tasks
          </p>
        </div>
        <div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 sm:gap-4">
            <button
              className="btn-elegant"
              onClick={() => window.location.href = '/standup'}
              style={{ animationDelay: '0.75s' }}
            >
              <Target className="h-4 w-4 mr-2" />
              Daily Standup
            </button>
            <button
              className="btn-elegant"
              onClick={() => window.location.href = '/power-hour'}
              style={{ animationDelay: '0.8s' }}
            >
              <Zap className="h-4 w-4 mr-2" />
              Power Hour
            </button>
            <button
              className="btn-elegant"
              onClick={() => window.location.href = '/battle-cards'}
              style={{ animationDelay: '0.85s' }}
            >
              <Award className="h-4 w-4 mr-2" />
              Battle Cards
            </button>
            <button
              className="btn-luxury"
              onClick={() => window.location.href = '/call-queue'}
              style={{ animationDelay: '0.9s' }}
            >
              <Phone className="h-4 w-4 mr-2" />
              Live Calling
            </button>
            <button
              className="btn-elegant"
              onClick={() => window.location.href = '/advisor'}
              style={{ animationDelay: '0.95s' }}
            >
              <Bot className="h-4 w-4 mr-2" />
              AI Advisor
            </button>
            <button
              className="btn-elegant"
              onClick={() => window.location.href = '/reports'}
              style={{ animationDelay: '1.0s' }}
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              View Reports
            </button>
          </div>
        </div>
      </div>

      {/* Sales Framework */}
      <div className="space-y-6">
        <div className="elegant-card animate-slide-up" style={{ animationDelay: '0.8s' }}>
          <div className="mb-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold heading-luxury">
              <Target className="h-5 w-5 text-gold" />
              Easy-Yes Sales Framework
            </h3>
            <p className="text-sm text-muted-foreground font-elegant">
              Scripts, objection handling, and lead scoring for your sales funnel
            </p>
          </div>
          <div>
            <SalesScriptsWidget />
          </div>
        </div>

        <div className="elegant-card animate-slide-up" style={{ animationDelay: '0.9s' }}>
          <div className="mb-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold heading-luxury">
              <Phone className="h-5 w-5 text-gold" />
              Voicemail Script Pack
            </h3>
            <p className="text-sm text-muted-foreground font-elegant">
              Ready-to-drop voicemail scripts and SMS follow-ups
            </p>
          </div>
          <div>
            <VoicemailScriptWidget />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <div className="elegant-card animate-slide-up" style={{ animationDelay: '1.0s' }}>
            <div className="mb-6">
              <h3 className="flex items-center gap-2 text-lg font-semibold heading-luxury">
                <Target className="h-5 w-5 text-gold" />
                Lead Scoring
              </h3>
              <p className="text-sm text-muted-foreground font-elegant">
                A/B+/B scoring system to prioritize your outreach
              </p>
            </div>
            <div>
              <TargetingScorer />
            </div>
          </div>

          <div className="elegant-card animate-slide-up" style={{ animationDelay: '1.1s' }}>
            <div className="mb-6">
              <h3 className="flex items-center gap-2 text-lg font-semibold heading-luxury">
                <BarChart3 className="h-5 w-5 text-gold" />
                Sales KPIs
              </h3>
              <p className="text-sm text-muted-foreground font-elegant">
                Track the 6 key metrics that matter for your funnel
              </p>
            </div>
            <div>
              <SalesKPITracker />
            </div>
          </div>
        </div>
      </div>

      {/* Features Showcase */}
      <div className="elegant-card animate-slide-up" style={{ animationDelay: '1.2s' }}>
        <div className="mb-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold heading-luxury">
            <Award className="h-5 w-5 text-gold" />
            Available Features
          </h3>
          <p className="text-sm text-muted-foreground font-elegant">
            Discover and configure powerful integrations to boost your productivity
          </p>
        </div>
        <div>
          <FeatureShowcase />
        </div>
      </div>

      {/* Enhanced Features Preview */}
      <div className="elegant-card animate-slide-up" style={{ animationDelay: '1.3s' }}>
        <div className="mb-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold heading-luxury">
            <Zap className="h-5 w-5 text-gold" />
            Enhanced AI Features
          </h3>
          <p className="text-sm text-muted-foreground font-elegant">
            Advanced capabilities with AI-powered automation and insights
          </p>
        </div>
        <div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
              <h4 className="font-medium flex items-center gap-2 mb-2">
                <Bot className="h-4 w-4 text-blue-500" />
                AI Predictive Scoring
              </h4>
              <p className="text-sm text-muted-foreground">
                Predictive lead scoring based on behavior patterns and engagement metrics
              </p>
            </div>
            
            <div className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
              <h4 className="font-medium flex items-center gap-2 mb-2">
                <Workflow className="h-4 w-4 text-purple-500" />
                Advanced Automation
              </h4>
              <p className="text-sm text-muted-foreground">
                Multi-channel workflows with conditional logic and AI-powered suggestions
              </p>
            </div>
            
            <div className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
              <h4 className="font-medium flex items-center gap-2 mb-2">
                <Target className="h-4 w-4 text-green-500" />
                Smart Lead Enrichment
              </h4>
              <p className="text-sm text-muted-foreground">
                Automatic lead enrichment with verified contact information and social profiles
              </p>
            </div>
          </div>
          
          <div className="mt-4 flex justify-center">
            <button 
              className="btn-elegant"
              onClick={() => window.location.href = '/ai-enhanced-dashboard/comprehensive-dashboard'}
            >
              <Zap className="h-4 w-4 mr-2" />
              Explore Enhanced Dashboard
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}

const formatTimeAgo = (dateString?: string) => {
  if (!dateString) return 'Unknown time';
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.valueOf())) return 'Unknown time';
  const date = parsed;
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

const getActivityIcon = (type: RecentActivity['type']) => {
  switch (type) {
    case 'call': return <Phone className="h-4 w-4" />;
    case 'demo': return <Calendar className="h-4 w-4" />;
    case 'deal': return <DollarSign className="h-4 w-4" />;
    case 'sms': return <MessageSquare className="h-4 w-4" />;
    default: return <Zap className="h-4 w-4" />;
  }
};

const getStatusColor = (status: RecentActivity['status']) => {
  switch (status) {
    case 'success': return 'text-green-600 bg-green-100';
    case 'pending': return 'text-yellow-600 bg-yellow-100';
    case 'failed': return 'text-red-600 bg-red-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};
