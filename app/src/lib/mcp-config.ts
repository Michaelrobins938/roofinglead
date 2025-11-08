// MCP Configuration for AI Profit Optimizer
// This file defines all MCP connections and their capabilities

export interface MCPCapability {
  id: string;
  name: string;
  description: string;
  type: 'read' | 'write' | 'analyze' | 'predict';
  parameters: string[];
  output: string;
  confidence: number;
}

export interface MCPConnectionConfig {
  id: string;
  name: string;
  type: 'database' | 'api' | 'ai' | 'analytics' | 'crm' | 'external';
  endpoint?: string;
  authentication?: {
    type: 'api-key' | 'oauth' | 'basic' | 'none';
    key?: string;
    secret?: string;
  };
  capabilities: MCPCapability[];
  rateLimit?: {
    requests: number;
    period: number; // in seconds
  };
  timeout: number; // in milliseconds
  retryAttempts: number;
  priority: number; // 1-10, higher is more important
  enabled: boolean;
}

export const MCP_CONFIG: MCPConnectionConfig[] = [
  {
    id: 'database',
    name: 'Forsythe Database',
    type: 'database',
    endpoint: '/api/accounts',
    authentication: { type: 'none' },
    capabilities: [
      {
        id: 'accounts',
        name: 'Account Data',
        description: 'Retrieve account information and metrics',
        type: 'read',
        parameters: ['limit', 'filter', 'sort'],
        output: 'Account[]',
        confidence: 0.95
      },
      {
        id: 'deals',
        name: 'Deal Pipeline',
        description: 'Access deal pipeline and conversion data',
        type: 'read',
        parameters: ['status', 'stage', 'dateRange'],
        output: 'Deal[]',
        confidence: 0.90
      },
      {
        id: 'revenue',
        name: 'Revenue Metrics',
        description: 'Calculate revenue and commission data',
        type: 'analyze',
        parameters: ['timeframe', 'groupBy'],
        output: 'RevenueMetrics',
        confidence: 0.92
      }
    ],
    rateLimit: { requests: 100, period: 60 },
    timeout: 5000,
    retryAttempts: 3,
    priority: 10,
    enabled: true
  },
  {
    id: 'ai',
    name: 'Perplexity AI (Supercharged)',
    type: 'ai',
    endpoint: '/api/deepchat',
    authentication: { type: 'api-key', key: 'PERPLEXITY_API_KEY' },
    capabilities: [
      {
        id: 'pricing-analysis',
        name: 'Pricing Analysis',
        description: 'AI-powered pricing optimization recommendations',
        type: 'analyze',
        parameters: ['accountData', 'marketData', 'competitors'],
        output: 'PricingRecommendation[]',
        confidence: 0.85
      },
      {
        id: 'conversion-optimization',
        name: 'Conversion Optimization',
        description: 'AI insights for improving conversion rates',
        type: 'analyze',
        parameters: ['pipelineData', 'historicalData'],
        output: 'ConversionInsights',
        confidence: 0.80
      },
      {
        id: 'market-research',
        name: 'Market Research',
        description: 'AI-driven market analysis and trends with real-time web search',
        type: 'analyze',
        parameters: ['industry', 'location', 'timeframe'],
        output: 'MarketAnalysis',
        confidence: 0.88 // Higher confidence with Perplexity's real-time search
      },
      {
        id: 'real-time-web-search',
        name: 'Real-Time Web Search',
        description: 'Live web search for current information and intelligence',
        type: 'read',
        parameters: ['query', 'filters', 'sources'],
        output: 'SearchResults',
        confidence: 0.90
      },
      {
        id: 'live-intelligence',
        name: 'Live Intelligence',
        description: 'Real-time business intelligence and competitive analysis',
        type: 'analyze',
        parameters: ['business', 'industry', 'competitors'],
        output: 'BusinessIntelligence',
        confidence: 0.85
      },
      {
        id: 'predictive-analytics',
        name: 'Predictive Analytics',
        description: 'AI predictions for deal closure and revenue',
        type: 'predict',
        parameters: ['historicalData', 'currentPipeline'],
        output: 'Predictions',
        confidence: 0.78
      }
    ],
    rateLimit: { requests: 50, period: 60 },
    timeout: 15000,
    retryAttempts: 2,
    priority: 9,
    enabled: true
  },
  {
    id: 'analytics',
    name: 'Revenue Analytics',
    type: 'analytics',
    endpoint: '/api/analytics',
    authentication: { type: 'none' },
    capabilities: [
      {
        id: 'performance-metrics',
        name: 'Performance Metrics',
        description: 'Real-time performance and KPI tracking',
        type: 'read',
        parameters: ['timeframe', 'metrics'],
        output: 'PerformanceMetrics',
        confidence: 0.88
      },
      {
        id: 'trend-analysis',
        name: 'Trend Analysis',
        description: 'Historical trend analysis and forecasting',
        type: 'analyze',
        parameters: ['timeframe', 'granularity'],
        output: 'TrendAnalysis',
        confidence: 0.82
      },
      {
        id: 'benchmarking',
        name: 'Benchmarking',
        description: 'Performance benchmarking against industry standards',
        type: 'analyze',
        parameters: ['industry', 'metrics'],
        output: 'BenchmarkData',
        confidence: 0.70
      }
    ],
    rateLimit: { requests: 200, period: 60 },
    timeout: 3000,
    retryAttempts: 3,
    priority: 8,
    enabled: true
  },
  {
    id: 'crm',
    name: 'Sales CRM',
    type: 'crm',
    endpoint: '/api/crm',
    authentication: { type: 'none' },
    capabilities: [
      {
        id: 'lead-tracking',
        name: 'Lead Tracking',
        description: 'Track lead progression and conversion',
        type: 'read',
        parameters: ['status', 'source', 'dateRange'],
        output: 'Lead[]',
        confidence: 0.90
      },
      {
        id: 'pipeline-management',
        name: 'Pipeline Management',
        description: 'Sales pipeline data and stage analysis',
        type: 'read',
        parameters: ['stage', 'owner', 'value'],
        output: 'PipelineData',
        confidence: 0.88
      },
      {
        id: 'follow-up-automation',
        name: 'Follow-up Automation',
        description: 'Automated follow-up sequence management',
        type: 'write',
        parameters: ['sequence', 'contacts', 'schedule'],
        output: 'AutomationResult',
        confidence: 0.85
      },
      {
        id: 'commission-calculations',
        name: 'Commission Calculations',
        description: 'Real-time commission and payout calculations',
        type: 'analyze',
        parameters: ['rep', 'timeframe', 'rules'],
        output: 'CommissionData',
        confidence: 0.95
      }
    ],
    rateLimit: { requests: 150, period: 60 },
    timeout: 4000,
    retryAttempts: 3,
    priority: 7,
    enabled: true
  },
  {
    id: 'external-apis',
    name: 'External Data Sources',
    type: 'external',
    endpoint: '/api/external',
    authentication: { type: 'api-key', key: 'EXTERNAL_API_KEY' },
    capabilities: [
      {
        id: 'market-data',
        name: 'Market Data',
        description: 'Real-time market data and industry trends',
        type: 'read',
        parameters: ['industry', 'region', 'timeframe'],
        output: 'MarketData',
        confidence: 0.75
      },
      {
        id: 'competitor-analysis',
        name: 'Competitor Analysis',
        description: 'Competitive intelligence and analysis',
        type: 'analyze',
        parameters: ['competitors', 'metrics', 'timeframe'],
        output: 'CompetitorAnalysis',
        confidence: 0.70
      },
      {
        id: 'industry-trends',
        name: 'Industry Trends',
        description: 'Industry-specific trends and insights',
        type: 'read',
        parameters: ['industry', 'trends', 'timeframe'],
        output: 'IndustryTrends',
        confidence: 0.72
      },
      {
        id: 'pricing-intelligence',
        name: 'Pricing Intelligence',
        description: 'Market pricing data and recommendations',
        type: 'analyze',
        parameters: ['industry', 'region', 'service'],
        output: 'PricingIntelligence',
        confidence: 0.68
      }
    ],
    rateLimit: { requests: 30, period: 60 },
    timeout: 10000,
    retryAttempts: 2,
    priority: 6,
    enabled: true
  }
];

