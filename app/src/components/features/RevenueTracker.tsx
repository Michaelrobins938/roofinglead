"use client";

import { useState, useEffect } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Award, 
  Users, 
  Calendar, 
  BarChart3, 
  PieChart,
  Clock,
  CheckCircle,
  AlertCircle,
  Star,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Download,
  Filter,
  Eye,
  EyeOff,
  Settings,
  Trophy,
  Percent,
  Activity
} from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface RevenueMetrics {
  totalRevenue: number;
  monthlyRecurring: number;
  oneTimeSales: number;
  averageDealSize: number;
  totalDeals: number;
  conversionRate: number;
  churnRate: number;
  lifetimeValue: number;
  costPerAcquisition: number;
  roi: number;
}

interface CommissionData {
  userId: string;
  userName: string;
  role: string;
  baseSalary: number;
  commissionRate: number;
  totalSales: number;
  commissionEarned: number;
  bonuses: number;
  totalEarnings: number;
  dealsClosed: number;
  quota: number;
  quotaProgress: number;
  performance: 'exceeding' | 'meeting' | 'below';
  rank: number;
}

interface Deal {
  id: string;
  accountName: string;
  industry: string;
  dealSize: number;
  commission: number;
  status: 'closed' | 'pending' | 'lost';
  closeDate: string;
  salesRep: string;
  dealType: 'new' | 'renewal' | 'upsell';
  paymentStatus: 'paid' | 'pending' | 'overdue';
}

interface PerformanceGoal {
  id: string;
  name: string;
  target: number;
  current: number;
  progress: number;
  deadline: string;
  type: 'revenue' | 'deals' | 'conversion' | 'retention';
  status: 'on-track' | 'at-risk' | 'exceeded';
}

