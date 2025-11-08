"use client";

import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  Target, 
  BarChart3, 
  Zap, 
  Clock, 
  Users, 
  Phone,
  MessageSquare,
  Calendar,
  Award,
  Brain,
  PieChart,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Settings,
  Eye,
  EyeOff
} from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

interface ProfitMetrics {
  totalRevenue: number;
  monthlyRecurring: number;
  averageDealSize: number;
  conversionRate: number;
  commissionEarned: number;
  profitMargin: number;
  roi: number;
  costPerAcquisition: number;
  lifetimeValue: number;
}

interface OptimizationSuggestion {
  id: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  effort: 'low' | 'medium' | 'high';
  potentialRevenue: number;
  category: 'pricing' | 'conversion' | 'retention' | 'upsell' | 'automation';
  action: string;
  priority: number;
}

interface AccountInsight {
  accountId: string;
  accountName: string;
  currentValue: number;
  potentialValue: number;
  riskLevel: 'low' | 'medium' | 'high';
  nextAction: string;
  urgency: 'low' | 'medium' | 'high';
  lastContact: string;
  dealStage: string;
}

export function ProfitOptimizer() {
  const [metrics, setMetrics] = useState<ProfitMetrics>({
    totalRevenue: 0,
    monthlyRecurring: 0,
    averageDealSize: 0,
    conversionRate: 0,
    commissionEarned: 0,
    profitMargin: 0,
    roi: 0,
    costPerAcquisition: 0,
    lifetimeValue: 0
  });

  const [suggestions, setSuggestions] = useState<OptimizationSuggestion[]>([]);
  const [accountInsights, setAccountInsights] = useState<AccountInsight[]>([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const loadProfitData = async () => {
    setIsLoading(true);
    try {
      // Simulate API call - in production, this would fetch real data
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock profit metrics
      setMetrics({
        totalRevenue: 125000,
        monthlyRecurring: 45000,
        averageDealSize: 850,
        conversionRate: 23.5,
        commissionEarned: 18750,
        profitMargin: 68.2,
        roi: 340,
        costPerAcquisition: 125,
        lifetimeValue: 4200
      });

      // Mock optimization suggestions
      setSuggestions([
        {
          id: '1',
          title: 'Implement Dynamic Pricing',
          description: 'Adjust pricing based on industry, size, and urgency to increase average deal size by 15-25%',
          impact: 'high',
          effort: 'medium',
          potentialRevenue: 18750,
          category: 'pricing',
          action: 'Configure dynamic pricing rules',
          priority: 1
        },
        {
          id: '2',
          title: 'Automate Follow-up Sequences',
          description: 'Set up automated email/SMS sequences to reduce manual follow-up and increase conversion by 12%',
          impact: 'high',
          effort: 'low',
          potentialRevenue: 11250,
          category: 'automation',
          action: 'Create follow-up templates',
          priority: 2
        },
        {
          id: '3',
          title: 'Upsell Premium Features',
          description: 'Target existing clients with premium features to increase LTV by 30%',
          impact: 'medium',
          effort: 'low',
          potentialRevenue: 8750,
          category: 'upsell',
          action: 'Identify upsell opportunities',
          priority: 3
        },
        {
          id: '4',
          title: 'Optimize Call Scripts',
          description: 'Use AI to personalize call scripts based on industry and pain points',
          impact: 'medium',
          effort: 'medium',
          potentialRevenue: 6250,
          category: 'conversion',
          action: 'Generate personalized scripts',
          priority: 4
        }
      ]);

      // Mock account insights
      setAccountInsights([
        {
          accountId: '1',
          accountName: 'TechCorp Solutions',
          currentValue: 850,
          potentialValue: 1200,
          riskLevel: 'low',
          nextAction: 'Schedule demo call',
          urgency: 'high',
          lastContact: '2 days ago',
          dealStage: 'Proposal Sent'
        },
        {
          accountId: '2',
          accountName: 'HealthFirst Medical',
          currentValue: 1200,
          potentialValue: 1800,
          riskLevel: 'medium',
          nextAction: 'Follow up on proposal',
          urgency: 'medium',
          lastContact: '1 week ago',
          dealStage: 'Negotiation'
        },
        {
          accountId: '3',
          accountName: 'Premier Law Firm',
          currentValue: 650,
          potentialValue: 950,
          riskLevel: 'high',
          nextAction: 'Address objections',
          urgency: 'high',
          lastContact: '3 days ago',
          dealStage: 'Objection Handling'
        }
      ]);

    } catch (error) {
      console.error('Error loading profit data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProfitData();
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

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-green-500 bg-green-100';
      case 'medium': return 'text-yellow-500 bg-yellow-100';
      case 'low': return 'text-blue-500 bg-blue-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high': return 'text-red-500 bg-red-100';
      case 'medium': return 'text-yellow-500 bg-yellow-100';
      case 'low': return 'text-green-500 bg-green-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'text-red-500 bg-red-100';
      case 'medium': return 'text-yellow-500 bg-yellow-100';
      case 'low': return 'text-green-500 bg-green-100';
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
                <TrendingUp className="h-6 w-6 mr-2 text-gold" />
                AI Profit Optimizer
              </h2>
              <p className="text-muted-foreground font-elegant">
                Maximize revenue and optimize sales performance with AI-driven insights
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
              <button
                onClick={loadProfitData}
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
              <TrendingUp className="h-8 w-8 text-gold" />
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
              <Target className="h-8 w-8 text-gold" />
            </div>
          </div>
        </div>

        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">Commission Earned</p>
                <p className="text-2xl font-bold heading-luxury">{formatCurrency(metrics.commissionEarned)}</p>
                <p className="text-xs text-green-500 flex items-center mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  +15.2% vs last period
                </p>
              </div>
              <Award className="h-8 w-8 text-gold" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Optimization Suggestions */}
        <div className="luxury-card">
          <div className="p-6">
            <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
              <Brain className="h-5 w-5 mr-2 text-gold" />
              AI Optimization Suggestions
            </h3>
            <div className="space-y-4">
              {suggestions.map((suggestion) => (
                <div
                  key={suggestion.id}
                  className="p-4 border border-gold/20 rounded-lg hover:border-gold/40 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-text">{suggestion.title}</h4>
                    <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getImpactColor(suggestion.impact))}>
                      {suggestion.impact} impact
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{suggestion.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>Potential: {formatCurrency(suggestion.potentialRevenue)}</span>
                      <span>Effort: {suggestion.effort}</span>
                    </div>
                    <button className="btn-elegant text-xs px-3 py-1">
                      {suggestion.action}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Account Insights */}
        <div className="luxury-card">
          <div className="p-6">
            <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
              <Users className="h-5 w-5 mr-2 text-gold" />
              High-Value Account Insights
            </h3>
            <div className="space-y-4">
              {accountInsights.map((insight) => (
                <div
                  key={insight.accountId}
                  className="p-4 border border-gold/20 rounded-lg hover:border-gold/40 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-text">{insight.accountName}</h4>
                    <div className="flex items-center gap-2">
                      <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getRiskColor(insight.riskLevel))}>
                        {insight.riskLevel} risk
                      </span>
                      <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getUrgencyColor(insight.urgency))}>
                        {insight.urgency} urgency
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">Current Value</p>
                      <p className="font-semibold">{formatCurrency(insight.currentValue)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Potential Value</p>
                      <p className="font-semibold text-green-500">{formatCurrency(insight.potentialValue)}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Last contact: {insight.lastContact}</span>
                    <span>Stage: {insight.dealStage}</span>
                  </div>
                  <div className="mt-3 p-2 bg-gold/10 rounded text-sm">
                    <strong>Next Action:</strong> {insight.nextAction}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Analytics */}
      {showAdvanced && (
        <div className="luxury-card">
          <div className="p-6">
            <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
              <BarChart3 className="h-5 w-5 mr-2 text-gold" />
              Advanced Profit Analytics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground font-elegant">Average Deal Size</p>
                <p className="text-2xl font-bold heading-luxury">{formatCurrency(metrics.averageDealSize)}</p>
                <p className="text-xs text-green-500">+5.2% vs last period</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground font-elegant">Profit Margin</p>
                <p className="text-2xl font-bold heading-luxury">{formatPercentage(metrics.profitMargin)}</p>
                <p className="text-xs text-green-500">+1.8% vs last period</p>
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

