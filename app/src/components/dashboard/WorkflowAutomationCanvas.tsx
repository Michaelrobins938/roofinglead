'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
  TrendingUp,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Bot,
  Mail,
  Phone,
  MessageSquare,
  Calendar,
  Database,
  Move,
  Link
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface WorkflowStep {
  id: string;
  type: 'trigger' | 'action' | 'condition' | 'delay';
  title: string;
  description: string;
  config: Record<string, any>;
  connections: string[]; // IDs of connected steps
  position: { x: number; y: number };
}

interface AutomationWorkflow {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  steps: WorkflowStep[];
  trigger: string;
  createdAt: string;
  lastExecuted?: string;
  executionCount: number;
  successRate?: number;
  tags: string[];
}

const WorkflowAutomationCanvas = () => {
  const [workflows, setWorkflows] = useState<AutomationWorkflow[]>([
    {
      id: '1',
      name: 'New Lead Nurturing',
      description: 'Automated follow-up sequence for new leads',
      isActive: true,
      trigger: 'new-lead-added',
      steps: [
        {
          id: 'step-1',
          type: 'trigger',
          title: 'New Lead Added',
          description: 'Triggers when a new lead enters the system',
          config: { source: 'crm', filters: [] },
          connections: ['step-2'],
          position: { x: 100, y: 100 }
        },
        {
          id: 'step-2',
          type: 'action',
          title: 'Send Welcome Email',
          description: 'Sends personalized welcome email',
          config: { template: 'welcome-template', delay: 0 },
          connections: ['step-3'],
          position: { x: 300, y: 100 }
        },
        {
          id: 'step-3',
          type: 'action',
          title: 'Wait 24 Hours',
          description: 'Delays execution for 24 hours',
          config: { hours: 24 },
          connections: ['step-4'],
          position: { x: 500, y: 100 }
        },
        {
          id: 'step-4',
          type: 'action',
          title: 'Send Follow-up SMS',
          description: 'Sends follow-up SMS message',
          config: { message: 'Hi {{lead.name}}, following up on our conversation...' },
          connections: [],
          position: { x: 700, y: 100 }
        }
      ],
      createdAt: '2024-10-10T08:30:00Z',
      lastExecuted: '2024-10-15T10:15:00Z',
      executionCount: 142,
      successRate: 0.78,
      tags: ['nurturing', 'new-leads', 'email']
    },
    {
      id: '2',
      name: 'Demo Follow-up Sequence',
      description: 'Post-demo follow-up and next steps',
      isActive: true,
      trigger: 'demo-completed',
      steps: [
        {
          id: 'step-1',
          type: 'trigger',
          title: 'Demo Completed',
          description: 'Triggers after demo session ends',
          config: { outcome: 'any' },
          connections: ['step-2'],
          position: { x: 100, y: 100 }
        },
        {
          id: 'step-2',
          type: 'action',
          title: 'Send Thank You Email',
          description: 'Sends post-demo thank you email',
          config: { template: 'thank-you-template' },
          connections: ['step-3'],
          position: { x: 300, y: 100 }
        },
        {
          id: 'step-3',
          type: 'action',
          title: 'Wait 48 Hours',
          description: 'Wait before next follow-up',
          config: { hours: 48 },
          connections: ['step-4'],
          position: { x: 500, y: 100 }
        },
        {
          id: 'step-4',
          type: 'action',
          title: 'Schedule Follow-up Call',
          description: 'Books follow-up call with sales rep',
          config: { duration: 30 },
          connections: [],
          position: { x: 700, y: 100 }
        }
      ],
      createdAt: '2024-10-05T14:20:00Z',
      lastExecuted: '2024-10-14T16:30:00Z',
      executionCount: 87,
      successRate: 0.65,
      tags: ['demo', 'follow-up', 'calls']
    }
  ]);
  
  const [selectedWorkflow, setSelectedWorkflow] = useState<AutomationWorkflow | null>(null);
  const [showWorkflowBuilder, setShowWorkflowBuilder] = useState(false);
  const [draggedStep, setDraggedStep] = useState<{type: WorkflowStep['type'], title: string} | null>(null);
  const [connectingStep, setConnectingStep] = useState<string | null>(null);
  const [newWorkflow, setNewWorkflow] = useState({
    name: '',
    description: '',
    trigger: 'new-lead'
  });
  
  const [canvasSteps, setCanvasSteps] = useState<WorkflowStep[]>([]);
  const [activeTab, setActiveTab] = useState<'library' | 'canvas' | 'ai-suggestions'>('library');
  const [loading, setLoading] = useState(true);

  const handleCreateWorkflow = () => {
    if (!newWorkflow.name.trim()) return;
    
    const workflow: AutomationWorkflow = {
      id: `workflow-${Date.now()}`,
      name: newWorkflow.name,
      description: newWorkflow.description,
      isActive: false,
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

  const handleDeleteWorkflow = (workflowId: string) => {
    setWorkflows(workflows.filter(wf => wf.id !== workflowId));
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

  const handleDragStart = (e: React.DragEvent, stepType: WorkflowStep['type'], title: string) => {
    setDraggedStep({ type: stepType, title });
    e.dataTransfer.setData('application/reactflow', JSON.stringify({ type: stepType, title }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!draggedStep) return;

    const position = { 
      x: e.clientX - e.currentTarget.getBoundingClientRect().left, 
      y: e.clientY - e.currentTarget.getBoundingClientRect().top 
    };

    const newStep: WorkflowStep = {
      id: `step-${Date.now()}`,
      type: draggedStep.type,
      title: draggedStep.title,
      description: `Configure ${draggedStep.title.toLowerCase()} settings`,
      config: {},
      connections: [],
      position
    };

    setCanvasSteps([...canvasSteps, newStep]);
    setDraggedStep(null);
  };

  const getStepIcon = (type: string) => {
    switch (type) {
      case 'trigger': return <Target className="h-4 w-4" />;
      case 'action': return <Zap className="h-4 w-4" />;
      case 'condition': return <Bot className="h-4 w-4" />;
      case 'delay': return <Clock className="h-4 w-4" />;
      default: return <Settings className="h-4 w-4" />;
    }
  };

  const getStepColor = (type: string) => {
    switch (type) {
      case 'trigger': return 'border-blue-200 bg-blue-50';
      case 'action': return 'border-green-200 bg-green-50';
      case 'condition': return 'border-purple-200 bg-purple-50';
      case 'delay': return 'border-yellow-200 bg-yellow-50';
      default: return 'border-gray-200 bg-gray-50';
    }
  };

  const getTriggerLabel = (trigger: string) => {
    switch (trigger) {
      case 'new-lead': return 'New Lead Added';
      case 'email-response': return 'Email Response Received';
      case 'demo-completed': return 'Demo Completed';
      case 'call-connected': return 'Call Connected';
      case 'form-submitted': return 'Form Submitted';
      default: return trigger;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Workflow className="h-5 w-5" />
            Workflow Automation Canvas
          </CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Workflow className="h-5 w-5" />
                Workflow Automation Canvas
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Drag-and-drop automation builder with AI suggestions
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setShowWorkflowBuilder(true)}>
                <Plus className="h-4 w-4 mr-2" />
                New Workflow
              </Button>
              <Button variant="outline">
                <TrendingUp className="h-4 w-4 mr-2" />
                AI Suggestions
              </Button>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Templates
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Tab Navigation */}
          <div className="border-b mb-6">
            <nav className="flex space-x-8">
              <Button
                variant={activeTab === 'library' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('library')}
              >
                <Database className="h-4 w-4 mr-2" />
                Workflow Library
              </Button>
              <Button
                variant={activeTab === 'canvas' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('canvas')}
              >
                <Workflow className="h-4 w-4 mr-2" />
                Canvas Builder
              </Button>
              <Button
                variant={activeTab === 'ai-suggestions' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('ai-suggestions')}
              >
                <Bot className="h-4 w-4 mr-2" />
                AI Suggestions
              </Button>
            </nav>
          </div>

          {/* Tab Content */}
          {activeTab === 'library' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {workflows.map(workflow => (
                  <div 
                    key={workflow.id} 
                    className="border rounded-lg p-4 hover:bg-muted/30 transition-colors cursor-pointer"
                    onClick={() => setSelectedWorkflow(workflow)}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium">{workflow.name}</h3>
                          <Badge variant="outline" className="text-xs">
                            {getTriggerLabel(workflow.trigger)}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{workflow.description}</p>
                        
                        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                          <div className="flex items-center gap-1">
                            <Zap className="h-3 w-3" />
                            <span>{workflow.steps.length} steps</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" />
                            <span>{workflow.successRate ? `${(workflow.successRate * 100).toFixed(1)}% success` : 'N/A'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Target className="h-3 w-3" />
                            <span>{workflow.executionCount} runs</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col gap-2">
                        <Button 
                          size="sm" 
                          variant={workflow.isActive ? "outline" : "default"}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleWorkflow(workflow.id);
                          }}
                        >
                          {workflow.isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {workflow.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    
                    <div className="flex gap-2 mt-3">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDuplicateWorkflow(workflow.id);
                        }}
                      >
                        <Copy className="h-4 w-4 mr-2" />
                        Duplicate
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteWorkflow(workflow.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              
              {workflows.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Workflow className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No workflows yet</p>
                  <p className="text-sm">Create your first automation workflow</p>
                  <Button className="mt-4" onClick={() => setShowWorkflowBuilder(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Workflow
                  </Button>
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'canvas' && (
            <div className="space-y-6">
              {selectedWorkflow ? (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="text-lg font-medium">{selectedWorkflow.name}</h3>
                      <p className="text-sm text-muted-foreground">{selectedWorkflow.description}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => setSelectedWorkflow(null)}>
                        Back to Library
                      </Button>
                      <Button>
                        <Play className="h-4 w-4 mr-2" />
                        Test Workflow
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex gap-4">
                    {/* Step Palette */}
                    <div className="w-64 border rounded-lg p-4">
                      <h4 className="font-medium mb-3">Available Steps</h4>
                      <div className="space-y-2">
                        {(['trigger', 'action', 'condition', 'delay'] as const).map(stepType => (
                          <div 
                            key={stepType}
                            className="border rounded p-3 cursor-grab hover:bg-muted transition-colors"
                            draggable
                            onDragStart={(e) => handleDragStart(e, stepType, getStepTypeLabel(stepType))}
                          >
                            <div className="flex items-center gap-2">
                              {getStepIcon(stepType)}
                              <span className="capitalize">{getStepTypeLabel(stepType)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="mt-6">
                        <h4 className="font-medium mb-3">Common Triggers</h4>
                        <div className="space-y-2">
                          <div className="border rounded p-3 cursor-pointer hover:bg-muted transition-colors">
                            <div className="flex items-center gap-2">
                              <Target className="h-4 w-4 text-blue-500" />
                              <span>New Lead Added</span>
                            </div>
                          </div>
                          <div className="border rounded p-3 cursor-pointer hover:bg-muted transition-colors">
                            <div className="flex items-center gap-2">
                              <Mail className="h-4 w-4 text-green-500" />
                              <span>Email Response</span>
                            </div>
                          </div>
                          <div className="border rounded p-3 cursor-pointer hover:bg-muted transition-colors">
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4 text-purple-500" />
                              <span>Call Connected</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Canvas Area */}
                    <div 
                      className="flex-1 border-2 border-dashed rounded-lg min-h-[500px] bg-muted/10 relative"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={handleDrop}
                    >
                      {canvasSteps.map(step => (
                        <div
                          key={step.id}
                          className={`absolute border rounded-lg p-4 w-48 ${getStepColor(step.type)} ${
                            connectingStep === step.id ? 'ring-2 ring-primary' : ''
                          }`}
                          style={{ left: step.position.x, top: step.position.y }}
                          onClick={() => {
                            if (connectingStep) {
                              // Create connection between steps
                              setCanvasSteps(canvasSteps.map(s => 
                                s.id === connectingStep 
                                  ? { ...s, connections: [...s.connections, step.id] } 
                                  : s
                              ));
                              setConnectingStep(null);
                            } else {
                              setConnectingStep(step.id);
                            }
                          }}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-2">
                              <div className="mt-0.5">
                                {getStepIcon(step.type)}
                              </div>
                              <div>
                                <h4 className="font-medium text-sm">{step.title}</h4>
                                <p className="text-xs text-muted-foreground mt-1">{step.description}</p>
                              </div>
                            </div>
                            <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                              <Settings className="h-3 w-3" />
                            </Button>
                          </div>
                          
                          {step.connections.length > 0 && (
                            <div className="mt-2 text-xs">
                              <p className="text-muted-foreground">Connected to:</p>
                              {step.connections.map(connId => {
                                const connStep = canvasSteps.find(s => s.id === connId);
                                return (
                                  <Badge key={connId} variant="outline" className="text-xs mr-1">
                                    {connStep?.title || connId.substring(0, 8)}
                                  </Badge>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ))}
                      
                      {canvasSteps.length === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center">
                            <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-muted-foreground">Drag steps from the palette to get started</p>
                            <p className="text-sm text-muted-foreground mt-1">Connect steps to create your workflow</p>
                          </div>
                        </div>
                      )}
                      
                      {/* Connection Lines */}
                      <svg className="absolute top-0 left-0 w-full h-full pointer-events-none">
                        {canvasSteps.flatMap(step => 
                          step.connections.map(targetId => {
                            const targetStep = canvasSteps.find(s => s.id === targetId);
                            if (!targetStep) return null;
                            
                            return (
                              <line
                                key={`${step.id}-${targetId}`}
                                x1={step.position.x + 192} // Adjust for element width
                                y1={step.position.y + 30} // Center vertically
                                x2={targetStep.position.x}
                                y2={targetStep.position.y + 30}
                                stroke="currentColor"
                                strokeWidth="2"
                                className="opacity-60"
                              />
                            );
                          })
                        )}
                      </svg>
                    </div>
                  </div>
                  
                  {/* Workflow Settings */}
                  <div className="border rounded-lg p-4 mt-6">
                    <h4 className="font-medium mb-3">Workflow Settings</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium mb-1 block">Workflow Name</label>
                        <Input defaultValue={selectedWorkflow.name} />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-1 block">Trigger</label>
                        <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                          <option value="new-lead">New Lead Added</option>
                          <option value="manual">Manual Trigger</option>
                          <option value="scheduled">Scheduled Time</option>
                          <option value="email-response">Email Response</option>
                          <option value="call-connected">Call Connected</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-1 block">Description</label>
                        <textarea 
                          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          rows={2}
                          defaultValue={selectedWorkflow.description}
                        />
                      </div>
                      <div className="flex items-end">
                        <Button className="w-full">
                          <Save className="h-4 w-4 mr-2" />
                          Save Workflow
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Workflow className="h-12 w-12 mx-auto mb-4" />
                  <p>Select a workflow to edit or create a new one</p>
                  <Button className="mt-4" onClick={() => setShowWorkflowBuilder(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create New Workflow
                  </Button>
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'ai-suggestions' && (
            <div className="space-y-6">
              <h3 className="font-medium">AI-Powered Workflow Suggestions</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <Bot className="h-4 w-4 text-blue-500" />
                    Optimal Sequences
                  </h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Recommended automation sequences based on your lead verticals
                  </p>
                  <div className="space-y-2">
                    <div className="p-3 bg-blue-50 rounded text-sm">
                      <p className="font-medium">New Tech Lead Sequence</p>
                      <p className="text-xs">Email → Wait 24h → Call → Wait 48h → Follow-up</p>
                      <p className="text-xs text-green-600 mt-1">+23% conversion rate</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded text-sm">
                      <p className="font-medium">B2B Follow-up Sequence</p>
                      <p className="text-xs">Call → Wait 72h → Email → Wait 24h → SMS</p>
                      <p className="text-xs text-green-600 mt-1">+31% engagement</p>
                    </div>
                  </div>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <Zap className="h-4 w-4 text-purple-500" />
                    Timing Optimization
                  </h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    AI-identified optimal timing for workflow triggers
                  </p>
                  <div className="space-y-2">
                    <div className="p-3 bg-purple-50 rounded text-sm">
                      <p className="font-medium">Morning Outreach</p>
                      <p className="text-xs">9-11 AM for 23% higher connect rate</p>
                    </div>
                    <div className="p-3 bg-yellow-50 rounded text-sm">
                      <p className="font-medium">Evening Follow-up</p>
                      <p className="text-xs">5-7 PM for decision makers</p>
                    </div>
                    <div className="p-3 bg-indigo-50 rounded text-sm">
                      <p className="font-medium">Weekend Nurture</p>
                      <p className="text-xs">Saturday for cold leads</p>
                    </div>
                  </div>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    Performance Predictions
                  </h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Expected outcomes of suggested automations
                  </p>
                  <div className="space-y-2">
                    <div className="p-3 bg-green-50 rounded text-sm">
                      <p className="font-medium">New Lead Sequence</p>
                      <p className="text-xs">Projected 89% completion rate</p>
                      <p className="text-xs text-green-600">+34% demo bookings</p>
                    </div>
                    <div className="p-3 bg-blue-50 rounded text-sm">
                      <p className="font-medium">Re-engagement Flow</p>
                      <p className="text-xs">Estimated 67% re-engagement</p>
                      <p className="text-xs text-blue-600">+18% pipeline value</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-3">Recommended Automations</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded">
                    <div>
                      <h5 className="font-medium">Lead Scoring Automation</h5>
                      <p className="text-sm text-muted-foreground">Automatically score leads based on engagement</p>
                    </div>
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add to Workflow
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded">
                    <div>
                      <h5 className="font-medium">Follow-up Sequences</h5>
                      <p className="text-sm text-muted-foreground">Multi-channel follow-up based on response</p>
                    </div>
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add to Workflow
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded">
                    <div>
                      <h5 className="font-medium">Appointment Scheduling</h5>
                      <p className="text-sm text-muted-foreground">Automate calendar integration and follow-ups</p>
                    </div>
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add to Workflow
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Workflow Builder Modal */}
      {showWorkflowBuilder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Create New Workflow</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Workflow Name *</label>
                <Input
                  value={newWorkflow.name}
                  onChange={(e) => setNewWorkflow({...newWorkflow, name: e.target.value})}
                  placeholder="Enter workflow name..."
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Description</label>
                <textarea
                  value={newWorkflow.description}
                  onChange={(e) => setNewWorkflow({...newWorkflow, description: e.target.value})}
                  placeholder="Describe what this workflow does..."
                  rows={2}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Trigger</label>
                <select
                  value={newWorkflow.trigger}
                  onChange={(e) => setNewWorkflow({...newWorkflow, trigger: e.target.value})}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="new-lead">When a new lead is added</option>
                  <option value="email-response">When lead responds to email</option>
                  <option value="call-connected">When lead answers call</option>
                  <option value="demo-completed">After demo completion</option>
                  <option value="manual">Manual trigger</option>
                  <option value="scheduled">Scheduled trigger</option>
                </select>
              </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setShowWorkflowBuilder(false)}>Cancel</Button>
              <Button onClick={handleCreateWorkflow}>Create Workflow</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const getStepTypeLabel = (type: string) => {
  switch (type) {
    case 'trigger': return 'Trigger';
    case 'action': return 'Action';
    case 'condition': return 'Condition';
    case 'delay': return 'Delay';
    default: return type;
  }
};

export { WorkflowAutomationCanvas };