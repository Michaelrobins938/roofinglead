'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Workflow,
  Bot,
  Zap,
  Target,
  Settings,
  Plus,
  Edit,
  Copy,
  Trash2,
  Play,
  Pause,
  Users,
  MessageSquare,
  Mail,
  Calendar
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface Workflow {
  id: string;
  name: string;
  description: string;
  triggers: string[];
  steps: Array<{
    id: string;
    action: string;
    channel: string;
    content: string;
    delay: number; // in hours
    conditions?: string[];
  }>;
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'COMPLETED';
  successRate?: number;
  avgTimeToComplete?: number;
  recommendations?: string[];
  lastOptimizedAt?: string;
  createdAt: string;
  createdBy: string;
}

interface Contact {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  status: 'new' | 'contacted' | 'qualified' | 'demo-booked' | 'closed-won' | 'closed-lost';
}

const WorkflowAutomation = () => {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [activeWorkflow, setActiveWorkflow] = useState<Workflow | null>(null);
  const [showWorkflowBuilder, setShowWorkflowBuilder] = useState(false);
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock data initialization
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      const mockWorkflows: Workflow[] = [
        {
          id: '1',
          name: 'Lead Nurturing Sequence',
          description: '5-step nurturing sequence for new leads',
          triggers: ['NEW_LEAD'],
          steps: [
            { id: 's1', action: 'EMAIL', channel: 'EMAIL', content: 'Welcome email with company introduction', delay: 0 },
            { id: 's2', action: 'SMS', channel: 'SMS', content: 'Follow-up SMS after 24 hours', delay: 24 },
            { id: 's3', action: 'CALL', channel: 'CALL', content: 'Outbound call for qualified leads', delay: 72 },
            { id: 's4', action: 'EMAIL', channel: 'EMAIL', content: 'Case study email', delay: 168 },
            { id: 's5', action: 'MEETING', channel: 'CALENDAR', content: 'Schedule demo meeting', delay: 240 }
          ],
          status: 'ACTIVE',
          successRate: 0.68,
          avgTimeToComplete: 4.2,
          recommendations: ['Add A/B testing for email subject lines', 'Reduce delay between steps 2 and 3'],
          lastOptimizedAt: '2024-10-15T08:30:00Z',
          createdAt: '2024-10-10T14:20:00Z',
          createdBy: 'system'
        },
        {
          id: '2',
          name: 'Demo Follow-up Sequence',
          description: 'Follow-up sequence for demo attendees',
          triggers: ['DEMO_COMPLETED'],
          steps: [
            { id: 's1', action: 'EMAIL', channel: 'EMAIL', content: 'Thank you email with next steps', delay: 0 },
            { id: 's2', action: 'SMS', channel: 'SMS', content: 'Thanks for your time, following up', delay: 24 },
            { id: 's3', action: 'CALL', channel: 'CALL', content: 'Follow-up call to address concerns', delay: 168 }
          ],
          status: 'ACTIVE',
          successRate: 0.72,
          avgTimeToComplete: 3.5,
          recommendations: ['Add personalized case study based on vertical'],
          lastOptimizedAt: '2024-10-14T10:15:00Z',
          createdAt: '2024-10-12T09:45:00Z',
          createdBy: 'system'
        },
        {
          id: '3',
          name: 'Lost Opportunity Recovery',
          description: 'Re-engagement sequence for lost deals',
          triggers: ['DEAL_LOST'],
          steps: [
            { id: 's1', action: 'EMAIL', channel: 'EMAIL', content: 'Feedback request and re-engagement offer', delay: 0 },
            { id: 's2', action: 'SMS', channel: 'SMS', content: 'Light touch re-engagement', delay: 168 },
            { id: 's3', action: 'OFFER', channel: 'EMAIL', content: 'Special offer for reconsideration', delay: 336 }
          ],
          status: 'DRAFT',
          createdAt: '2024-10-13T15:20:00Z',
          createdBy: 'system'
        }
      ];

      const mockContacts: Contact[] = [
        { id: 'c1', name: 'John Smith', email: 'john@techsolutions.com', status: 'qualified' },
        { id: 'c2', name: 'Sarah Johnson', email: 'sarah@marketingpros.com', status: 'demo-booked' },
        { id: 'c3', name: 'Mike Davis', phone: '(555) 456-7890', status: 'qualified' },
        { id: 'c4', name: 'Emily Chen', email: 'emily@retaildynamics.com', status: 'new' },
        { id: 'c5', name: 'David Wilson', email: 'david@serviceexcellence.com', status: 'contacted' }
      ];

      setWorkflows(mockWorkflows);
      setContacts(mockContacts);
      setLoading(false);
    }, 800);
  }, []);

  const handleToggleWorkflow = (workflowId: string) => {
    setWorkflows(workflows.map(wf => 
      wf.id === workflowId 
        ? { ...wf, status: wf.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE' } 
        : wf
    ));
  };

  const handleDuplicateWorkflow = (workflowId: string) => {
    const workflowToCopy = workflows.find(wf => wf.id === workflowId);
    if (workflowToCopy) {
      const newWorkflow = {
        ...workflowToCopy,
        id: `copy-${Date.now()}`,
        name: `${workflowToCopy.name} (Copy)`,
        status: 'DRAFT',
        createdAt: new Date().toISOString()
      };
      setWorkflows([...workflows, newWorkflow]);
    }
  };

  const getTriggerIcon = (trigger: string) => {
    switch (trigger) {
      case 'NEW_LEAD': return <Users className="h-3 w-3" />;
      case 'DEMO_COMPLETED': return <Calendar className="h-3 w-3" />;
      case 'DEAL_LOST': return <Target className="h-3 w-3" />;
      default: return <Zap className="h-3 w-3" />;
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'EMAIL': return <Mail className="h-3 w-3" />;
      case 'SMS': return <MessageSquare className="h-3 w-3" />;
      case 'CALL': return <Zap className="h-3 w-3" />;
      case 'MEETING': return <Calendar className="h-3 w-3" />;
      case 'OFFER': return <Target className="h-3 w-3" />;
      default: return <Zap className="h-3 w-3" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-800';
      case 'PAUSED': return 'bg-yellow-100 text-yellow-800';
      case 'DRAFT': return 'bg-gray-100 text-gray-800';
      case 'COMPLETED': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Workflow className="h-5 w-5" />
            Workflow Automation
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
                Workflow Automation
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                AI-assisted workflows with conditional automation and duplication
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setShowWorkflowBuilder(true)}>
                <Plus className="h-4 w-4 mr-2" />
                New Workflow
              </Button>
              {isFeatureEnabled('AI_WORKFLOW_ASSISTANT') && (
                <Button variant="outline">
                  <Bot className="h-4 w-4 mr-2" />
                  AI Assistant
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {workflows.map(workflow => (
              <div key={workflow.id} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium">{workflow.name}</h3>
                      <Badge className={getStatusColor(workflow.status)}>
                        {workflow.status}
                      </Badge>
                      {workflow.successRate && (
                        <Badge variant="outline" className="text-xs">
                          {Math.round(workflow.successRate * 100)}% success
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{workflow.description}</p>
                    
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className="text-xs font-medium">Triggers:</span>
                      {workflow.triggers.map(trigger => (
                        <Badge key={trigger} variant="secondary" className="text-xs flex items-center gap-1">
                          {getTriggerIcon(trigger)}
                          {trigger.replace('_', ' ').toLowerCase()}
                        </Badge>
                      ))}
                    </div>
                    
                    <div className="text-xs text-muted-foreground mb-2">
                      {workflow.steps.length} steps | Avg. completion: {workflow.avgTimeToComplete ? `${workflow.avgTimeToComplete} days` : 'N/A'}
                    </div>
                    
                    {/* Steps visualization */}
                    <div className="flex items-center gap-1 mb-3">
                      {workflow.steps.map((step, index) => (
                        <React.Fragment key={step.id}>
                          <div className="flex items-center gap-1">
                            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-white text-xs">
                              {index + 1}
                            </div>
                            <span className="text-xs capitalize">{step.action.toLowerCase()}</span>
                            {getActionIcon(step.action)}
                          </div>
                          {index < workflow.steps.length - 1 && (
                            <div className="flex-1 h-px bg-muted mx-1"></div>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                    
                    {workflow.recommendations && workflow.recommendations.length > 0 && (
                      <div className="border-t pt-2">
                        <p className="text-xs font-medium mb-1">AI Recommendations:</p>
                        <ul className="text-xs space-y-1">
                          {workflow.recommendations.map((rec, idx) => (
                            <li key={idx} className="flex items-start gap-1">
                              <Bot className="h-3 w-3 text-blue-500 flex-shrink-0 mt-0.5" />
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-1">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => handleToggleWorkflow(workflow.id)}
                      >
                        {workflow.status === 'ACTIVE' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => setActiveWorkflow(workflow)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      {isFeatureEnabled('WORKFLOW_DUPLICATION') && (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => handleDuplicateWorkflow(workflow.id)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="text-xs"
                      onClick={() => setActiveWorkflow(workflow)}
                    >
                      <Settings className="h-3 w-3 mr-1" />
                      Configure
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* AI Workflow Assistant */}
      {isFeatureEnabled('AI_WORKFLOW_ASSISTANT') && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-blue-500" />
              AI Workflow Assistant
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              AI-powered recommendations for workflow optimization
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Recommended Workflows
                </h3>
                <div className="space-y-3">
                  <div className="p-3 border rounded bg-blue-50">
                    <p className="font-medium text-sm">Demo Follow-up Sequence</p>
                    <p className="text-xs text-muted-foreground mt-1">Based on your most successful demos, we recommend a 3-step follow-up sequence</p>
                    <Button size="sm" className="mt-2 text-xs">
                      <Bot className="h-3 w-3 mr-1" />
                      Create Now
                    </Button>
                  </div>
                  <div className="p-3 border rounded bg-green-50">
                    <p className="font-medium text-sm">Lead Qualification Workflow</p>
                    <p className="text-xs text-muted-foreground mt-1">Improve qualification with automated questions and scoring</p>
                    <Button size="sm" variant="outline" className="mt-2 text-xs">
                      Learn More
                    </Button>
                  </div>
                </div>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  Workflow Optimization
                </h3>
                <div className="space-y-3">
                  <div className="p-3 border rounded">
                    <p className="font-medium text-sm">Reduce Step Delays</p>
                    <p className="text-xs text-muted-foreground mt-1">Your demo follow-up sequence has a 7-day delay that could be reduced to 2-3 days</p>
                    <div className="flex gap-2 mt-2">
                      <Button size="sm" variant="outline" className="text-xs">Implement</Button>
                      <Button size="sm" variant="outline" className="text-xs">Details</Button>
                    </div>
                  </div>
                  <div className="p-3 border rounded">
                    <p className="font-medium text-sm">Add A/B Testing</p>
                    <p className="text-xs text-muted-foreground mt-1">Test different email subject lines to improve open rates</p>
                    <div className="flex gap-2 mt-2">
                      <Button size="sm" variant="outline" className="text-xs">Implement</Button>
                      <Button size="sm" variant="outline" className="text-xs">Details</Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Conditional Automation Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Conditional Automation
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Auto-move leads between pipeline stages based on engagement
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Auto-Stage Rules</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 border rounded bg-green-50">
                  <div>
                    <p className="font-medium">New → Contacted</p>
                    <p className="text-sm text-muted-foreground">When lead receives first contact</p>
                  </div>
                  <Badge>Active</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded bg-blue-50">
                  <div>
                    <p className="font-medium">Contacted → Qualified</p>
                    <p className="text-sm text-muted-foreground">When lead responds positively to outreach</p>
                  </div>
                  <Badge>Active</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded bg-yellow-50">
                  <div>
                    <p className="font-medium">Demo Booked → Demo Completed</p>
                    <p className="text-sm text-muted-foreground">When demo is marked as attended</p>
                  </div>
                  <Badge>Active</Badge>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Rule
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Workflow Duplication Section */}
      {isFeatureEnabled('WORKFLOW_DUPLICATION') && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Copy className="h-5 w-5" />
              Workflow Duplication
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              One-click duplication of workflows across campaigns or sub-accounts
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">Campaign Duplication</h3>
                <p className="text-sm text-muted-foreground mb-3">Duplicate workflows for different campaign verticals</p>
                <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm mb-2">
                  <option>Select a campaign...</option>
                  <option>Tech Solutions</option>
                  <option>Marketing Pros</option>
                  <option>Retail Dynamics</option>
                </select>
                <Button className="w-full">Duplicate to Campaign</Button>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">Sub-Account Duplication</h3>
                <p className="text-sm text-muted-foreground mb-3">Copy workflows to sub-accounts</p>
                <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm mb-2">
                  <option>Select a sub-account...</option>
                  <option>Client A</option>
                  <option>Client B</option>
                  <option>Client C</option>
                </select>
                <Button className="w-full">Duplicate to Account</Button>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">Template Library</h3>
                <p className="text-sm text-muted-foreground mb-3">Save and reuse workflow templates</p>
                <Button variant="outline" className="w-full mb-2">Save as Template</Button>
                <Button variant="outline" className="w-full">Load Template</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Need to import React for React.Fragment
import React from 'react';

export { WorkflowAutomation };