export function RevenueTracker() {
  const [metrics, setMetrics] = useState<RevenueMetrics>({
    totalRevenue: 0,
    monthlyRecurring: 0,
    oneTimeSales: 0,
    averageDealSize: 0,
    totalDeals: 0,
    conversionRate: 0,
    churnRate: 0,
    lifetimeValue: 0,
    costPerAcquisition: 0,
    roi: 0
  });

  const [commissionData, setCommissionData] = useState<CommissionData[]>([]);
  const [recentDeals, setRecentDeals] = useState<Deal[]>([]);
  const [goals, setGoals] = useState<PerformanceGoal[]>([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const loadRevenueData = async () => {
    setIsLoading(true);
    try {
      // Mock data - in production, this would fetch from API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMetrics({
        totalRevenue: 125000,
        monthlyRecurring: 45000,
        oneTimeSales: 80000,
        averageDealSize: 850,
        totalDeals: 147,
        conversionRate: 23.5,
        churnRate: 5.2,
        lifetimeValue: 4200,
        costPerAcquisition: 125,
        roi: 340
      });

      setCommissionData([
        {
          userId: '1',
          userName: 'Sarah Johnson',
          role: 'Senior Sales Rep',
          baseSalary: 60000,
          commissionRate: 8,
          totalSales: 45000,
          commissionEarned: 3600,
          bonuses: 1200,
          totalEarnings: 61200,
          dealsClosed: 23,
          quota: 40000,
          quotaProgress: 112.5,
          performance: 'exceeding',
          rank: 1
        },
        {
          userId: '2',
          userName: 'Mike Chen',
          role: 'Sales Rep',
          baseSalary: 50000,
          commissionRate: 6,
          totalSales: 32000,
          commissionEarned: 1920,
          bonuses: 800,
          totalEarnings: 52720,
          dealsClosed: 18,
          quota: 35000,
          quotaProgress: 91.4,
          performance: 'meeting',
          rank: 2
        },
        {
          userId: '3',
          userName: 'Emily Rodriguez',
          role: 'Sales Rep',
          baseSalary: 50000,
          commissionRate: 6,
          totalSales: 28000,
          commissionEarned: 1680,
          bonuses: 600,
          totalEarnings: 52280,
          dealsClosed: 15,
          quota: 35000,
          quotaProgress: 80.0,
          performance: 'below',
          rank: 3
        }
      ]);

      setRecentDeals([
        {
          id: '1',
          accountName: 'TechCorp Solutions',
          industry: 'Technology',
          dealSize: 1200,
          commission: 96,
          status: 'closed',
          closeDate: '2024-01-15',
          salesRep: 'Sarah Johnson',
          dealType: 'new',
          paymentStatus: 'paid'
        },
        {
          id: '2',
          accountName: 'HealthFirst Medical',
          industry: 'Healthcare',
          dealSize: 750,
          commission: 45,
          status: 'closed',
          closeDate: '2024-01-14',
          salesRep: 'Mike Chen',
          dealType: 'new',
          paymentStatus: 'pending'
        },
        {
          id: '3',
          accountName: 'Premier Law Firm',
          industry: 'Legal',
          dealSize: 950,
          commission: 57,
          status: 'pending',
          closeDate: '2024-01-16',
          salesRep: 'Emily Rodriguez',
          dealType: 'upsell',
          paymentStatus: 'pending'
        }
      ]);

      setGoals([
        {
          id: '1',
          name: 'Monthly Revenue Target',
          target: 50000,
          current: 45000,
          progress: 90,
          deadline: '2024-01-31',
          type: 'revenue',
          status: 'on-track'
        },
        {
          id: '2',
          name: 'Deals Closed Target',
          target: 25,
          current: 18,
          progress: 72,
          deadline: '2024-01-31',
          type: 'deals',
          status: 'at-risk'
        },
        {
          id: '3',
          name: 'Conversion Rate Goal',
          target: 25,
          current: 23.5,
          progress: 94,
          deadline: '2024-01-31',
          type: 'conversion',
          status: 'on-track'
        }
      ]);

    } catch (error) {
      console.error('Error loading revenue data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRevenueData();
  }, [selectedTimeframe]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getPerformanceColor = (performance: string) => {
    switch (performance) {
      case 'exceeding': return 'text-green-500 bg-green-100';
      case 'meeting': return 'text-yellow-500 bg-yellow-100';
      case 'below': return 'text-red-500 bg-red-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on-track': return 'text-green-500 bg-green-100';
      case 'at-risk': return 'text-yellow-500 bg-yellow-100';
      case 'exceeded': return 'text-blue-500 bg-blue-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  const getDealStatusColor = (status: string) => {
    switch (status) {
      case 'closed': return 'text-green-500 bg-green-100';
      case 'pending': return 'text-yellow-500 bg-yellow-100';
      case 'lost': return 'text-red-500 bg-red-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'text-green-500 bg-green-100';
      case 'pending': return 'text-yellow-500 bg-yellow-100';
      case 'overdue': return 'text-red-500 bg-red-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="luxury-card">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="flex items-center text-xl font-semibold heading-luxury mb-2">
                <DollarSign className="h-6 w-6 mr-2 text-gold" />
                Revenue & Commission Tracker
              </h2>
              <p className="text-muted-foreground font-elegant">
                Track revenue, commissions, and sales performance in real-time
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
                <SelectTrigger className="w-32 bg-surface border-gold/20 focus:border-gold/40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-surface border-gold/20">
                  <SelectItem value="7d">7 days</SelectItem>
                  <SelectItem value="30d">30 days</SelectItem>
                  <SelectItem value="90d">90 days</SelectItem>
                  <SelectItem value="1y">1 year</SelectItem>
                </SelectContent>
              </Select>
              <button className="btn-elegant text-sm px-3 py-1">
                <Download className="h-4 w-4 mr-1" />
                Export
              </button>
              <button
                onClick={loadRevenueData}
                disabled={isLoading}
                className="btn-elegant text-sm px-3 py-1"
              >
                <RefreshCw className={cn("h-4 w-4 mr-1", isLoading && "animate-spin")} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">Total Revenue</p>
                <p className="text-2xl font-bold heading-luxury">{formatCurrency(metrics.totalRevenue)}</p>
                <p className="text-xs text-green-500 flex items-center mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  +12.5% vs last period
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-gold" />
            </div>
          </div>
        </div>

        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">Monthly Recurring</p>
                <p className="text-2xl font-bold heading-luxury">{formatCurrency(metrics.monthlyRecurring)}</p>
                <p className="text-xs text-green-500 flex items-center mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  +8.3% vs last month
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </div>
        </div>

        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">Total Deals</p>
                <p className="text-2xl font-bold heading-luxury">{metrics.totalDeals}</p>
                <p className="text-xs text-green-500 flex items-center mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  +15.2% vs last period
                </p>
              </div>
              <Target className="h-8 w-8 text-blue-500" />
            </div>
          </div>
        </div>

        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">Conversion Rate</p>
                <p className="text-2xl font-bold heading-luxury">{formatPercentage(metrics.conversionRate)}</p>
                <p className="text-xs text-green-500 flex items-center mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  +2.1% vs last period
                </p>
              </div>
              <Percent className="h-8 w-8 text-purple-500" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Commission Leaderboard */}
        <div className="luxury-card">
          <div className="p-6">
            <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
              <Trophy className="h-5 w-5 mr-2 text-gold" />
              Commission Leaderboard
            </h3>
            <div className="space-y-4">
              {commissionData.map((rep, index) => (
                <div
                  key={rep.userId}
                  className="p-4 border border-gold/20 rounded-lg hover:border-gold/40 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
                        index === 0 ? "bg-yellow-100 text-yellow-600" :
                        index === 1 ? "bg-gray-100 text-gray-600" :
                        index === 2 ? "bg-orange-100 text-orange-600" :
                        "bg-blue-100 text-blue-600"
                      )}>
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-semibold text-text">{rep.userName}</h4>
                        <p className="text-sm text-muted-foreground">{rep.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getPerformanceColor(rep.performance))}>
                        {rep.performance}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {rep.quotaProgress.toFixed(1)}% quota
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">Total Sales</p>
                      <p className="font-semibold">{formatCurrency(rep.totalSales)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Commission</p>
                      <p className="font-semibold text-gold">{formatCurrency(rep.commissionEarned)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Deals Closed</p>
                      <p className="font-semibold">{rep.dealsClosed}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total Earnings</p>
                      <p className="font-semibold text-green-500">{formatCurrency(rep.totalEarnings)}</p>
                    </div>
                  </div>

                  <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                    <div 
                      className={cn("h-2 rounded-full transition-all",
                        rep.quotaProgress >= 100 ? "bg-green-500" :
                        rep.quotaProgress >= 80 ? "bg-yellow-500" :
                        "bg-red-500"
                      )}
                      style={{ width: `${Math.min(rep.quotaProgress, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Quota Progress</span>
                    <span>{rep.quotaProgress.toFixed(1)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Performance Goals */}
        <div className="luxury-card">
          <div className="p-6">
            <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
              <Target className="h-5 w-5 mr-2 text-gold" />
              Performance Goals
            </h3>
            <div className="space-y-4">
              {goals.map((goal) => (
                <div
                  key={goal.id}
                  className="p-4 border border-gold/20 rounded-lg hover:border-gold/40 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-text">{goal.name}</h4>
                    <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getStatusColor(goal.status))}>
                      {goal.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mb-3 text-sm">
                    <span className="text-muted-foreground">
                      {goal.type === 'revenue' ? formatCurrency(goal.current) : goal.current} / {goal.type === 'revenue' ? formatCurrency(goal.target) : goal.target}
                    </span>
                    <span className="font-semibold">{goal.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                    <div 
                      className={cn("h-2 rounded-full transition-all",
                        goal.progress >= 100 ? "bg-green-500" :
                        goal.progress >= 80 ? "bg-yellow-500" :
                        "bg-red-500"
                      )}
                      style={{ width: `${Math.min(goal.progress, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Deadline: {new Date(goal.deadline).toLocaleDateString()}</span>
                    <span>{goal.type}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Deals */}
      <div className="luxury-card">
        <div className="p-6">
          <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
            <Activity className="h-5 w-5 mr-2 text-gold" />
            Recent Deals
          </h3>
          <div className="space-y-4">
            {recentDeals.map((deal) => (
              <div
                key={deal.id}
                className="p-4 border border-gold/20 rounded-lg hover:border-gold/40 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h4 className="font-semibold text-text">{deal.accountName}</h4>
                    <p className="text-sm text-muted-foreground">
                      {deal.industry} • {deal.salesRep} • {new Date(deal.closeDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getDealStatusColor(deal.status))}>
                      {deal.status}
                    </span>
                    <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getPaymentStatusColor(deal.paymentStatus))}>
                      {deal.paymentStatus}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Deal Size</p>
                    <p className="font-semibold">{formatCurrency(deal.dealSize)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Commission</p>
                    <p className="font-semibold text-gold">{formatCurrency(deal.commission)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Type</p>
                    <p className="font-semibold capitalize">{deal.dealType}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Advanced Analytics */}
      {showAdvanced && (
        <div className="luxury-card">
          <div className="p-6">
            <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
              <BarChart3 className="h-5 w-5 mr-2 text-gold" />
              Advanced Revenue Analytics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground font-elegant">Average Deal Size</p>
                <p className="text-2xl font-bold heading-luxury">{formatCurrency(metrics.averageDealSize)}</p>
                <p className="text-xs text-green-500">+5.2% vs last period</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground font-elegant">Customer Lifetime Value</p>
                <p className="text-2xl font-bold heading-luxury">{formatCurrency(metrics.lifetimeValue)}</p>
                <p className="text-xs text-green-500">+8.1% vs last period</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground font-elegant">ROI</p>
                <p className="text-2xl font-bold heading-luxury">{formatPercentage(metrics.roi)}</p>
                <p className="text-xs text-green-500">+12.3% vs last period</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toggle Advanced View */}
      <div className="text-center">
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="btn-elegant text-sm px-4 py-2"
        >
          {showAdvanced ? (
            <>
              <EyeOff className="h-4 w-4 mr-2" />
              Hide Advanced Analytics
            </>
          ) : (
            <>
              <Eye className="h-4 w-4 mr-2" />
              Show Advanced Analytics
            </>
          )}
        </button>
      </div>
    </div>
  );
}

