// src/components/workflow/WorkflowMonitoringDashboard.tsx

'use client';

import { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  Activity, 
  Clock, 
  Play, 
  Pause, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  TrendingUp,
  Users,
  Zap,
  Calendar,
  Target
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface WorkflowExecution {
  id: string;
  workflowId: string;
  workflowName: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  startedAt: string;
  completedAt?: string;
  executionTimeMs?: number;
  triggerEvent: string;
  accountId?: string;
  contactId?: string;
  error?: string;
}

interface WorkflowStats {
  totalExecutions: number;
  completedExecutions: number;
  failedExecutions: number;
  runningExecutions: number;
  avgExecutionTime: number;
}

interface WorkflowPerformance {
  workflowId: string;
  workflowName: string;
  executions: number;
  successRate: number;
  avgExecutionTime: number;
}

const WorkflowMonitoringDashboard = () => {
  const [executions, setExecutions] = useState<WorkflowExecution[]>([]);
  const [stats, setStats] = useState<WorkflowStats>({
    totalExecutions: 0,
    completedExecutions: 0,
    failedExecutions: 0,
    runningExecutions: 0,
    avgExecutionTime: 0
  });
  const [performanceData, setPerformanceData] = useState<WorkflowPerformance[]>([]);
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month'>('week');
  const [loading, setLoading] = useState(true);

  // Mock data initialization
  useEffect(() => {
    const mockExecutions: WorkflowExecution[] = [
      {
        id: 'exec-1',
        workflowId: 'wf-1',
        workflowName: 'Lead Nurturing Sequence',
        status: 'COMPLETED',
        startedAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
        completedAt: new Date(Date.now() - 3500000).toISOString(),
        executionTimeMs: 10000,
        triggerEvent: 'lead.created',
        accountId: 'acc-1'
      },
      {
        id: 'exec-2',
        workflowId: 'wf-2',
        workflowName: 'Demo Follow-up',
        status: 'RUNNING',
        startedAt: new Date(Date.now() - 1800000).toISOString(), // 30 minutes ago
        executionTimeMs: 3000,
        triggerEvent: 'demo.booked',
        accountId: 'acc-2'
      },
      {
        id: 'exec-3',
        workflowId: 'wf-1',
        workflowName: 'Lead Nurturing Sequence',
        status: 'FAILED',
        startedAt: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
        completedAt: new Date(Date.now() - 7100000).toISOString(),
        executionTimeMs: 1000,
        triggerEvent: 'lead.status.changed',
        accountId: 'acc-3',
        error: 'API call failed'
      },
      {
        id: 'exec-4',
        workflowId: 'wf-3',
        workflowName: 'Deal Closing Workflow',
        status: 'COMPLETED',
        startedAt: new Date(Date.now() - 10800000).toISOString(), // 3 hours ago
        completedAt: new Date(Date.now() - 10700000).toISOString(),
        executionTimeMs: 15000,
        triggerEvent: 'deal.stage.changed',
        accountId: 'acc-4'
      },
      {
        id: 'exec-5',
        workflowId: 'wf-2',
        workflowName: 'Demo Follow-up',
        status: 'COMPLETED',
        startedAt: new Date(Date.now() - 14400000).toISOString(), // 4 hours ago
        completedAt: new Date(Date.now() - 14300000).toISOString(),
        executionTimeMs: 8000,
        triggerEvent: 'demo.completed',
        accountId: 'acc-5'
      }
    ];

    // Calculate statistics
    const totalExecutions = mockExecutions.length;
    const completedExecutions = mockExecutions.filter(e => e.status === 'COMPLETED').length;
    const failedExecutions = mockExecutions.filter(e => e.status === 'FAILED').length;
    const runningExecutions = mockExecutions.filter(e => e.status === 'RUNNING').length;
    
    const totalTime = mockExecutions
      .filter(e => e.executionTimeMs)
      .reduce((sum, e) => sum + (e.executionTimeMs || 0), 0);
    
    const avgExecutionTime = mockExecutions.length > 0 
      ? totalTime / mockExecutions.filter(e => e.executionTimeMs).length 
      : 0;

    setExecutions(mockExecutions);
    setStats({
      totalExecutions,
      completedExecutions,
      failedExecutions,
      runningExecutions,
      avgExecutionTime
    });

    // Calculate performance by workflow
    const workflowExecutions = mockExecutions.reduce((acc, exec) => {
      if (!acc[exec.workflowId]) {
        acc[exec.workflowId] = {
          workflowId: exec.workflowId,
          workflowName: exec.workflowName,
          executions: 0,
          successCount: 0,
          totalTime: 0
        };
      }
      
      acc[exec.workflowId].executions++;
      if (exec.status === 'COMPLETED') {
        acc[exec.workflowId].successCount++;
      }
      if (exec.executionTimeMs) {
        acc[exec.workflowId].totalTime += exec.executionTimeMs;
      }
      
      return acc;
    }, {} as Record<string, any>);

    const performanceData = Object.values(workflowExecutions).map((wf: any) => ({
      workflowId: wf.workflowId,
      workflowName: wf.workflowName,
      executions: wf.executions,
      successRate: wf.executions > 0 ? Math.round((wf.successCount / wf.executions) * 100) : 0,
      avgExecutionTime: wf.executions > 0 ? wf.totalTime / wf.successCount : 0
    })) as WorkflowPerformance[];

    setPerformanceData(performanceData);
    setLoading(false);
  }, [timeRange]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'text-green-600';
      case 'FAILED': return 'text-red-600';
      case 'RUNNING': return 'text-blue-600';
      case 'PENDING': return 'text-yellow-600';
      case 'CANCELLED': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-100';
      case 'FAILED': return 'bg-red-100';
      case 'RUNNING': return 'bg-blue-100';
      case 'PENDING': return 'bg-yellow-100';
      case 'CANCELLED': return 'bg-gray-100';
      default: return 'bg-gray-100';
    }
  };

  const chartData = [
    { name: 'Completed', value: stats.completedExecutions },
    { name: 'Failed', value: stats.failedExecutions },
    { name: 'Running', value: stats.runningExecutions }
  ];

  const COLORS = ['#10B981', '#EF4444', '#3B82F6'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mb-3"></div>
          <p>Loading workflow analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Activity className="h-8 w-8 text-blue-500" />
            Workflow Monitoring
          </h1>
          <p className="text-muted-foreground">
            Monitor and analyze your workflow performance
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant={timeRange === 'day' ? 'default' : 'outline'}
            onClick={() => setTimeRange('day')}
          >
            Day
          </Button>
          <Button 
            variant={timeRange === 'week' ? 'default' : 'outline'}
            onClick={() => setTimeRange('week')}
          >
            Week
          </Button>
          <Button 
            variant={timeRange === 'month' ? 'default' : 'outline'}
            onClick={() => setTimeRange('month')}
          >
            Month
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Executions</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalExecutions}</div>
            <p className="text-xs text-muted-foreground">All workflows</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.completedExecutions}</div>
            <p className="text-xs text-muted-foreground">Successful executions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.failedExecutions}</div>
            <p className="text-xs text-muted-foreground">With errors</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg. Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(stats.avgExecutionTime)}ms</div>
            <p className="text-xs text-muted-foreground">Per execution</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Execution Status Distribution</CardTitle>
            <CardDescription>
              Breakdown of workflow execution statuses
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Workflow Performance</CardTitle>
            <CardDescription>
              Success rates and execution times by workflow
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={performanceData}
                margin={{ top: 20, right: 30, left: 20, bottom: 50 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="workflowName" angle={-45} textAnchor="end" height={60} />
                <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="successRate" name="Success Rate (%)" fill="#10b981" />
                <Bar yAxisId="right" dataKey="avgExecutionTime" name="Avg. Time (ms)" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Executions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Recent Executions
          </CardTitle>
          <CardDescription>
            Latest workflow executions and their status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {executions.map((execution) => (
              <div key={execution.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-full ${getStatusBg(execution.status)}`}>
                    {execution.status === 'COMPLETED' && <CheckCircle className={`h-4 w-4 ${getStatusColor(execution.status)}`} />}
                    {execution.status === 'FAILED' && <XCircle className={`h-4 w-4 ${getStatusColor(execution.status)}`} />}
                    {execution.status === 'RUNNING' && <Activity className={`h-4 w-4 ${getStatusColor(execution.status)}`} />}
                    {(execution.status === 'PENDING' || execution.status === 'CANCELLED') && <Clock className={`h-4 w-4 ${getStatusColor(execution.status)}`} />}
                  </div>
                  <div>
                    <h3 className="font-medium">{execution.workflowName}</h3>
                    <p className="text-sm text-muted-foreground">{execution.triggerEvent}</p>
                  </div>
                </div>
                
                <div className="hidden md:block text-right">
                  <p className="text-sm">{new Date(execution.startedAt).toLocaleString()}</p>
                  {execution.completedAt && (
                    <p className="text-xs text-muted-foreground">
                      {execution.executionTimeMs ? `${execution.executionTimeMs}ms` : 'N/A'}
                    </p>
                  )}
                </div>
                
                <div className="flex items-center gap-3">
                  <Badge variant={execution.status === 'COMPLETED' ? 'default' : 
                                execution.status === 'FAILED' ? 'destructive' : 
                                execution.status === 'RUNNING' ? 'secondary' : 'outline'}>
                    {execution.status}
                  </Badge>
                  <Button variant="outline" size="sm">
                    View Details
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Workflow Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Workflow Controls</CardTitle>
          <CardDescription>
            Manage and monitor your active workflows
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h3 className="font-medium">Lead Nurturing Sequence</h3>
                <p className="text-sm text-muted-foreground">Active workflows</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="default">85% success</Badge>
                <Button size="sm" variant="outline">
                  <Pause className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h3 className="font-medium">Demo Follow-up</h3>
                <p className="text-sm text-muted-foreground">Active workflows</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="default">92% success</Badge>
                <Button size="sm" variant="outline">
                  <Play className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h3 className="font-medium">Deal Closing Workflow</h3>
                <p className="text-sm text-muted-foreground">Active workflows</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="destructive">78% success</Badge>
                <Button size="sm" variant="outline">
                  <AlertTriangle className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { WorkflowMonitoringDashboard };