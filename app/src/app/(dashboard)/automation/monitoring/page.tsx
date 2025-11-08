// src/app/(dashboard)/automation/monitoring/page.tsx

'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  BarChart, 
  BarChart3, 
  Clock, 
  Play, 
  Pause, 
  Activity, 
  AlertTriangle,
  TrendingUp,
  Search,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import { WorkflowExecutionStatus } from '@prisma/client';

interface WorkflowExecution {
  id: string;
  workflowId: string;
  workflowName: string;
  status: WorkflowExecutionStatus;
  startedAt: string;
  completedAt: string | null;
  executionTimeMs: number | null;
  triggerEvent: any;
  error: string | null;
}

interface WorkflowStats {
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  avgExecutionTime: number;
  activeWorkflows: number;
}

export default function WorkflowMonitoringPage() {
  const [executions, setExecutions] = useState<WorkflowExecution[]>([]);
  const [stats, setStats] = useState<WorkflowStats>({
    totalExecutions: 0,
    successfulExecutions: 0,
    failedExecutions: 0,
    avgExecutionTime: 0,
    activeWorkflows: 0
  });
  const [filters, setFilters] = useState({
    status: 'all',
    workflowId: '',
    search: ''
  });
  const [timeRange, setTimeRange] = useState('today');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Mock data for initial implementation
  useEffect(() => {
    loadExecutions();
  }, [filters, timeRange]);

  const loadExecutions = async () => {
    try {
      setIsLoading(true);
      
      // Simulate API call with mock data
      setTimeout(() => {
        const mockExecutions: WorkflowExecution[] = [
          {
            id: 'exec-1',
            workflowId: 'wf-1',
            workflowName: 'Lead Nurturing Sequence',
            status: 'COMPLETED',
            startedAt: new Date(Date.now() - 3600000).toISOString(),
            completedAt: new Date(Date.now() - 3500000).toISOString(),
            executionTimeMs: 100000,
            triggerEvent: { type: 'NEW_LEAD', leadId: 'lead-123' },
            error: null
          },
          {
            id: 'exec-2',
            workflowId: 'wf-2',
            workflowName: 'Demo Follow-up',
            status: 'FAILED',
            startedAt: new Date(Date.now() - 7200000).toISOString(),
            completedAt: new Date(Date.now() - 7100000).toISOString(),
            executionTimeMs: 100000,
            triggerEvent: { type: 'DEMO_BOOKED', demoId: 'demo-456' },
            error: 'Email service unavailable'
          },
          {
            id: 'exec-3',
            workflowId: 'wf-1',
            workflowName: 'Lead Nurturing Sequence',
            status: 'COMPLETED',
            startedAt: new Date(Date.now() - 10800000).toISOString(),
            completedAt: new Date(Date.now() - 10700000).toISOString(),
            executionTimeMs: 100000,
            triggerEvent: { type: 'NEW_LEAD', leadId: 'lead-789' },
            error: null
          },
          {
            id: 'exec-4',
            workflowId: 'wf-3',
            workflowName: 'Deal Closing Workflow',
            status: 'IN_PROGRESS',
            startedAt: new Date(Date.now() - 180000).toISOString(),
            completedAt: null,
            executionTimeMs: null,
            triggerEvent: { type: 'DEAL_STAGE_CHANGED', dealId: 'deal-101' },
            error: null
          },
          {
            id: 'exec-5',
            workflowId: 'wf-2',
            workflowName: 'Demo Follow-up',
            status: 'COMPLETED',
            startedAt: new Date(Date.now() - 14400000).toISOString(),
            completedAt: new Date(Date.now() - 14300000).toISOString(),
            executionTimeMs: 100000,
            triggerEvent: { type: 'DEMO_BOOKED', demoId: 'demo-202' },
            error: null
          }
        ];

        const mockStats: WorkflowStats = {
          totalExecutions: 1247,
          successfulExecutions: 1189,
          failedExecutions: 58,
          avgExecutionTime: 2450, // milliseconds
          activeWorkflows: 5
        };

        setExecutions(mockExecutions);
        setStats(mockStats);
        setIsLoading(false);
      }, 800);
    } catch (error) {
      console.error('Error loading executions:', error);
      toast.error('Failed to load execution data');
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      loadExecutions();
      setRefreshing(false);
      toast.success('Data refreshed');
    }, 500);
  };

  const getStatusColor = (status: WorkflowExecutionStatus) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'FAILED':
        return 'bg-red-100 text-red-800';
      case 'IN_PROGRESS':
        return 'bg-blue-100 text-blue-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'CANCELLED':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDuration = (ms: number | null) => {
    if (!ms) return 'N/A';
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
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

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <BarChart3 className="h-8 w-8 text-blue-500" />
            Workflow Monitoring
          </h1>
          <p className="text-muted-foreground">
            Monitor and analyze your workflow performance
          </p>
        </div>
        <Button onClick={handleRefresh} disabled={refreshing}>
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Executions</p>
              <p className="text-2xl font-bold">{stats.totalExecutions}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100 text-green-600">
              <Play className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Successful</p>
              <p className="text-2xl font-bold">{stats.successfulExecutions}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-100 text-red-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Failed</p>
              <p className="text-2xl font-bold">{stats.failedExecutions}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-100 text-purple-600">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Avg. Duration</p>
              <p className="text-2xl font-bold">{formatDuration(stats.avgExecutionTime)}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-100 text-orange-600">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Workflows</p>
              <p className="text-2xl font-bold">{stats.activeWorkflows}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Status</label>
              <Select 
                value={filters.status} 
                onValueChange={(value) => setFilters({...filters, status: value})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="FAILED">Failed</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium text-muted-foreground">Time Range</label>
              <Select 
                value={timeRange} 
                onValueChange={setTimeRange}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="all">All Time</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium text-muted-foreground">Workflow</label>
              <Select 
                value={filters.workflowId} 
                onValueChange={(value) => setFilters({...filters, workflowId: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Workflows" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Workflows</SelectItem>
                  <SelectItem value="wf-1">Lead Nurturing Sequence</SelectItem>
                  <SelectItem value="wf-2">Demo Follow-up</SelectItem>
                  <SelectItem value="wf-3">Deal Closing Workflow</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium text-muted-foreground">Search</label>
              <div className="relative">
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search executions..."
                  value={filters.search}
                  onChange={(e) => setFilters({...filters, search: e.target.value})}
                  className="pl-8"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Executions List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Recent Executions
          </CardTitle>
          <CardDescription>
            {executions.length} executions found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
                <p>Loading executions...</p>
              </div>
            </div>
          ) : executions.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No executions found</p>
              <p className="text-sm">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="space-y-4">
              {executions.map((execution) => (
                <div 
                  key={execution.id} 
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="flex flex-col">
                      <span className="font-medium">{execution.workflowName}</span>
                      <span className="text-sm text-muted-foreground truncate">
                        {execution.triggerEvent?.type} • {execution.id}
                      </span>
                    </div>
                    
                    <Badge className={getStatusColor(execution.status)}>
                      {execution.status}
                    </Badge>
                    
                    <div className="hidden sm:block text-sm text-muted-foreground">
                      {formatTimeAgo(execution.startedAt)}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-sm font-medium">
                        {execution.completedAt 
                          ? formatDuration(new Date(execution.completedAt).getTime() - new Date(execution.startedAt).getTime()) 
                          : 'In Progress'}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {execution.executionTimeMs ? formatDuration(execution.executionTimeMs) : 'N/A'}
                      </div>
                    </div>
                    
                    {execution.error && (
                      <div className="text-right">
                        <AlertTriangle className="h-5 w-5 text-red-500" />
                      </div>
                    )}
                    
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary Chart Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart className="h-5 w-5" />
            Execution Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80 flex items-center justify-center border-2 border-dashed rounded-lg text-muted-foreground">
            Execution analytics chart would appear here
          </div>
        </CardContent>
      </Card>
    </div>
  );
}