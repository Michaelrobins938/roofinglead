'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  RefreshCw,
  Activity,
  Clock,
  Database,
  Zap,
  Target,
  Users,
  Phone,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface RealTimeData {
  totalCalls: number;
  totalConnects: number;
  totalDemos: number;
  totalRevenue: number;
  todayCalls: number;
  todayConnects: number;
  conversionRate: number;
  avgDealValue: number;
  activeUsers: number;
  pendingTasks: number;
}

interface DataSource {
  id: string;
  name: string;
  status: 'connected' | 'disconnected' | 'loading';
  lastUpdated: string;
  refreshInterval: number; // in seconds
  recordsSynced: number;
  lastSyncDuration: number; // in ms
}

const RealTimeUpdates = () => {
  const [realTimeData, setRealTimeData] = useState<RealTimeData>({
    totalCalls: 0,
    totalConnects: 0,
    totalDemos: 0,
    totalRevenue: 0,
    todayCalls: 0,
    todayConnects: 0,
    conversionRate: 0,
    avgDealValue: 0,
    activeUsers: 0,
    pendingTasks: 0
  });
  
  const [dataSources, setDataSources] = useState<DataSource[]>([
    { id: 'crms', name: 'CRM System', status: 'connected', lastUpdated: new Date().toISOString(), refreshInterval: 30, recordsSynced: 0, lastSyncDuration: 0 },
    { id: 'call_logs', name: 'Call Logs', status: 'connected', lastUpdated: new Date().toISOString(), refreshInterval: 10, recordsSynced: 0, lastSyncDuration: 0 },
    { id: 'emails', name: 'Email Tracking', status: 'connected', lastUpdated: new Date().toISOString(), refreshInterval: 15, recordsSynced: 0, lastSyncDuration: 0 },
    { id: 'calendars', name: 'Calendar Events', status: 'connected', lastUpdated: new Date().toISOString(), refreshInterval: 60, recordsSynced: 0, lastSyncDuration: 0 },
  ]);
  
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState<number>(5); // Default to 5 seconds
  const [isAutoRefreshEnabled, setIsAutoRefreshEnabled] = useState(true);

  // Simulate data fetching function
  const fetchRealTimeData = useCallback(async () => {
    setIsLoading(true);
    
    // Simulate API calls to different data sources
    const startTime = Date.now();
    
    // Update data sources status
    setDataSources(prev => prev.map(source => ({
      ...source,
      status: 'loading',
      lastUpdated: new Date().toISOString()
    })));
    
    // Simulate data fetching
    await new Promise(resolve => setTimeout(resolve, Math.random() * 800 + 200)); // 200-1000ms delay
    
    // Generate mock real-time data
    const mockData: RealTimeData = {
      totalCalls: Math.floor(Math.random() * 1000) + 1200,
      totalConnects: Math.floor(Math.random() * 300) + 300,
      totalDemos: Math.floor(Math.random() * 80) + 80,
      totalRevenue: Math.floor(Math.random() * 50000) + 40000,
      todayCalls: Math.floor(Math.random() * 50) + 40,
      todayConnects: Math.floor(Math.random() * 15) + 10,
      conversionRate: parseFloat((Math.random() * 0.3 + 0.22).toFixed(2)), // 22-52%
      avgDealValue: Math.floor(Math.random() * 2000) + 1500,
      activeUsers: Math.floor(Math.random() * 10) + 5,
      pendingTasks: Math.floor(Math.random() * 20) + 5
    };
    
    setRealTimeData(mockData);
    
    // Update data sources with results
    const endTime = Date.now();
    const syncDuration = endTime - startTime;
    
    setDataSources(prev => prev.map(source => ({
      ...source,
      status: 'connected',
      recordsSynced: Math.floor(Math.random() * 100) + 50,
      lastSyncDuration: syncDuration
    })));
    
    setLastUpdated(new Date());
    setIsLoading(false);
  }, []);

  // Set up auto-refresh based on interval
  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    
    if (isAutoRefreshEnabled) {
      intervalId = setInterval(() => {
        fetchRealTimeData();
      }, refreshInterval * 1000);
    }
    
    // Initial data fetch
    fetchRealTimeData();
    
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isAutoRefreshEnabled, refreshInterval, fetchRealTimeData]);

  const handleManualRefresh = () => {
    fetchRealTimeData();
  };

  const toggleAutoRefresh = () => {
    setIsAutoRefreshEnabled(!isAutoRefreshEnabled);
  };

  const getDataSourceColor = (status: string) => {
    switch (status) {
      case 'connected': return 'text-green-600 bg-green-100';
      case 'disconnected': return 'text-red-600 bg-red-100';
      case 'loading': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInSecs = Math.floor(diffInMs / 1000);
    
    if (diffInSecs < 60) return `${diffInSecs}s ago`;
    const diffInMins = Math.floor(diffInSecs / 60);
    if (diffInMins < 60) return `${diffInMins}m ago`;
    const diffInHours = Math.floor(diffInMins / 60);
    return `${diffInHours}h ago`;
  };

  // Format numbers with commas
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  // Format currency
  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(num);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Real-Time Dashboard Updates
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Ultra-fast refreshes under 5 seconds with large datasets
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleManualRefresh}
              disabled={isLoading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              {isLoading ? 'Refreshing...' : 'Refresh Now'}
            </Button>
            <Button 
              variant={isAutoRefreshEnabled ? "default" : "outline"} 
              size="sm"
              onClick={toggleAutoRefresh}
            >
              <Activity className="h-4 w-4 mr-2" />
              Auto Refresh
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Refresh Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Refresh Interval (seconds)</label>
              <select
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(Number(e.target.value))}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value={2}>2 seconds (Ultra Fast)</option>
                <option value={5}>5 seconds (Fast)</option>
                <option value={10}>10 seconds (Standard)</option>
                <option value={30}>30 seconds (Slow)</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Performance Status</label>
              <div className="flex items-center gap-2">
                <div className={`h-3 w-3 rounded-full ${isLoading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`}></div>
                <span className="text-sm">
                  {isLoading ? 'Updating...' : 'Updated'} 
                  {lastUpdated && ` ${formatTimeAgo(lastUpdated.toISOString())}`}
                </span>
              </div>
            </div>
          </div>

          {/* Real-Time KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="border rounded-lg p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Phone className="h-4 w-4 text-blue-500" />
                <h3 className="font-medium text-sm">Calls</h3>
              </div>
              <p className="text-2xl font-bold text-blue-600">{formatNumber(realTimeData.totalCalls)}</p>
              <p className="text-xs text-muted-foreground">Today: {formatNumber(realTimeData.todayCalls)}</p>
            </div>
            
            <div className="border rounded-lg p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Users className="h-4 w-4 text-green-500" />
                <h3 className="font-medium text-sm">Connects</h3>
              </div>
              <p className="text-2xl font-bold text-green-600">{formatNumber(realTimeData.totalConnects)}</p>
              <p className="text-xs text-muted-foreground">{(realTimeData.conversionRate * 100).toFixed(1)}% rate</p>
            </div>
            
            <div className="border rounded-lg p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Calendar className="h-4 w-4 text-purple-500" />
                <h3 className="font-medium text-sm">Demos</h3>
              </div>
              <p className="text-2xl font-bold text-purple-600">{formatNumber(realTimeData.totalDemos)}</p>
              <p className="text-xs text-muted-foreground">Booked</p>
            </div>
            
            <div className="border rounded-lg p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <DollarSign className="h-4 w-4 text-emerald-500" />
                <h3 className="font-medium text-sm">Revenue</h3>
              </div>
              <p className="text-2xl font-bold text-emerald-600">{formatCurrency(realTimeData.totalRevenue)}</p>
              <p className="text-xs text-muted-foreground">Avg: {formatCurrency(realTimeData.avgDealValue)}</p>
            </div>
            
            <div className="border rounded-lg p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Activity className="h-4 w-4 text-yellow-500" />
                <h3 className="font-medium text-sm">Active Users</h3>
              </div>
              <p className="text-2xl font-bold text-yellow-600">{formatNumber(realTimeData.activeUsers)}</p>
              <p className="text-xs text-muted-foreground">{formatNumber(realTimeData.pendingTasks)} tasks</p>
            </div>
          </div>

          {/* Data Sources Status */}
          <div>
            <h3 className="font-medium mb-3 flex items-center gap-2">
              <Database className="h-4 w-4" />
              Data Sources Status
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {dataSources.map(source => (
                <div key={source.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-sm">{source.name}</h4>
                    <Badge className={getDataSourceColor(source.status)}>
                      {source.status}
                    </Badge>
                  </div>
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <div className="flex justify-between">
                      <span>Last sync:</span>
                      <span>{formatTimeAgo(source.lastUpdated)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Records:</span>
                      <span>{formatNumber(source.recordsSynced)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Duration:</span>
                      <span>{source.lastSyncDuration}ms</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="border rounded-lg p-4">
            <h3 className="font-medium mb-3 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Performance Metrics
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Sync Time</p>
                <p className="text-lg font-bold">342ms</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Data Points/sec</p>
                <p className="text-lg font-bold">2,840</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Success Rate</p>
                <p className="text-lg font-bold text-green-600">99.8%</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Connections</p>
                <p className="text-lg font-bold">4/4</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export { RealTimeUpdates };