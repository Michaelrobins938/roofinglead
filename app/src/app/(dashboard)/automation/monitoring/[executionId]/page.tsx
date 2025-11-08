// src/app/(dashboard)/automation/monitoring/[executionId]/page.tsx

'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  Clock, 
  Play, 
  Pause, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Settings,
  Zap,
  Calendar,
  Mail,
  MessageCircle
} from 'lucide-react';
import { toast } from 'sonner';

interface WorkflowExecutionStep {
  id: string;
  actionId: string;
  actionName: string;
  status: 'PENDING' | 'EXECUTING' | 'COMPLETED' | 'FAILED' | 'SKIPPED';
  startedAt: string;
  completedAt: string | null;
  inputParameters: any;
  outputResult: any;
  error: string | null;
}

interface WorkflowExecutionDetail {
  id: string;
  workflowId: string;
  workflowName: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  startedAt: string;
  completedAt: string | null;
  executionTimeMs: number | null;
  triggerEvent: any;
  executionLog: any;
  error: string | null;
  steps: WorkflowExecutionStep[];
}

export default function WorkflowExecutionDetailPage() {
  const { executionId } = useParams();
  const [execution, setExecution] = useState<WorkflowExecutionDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Mock data for initial implementation
  useEffect(() => {
    loadExecutionDetail();
  }, [executionId]);

  const loadExecutionDetail = async () => {
    try {
      setIsLoading(true);
      
      // Simulate API call with mock data
      setTimeout(() => {
        const mockExecution: WorkflowExecutionDetail = {
          id: executionId as string,
          workflowId: 'wf-1',
          workflowName: 'Lead Nurturing Sequence',
          status: 'COMPLETED',
          startedAt: new Date(Date.now() - 3600000).toISOString(),
          completedAt: new Date(Date.now() - 3500000).toISOString(),
          executionTimeMs: 100000,
          triggerEvent: { 
            type: 'NEW_LEAD', 
            leadId: 'lead-123',
            data: { name: 'John Doe', company: 'Acme Corp' }
          },
          executionLog: {
            executedSteps: 3,
            totalSteps: 3
          },
          error: null,
          steps: [
            {
              id: 'step-1',
              actionId: 'send_email',
              actionName: 'Send Welcome Email',
              status: 'COMPLETED',
              startedAt: new Date(Date.now() - 3600000).toISOString(),
              completedAt: new Date(Date.now() - 3550000).toISOString(),
              inputParameters: { 
                to: 'john@example.com', 
                subject: 'Welcome to Acme Corp', 
                templateId: 'welcome-template' 
              },
              outputResult: { messageId: 'msg-12345' },
              error: null
            },
            {
              id: 'step-2',
              actionId: 'delay',
              actionName: 'Wait 24 Hours',
              status: 'COMPLETED',
              startedAt: new Date(Date.now() - 3550000).toISOString(),
              completedAt: new Date(Date.now() - 3540000).toISOString(),
              inputParameters: { duration: 24, unit: 'hours' },
              outputResult: null,
              error: null
            },
            {
              id: 'step-3',
              actionId: 'send_sms',
              actionName: 'Send Follow-up SMS',
              status: 'COMPLETED',
              startedAt: new Date(Date.now() - 3540000).toISOString(),
              completedAt: new Date(Date.now() - 3500000).toISOString(),
              inputParameters: { to: '+1234567890', message: 'Following up on our email...' },
              outputResult: { messageId: 'sms-67890' },
              error: null
            }
          ]
        };

        setExecution(mockExecution);
        setIsLoading(false);
      }, 800);
    } catch (error) {
      console.error('Error loading execution detail:', error);
      toast.error('Failed to load execution details');
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'FAILED':
        return 'bg-red-100 text-red-800';
      case 'IN_PROGRESS':
        return 'bg-blue-100 text-blue-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'SKIPPED':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case 'send_email':
        return <Mail className="h-4 w-4" />;
      case 'send_sms':
        return <MessageCircle className="h-4 w-4" />;
      case 'schedule_meeting':
        return <Calendar className="h-4 w-4" />;
      case 'delay':
        return <Clock className="h-4 w-4" />;
      default:
        return <Settings className="h-4 w-4" />;
    }
  };

  const formatDuration = (start: string, end: string | null) => {
    if (!end) return 'In Progress';
    
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffMs = endDate.getTime() - startDate.getTime();
    
    if (diffMs < 1000) return `${diffMs}ms`;
    return `${(diffMs / 1000).toFixed(2)}s`;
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p>Loading execution details...</p>
        </div>
      </div>
    );
  }

  if (!execution) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Execution Not Found</h2>
          <p>Check the execution ID and try again</p>
          <Button 
            onClick={() => window.history.back()}
            className="mt-4"
          >
            Back to Monitoring
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <h1 className="text-3xl font-bold">{execution.workflowName}</h1>
            <Badge className={getStatusColor(execution.status)}>
              {execution.status}
            </Badge>
          </div>
          <p className="text-muted-foreground">Execution ID: {execution.id}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Zap className="h-4 w-4 mr-2" />
            Re-execute
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            View Workflow
          </Button>
        </div>
      </div>

      {/* Execution Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{formatTimeAgo(execution.startedAt)}</div>
            <div className="text-sm text-muted-foreground">Started</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">
              {execution.completedAt ? formatTimeAgo(execution.completedAt) : 'In Progress'}
            </div>
            <div className="text-sm text-muted-foreground">Completed</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">
              {execution.executionTimeMs ? `${(execution.executionTimeMs / 1000).toFixed(2)}s` : 'N/A'}
            </div>
            <div className="text-sm text-muted-foreground">Duration</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{execution.steps.length}</div>
            <div className="text-sm text-muted-foreground">Steps</div>
          </CardContent>
        </Card>
      </div>

      {/* Trigger Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Trigger Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium mb-2">Trigger Event</h4>
              <div className="text-sm">
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Type:</span>
                  <span>{execution.triggerEvent.type}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Entity:</span>
                  <span>{execution.triggerEvent.leadId || execution.triggerEvent.dealId || 'N/A'}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Trigger Data</h4>
              <pre className="text-xs bg-muted p-2 rounded overflow-auto">
                {JSON.stringify(execution.triggerEvent.data, null, 2)}
              </pre>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Execution Steps */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Execution Steps
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {execution.steps.map((step, index) => (
              <div key={step.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className={`mt-1 p-2 rounded-full ${
                      step.status === 'COMPLETED' ? 'bg-green-100 text-green-600' :
                      step.status === 'FAILED' ? 'bg-red-100 text-red-600' :
                      step.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {step.status === 'COMPLETED' ? <CheckCircle className="h-4 w-4" /> :
                       step.status === 'FAILED' ? <XCircle className="h-4 w-4" /> :
                       step.status === 'IN_PROGRESS' ? <Play className="h-4 w-4" /> :
                       <Settings className="h-4 w-4" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium">{step.actionName}</h3>
                        <Badge className={getStatusColor(step.status)}>
                          {step.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Action ID: {step.actionId} • Step {index + 1}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right text-sm">
                    <div>{formatDuration(step.startedAt, step.completedAt)}</div>
                    <div className="text-xs text-muted-foreground">
                      {formatTimeAgo(step.startedAt)}
                    </div>
                  </div>
                </div>
                
                <Separator className="my-3" />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <h4 className="font-medium mb-1">Input Parameters</h4>
                    <pre className="text-xs bg-muted p-2 rounded overflow-auto max-h-32">
                      {JSON.stringify(step.inputParameters, null, 2)}
                    </pre>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-1">Output Result</h4>
                    {step.outputResult ? (
                      <pre className="text-xs bg-muted p-2 rounded overflow-auto max-h-32">
                        {JSON.stringify(step.outputResult, null, 2)}
                      </pre>
                    ) : (
                      <div className="text-xs text-muted-foreground italic">
                        No output result
                      </div>
                    )}
                    
                    {step.error && (
                      <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-600">
                        <div className="flex items-center gap-1 font-medium">
                          <AlertTriangle className="h-4 w-4" />
                          Error
                        </div>
                        <div className="mt-1">{step.error}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Execution Log */}
      {execution.executionLog && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Execution Log
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-sm bg-muted p-4 rounded overflow-auto">
              {JSON.stringify(execution.executionLog, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}