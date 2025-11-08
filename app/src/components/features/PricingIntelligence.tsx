"use client";

import { useState, useEffect } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Brain, 
  Calculator, 
  BarChart3, 
  PieChart,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Building,
  MapPin,
  Zap,
  Star,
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

interface PricingRecommendation {
  id: string;
  accountId: string;
  accountName: string;
  industry: string;
  location: string;
  businessSize: 'small' | 'medium' | 'large' | 'enterprise';
  currentPrice: number;
  recommendedPrice: number;
  confidence: number;
  reasoning: string[];
  factors: PricingFactor[];
  potentialRevenue: number;
  riskLevel: 'low' | 'medium' | 'high';
  urgency: 'low' | 'medium' | 'high';
}

interface PricingFactor {
  name: string;
  impact: 'positive' | 'negative' | 'neutral';
  weight: number;
  description: string;
  value: number;
}

interface MarketData {
  industry: string;
  averagePrice: number;
  priceRange: { min: number; max: number };
  demandLevel: 'low' | 'medium' | 'high';
  competitionLevel: 'low' | 'medium' | 'high';
  growthTrend: number;
  seasonalFactor: number;
}

interface PricingStrategy {
  id: string;
  name: string;
  description: string;
  targetMargin: number;
  isActive: boolean;
  rules: PricingRule[];
  performance: {
    totalDeals: number;
    averagePrice: number;
    conversionRate: number;
    revenue: number;
  };
}

interface PricingRule {
  id: string;
  condition: string;
  action: 'increase' | 'decrease' | 'maintain';
  percentage: number;
  description: string;
}

