// src/app/(dashboard)/automation/workflow-builder/[workflowId]/page.tsx

'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { 
  Play, 
  Pause, 
  Save, 
  Plus, 
  Trash2, 
  Settings, 
  Zap, 
  Clock,
  Target,
  MessageCircle,
  Mail,
  Phone,
  Calendar,
  User
} from 'lucide-react';
import { WorkflowCanvas } from '@/components/workflow/WorkflowCanvas';
import { TriggerSelector } from '@/components/workflow/TriggerSelector';
import { ActionSelector } from '@/components/workflow/ActionSelector';
import { ConditionBuilder } from '@/components/workflow/ConditionBuilder';

interface WorkflowStep {
  id: string;
  type: 'trigger' | 'action' | 'condition' | 'delay';
  title: string;
  description: string;
  config: any;
  position: { x: number; y: number };
}

interface WorkflowData {
  id: string;
  name: string;
  description: string;
  status: 'DRAFT' | 'TEST' | 'ENABLED' | 'DISABLED' | 'ARCHIVED';
  priority: number;
  triggers: Array<{
    type: string;
    config: any;
  }>;
  steps: WorkflowStep[];
  conditions: Array<{
    field: string;
    operator: string;
    value: any;
  }>;
  settings: {
    maxExecutions: number | null;
    retryCount: number;
  };
}

