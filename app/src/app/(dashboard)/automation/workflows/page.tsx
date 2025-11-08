// src/app/(dashboard)/automation/workflows/page.tsx

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Plus, 
  Search, 
  Play, 
  Pause, 
  Edit, 
  Copy, 
  Trash2, 
  BarChart3,
  Clock,
  Settings,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';

interface Workflow {
  id: string;
  name: string;
  description: string;
  status: 'DRAFT' | 'TEST' | 'ENABLED' | 'DISABLED' | 'ARCHIVED';
  triggerCount: number;
  executionCount: number;
  lastExecutedAt: string | null;
  createdAt: string;
  updatedAt: string;
  priority: number;
}

export default function WorkflowsPage() {
  const router = useRouter();
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [filteredWorkflows, setFilteredWorkflows] = useState<Workflow[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Mock data for initial implementation
  useEffect(() => {
    const mockWorkflows: Workflow[] = [
      {
        id: '1',
        name: 'Lead Nurturing Sequence',
        description: 'Automated email and SMS sequence for new leads',
        status: 'ENABLED',
        triggerCount: 5,
        executionCount: 1247,
        lastExecutedAt: new Date(Date.now() - 3600000).toISOString(),
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 1800000).toISOString(),
        priority: 2
      },
      {
        id: '2',
        name: 'Demo Follow-up',
        description: 'Follow-up sequence for demo attendees',
        status: 'ENABLED',
        triggerCount: 3,
        executionCount: 892,
        lastExecutedAt: new Date(Date.now() - 7200000).toISOString(),
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        updatedAt: new Date(Date.now() - 3600000).toISOString(),
        priority: 1
      },
      {
        id: '3',
        name: 'Deal Closing Workflow',
        description: 'Automated workflow for closing deals',
        status: 'DRAFT',
        triggerCount: 0,
        executionCount: 0,
        lastExecutedAt: null,
        createdAt: new Date(Date.now() - 259200000).toISOString(),
        updatedAt: new Date(Date.now() - 259200000).toISOString(),
        priority: 3
      },
      {
        id: '4',
        name: 'Customer Onboarding',
        description: 'Onboarding sequence for new customers',
        status: 'DISABLED',
        triggerCount: 1,
        executionCount: 156,
        lastExecutedAt: new Date(Date.now() - 172800000).toISOString(),
        createdAt: new Date(Date.now() - 345600000).toISOString(),
        updatedAt: new Date(Date.now() - 86400000).toISOString(),
        priority: 1
      }
    ];

    setWorkflows(mockWorkflows);
    setFilteredWorkflows(mockWorkflows);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    let result = workflows;

    // Apply search filter
    if (searchTerm) {
      result = result.filter(wf => 
        wf.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        wf.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      result = result.filter(wf => 
        statusFilter === 'active' 
          ? (wf.status === 'ENABLED' || wf.status === 'TEST')
          : wf.status.toLowerCase() === statusFilter
      );
    }

    setFilteredWorkflows(result);
  }, [searchTerm, statusFilter, workflows]);

  const handleCreateWorkflow = () => {
    router.push('/automation/workflow-builder/new');
  };

  const handleEditWorkflow = (id: string) => {
    router.push(`/automation/workflow-builder/${id}`);
  };

  const handleToggleWorkflow = (id: string) => {
    setWorkflows(prev => prev.map(wf => 
      wf.id === id 
        ? { 
            ...wf, 
            status: wf.status === 'ENABLED' ? 'DISABLED' : 'ENABLED',
            updatedAt: new Date().toISOString()
          } 
        : wf
    ));
    
    toast.success(`Workflow ${(workflows.find(wf => wf.id === id)?.status === 'ENABLED' ? 'disabled' : 'enabled')}`);
  };

  const handleDeleteWorkflow = (id: string) => {
    if (confirm('Are you sure you want to delete this workflow?')) {
      setWorkflows(prev => prev.filter(wf => wf.id !== id));
      toast.success('Workflow deleted successfully');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ENABLED': return 'bg-green-100 text-green-800';
      case 'DISABLED': return 'bg-red-100 text-red-800';
      case 'DRAFT': return 'bg-yellow-100 text-yellow-800';
      case 'TEST': return 'bg-blue-100 text-blue-800';
      case 'ARCHIVED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityLabel = (priority: number) => {
    switch (priority) {
      case 0: return 'Low';
      case 1: return 'Medium';
      case 2: return 'High';
      case 3: return 'Critical';
      default: return 'Normal';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p>Loading workflows...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Zap className="h-8 w-8 text-blue-500" />
            Workflows
          </h1>
          <p className="text-muted-foreground">
            Automate your business processes with custom workflows
          </p>
        </div>
        <Button onClick={handleCreateWorkflow}>
          <Plus className="h-4 w-4 mr-2" />
          Create Workflow
        </Button>
      </div>

      {/* Filters and Search */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search workflows..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
        </div>
        <div>
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 h-10 w-full"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="ENABLED">Enabled</option>
            <option value="DISABLED">Disabled</option>
            <option value="DRAFT">Draft</option>
            <option value="TEST">Test</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Workflows</p>
              <p className="text-2xl font-bold">{workflows.length}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100 text-green-600">
              <Play className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Workflows</p>
              <p className="text-2xl font-bold">{workflows.filter(wf => wf.status === 'ENABLED').length}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-100 text-purple-600">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Executions</p>
              <p className="text-2xl font-bold">{workflows.reduce((sum, wf) => sum + wf.executionCount, 0)}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-100 text-orange-600">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Triggers</p>
              <p className="text-2xl font-bold">{workflows.reduce((sum, wf) => sum + wf.triggerCount, 0)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Workflows List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredWorkflows.map((workflow) => (
          <Card key={workflow.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-lg">{workflow.name}</CardTitle>
                    <Badge className={getStatusColor(workflow.status)}>
                      {workflow.status}
                    </Badge>
                  </div>
                  <CardDescription className="mt-1">
                    {workflow.description}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleWorkflow(workflow.id)}
                  >
                    {workflow.status === 'ENABLED' ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEditWorkflow(workflow.id)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteWorkflow(workflow.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Executions</p>
                  <p className="font-medium">{workflow.executionCount}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Priority</p>
                  <p className="font-medium">{getPriorityLabel(workflow.priority)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Triggers</p>
                  <p className="font-medium">{workflow.triggerCount}</p>
                </div>
              </div>
              
              {workflow.lastExecutedAt && (
                <div className="mt-3 text-xs text-muted-foreground">
                  Last executed: {new Date(workflow.lastExecutedAt).toLocaleString()}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredWorkflows.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Zap className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No workflows found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'Get started by creating your first workflow.'}
            </p>
            <Button onClick={handleCreateWorkflow}>
              <Plus className="h-4 w-4 mr-2" />
              Create Workflow
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}