// Helper functions for MCP configuration management
export class MCPConfigManager {
  private config: MCPConnectionConfig[];

  constructor() {
    this.config = MCP_CONFIG;
  }

  // Get all enabled connections
  getEnabledConnections(): MCPConnectionConfig[] {
    return this.config.filter(conn => conn.enabled);
  }

  // Get connection by ID
  getConnection(id: string): MCPConnectionConfig | null {
    return this.config.find(conn => conn.id === id) || null;
  }

  // Get connections by type
  getConnectionsByType(type: string): MCPConnectionConfig[] {
    return this.config.filter(conn => conn.type === type && conn.enabled);
  }

  // Get high priority connections
  getHighPriorityConnections(threshold: number = 8): MCPConnectionConfig[] {
    return this.config.filter(conn => conn.priority >= threshold && conn.enabled);
  }

  // Get capabilities for a specific connection
  getCapabilities(connectionId: string): MCPCapability[] {
    const connection = this.getConnection(connectionId);
    return connection ? connection.capabilities : [];
  }

  // Get capability by ID
  getCapability(connectionId: string, capabilityId: string): MCPCapability | null {
    const capabilities = this.getCapabilities(connectionId);
    return capabilities.find(cap => cap.id === capabilityId) || null;
  }

  // Enable/disable connection
  setConnectionEnabled(id: string, enabled: boolean): boolean {
    const connection = this.getConnection(id);
    if (connection) {
      connection.enabled = enabled;
      return true;
    }
    return false;
  }

