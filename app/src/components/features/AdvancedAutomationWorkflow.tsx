'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Workflow,
  Zap,
  Play,
  Pause,
  Settings,
  Copy,
  Trash2,
  Plus,
  Target,
  Bot,
  Mail,
  MessageSquare,
  Calendar,
  Phone,
  CheckCircle,
  AlertCircle,
  Clock,
  Users
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface WorkflowStep {
  id: string;
  type: 'email' | 'sms' | 'call' | 'task' | 'delay' | 'condition';
  title: string;
  content?: string;
  delay?: number; // in hours for delay type
  condition?: string; // for condition type
  nextAction?: string;
}

interface AutomationWorkflow {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  trigger: 'new-lead' | 'manual' | 'scheduled' | 'email-response';
  steps: WorkflowStep[];
  createdAt: string;
  lastExecuted?: string;
  executionCount: number;
  successRate?: number;
  tags: string[];
}

const AdvancedAutomationWorkflow = () => {
  const [workflows, setWorkflows] = useState<AutomationWorkflow[]>([]);
  const [activeWorkflow, setActiveWorkflow] = useState<AutomationWorkflow | null>(null);
  const [showWorkflowBuilder, setShowWorkflowBuilder] = useState(false);
  const [newWorkflow, setNewWorkflow] = useState({
    name: '',
    description: '',
    trigger: 'new-lead' as const
  });
  const [currentStep, setCurrentStep] = useState<WorkflowStep | null>(null);
  const [stepForm, setStepForm] = useState({
    type: 'email' as WorkflowStep['type'],
    title: '',
    content: ''
  });

  // Mock data initialization
  useEffect(() => {
    const mockWorkflows: AutomationWorkflow[] = [
      {
        id: '1',
        name: 'New Lead Nurturing',
        description: 'Automated follow-up sequence for new leads',
        isActive: true,
        trigger: 'new-lead',
        steps: [
          {
            id: 'step1',
            type: 'email',
            title: 'Welcome Email',
            content: 'Hi [Name], thanks for your interest in our AI voice receptionist solution...'
          },
          {
            id: 'step2',
            type: 'delay',
            title: 'Wait 24 hours',
            delay: 24
          },
          {
            id: 'step3',
            type: 'sms',
            title: 'Follow-up SMS',
            content: 'Hi [Name], just wanted to check if you had a chance to review our proposal...'
          }
        ],
        createdAt: '2024-10-10T08:30:00Z',
        lastExecuted: '2024-10-15T10:15:00Z',
        executionCount: 45,
        successRate: 0.72,
        tags: ['nurturing', 'new-leads']
      },
      {
        id: '2',
        name: 'Demo Follow-up',
        description: 'Post-demo follow-up sequence',
        isActive: true,
        trigger: 'demo-completed',
        steps: [
          {
            id: 'step1',
            type: 'email',
            title: 'Thank you email',
            content: 'Hi [Name], thanks for attending the demo today...'
          },
          {
            id: 'step2',
            type: 'delay',
            title: 'Wait 48 hours',
            delay: 48
          },
          {
            id: 'step3',
            type: 'call',
            title: 'Follow-up call',
            content: 'Check if they have any questions about the demo'
          }
        ],
        createdAt: '2024-10-05T14:20:00Z',
        lastExecuted: '2024-10-14T16:30:00Z',
        executionCount: 28,
        successRate: 0.68,
        tags: ['demo', 'follow-up']
      }
    ];

    setWorkflows(mockWorkflows);
  }, []);

  const handleCreateWorkflow = () => {
    if (!newWorkflow.name.trim()) return;

    const workflow: AutomationWorkflow = {
      id: `workflow-${Date.now()}`,
      name: newWorkflow.name,
      description: newWorkflow.description,
      isActive: true,
      trigger: newWorkflow.trigger,
      steps: [],
      createdAt: new Date().toISOString(),
      executionCount: 0,
      tags: ['new']
    };

    setWorkflows([...workflows, workflow]);
    setNewWorkflow({ name: '', description: '', trigger: 'new-lead' });
    setShowWorkflowBuilder(false);
  };

  const handleToggleWorkflow = (workflowId: string) => {
    setWorkflows(workflows.map(wf => 
      wf.id === workflowId 
        ? { ...wf, isActive: !wf.isActive } 
        : wf
    ));
  };

  const handleDuplicateWorkflow = (workflowId: string) => {
    const workflowToCopy = workflows.find(wf => wf.id === workflowId);
    if (workflowToCopy) {
      const newWorkflow = {
        ...workflowToCopy,
        id: `workflow-${Date.now()}`,
        name: `${workflowToCopy.name} (Copy)`,
        createdAt: new Date().toISOString(),
        executionCount: 0
      };
      setWorkflows([...workflows, newWorkflow]);
    }
  };

  const handleDeleteWorkflow = (workflowId: string) => {
    setWorkflows(workflows.filter(wf => wf.id !== workflowId));
  };

  const getStepIcon = (type: WorkflowStep['type']) => {
    switch (type) {
      case 'email': return <Mail className="h-4 w-4" />;
      case 'sms': return <MessageSquare className="h-4 w-4" />;
      case 'call': return <Phone className="h-4 w-4" />;
      case 'task': return <CheckCircle className="h-4 w-4" />;
      case 'delay': return <Clock className="h-4 w-4" />;
      case 'condition': return <Target className="h-4 w-4" />;
      default: return <Zap className="h-4 w-4" />;
    }
  };

  const getTriggerLabel = (trigger: AutomationWorkflow['trigger']) => {
    switch (trigger) {
      case 'new-lead': return 'New Lead';
      case 'manual': return 'Manual';
      case 'scheduled': return 'Scheduled';
      case 'email-response': return 'Email Response';
      default: return trigger;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Workflow className="h-5 w-5" />
              Advanced Automation Workflows
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              AI-assisted workflows with conditional automation and duplication
            </p>
          </div>
          <Button onClick={() => setShowWorkflowBuilder(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Workflow
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Workflow List */}
        <div className="space-y-4">
          {workflows.map(workflow => (
            <div key={workflow.id} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium">{workflow.name}</h3>
                    <Badge variant="outline" className="text-xs">
                      {getTriggerLabel(workflow.trigger)}
                    </Badge>
                    {workflow.isActive ? (
                      <Badge className="bg-green-100 text-green-800 text-xs">
                        Active
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs">
                        Paused
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{workflow.description}</p>
                  
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                    <div className="flex items-center gap-1">
                      <Zap className="h-4 w-4" />
                      <span>{workflow.steps.length} steps</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <CheckCircle className="h-4 w-4" />
                      <span>{workflow.successRate ? `${(workflow.successRate * 100).toFixed(1)}% success` : 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Target className="h-4 w-4" />
                      <span>{workflow.executionCount} runs</span>
                    </div>
                  </div>
                  
                  {/* Workflow Steps Preview */}
                  <div className="flex flex-wrap gap-2">
                    {workflow.steps.slice(0, 3).map((step, index) => (
                      <div key={step.id} className="flex items-center gap-1 text-xs bg-muted px-2 py-1 rounded">
                        {getStepIcon(step.type)}
                        <span className="ml-1">{step.title}</span>
                        {index < workflow.steps.length - 1 && <span className="mx-1">→</span>}
                      </div>
                    ))}
                    {workflow.steps.length > 3 && (
                      <span className="text-xs text-muted-foreground">+{workflow.steps.length - 3} more</span>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-col items-end gap-2">
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant={workflow.isActive ? "outline" : "default"}
                      onClick={() => handleToggleWorkflow(workflow.id)}
                    >
                      {workflow.isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => setActiveWorkflow(workflow)}
                    >
                      <Settings className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleDuplicateWorkflow(workflow.id)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleDeleteWorkflow(workflow.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
              
              {/* Workflow Tags */}
              <div className="flex flex-wrap gap-2 mt-3">
                {workflow.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Workflow Builder Modal */}
        {showWorkflowBuilder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-background rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-auto">
              <h3 className="text-lg font-semibold mb-4">Create New Workflow</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Workflow Name</label>
                  <Input
                    value={newWorkflow.name}
                    onChange={(e) => setNewWorkflow({...newWorkflow, name: e.target.value})}
                    placeholder="Enter workflow name..."
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-1 block">Description</label>
                  <Textarea
                    value={newWorkflow.description}
                    onChange={(e) => setNewWorkflow({...newWorkflow, description: e.target.value})}
                    placeholder="Describe what this workflow does..."
                    rows={2}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-1 block">Trigger</label>
                  <select
                    value={newWorkflow.trigger}
                    onChange={(e) => setNewWorkflow({...newWorkflow, trigger: e.target.value as any})}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="new-lead">When a new lead is added</option>
                    <option value="manual">Manual trigger</option>
                    <option value="scheduled">Scheduled trigger</option>
                    <option value="email-response">When lead responds to email</option>
                  </select>
                </div>
                
                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setShowWorkflowBuilder(false)}>Cancel</Button>
                  <Button onClick={handleCreateWorkflow}>Create Workflow</Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Workflow Detail View */}
        {activeWorkflow && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-background rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">{activeWorkflow.name}</h3>
                <Button variant="outline" onClick={() => setActiveWorkflow(null)}>Close</Button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <p className="text-muted-foreground">{activeWorkflow.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                    <span>Trigger: {getTriggerLabel(activeWorkflow.trigger)}</span>
                    <span>Created: {new Date(activeWorkflow.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-3">Workflow Steps</h4>
                  {activeWorkflow.steps.length > 0 ? (
                    <div className="space-y-3">
                      {activeWorkflow.steps.map((step, index) => (
                        <div key={step.id} className="flex items-start gap-3 p-3 border rounded">
                          <div className="flex items-center gap-1 bg-muted p-1 rounded">
                            <span className="text-xs font-medium">{index + 1}</span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              {getStepIcon(step.type)}
                              <span className="font-medium">{step.title}</span>
                            </div>
                            {step.content && (
                              <p className="text-sm text-muted-foreground">{step.content}</p>
                            )}
                            {step.delay && (
                              <p className="text-sm text-muted-foreground">Delay: {step.delay} hours</p>
                            )}
                          </div>
                          <Button size="sm" variant="outline">
                            <Settings className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">
                      <p>No steps added yet</p>
                      <p className="text-sm">Add steps to this workflow</p>
                    </div>
                  )}
                  
                  <Button className="mt-4 w-full" variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Step
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export { AdvancedAutomationWorkflow };