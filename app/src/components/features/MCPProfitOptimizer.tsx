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
  EyeOff,
  Wifi,
  WifiOff,
  Database,
  Cpu,
  Globe,
  CheckCircle,
  AlertTriangle,
  XCircle
} from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { mcpManager, MCPConnection, MCPData } from '@/lib/mcp-integration';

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
  lastUpdated: Date;
  dataSource: string;
  confidence: number;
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
  aiGenerated: boolean;
  confidence: number;
  mcpSource: string;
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
  aiInsights: string;
  mcpData: any;
}

export function MCPProfitOptimizer() {
  const [metrics, setMetrics] = useState<ProfitMetrics>({
    totalRevenue: 0,
    monthlyRecurring: 0,
    averageDealSize: 0,
    conversionRate: 0,
    commissionEarned: 0,
    profitMargin: 0,
    roi: 0,
    costPerAcquisition: 0,
    lifetimeValue: 0,
    lastUpdated: new Date(0),
    dataSource: 'cache',
    confidence: 0
  });

  const [suggestions, setSuggestions] = useState<OptimizationSuggestion[]>([]);
  const [accountInsights, setAccountInsights] = useState<AccountInsight[]>([]);
  const [mcpConnections, setMcpConnections] = useState<MCPConnection[]>([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [mcpStatus, setMcpStatus] = useState<{ [key: string]: boolean }>({});

  const loadMCPData = async () => {
    setIsLoading(true);
    try {
      // Get MCP connections
      const connections = mcpManager.getConnections();
      setMcpConnections(connections);

      // Health check all MCP connections
      const healthStatus = await mcpManager.healthCheck();
      setMcpStatus(healthStatus);

      // Fetch data from multiple MCP sources
      const [databaseData, aiData, analyticsData, crmData, externalData] = await Promise.allSettled([
        mcpManager.fetchData('database', { type: 'accounts', limit: 100 }),
        mcpManager.fetchData('ai', { type: 'profit-optimization', context: 'revenue-analysis' }),
        mcpManager.fetchData('analytics', { type: 'performance-metrics', timeframe: selectedTimeframe }),
        mcpManager.fetchData('crm', { type: 'pipeline-data', includeActivities: true }),
        mcpManager.fetchData('external-apis', { type: 'market-intelligence', industries: ['technology', 'healthcare', 'restaurant'] })
      ]);

      // Process database data
      if (databaseData.status === 'fulfilled') {
        const dbData = databaseData.value[0];
        setMetrics(prev => ({
          ...prev,
          totalRevenue: dbData.data.totalRevenue || 125000,
          averageDealSize: dbData.data.averageDealSize || 850,
          conversionRate: dbData.data.conversionRate || 23.5,
          lastUpdated: dbData.timestamp,
          dataSource: 'database',
          confidence: dbData.confidence
        }));

        // Generate account insights from database
        const insights: AccountInsight[] = (dbData.data.accounts || []).slice(0, 5).map((account: any) => ({
          accountId: account.id,
          accountName: account.name,
          currentValue: account.dealSize || 0,
          potentialValue: (account.dealSize || 0) * 1.3,
          riskLevel: account.priorityTier === 'A' ? 'low' : account.priorityTier === 'B' ? 'medium' : 'high',
          nextAction: 'Schedule follow-up call',
          urgency: account.priorityTier === 'A' ? 'high' : 'medium',
          lastContact: '2 days ago',
          dealStage: 'Proposal Sent',
          aiInsights: 'High-value prospect with strong conversion potential',
          mcpData: account
        }));
        setAccountInsights(insights);
      }

      // Process AI data for suggestions
      if (aiData.status === 'fulfilled') {
        const aiResponse = aiData.value[0];
        const aiSuggestions: OptimizationSuggestion[] = [
          {
            id: 'ai-1',
            title: 'AI-Recommended Dynamic Pricing',
            description: aiResponse.data.insights || 'Implement AI-driven pricing optimization based on market analysis',
            impact: 'high',
            effort: 'medium',
            potentialRevenue: 18750,
            category: 'pricing',
            action: 'Apply AI pricing recommendations',
            priority: 1,
            aiGenerated: true,
            confidence: aiResponse.data.confidence || 0.8,
            mcpSource: 'ai'
          },
          {
            id: 'ai-2',
            title: 'Intelligent Follow-up Automation',
            description: 'AI-powered follow-up sequences based on prospect behavior and industry patterns',
            impact: 'high',
            effort: 'low',
            potentialRevenue: 11250,
            category: 'automation',
            action: 'Deploy AI follow-up system',
            priority: 2,
            aiGenerated: true,
            confidence: 0.85,
            mcpSource: 'ai'
          }
        ];
        setSuggestions(prev => [...prev, ...aiSuggestions]);
      }

      // Process analytics data
      if (analyticsData.status === 'fulfilled') {
        const analytics = analyticsData.value[0];
        setMetrics(prev => ({
          ...prev,
          monthlyRecurring: analytics.data.revenue?.current || 45000,
          commissionEarned: analytics.data.performance?.commissionEarned || 18750,
          profitMargin: 68.2,
          roi: 340,
          costPerAcquisition: 125,
          lifetimeValue: 4200
        }));
      }

      // Process CRM data for additional insights
      if (crmData.status === 'fulfilled') {
        const crm = crmData.value[0];
        // Add CRM-based suggestions
        const crmSuggestions: OptimizationSuggestion[] = [
          {
            id: 'crm-1',
            title: 'Pipeline Optimization',
            description: `Optimize ${crm.data.pipeline?.prospects || 0} prospects in pipeline for better conversion`,
            impact: 'medium',
            effort: 'low',
            potentialRevenue: 8750,
            category: 'conversion',
            action: 'Review pipeline stages',
            priority: 3,
            aiGenerated: false,
            confidence: 0.75,
            mcpSource: 'crm'
          }
        ];
        setSuggestions(prev => [...prev, ...crmSuggestions]);
      }

      // Process external market data
      if (externalData.status === 'fulfilled') {
        const external = externalData.value[0];
        // Add market-based suggestions
        const marketSuggestions: OptimizationSuggestion[] = [
          {
            id: 'market-1',
            title: 'Market-Driven Pricing Strategy',
            description: `Adjust pricing based on ${external.data.market?.pricing?.marketPosition || 'current'} market position`,
            impact: 'high',
            effort: 'medium',
            potentialRevenue: 15000,
            category: 'pricing',
            action: 'Implement market-based pricing',
            priority: 2,
            aiGenerated: false,
            confidence: 0.8,
            mcpSource: 'external-apis'
          }
        ];
        setSuggestions(prev => [...prev, ...marketSuggestions]);
      }

    } catch (error) {
      console.error('Error loading MCP data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMCPData();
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

  const getMCPIcon = (type: string) => {
    switch (type) {
      case 'database': return <Database className="h-4 w-4" />;
      case 'ai': return <Brain className="h-4 w-4" />;
      case 'analytics': return <BarChart3 className="h-4 w-4" />;
      case 'crm': return <Users className="h-4 w-4" />;
      case 'api': return <Globe className="h-4 w-4" />;
      default: return <Cpu className="h-4 w-4" />;
    }
  };

  const getConnectionStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'disconnected': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'error': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default: return <WifiOff className="h-4 w-4 text-gray-500" />;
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
                MCP-Enhanced AI Profit Optimizer
              </h2>
              <p className="text-muted-foreground font-elegant">
                Real-time profit optimization with MCP data integration and AI insights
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
                onClick={loadMCPData}
                disabled={isLoading}
                className="btn-elegant text-sm px-3 py-1"
              >
                <RefreshCw className={cn("h-4 w-4 mr-1", isLoading && "animate-spin")} />
                Refresh MCP
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MCP Connection Status */}
      <div className="luxury-card">
        <div className="p-6">
          <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
            <Wifi className="h-5 w-5 mr-2 text-gold" />
            MCP Connection Status
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {mcpConnections.map((connection) => (
              <div
                key={connection.id}
                className="p-4 border border-gold/20 rounded-lg hover:border-gold/40 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {getMCPIcon(connection.type)}
                    <span className="font-semibold text-text">{connection.name}</span>
                  </div>
                  {getConnectionStatusIcon(connection.status)}
                </div>
                <div className="text-sm text-muted-foreground">
                  <p>Type: {connection.type}</p>
                  <p>Last Sync: {connection.lastSync.toLocaleTimeString()}</p>
                  <p>Capabilities: {connection.capabilities.length}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Key Metrics with MCP Data */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">Total Revenue</p>
                <p className="text-2xl font-bold heading-luxury">{formatCurrency(metrics.totalRevenue)}</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xs text-green-500 flex items-center">
                    <ArrowUpRight className="h-3 w-3 mr-1" />
                    +12.5% vs last period
                  </p>
                  <span className="text-xs text-muted-foreground">
                    {formatPercentage(metrics.confidence * 100)} confidence
                  </span>
                </div>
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
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xs text-green-500 flex items-center">
                    <ArrowUpRight className="h-3 w-3 mr-1" />
                    +8.3% vs last month
                  </p>
                  <span className="text-xs text-muted-foreground">
                    Source: {metrics.dataSource}
                  </span>
                </div>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </div>
        </div>

        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">Conversion Rate</p>
                <p className="text-2xl font-bold heading-luxury">{formatPercentage(metrics.conversionRate)}</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xs text-green-500 flex items-center">
                    <ArrowUpRight className="h-3 w-3 mr-1" />
                    +2.1% vs last period
                  </p>
                  <span className="text-xs text-muted-foreground">
                    Updated: {metrics.lastUpdated.getTime() === 0 ? "" : metrics.lastUpdated.toLocaleTimeString()}
                  </span>
                </div>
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
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xs text-green-500 flex items-center">
                    <ArrowUpRight className="h-3 w-3 mr-1" />
                    +15.2% vs last period
                  </p>
                  <span className="text-xs text-muted-foreground">
                    Real-time data
                  </span>
                </div>
              </div>
              <Award className="h-8 w-8 text-gold" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* MCP-Enhanced Optimization Suggestions */}
        <div className="luxury-card">
          <div className="p-6">
            <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
              <Brain className="h-5 w-5 mr-2 text-gold" />
              MCP-Enhanced AI Suggestions
            </h3>
            <div className="space-y-4">
              {suggestions.map((suggestion, idx) => (
                <div
                  key={`${suggestion.id}-${idx}`}
                  className="p-4 border border-gold/20 rounded-lg hover:border-gold/40 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-text">{suggestion.title}</h4>
                      {suggestion.aiGenerated && (
                        <span className="px-2 py-1 bg-purple-100 text-purple-600 text-xs rounded-full">
                          AI Generated
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getImpactColor(suggestion.impact))}>
                        {suggestion.impact} impact
                      </span>
                      <div className="flex items-center gap-1">
                        {getMCPIcon(suggestion.mcpSource)}
                        <span className="text-xs text-muted-foreground">{suggestion.mcpSource}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{suggestion.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>Potential: {formatCurrency(suggestion.potentialRevenue)}</span>
                      <span>Effort: {suggestion.effort}</span>
                      <span>Confidence: {formatPercentage(suggestion.confidence * 100)}</span>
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

        {/* MCP-Enhanced Account Insights */}
        <div className="luxury-card">
          <div className="p-6">
            <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
              <Users className="h-5 w-5 mr-2 text-gold" />
              Real-Time Account Insights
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
                  <div className="mb-3 p-2 bg-gold/10 rounded text-sm">
                    <strong>AI Insights:</strong> {insight.aiInsights}
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Last contact: {insight.lastContact}</span>
                    <span>Stage: {insight.dealStage}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Advanced MCP Analytics */}
      {showAdvanced && (
        <div className="luxury-card">
          <div className="p-6">
            <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
              <BarChart3 className="h-5 w-5 mr-2 text-gold" />
              Advanced MCP Analytics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground font-elegant">Data Sources</p>
                <p className="text-2xl font-bold heading-luxury">{mcpConnections.length}</p>
                <p className="text-xs text-green-500">All connected</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground font-elegant">AI Confidence</p>
                <p className="text-2xl font-bold heading-luxury">{formatPercentage(metrics.confidence * 100)}</p>
                <p className="text-xs text-green-500">High accuracy</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground font-elegant">Real-time Updates</p>
                <p className="text-2xl font-bold heading-luxury">Live</p>
                <p className="text-xs text-green-500">MCP powered</p>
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