export function PricingIntelligence() {
  const [recommendations, setRecommendations] = useState<PricingRecommendation[]>([]);
  const [marketData, setMarketData] = useState<MarketData[]>([]);
  const [strategies, setStrategies] = useState<PricingStrategy[]>([]);
  const [selectedStrategy, setSelectedStrategy] = useState<PricingStrategy | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const loadPricingData = async () => {
    setIsLoading(true);
    try {
      // Mock data - in production, this would fetch from API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setRecommendations([
        {
          id: '1',
          accountId: '1',
          accountName: 'TechCorp Solutions',
          industry: 'Technology',
          location: 'San Francisco, CA',
          businessSize: 'large',
          currentPrice: 850,
          recommendedPrice: 1200,
          confidence: 87,
          reasoning: [
            'High demand in tech industry',
            'Large company with budget capacity',
            'Competitive market with premium pricing',
            'Recent funding round indicates growth'
          ],
          factors: [
            { name: 'Industry Demand', impact: 'positive', weight: 0.3, description: 'High demand in tech sector', value: 1.2 },
            { name: 'Company Size', impact: 'positive', weight: 0.25, description: 'Large enterprise with budget', value: 1.15 },
            { name: 'Location Premium', impact: 'positive', weight: 0.2, description: 'San Francisco market rates', value: 1.1 },
            { name: 'Competition', impact: 'neutral', weight: 0.15, description: 'Moderate competition', value: 1.0 },
            { name: 'Urgency', impact: 'positive', weight: 0.1, description: 'High urgency for solution', value: 1.05 }
          ],
          potentialRevenue: 4200,
          riskLevel: 'low',
          urgency: 'high'
        },
        {
          id: '2',
          accountId: '2',
          accountName: 'HealthFirst Medical',
          industry: 'Healthcare',
          location: 'Boston, MA',
          businessSize: 'medium',
          currentPrice: 650,
          recommendedPrice: 750,
          confidence: 72,
          reasoning: [
            'Healthcare industry has budget constraints',
            'Medium-sized practice with moderate budget',
            'HIPAA compliance adds value',
            'Competitive local market'
          ],
          factors: [
            { name: 'Industry Budget', impact: 'negative', weight: 0.3, description: 'Healthcare budget constraints', value: 0.9 },
            { name: 'Company Size', impact: 'neutral', weight: 0.25, description: 'Medium practice size', value: 1.0 },
            { name: 'Compliance Value', impact: 'positive', weight: 0.2, description: 'HIPAA compliance premium', value: 1.1 },
            { name: 'Local Competition', impact: 'negative', weight: 0.15, description: 'High local competition', value: 0.95 },
            { name: 'Urgency', impact: 'positive', weight: 0.1, description: 'Patient communication needs', value: 1.05 }
          ],
          potentialRevenue: 2250,
          riskLevel: 'medium',
          urgency: 'medium'
        },
        {
          id: '3',
          accountId: '3',
          accountName: 'Bella Vista Restaurant',
          industry: 'Restaurant',
          location: 'Chicago, IL',
          businessSize: 'small',
          currentPrice: 450,
          recommendedPrice: 400,
          confidence: 65,
          reasoning: [
            'Restaurant industry has tight margins',
            'Small business with limited budget',
            'Seasonal business patterns',
            'Price-sensitive market'
          ],
          factors: [
            { name: 'Industry Margins', impact: 'negative', weight: 0.3, description: 'Tight restaurant margins', value: 0.85 },
            { name: 'Company Size', impact: 'negative', weight: 0.25, description: 'Small business budget', value: 0.9 },
            { name: 'Seasonality', impact: 'negative', weight: 0.2, description: 'Seasonal revenue patterns', value: 0.95 },
            { name: 'Price Sensitivity', impact: 'negative', weight: 0.15, description: 'Highly price-sensitive', value: 0.9 },
            { name: 'Urgency', impact: 'neutral', weight: 0.1, description: 'Moderate urgency', value: 1.0 }
          ],
          potentialRevenue: 1200,
          riskLevel: 'high',
          urgency: 'low'
        }
      ]);

      setMarketData([
        {
          industry: 'Technology',
          averagePrice: 950,
          priceRange: { min: 600, max: 1500 },
          demandLevel: 'high',
          competitionLevel: 'medium',
          growthTrend: 12.5,
          seasonalFactor: 1.05
        },
        {
          industry: 'Healthcare',
          averagePrice: 700,
          priceRange: { min: 400, max: 1000 },
          demandLevel: 'high',
          competitionLevel: 'high',
          growthTrend: 8.2,
          seasonalFactor: 1.0
        },
        {
          industry: 'Restaurant',
          averagePrice: 425,
          priceRange: { min: 250, max: 650 },
          demandLevel: 'medium',
          competitionLevel: 'high',
          growthTrend: 3.1,
          seasonalFactor: 0.95
        }
      ]);

      setStrategies([
        {
          id: '1',
          name: 'Premium Positioning',
          description: 'Target high-value clients with premium pricing',
          targetMargin: 75,
          isActive: true,
          rules: [
            {
              id: '1-1',
              condition: 'Industry = Technology AND Company Size = Large',
              action: 'increase',
              percentage: 25,
              description: 'Increase price by 25% for large tech companies'
            },
            {
              id: '1-2',
              condition: 'Location = San Francisco OR New York',
              action: 'increase',
              percentage: 15,
              description: 'Add 15% location premium for major cities'
            }
          ],
          performance: {
            totalDeals: 45,
            averagePrice: 1150,
            conversionRate: 18.5,
            revenue: 51750
          }
        },
        {
          id: '2',
          name: 'Volume Strategy',
          description: 'Lower prices for higher volume deals',
          targetMargin: 60,
          isActive: false,
          rules: [
            {
              id: '2-1',
              condition: 'Deal Size > 1000',
              action: 'decrease',
              percentage: 10,
              description: 'Reduce price by 10% for large deals'
            }
          ],
          performance: {
            totalDeals: 32,
            averagePrice: 750,
            conversionRate: 25.2,
            revenue: 24000
          }
        }
      ]);

    } catch (error) {
      console.error('Error loading pricing data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPricingData();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-500 bg-green-100';
    if (confidence >= 60) return 'text-yellow-500 bg-yellow-100';
    return 'text-red-500 bg-red-100';
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'text-green-500 bg-green-100';
      case 'medium': return 'text-yellow-500 bg-yellow-100';
      case 'high': return 'text-red-500 bg-red-100';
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

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case 'positive': return <ArrowUpRight className="h-4 w-4 text-green-500" />;
      case 'negative': return <ArrowDownRight className="h-4 w-4 text-red-500" />;
      case 'neutral': return <div className="h-4 w-4 rounded-full bg-gray-400" />;
      default: return <div className="h-4 w-4 rounded-full bg-gray-400" />;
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
                <Brain className="h-6 w-6 mr-2 text-gold" />
                AI Pricing Intelligence
              </h2>
              <p className="text-muted-foreground font-elegant">
                Optimize pricing with AI-driven market analysis and recommendations
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={loadPricingData}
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

      {/* Market Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {marketData.map((market) => (
          <div key={market.industry} className="luxury-card">
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-text">{market.industry}</h3>
                <span className={cn("px-2 py-1 rounded-full text-xs font-medium",
                  market.demandLevel === 'high' ? "text-green-500 bg-green-100" :
                  market.demandLevel === 'medium' ? "text-yellow-500 bg-yellow-100" :
                  "text-red-500 bg-red-100"
                )}>
                  {market.demandLevel} demand
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Avg Price:</span>
                  <span className="font-semibold">{formatCurrency(market.averagePrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Range:</span>
                  <span className="font-semibold">
                    {formatCurrency(market.priceRange.min)} - {formatCurrency(market.priceRange.max)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Growth:</span>
                  <span className={cn("font-semibold flex items-center",
                    market.growthTrend > 0 ? "text-green-500" : "text-red-500"
                  )}>
                    {market.growthTrend > 0 ? <ArrowUpRight className="h-3 w-3 mr-1" /> : <ArrowDownRight className="h-3 w-3 mr-1" />}
                    {Math.abs(market.growthTrend)}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pricing Recommendations */}
      <div className="luxury-card">
        <div className="p-6">
          <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
            <Target className="h-5 w-5 mr-2 text-gold" />
            AI Pricing Recommendations
          </h3>
          <div className="space-y-4">
            {recommendations.map((rec) => (
              <div
                key={rec.id}
                className="p-4 border border-gold/20 rounded-lg hover:border-gold/40 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-text">{rec.accountName}</h4>
                    <p className="text-sm text-muted-foreground">
                      {rec.industry} • {rec.location} • {rec.businessSize}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getConfidenceColor(rec.confidence))}>
                      {rec.confidence}% confidence
                    </span>
                    <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getRiskColor(rec.riskLevel))}>
                      {rec.riskLevel} risk
                    </span>
                    <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getUrgencyColor(rec.urgency))}>
                      {rec.urgency} urgency
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Current Price</p>
                    <p className="text-lg font-semibold text-text">{formatCurrency(rec.currentPrice)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Recommended Price</p>
                    <p className="text-lg font-semibold text-gold">{formatCurrency(rec.recommendedPrice)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Potential Revenue</p>
                    <p className="text-lg font-semibold text-green-500">{formatCurrency(rec.potentialRevenue)}</p>
                  </div>
                </div>

                <div className="mb-4">
                  <h5 className="text-sm font-semibold text-text mb-2">Key Factors:</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {rec.factors.map((factor, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        {getImpactIcon(factor.impact)}
                        <span className="text-muted-foreground">{factor.name}:</span>
                        <span className="font-semibold">{factor.description}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <h5 className="text-sm font-semibold text-text mb-2">AI Reasoning:</h5>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {rec.reasoning.map((reason, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                        {reason}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-xs text-muted-foreground">
                    Price change: {((rec.recommendedPrice - rec.currentPrice) / rec.currentPrice * 100).toFixed(1)}%
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="btn-elegant text-xs px-3 py-1">
                      Apply Pricing
                    </button>
                    <button className="btn-luxury text-xs px-3 py-1">
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pricing Strategies */}
      {showAdvanced && (
        <div className="luxury-card">
          <div className="p-6">
            <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
              <Settings className="h-5 w-5 mr-2 text-gold" />
              Pricing Strategies
            </h3>
            <div className="space-y-4">
              {strategies.map((strategy) => (
                <div
                  key={strategy.id}
                  className="p-4 border border-gold/20 rounded-lg hover:border-gold/40 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-text">{strategy.name}</h4>
                      <p className="text-sm text-muted-foreground">{strategy.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn("px-2 py-1 rounded-full text-xs font-medium",
                        strategy.isActive ? "text-green-500 bg-green-100" : "text-gray-500 bg-gray-100"
                      )}>
                        {strategy.isActive ? 'Active' : 'Inactive'}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {strategy.targetMargin}% margin
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Total Deals</p>
                      <p className="font-semibold">{strategy.performance.totalDeals}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Avg Price</p>
                      <p className="font-semibold">{formatCurrency(strategy.performance.averagePrice)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Conversion Rate</p>
                      <p className="font-semibold">{strategy.performance.conversionRate}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Revenue</p>
                      <p className="font-semibold">{formatCurrency(strategy.performance.revenue)}</p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <h5 className="text-sm font-semibold text-text mb-2">Pricing Rules:</h5>
                    <div className="space-y-2">
                      {strategy.rules.map((rule) => (
                        <div key={rule.id} className="p-2 bg-surface/50 rounded text-sm">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{rule.condition}</span>
                            <span className={cn("px-2 py-1 rounded text-xs",
                              rule.action === 'increase' ? "text-green-500 bg-green-100" :
                              rule.action === 'decrease' ? "text-red-500 bg-red-100" :
                              "text-blue-500 bg-blue-100"
                            )}>
                              {rule.action} {rule.percentage}%
                            </span>
                          </div>
                          <p className="text-muted-foreground text-xs mt-1">{rule.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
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

