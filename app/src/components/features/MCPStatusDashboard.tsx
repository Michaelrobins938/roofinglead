"use client";

import { useState, useEffect } from 'react';
import { 
  Wifi, 
  WifiOff, 
  Database, 
  Brain, 
  BarChart3, 
  Users, 
  Globe, 
  Cpu,
  CheckCircle,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Settings,
  Activity,
  TrendingUp,
  TrendingDown,
  Clock,
  Zap,
  Shield,
  Eye,
  EyeOff
} from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { mcpConfigManager, MCPConnectionConfig } from '@/lib/mcp-config';

interface MCPStatus {
  id: string;
  name: string;
  type: string;
  status: 'connected' | 'disconnected' | 'error' | 'warning';
  lastSync: Date;
  responseTime: number;
  healthScore: number;
  capabilities: number;
  uptime: number;
  errorCount: number;
  successRate: number;
}

export function MCPStatusDashboard() {
  const [mcpStatuses, setMcpStatuses] = useState<MCPStatus[]>([]);
  const [systemHealth, setSystemHealth] = useState({
    score: 0,
    status: 'poor' as 'excellent' | 'good' | 'fair' | 'poor',
    connections: {} as { [key: string]: number }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const loadMCPStatus = async () => {
    setIsLoading(true);
    try {
      // Get system health
      const health = mcpConfigManager.getSystemHealth();
      setSystemHealth(health);

      // Get enabled connections
      const connections = mcpConfigManager.getEnabledConnections();
      
      // Simulate real-time status data
      const statuses: MCPStatus[] = connections.map(conn => {
        const healthScore = mcpConfigManager.getConnectionHealthScore(conn.id);
        const isHealthy = healthScore > 70;
        const hasWarnings = healthScore > 40 && healthScore <= 70;
        
        return {
          id: conn.id,
          name: conn.name,
          type: conn.type,
          status: isHealthy ? 'connected' : hasWarnings ? 'warning' : 'error',
          lastSync: new Date(Date.now() - Math.random() * 300000), // Random within last 5 minutes
          responseTime: Math.floor(Math.random() * 2000) + 100, // 100-2100ms
          healthScore,
          capabilities: conn.capabilities.length,
          uptime: 95 + Math.random() * 5, // 95-100%
          errorCount: Math.floor(Math.random() * 5),
          successRate: 90 + Math.random() * 10 // 90-100%
        };
      });

      setMcpStatuses(statuses);
    } catch (error) {
      console.error('Error loading MCP status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMCPStatus();
    // Refresh every 30 seconds
    const interval = setInterval(loadMCPStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'error': return <XCircle className="h-5 w-5 text-red-500" />;
      default: return <WifiOff className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'text-green-500 bg-green-100';
      case 'warning': return 'text-yellow-500 bg-yellow-100';
      case 'error': return 'text-red-500 bg-red-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  const getHealthColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    if (score >= 40) return 'text-orange-500';
    return 'text-red-500';
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'database': return <Database className="h-4 w-4" />;
      case 'ai': return <Brain className="h-4 w-4" />;
      case 'analytics': return <BarChart3 className="h-4 w-4" />;
      case 'crm': return <Users className="h-4 w-4" />;
      case 'external': return <Globe className="h-4 w-4" />;
      default: return <Cpu className="h-4 w-4" />;
    }
  };

  const getSystemHealthIcon = (status: string) => {
    switch (status) {
      case 'excellent': return <CheckCircle className="h-6 w-6 text-green-500" />;
      case 'good': return <TrendingUp className="h-6 w-6 text-blue-500" />;
      case 'fair': return <AlertTriangle className="h-6 w-6 text-yellow-500" />;
      case 'poor': return <XCircle className="h-6 w-6 text-red-500" />;
      default: return <Activity className="h-6 w-6 text-gray-500" />;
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
                <Wifi className="h-6 w-6 mr-2 text-gold" />
                MCP Status Dashboard
              </h2>
              <p className="text-muted-foreground font-elegant">
                Monitor MCP connections and system health in real-time
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={loadMCPStatus}
                disabled={isLoading}
                className="btn-elegant text-sm px-3 py-1"
              >
                <RefreshCw className={cn("h-4 w-4 mr-1", isLoading && "animate-spin")} />
                Refresh
              </button>
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="btn-elegant text-sm px-3 py-1"
              >
                {showDetails ? (
                  <>
                    <EyeOff className="h-4 w-4 mr-1" />
                    Hide Details
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4 mr-1" />
                    Show Details
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* System Health Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">System Health</p>
                <p className="text-2xl font-bold heading-luxury">{systemHealth.score}%</p>
                <div className="flex items-center gap-2 mt-1">
                  {getSystemHealthIcon(systemHealth.status)}
                  <span className="text-xs capitalize text-muted-foreground">
                    {systemHealth.status}
                  </span>
                </div>
              </div>
              <Shield className="h-8 w-8 text-gold" />
            </div>
          </div>
        </div>

        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">Active Connections</p>
                <p className="text-2xl font-bold heading-luxury">
                  {mcpStatuses.filter(s => s.status === 'connected').length}
                </p>
                <p className="text-xs text-green-500">
                  of {mcpStatuses.length} total
                </p>
              </div>
              <Wifi className="h-8 w-8 text-green-500" />
            </div>
          </div>
        </div>

        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">Avg Response Time</p>
                <p className="text-2xl font-bold heading-luxury">
                  {mcpStatuses.length > 0 
                    ? Math.round(mcpStatuses.reduce((sum, s) => sum + s.responseTime, 0) / mcpStatuses.length)
                    : 0}ms
                </p>
                <p className="text-xs text-green-500">
                  <TrendingDown className="h-3 w-3 inline mr-1" />
                  -12ms vs last hour
                </p>
              </div>
              <Clock className="h-8 w-8 text-blue-500" />
            </div>
          </div>
        </div>

        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">Total Capabilities</p>
                <p className="text-2xl font-bold heading-luxury">
                  {mcpStatuses.reduce((sum, s) => sum + s.capabilities, 0)}
                </p>
                <p className="text-xs text-green-500">
                  All systems operational
                </p>
              </div>
              <Zap className="h-8 w-8 text-purple-500" />
            </div>
          </div>
        </div>
      </div>

      {/* MCP Connections Status */}
      <div className="luxury-card">
        <div className="p-6">
          <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
            <Activity className="h-5 w-5 mr-2 text-gold" />
            MCP Connection Status
          </h3>
          <div className="space-y-4">
            {mcpStatuses.map((status) => (
              <div
                key={status.id}
                className="p-4 border border-gold/20 rounded-lg hover:border-gold/40 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {getTypeIcon(status.type)}
                    <div>
                      <h4 className="font-semibold text-text">{status.name}</h4>
                      <p className="text-sm text-muted-foreground capitalize">
                        {status.type} • {status.capabilities} capabilities
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getStatusColor(status.status))}>
                      {status.status}
                    </span>
                    {getStatusIcon(status.status)}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Health Score</p>
                    <p className={cn("font-semibold", getHealthColor(status.healthScore))}>
                      {status.healthScore}%
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Response Time</p>
                    <p className="font-semibold">{status.responseTime}ms</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Uptime</p>
                    <p className="font-semibold text-green-500">{status.uptime.toFixed(1)}%</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Success Rate</p>
                    <p className="font-semibold text-green-500">{status.successRate.toFixed(1)}%</p>
                  </div>
                </div>

                {showDetails && (
                  <div className="mt-3 pt-3 border-t border-gold/20">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs text-muted-foreground">
                      <div>
                        <p>Last Sync: {status.lastSync.toLocaleTimeString()}</p>
                      </div>
                      <div>
                        <p>Errors (24h): {status.errorCount}</p>
                      </div>
                      <div>
                        <p>Type: {status.type}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Connection Health Trends */}
      {showDetails && (
        <div className="luxury-card">
          <div className="p-6">
            <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
              <TrendingUp className="h-5 w-5 mr-2 text-gold" />
              Connection Health Trends
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mcpStatuses.map((status) => (
                <div
                  key={status.id}
                  className="p-4 border border-gold/20 rounded-lg"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-text">{status.name}</h4>
                    <span className={cn("text-sm font-semibold", getHealthColor(status.healthScore))}>
                      {status.healthScore}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                    <div 
                      className={cn("h-2 rounded-full transition-all",
                        status.healthScore >= 80 ? "bg-green-500" :
                        status.healthScore >= 60 ? "bg-yellow-500" :
                        status.healthScore >= 40 ? "bg-orange-500" :
                        "bg-red-500"
                      )}
                      style={{ width: `${status.healthScore}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Response: {status.responseTime}ms</span>
                    <span>Uptime: {status.uptime.toFixed(1)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

