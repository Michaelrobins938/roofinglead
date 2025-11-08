"use client";

import { useState, useEffect } from 'react';
import {
  TrendingUp,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Target,
  PhoneCall,
  Mail,
  MessageSquare,
  Calendar,
  TrendingDown,
  AlertCircle,
  Star,
  Award
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DealOpportunity {
  id: string;
  accountName: string;
  amount: number;
  probability: number;
  stage: string;
  urgency: 'critical' | 'high' | 'medium' | 'low';
  daysStale: number;
  nextAction: string;
  potentialCommission: number;
  riskLevel: 'high' | 'medium' | 'low';
}

export function ProfitOptimizerDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [opportunities, setOpportunities] = useState<DealOpportunity[]>([]);
  const [metrics, setMetrics] = useState({
    totalPipeline: 0,
    atRisk: 0,
    likelyToClose: 0,
    expectedCommission: 0,
    dealsNeedingAttention: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/profit-optimizer/opportunities');
      const data = await response.json();

      setOpportunities(data.opportunities || []);
      setMetrics(data.metrics || metrics);
    } catch (error) {
      console.error('Error loading opportunities:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTakeAction = async (dealId: string, action: string) => {
    console.log(`Taking action ${action} on deal ${dealId}`);
    // TODO: Implement action handler
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="luxury-card">
        <div className="p-6">
          <h1 className="flex items-center text-3xl font-bold heading-luxury mb-2">
            <DollarSign className="h-8 w-8 mr-3 text-gold" />
            Profit Optimizer
          </h1>
          <p className="text-muted-foreground font-elegant">
            AI-powered insights to maximize your revenue. Take action on high-value opportunities below.
          </p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={<DollarSign className="h-6 w-6" />}
          label="Total Pipeline Value"
          value={formatCurrency(metrics.totalPipeline)}
          sublabel={`${opportunities.length} active deals`}
          color="blue"
        />
        <MetricCard
          icon={<TrendingUp className="h-6 w-6" />}
          label="Likely to Close"
          value={formatCurrency(metrics.likelyToClose)}
          sublabel={`${opportunities.filter(o => o.probability >= 70).length} deals`}
          color="green"
        />
        <MetricCard
          icon={<AlertTriangle className="h-6 w-6" />}
          label="Revenue at Risk"
          value={formatCurrency(metrics.atRisk)}
          sublabel={`${opportunities.filter(o => o.riskLevel === 'high').length} deals need attention`}
          color="red"
        />
        <MetricCard
          icon={<Award className="h-6 w-6" />}
          label="Expected Commission"
          value={formatCurrency(metrics.expectedCommission)}
          sublabel="Based on probability"
          color="gold"
        />
      </div>

      {/* Priority Actions - The most important section */}
      <div className="luxury-card">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold heading-luxury flex items-center gap-2">
                <Zap className="h-6 w-6 text-gold" />
                Take Action Now
              </h2>
              <p className="text-muted-foreground text-sm">
                High-value deals that need your attention today
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold mx-auto"></div>
              <p className="text-muted-foreground mt-4">Loading opportunities...</p>
            </div>
          ) : opportunities.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">All caught up!</h3>
              <p className="text-muted-foreground">
                No urgent actions needed right now. Great work!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {opportunities
                .sort((a, b) => {
                  // Sort by urgency first, then by potential value
                  const urgencyWeight = { critical: 4, high: 3, medium: 2, low: 1 };
                  if (urgencyWeight[a.urgency] !== urgencyWeight[b.urgency]) {
                    return urgencyWeight[b.urgency] - urgencyWeight[a.urgency];
                  }
                  return (b.amount * b.probability) - (a.amount * a.probability);
                })
                .slice(0, 10)
                .map((opp) => (
                  <OpportunityCard
                    key={opp.id}
                    opportunity={opp}
                    onTakeAction={handleTakeAction}
                  />
                ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="luxury-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-text">Deals by Stage</h3>
            <Target className="h-5 w-5 text-gold" />
          </div>
          <div className="space-y-2">
            {getStageDistribution(opportunities).map((stage) => (
              <div key={stage.name} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{stage.name}</span>
                <span className="font-semibold">{stage.count} ({formatCurrency(stage.value)})</span>
              </div>
            ))}
          </div>
        </div>

        <div className="luxury-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-text">Win Probability</h3>
            <TrendingUp className="h-5 w-5 text-gold" />
          </div>
          <div className="space-y-2">
            <ProbabilityBar label="High (70-100%)" count={opportunities.filter(o => o.probability >= 70).length} color="green" />
            <ProbabilityBar label="Medium (40-69%)" count={opportunities.filter(o => o.probability >= 40 && o.probability < 70).length} color="yellow" />
            <ProbabilityBar label="Low (0-39%)" count={opportunities.filter(o => o.probability < 40).length} color="red" />
          </div>
        </div>

        <div className="luxury-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-text">Age Distribution</h3>
            <Clock className="h-5 w-5 text-gold" />
          </div>
          <div className="space-y-2">
            <ProbabilityBar label="New (0-7 days)" count={opportunities.filter(o => o.daysStale <= 7).length} color="green" />
            <ProbabilityBar label="Active (8-30 days)" count={opportunities.filter(o => o.daysStale > 7 && o.daysStale <= 30).length} color="yellow" />
            <ProbabilityBar label="Stale (30+ days)" count={opportunities.filter(o => o.daysStale > 30).length} color="red" />
          </div>
        </div>
      </div>
    </div>
  );
}

// Opportunity Card Component
interface OpportunityCardProps {
  opportunity: DealOpportunity;
  onTakeAction: (dealId: string, action: string) => void;
}

function OpportunityCard({ opportunity, onTakeAction }: OpportunityCardProps) {
  const urgencyColors = {
    critical: 'bg-red-100 border-red-300 text-red-700',
    high: 'bg-orange-100 border-orange-300 text-orange-700',
    medium: 'bg-yellow-100 border-yellow-300 text-yellow-700',
    low: 'bg-blue-100 border-blue-300 text-blue-700'
  };

  const riskIcons = {
    high: <AlertTriangle className="h-5 w-5 text-red-500" />,
    medium: <AlertCircle className="h-5 w-5 text-yellow-500" />,
    low: <CheckCircle className="h-5 w-5 text-green-500" />
  };

  const expectedValue = opportunity.amount * (opportunity.probability / 100);

  return (
    <div className="border border-gold/20 rounded-lg p-5 hover:border-gold/40 hover:shadow-lg transition-all duration-300">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-lg font-semibold text-text">{opportunity.accountName}</h3>
            <span className={cn("px-2 py-1 rounded-full text-xs font-medium border", urgencyColors[opportunity.urgency])}>
              {opportunity.urgency.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <DollarSign className="h-4 w-4" />
              {formatCurrency(opportunity.amount)}
            </span>
            <span className="flex items-center gap-1">
              <Target className="h-4 w-4" />
              {opportunity.probability}% probability
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {opportunity.daysStale} days old
            </span>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-2 mb-1">
            {riskIcons[opportunity.riskLevel]}
            <span className="text-xs text-muted-foreground capitalize">{opportunity.riskLevel} risk</span>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-4 mb-4 p-4 bg-surface/30 rounded-lg">
        <div>
          <p className="text-xs text-muted-foreground mb-1">Deal Stage</p>
          <p className="font-semibold text-sm">{opportunity.stage}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-1">Expected Value</p>
          <p className="font-semibold text-sm text-green-600">{formatCurrency(expectedValue)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-1">Your Commission</p>
          <p className="font-semibold text-sm text-gold">{formatCurrency(opportunity.potentialCommission)}</p>
        </div>
      </div>

      {/* Next Action */}
      <div className="mb-4 p-3 bg-gold/10 rounded-lg border border-gold/20">
        <p className="text-xs font-medium text-gold mb-1">RECOMMENDED ACTION</p>
        <p className="text-sm text-text font-medium">{opportunity.nextAction}</p>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => onTakeAction(opportunity.id, 'call')}
          className="flex-1 btn-luxury text-sm py-2 flex items-center justify-center gap-2"
        >
          <PhoneCall className="h-4 w-4" />
          Call Now
        </button>
        <button
          onClick={() => onTakeAction(opportunity.id, 'email')}
          className="flex-1 btn-elegant text-sm py-2 flex items-center justify-center gap-2"
        >
          <Mail className="h-4 w-4" />
          Send Email
        </button>
        <button
          onClick={() => onTakeAction(opportunity.id, 'sms')}
          className="px-4 py-2 border border-gold/20 rounded-lg hover:border-gold/40 hover:bg-gold/5 transition-colors flex items-center gap-2"
        >
          <MessageSquare className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// Metric Card Component
interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  sublabel: string;
  color: 'blue' | 'green' | 'red' | 'gold';
}

function MetricCard({ icon, label, value, sublabel, color }: MetricCardProps) {
  const colorClasses = {
    blue: 'text-blue-500 bg-blue-50',
    green: 'text-green-500 bg-green-50',
    red: 'text-red-500 bg-red-50',
    gold: 'text-gold bg-gold/10'
  };

  return (
    <div className="luxury-card hover:shadow-lg transition-all duration-300">
      <div className="p-6">
        <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center mb-4", colorClasses[color])}>
          {icon}
        </div>
        <p className="text-sm text-muted-foreground font-elegant mb-1">{label}</p>
        <p className="text-2xl font-bold heading-luxury mb-1">{value}</p>
        <p className="text-xs text-muted-foreground">{sublabel}</p>
      </div>
    </div>
  );
}

// Probability Bar Component
interface ProbabilityBarProps {
  label: string;
  count: number;
  color: 'green' | 'yellow' | 'red';
}

function ProbabilityBar({ label, count, color }: ProbabilityBarProps) {
  const colorClasses = {
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500'
  };

  return (
    <div className="flex items-center gap-3">
      <div className={cn("w-3 h-3 rounded-full", colorClasses[color])}></div>
      <span className="text-sm text-muted-foreground flex-1">{label}</span>
      <span className="text-sm font-semibold">{count}</span>
    </div>
  );
}

// Helper Functions
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function getStageDistribution(opportunities: DealOpportunity[]) {
  const stages = new Map<string, { count: number; value: number }>();

  opportunities.forEach(opp => {
    const existing = stages.get(opp.stage) || { count: 0, value: 0 };
    stages.set(opp.stage, {
      count: existing.count + 1,
      value: existing.value + opp.amount
    });
  });

  return Array.from(stages.entries())
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
}