export default function WorkflowBuilderPage() {
  const { workflowId } = useParams();
  const router = useRouter();
  const [workflow, setWorkflow] = useState<WorkflowData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  
  // Initialize with a default workflow if creating new
  useEffect(() => {
    if (workflowId === 'new') {
      setWorkflow({
        id: 'new',
        name: 'New Workflow',
        description: '',
        status: 'DRAFT',
        priority: 0,
        triggers: [],
        steps: [],
        conditions: [],
        settings: {
          maxExecutions: null,
          retryCount: 3
        }
      });
      setIsLoading(false);
    } else {
      loadWorkflow();
    }
  }, [workflowId]);

  const loadWorkflow = async () => {
    try {
      setIsLoading(true);
      // In a real implementation, this would fetch from an API
      // For now, we'll simulate loading a workflow
      setTimeout(() => {
        setWorkflow({
          id: workflowId as string,
          name: 'Lead Nurturing Workflow',
          description: 'Automatically nurture new leads with personalized messages',
          status: 'DRAFT',
          priority: 1,
          triggers: [{ type: 'NEW_LEAD', config: {} }],
          steps: [
            {
              id: 'step-1',
              type: 'action',
              title: 'Send Welcome Email',
              description: 'Send a personalized welcome email',
              config: { templateId: 'welcome-template' },
              position: { x: 100, y: 100 }
            },
            {
              id: 'step-2',
              type: 'delay',
              title: 'Wait 24 Hours',
              description: 'Wait before next action',
              config: { duration: 24, unit: 'hours' },
              position: { x: 300, y: 100 }
            },
            {
              id: 'step-3',
              type: 'action',
              title: 'Send Follow-up SMS',
              description: 'Send a follow-up text message',
              config: { message: 'Following up on our email...' },
              position: { x: 500, y: 100 }
            }
          ],
          conditions: [],
          settings: {
            maxExecutions: 1000,
            retryCount: 3
          }
        });
        setIsLoading(false);
      }, 500);
    } catch (error) {
      console.error('Error loading workflow:', error);
      toast.error('Failed to load workflow');
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!workflow) return;

    setIsSaving(true);
    try {
      // In a real implementation, this would save to an API
      // For now, we'll just show a success message
      setTimeout(() => {
        toast.success('Workflow saved successfully');
        setIsSaving(false);
        
        if (workflowId === 'new') {
          // If it was a new workflow, redirect to the saved workflow
          router.push(`/automation/workflow-builder/${workflow.id}`);
        }
      }, 1000);
    } catch (error) {
      console.error('Error saving workflow:', error);
      toast.error('Failed to save workflow');
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!workflow) return;

    const newStatus = workflow.status === 'ENABLED' ? 'DISABLED' : 'ENABLED';
    setWorkflow({
      ...workflow,
      status: newStatus
    });

    // In a real implementation, this would update via API
    toast.success(`Workflow ${newStatus.toLowerCase()}`);
  };

  const handleTestRun = async () => {
    if (!workflow) return;

    setIsTesting(true);
    try {
      // In a real implementation, this would test the workflow via API
      setTimeout(() => {
        toast.success('Test run completed successfully');
        setIsTesting(false);
      }, 2000);
    } catch (error) {
      console.error('Error testing workflow:', error);
      toast.error('Test run failed');
      setIsTesting(false);
    }
  };

  const addStep = (step: WorkflowStep) => {
    if (!workflow) return;
    
    setWorkflow({
      ...workflow,
      steps: [...workflow.steps, step]
    });
  };

  const removeStep = (stepId: string) => {
    if (!workflow) return;
    
    setWorkflow({
      ...workflow,
      steps: workflow.steps.filter(step => step.id !== stepId)
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p>Loading workflow...</p>
        </div>
      </div>
    );
  }

  if (!workflow) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Workflow Not Found</h2>
          <p>Check the workflow ID and try again</p>
          <Button 
            onClick={() => router.push('/automation/workflows')}
            className="mt-4"
          >
            Back to Workflows
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{workflow.name}</h1>
          <p className="text-muted-foreground">{workflow.description}</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={workflow.status === 'ENABLED' ? 'default' : 'secondary'}>
            {workflow.status}
          </Badge>
          <Button 
            variant={workflow.status === 'ENABLED' ? 'destructive' : 'default'}
            onClick={handleToggleStatus}
          >
            {workflow.status === 'ENABLED' ? <Pause className="h-4 w-4 mr-2" /> : <Play className="h-4 w-4 mr-2" />}
            {workflow.status === 'ENABLED' ? 'Disable' : 'Enable'}
          </Button>
          <Button onClick={handleTestRun} variant="outline" disabled={isTesting}>
            <Play className="h-4 w-4 mr-2" />
            {isTesting ? 'Testing...' : 'Test Run'}
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar - Workflow Properties */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Workflow Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name">Workflow Name</Label>
                <Input
                  id="name"
                  value={workflow.name}
                  onChange={(e) => setWorkflow({ ...workflow, name: e.target.value })}
                />
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={workflow.description}
                  onChange={(e) => setWorkflow({ ...workflow, description: e.target.value })}
                  placeholder="Describe what this workflow does..."
                />
              </div>
              
              <div>
                <Label>Priority</Label>
                <Select 
                  value={workflow.priority.toString()} 
                  onValueChange={(value) => setWorkflow({ 
                    ...workflow, 
                    priority: parseInt(value) 
                  })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Low</SelectItem>
                    <SelectItem value="1">Medium</SelectItem>
                    <SelectItem value="2">High</SelectItem>
                    <SelectItem value="3">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="maxExecutions">Max Executions</Label>
                <Input
                  id="maxExecutions"
                  type="number"
                  value={workflow.settings.maxExecutions || ''}
                  onChange={(e) => setWorkflow({ 
                    ...workflow, 
                    settings: { 
                      ...workflow.settings, 
                      maxExecutions: e.target.value ? parseInt(e.target.value) : null 
                    } 
                  })}
                  placeholder="No limit"
                />
              </div>
              
              <div>
                <Label htmlFor="retryCount">Retry Count</Label>
                <Input
                  id="retryCount"
                  type="number"
                  value={workflow.settings.retryCount}
                  onChange={(e) => setWorkflow({ 
                    ...workflow, 
                    settings: { 
                      ...workflow.settings, 
                      retryCount: parseInt(e.target.value) 
                    } 
                  })}
                />
              </div>
              
              <div className="flex items-center justify-between pt-2">
                <Label htmlFor="enabled">Enabled</Label>
                <Switch
                  id="enabled"
                  checked={workflow.status === 'ENABLED'}
                  onCheckedChange={(checked) => setWorkflow({ 
                    ...workflow, 
                    status: checked ? 'ENABLED' : 'DISABLED' 
                  })}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Triggers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TriggerSelector 
                triggers={workflow.triggers}
                onAddTrigger={(trigger) => setWorkflow({
                  ...workflow,
                  triggers: [...workflow.triggers, trigger]
                })}
                onRemoveTrigger={(index) => setWorkflow({
                  ...workflow,
                  triggers: workflow.triggers.filter((_, i) => i !== index)
                })}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Conditions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ConditionBuilder 
                conditions={workflow.conditions}
                onAddCondition={() => {}} // TODO: Implement
                onRemoveCondition={() => {}} // TODO: Implement
              />
            </CardContent>
          </Card>
        </div>

        {/* Main Canvas Area */}
        <div className="lg:col-span-3">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Workflow Canvas
              </CardTitle>
              <CardDescription>
                Drag and drop actions to build your workflow
              </CardDescription>
            </CardHeader>
            <CardContent>
              <WorkflowCanvas 
                steps={workflow.steps}
                onAddStep={addStep}
                onRemoveStep={removeStep}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Action Library */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Action Library
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ActionSelector onAddAction={(action) => {
            // Add the action to the workflow canvas
            const newStep: WorkflowStep = {
              id: `step-${Date.now()}`,
              type: action.type,
              title: action.title,
              description: action.description,
              config: action.config,
              position: { x: 100, y: 100 + (workflow.steps.length * 50) }
            };
            addStep(newStep);
          }} />
        </CardContent>
      </Card>
    </div>
  );
}