  // Update connection priority
  setConnectionPriority(id: string, priority: number): boolean {
    const connection = this.getConnection(id);
    if (connection && priority >= 1 && priority <= 10) {
      connection.priority = priority;
      return true;
    }
    return false;
  }

  // Get connection health score
  getConnectionHealthScore(id: string): number {
    const connection = this.getConnection(id);
    if (!connection) return 0;

    let score = 0;
    
    // Base score from priority
    score += connection.priority * 10;
    
    // Bonus for enabled status
    if (connection.enabled) score += 20;
    
    // Bonus for capabilities
    score += connection.capabilities.length * 5;
    
    // Bonus for high confidence capabilities
    const avgConfidence = connection.capabilities.reduce((sum, cap) => sum + cap.confidence, 0) / connection.capabilities.length;
    score += avgConfidence * 30;

    return Math.min(score, 100);
  }

  // Get overall system health
  getSystemHealth(): {
    score: number;
    status: 'excellent' | 'good' | 'fair' | 'poor';
    connections: { [key: string]: number };
  } {
    const enabledConnections = this.getEnabledConnections();
    const connectionScores = enabledConnections.reduce((acc, conn) => {
      acc[conn.id] = this.getConnectionHealthScore(conn.id);
      return acc;
    }, {} as { [key: string]: number });

    const avgScore = Object.values(connectionScores).reduce((sum, score) => sum + score, 0) / enabledConnections.length;
    
    let status: 'excellent' | 'good' | 'fair' | 'poor';
    if (avgScore >= 80) status = 'excellent';
    else if (avgScore >= 60) status = 'good';
    else if (avgScore >= 40) status = 'fair';
    else status = 'poor';

    return {
      score: Math.round(avgScore),
      status,
      connections: connectionScores
    };
  }
}

// Export singleton instance
export const mcpConfigManager = new MCPConfigManager();

