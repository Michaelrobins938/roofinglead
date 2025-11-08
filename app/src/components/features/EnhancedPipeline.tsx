'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Target, 
  Users, 
  DollarSign, 
  Calendar,
  Bot,
  Move,
  RotateCw,
  Plus,
  Filter,
  Search,
  GripVertical,
  Ellipsis,
  Phone,
  Mail,
  MessageSquare,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface PipelineDeal {
  id: string;
  name: string;
  accountName: string;
  amount: number;
  probability: number; // 0-100
  stage: string; // Corresponds to pipeline stage
  owner: string;
  createdAt: string;
  updatedAt: string;
  lastContact: string;
  nextAction?: string;
  nextActionDate?: string;
  contactMethod?: 'call' | 'email' | 'meeting' | 'demo';
  priority: 'A+' | 'A' | 'B+' | 'B' | 'C';
  tags: string[];
  avatar?: string;
}

interface PipelineStage {
  id: string;
  name: string;
  dealIds: string[];
  capacity?: number; // Maximum deals this stage can hold
  avgTimeInStage?: number; // Average days in this stage
  conversionRate?: number; // Percentage chance of moving to next stage
}

const EnhancedPipeline = () => {
  const [pipeline, setPipeline] = useState<PipelineStage[]>([
    {
      id: 'new',
      name: 'New',
      dealIds: ['deal-1', 'deal-2'],
      capacity: 10,
      avgTimeInStage: 1.2,
      conversionRate: 0.65
    },
    {
      id: 'contacted',
      name: 'Contacted',
      dealIds: ['deal-3'],
      capacity: 15,
      avgTimeInStage: 2.1,
      conversionRate: 0.55
    },
    {
      id: 'qualified',
      name: 'Qualified',
      dealIds: ['deal-4'],
      capacity: 8,
      avgTimeInStage: 4.3,
      conversionRate: 0.72
    },
    {
      id: 'demo-booked',
      name: 'Demo Booked',
      dealIds: ['deal-5'],
      capacity: 5,
      avgTimeInStage: 1.8,
      conversionRate: 0.85
    },
    {
      id: 'demo-completed',
      name: 'Demo Completed',
      dealIds: ['deal-6'],
      capacity: 5,
      avgTimeInStage: 3.2,
      conversionRate: 0.68
    },
    {
      id: 'proposal',
      name: 'Proposal Sent',
      dealIds: ['deal-7'],
      capacity: 4,
      avgTimeInStage: 5.1,
      conversionRate: 0.45
    },
    {
      id: 'closed-won',
      name: 'Closed Won',
      dealIds: ['deal-8'],
      capacity: Infinity,
      avgTimeInStage: 0,
      conversionRate: 1
    },
    {
      id: 'closed-lost',
      name: 'Closed Lost',
      dealIds: ['deal-9'],
      capacity: Infinity,
      avgTimeInStage: 0,
      conversionRate: 0
    }
  ]);
  
  const [deals, setDeals] = useState<PipelineDeal[]>([
    {
      id: 'deal-1',
      name: 'AI Voice Agent Implementation',
      accountName: 'Tech Solutions Inc.',
      amount: 28500,
      probability: 25,
      stage: 'new',
      owner: 'Demo Setter',
      createdAt: '2024-10-15T08:30:00Z',
      updatedAt: '2024-10-15T08:30:00Z',
      lastContact: '2024-10-15',
      nextAction: 'Initial contact',
      priority: 'A+',
      tags: ['hot-lead', 'decision-maker']
    },
    {
      id: 'deal-2',
      name: 'Marketing Automation Setup',
      accountName: 'Marketing Pros LLC',
      amount: 19200,
      probability: 30,
      stage: 'new',
      owner: 'Demo Setter',
      createdAt: '2024-10-14T14:20:00Z',
      updatedAt: '2024-10-14T14:20:00Z',
      lastContact: '2024-10-14',
      priority: 'A',
      tags: ['b2b', 'enterprise']
    },
    {
      id: 'deal-3',
      name: 'CRM Integration Project',
      accountName: 'Retail Dynamics',
      amount: 12500,
      probability: 45,
      stage: 'contacted',
      owner: 'Demo Setter',
      createdAt: '2024-10-13T16:45:00Z',
      updatedAt: '2024-10-13T16:45:00Z',
      lastContact: '2024-10-13',
      nextAction: 'Follow up on proposal',
      nextActionDate: '2024-10-17',
      priority: 'B+',
      tags: ['follow-up']
    },
    {
      id: 'deal-4',
      name: 'Sales Tech Solution',
      accountName: 'Innovate Co.',
      amount: 32000,
      probability: 75,
      stage: 'qualified',
      owner: 'Demo Closer',
      createdAt: '2024-10-12T10:15:00Z',
      updatedAt: '2024-10-12T10:15:00Z',
      lastContact: '2024-10-12',
      nextAction: 'Schedule demo',
      nextActionDate: '2024-10-16',
      contactMethod: 'meeting',
      priority: 'A+',
      tags: ['hot-lead', 'budget-approved']
    },
    {
      id: 'deal-5',
      name: 'AI Assistant for Service Teams',
      accountName: 'Service Excellence Group',
      amount: 24800,
      probability: 85,
      stage: 'demo-booked',
      owner: 'Demo Closer',
      createdAt: '2024-10-11T09:30:00Z',
      updatedAt: '2024-10-11T09:30:00Z',
      lastContact: '2024-10-11',
      nextAction: 'Follow up after demo',
      contactMethod: 'demo',
      priority: 'A',
      tags: ['demo-scheduled', 'high-intent']
    },
    {
      id: 'deal-6',
      name: 'Enterprise AI Package',
      accountName: 'Enterprise Corp',
      amount: 52000,
      probability: 92,
      stage: 'demo-completed',
      owner: 'Closer 1',
      createdAt: '2024-10-10T15:20:00Z',
      updatedAt: '2024-10-10T15:20:00Z',
      lastContact: '2024-10-10',
      nextAction: 'Send contract',
      nextActionDate: '2024-10-15',
      priority: 'A+',
      tags: ['high-value', 'ready-to-close']
    },
    {
      id: 'deal-7',
      name: 'Bulk AI Agents Package',
      accountName: 'Growth Company',
      amount: 42000,
      probability: 65,
      stage: 'proposal',
      owner: 'Closer 1',
      createdAt: '2024-10-05T11:45:00Z',
      updatedAt: '2024-10-05T11:45:00Z',
      lastContact: '2024-10-05',
      nextAction: 'Follow up on proposal',
      nextActionDate: '2024-10-16',
      priority: 'A',
      tags: ['proposal-sent', 'mid-size']
    },
    {
      id: 'deal-8',
      name: 'Annual AI Package',
      accountName: 'Premium Client',
      amount: 89500,
      probability: 100,
      stage: 'closed-won',
      owner: 'Closer 1',
      createdAt: '2024-09-20T14:30:00Z',
      updatedAt: '2024-10-01T09:15:00Z',
      lastContact: '2024-10-01',
      priority: 'A+',
      tags: ['closed', 'premium', 'large-deal']
    },
    {
      id: 'deal-9',
      name: 'AI Consultation Service',
      accountName: 'Startup XYZ',
      amount: 8500,
      probability: 0,
      stage: 'closed-lost',
      owner: 'Demo Setter',
      createdAt: '2024-09-15T10:20:00Z',
      updatedAt: '2024-09-30T16:45:00Z',
      lastContact: '2024-09-25',
      priority: 'C',
      tags: ['not-interested', 'startup-budget']
    }
  ]);
  
  const [draggedDeal, setDraggedDeal] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterByOwner, setFilterByOwner] = useState<string>('all');
  const [filterByPriority, setFilterByPriority] = useState<string>('all');
  const [activeStage, setActiveStage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Simulate loading
  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    }, 600);
  }, []);

  const handleDragStart = (e: React.DragEvent, dealId: string) => {
    setDraggedDeal(dealId);
    e.dataTransfer.setData('text/plain', dealId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, stageId: string) => {
    e.preventDefault();
    if (!draggedDeal) return;

    // Find the deal being moved
    const dealToMove = deals.find(deal => deal.id === draggedDeal);
    if (!dealToMove) return;

    // Update the pipeline stages
    setPipeline(prevPipeline => {
      // Remove deal from its current stage
      const updatedPipeline = prevPipeline.map(stage => ({
        ...stage,
        dealIds: stage.dealIds.filter(id => id !== draggedDeal)
      }));

      // Add deal to the new stage
      const targetStageIndex = updatedPipeline.findIndex(stage => stage.id === stageId);
      if (targetStageIndex !== -1) {
        updatedPipeline[targetStageIndex] = {
          ...updatedPipeline[targetStageIndex],
          dealIds: [...updatedPipeline[targetStageIndex].dealIds, draggedDeal]
        };

        // Update the deal's stage
        setDeals(prevDeals =>
          prevDeals.map(deal =>
            deal.id === draggedDeal
              ? { ...deal, stage: stageId, updatedAt: new Date().toISOString() }
              : deal
          )
        );
      }

      return updatedPipeline;
    });

    setDraggedDeal(null);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'A+': return 'bg-red-100 text-red-800 border-red-200';
      case 'A': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'B+': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'B': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'C': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStageColor = (stageId: string) => {
    switch (stageId) {
      case 'new': return 'border-blue-200 bg-blue-50';
      case 'contacted': return 'border-green-200 bg-green-50';
      case 'qualified': return 'border-yellow-200 bg-yellow-50';
      case 'demo-booked': return 'border-purple-200 bg-purple-50';
      case 'demo-completed': return 'border-indigo-200 bg-indigo-50';
      case 'proposal': return 'border-amber-200 bg-amber-50';
      case 'closed-won': return 'border-emerald-200 bg-emerald-50';
      case 'closed-lost': return 'border-red-200 bg-red-50';
      default: return 'border-gray-200 bg-gray-50';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getDealById = (id: string) => {
    return deals.find(deal => deal.id === id);
  };

  const getDealsInStage = (stageId: string) => {
    const stage = pipeline.find(s => s.id === stageId);
    if (!stage) return [];
    
    return stage.dealIds
      .map(id => getDealById(id))
      .filter(Boolean) as PipelineDeal[];
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Enhanced Pipeline Management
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
                <Target className="h-5 w-5" />
                Enhanced Pipeline Management
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Drag-and-drop deals between stages with AI-powered suggestions
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" size="sm">
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Deal
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Pipeline Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-6">
            {pipeline.map(stage => {
              const stageDeals = getDealsInStage(stage.id);
              const totalValue = stageDeals.reduce((sum, deal) => sum + deal.amount, 0);
              
              return (
                <div 
                  key={stage.id} 
                  className="border rounded-lg p-3 text-center bg-muted/30"
                >
                  <h3 className="font-medium text-sm capitalize">{stage.name}</h3>
                  <p className="text-xl font-bold text-primary">{stageDeals.length}</p>
                  <p className="text-xs text-muted-foreground">{formatCurrency(totalValue)}</p>
                  {stage.conversionRate && (
                    <p className="text-xs mt-1">
                      <span className="text-green-600">{stage.conversionRate * 100}%</span> conv
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pipeline Stages */}
          <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {pipeline.map(stage => {
              const stageDeals = getDealsInStage(stage.id);
              
              return (
                <div 
                  key={stage.id}
                  className={`border-2 rounded-lg min-h-[500px] ${getStageColor(stage.id)} ${
                    activeStage === stage.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, stage.id)}
                  onClick={() => setActiveStage(stage.id === activeStage ? null : stage.id)}
                >
                  <div className="p-3 border-b bg-muted/50 rounded-t-lg">
                    <div className="flex justify-between items-center">
                      <h3 className="font-medium capitalize">{stage.name}</h3>
                      <Badge variant="outline" className="text-xs">
                        {stageDeals.length} deals
                      </Badge>
                    </div>
                    {stage.avgTimeInStage && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Avg: {stage.avgTimeInStage}d in stage
                      </p>
                    )}
                  </div>
                  
                  <div className="p-2 space-y-3 max-h-[400px] overflow-y-auto">
                    {stageDeals
                      .filter(deal => {
                        const matchesSearch = deal.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                            deal.accountName.toLowerCase().includes(searchTerm.toLowerCase());
                        const matchesOwner = filterByOwner === 'all' || deal.owner === filterByOwner;
                        const matchesPriority = filterByPriority === 'all' || deal.priority === filterByPriority;
                        return matchesSearch && matchesOwner && matchesPriority;
                      })
                      .map(deal => (
                        <div 
                          key={deal.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, deal.id)}
                          className="border rounded-lg p-3 cursor-move hover:shadow-md transition-shadow hover:ring-1 hover:ring-primary/50 bg-background"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-sm truncate">{deal.name}</h4>
                              <p className="text-xs text-muted-foreground truncate">{deal.accountName}</p>
                            </div>
                            <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                              <Ellipsis className="h-4 w-4" />
                            </Button>
                          </div>
                          
                          <div className="flex items-center justify-between text-xs mb-2">
                            <div className="flex items-center gap-1">
                              <DollarSign className="h-3 w-3 text-green-500" />
                              <span>{formatCurrency(deal.amount)}</span>
                            </div>
                            <Badge className={getPriorityColor(deal.priority)}>
                              {deal.priority}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                            <div className="flex items-center gap-1">
                              <Target className="h-3 w-3" />
                              <span>{deal.probability}%</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              <span>{deal.owner}</span>
                            </div>
                          </div>
                          
                          {deal.nextAction && (
                            <div className="mt-2 pt-2 border-t text-xs">
                              <div className="flex items-center gap-1 text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                <span>Next: {deal.nextAction}</span>
                              </div>
                              {deal.nextActionDate && (
                                <p className="text-primary font-medium">{new Date(deal.nextActionDate).toLocaleDateString()}</p>
                              )}
                            </div>
                          )}
                          
                          <div className="flex flex-wrap gap-1 mt-2">
                            {deal.tags.slice(0, 2).map(tag => (
                              <Badge key={tag} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                            {deal.tags.length > 2 && (
                              <Badge variant="secondary" className="text-xs">
                                +{deal.tags.length - 2}
                              </Badge>
                            )}
                          </div>
                          
                          <div className="flex gap-1 mt-3">
                            <Button size="sm" variant="outline" className="h-7 px-2 flex-1">
                              <Phone className="h-3 w-3" />
                            </Button>
                            <Button size="sm" variant="outline" className="h-7 px-2 flex-1">
                              <Mail className="h-3 w-3" />
                            </Button>
                            <Button size="sm" variant="outline" className="h-7 px-2 flex-1">
                              <MessageSquare className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                      
                      {stageDeals.filter(deal => {
                        const matchesSearch = deal.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                            deal.accountName.toLowerCase().includes(searchTerm.toLowerCase());
                        const matchesOwner = filterByOwner === 'all' || deal.owner === filterByOwner;
                        const matchesPriority = filterByPriority === 'all' || deal.priority === filterByPriority;
                        return matchesSearch && matchesOwner && matchesPriority;
                      }).length === 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                          <Target className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p className="text-sm">No deals in this stage</p>
                          {searchTerm && <p className="text-xs">Try adjusting your search</p>}
                        </div>
                      )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* AI-Powered Pipeline Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            AI Pipeline Insights
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Intelligent analysis of pipeline health and recommendations
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-500" />
                Conversion Prediction
              </h3>
              <p className="text-2xl font-bold text-green-600">78%</p>
              <p className="text-sm text-muted-foreground">Estimated win rate</p>
              <p className="text-xs text-muted-foreground mt-2">
                Based on current pipeline composition and historical data
              </p>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2 flex items-center gap-2">
                <Target className="h-4 w-4 text-blue-500" />
                Bottleneck Detection
              </h3>
              <p className="text-2xl font-bold text-blue-600">Qualified</p>
              <p className="text-sm text-muted-foreground">Stage with slowest movement</p>
              <p className="text-xs text-muted-foreground mt-2">
                3.2 day avg vs 2.1 baseline - consider additional follow-up
              </p>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2 flex items-center gap-2">
                <Zap className="h-4 w-4 text-purple-500" />
                Next Best Action
              </h3>
              <p className="text-lg font-bold text-purple-600">Contact 3 leads</p>
              <p className="text-sm text-muted-foreground">In Qualified stage</p>
              <p className="text-xs text-muted-foreground mt-2">
                AI predicts 68% chance of advancement with immediate contact
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pipeline Analytics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Pipeline Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-1">Total Pipeline Value</h3>
              <p className="text-2xl font-bold text-primary">
                {formatCurrency(deals.reduce((sum, deal) => sum + deal.amount, 0))}
              </p>
              <p className="text-xs text-muted-foreground">Across all active stages</p>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-1">Avg. Deal Size</h3>
              <p className="text-2xl font-bold text-blue-600">
                {deals.length > 0 
                  ? formatCurrency(Math.round(deals.reduce((sum, deal) => sum + deal.amount, 0) / deals.length))
                  : formatCurrency(0)}
              </p>
              <p className="text-xs text-muted-foreground">Weighted average</p>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-1">Close Rate</h3>
              <p className="text-2xl font-bold text-green-600">
                {Math.round((deals.filter(d => d.stage === 'closed-won').length / deals.length) * 100) || 0}%
              </p>
              <p className="text-xs text-muted-foreground">Historical win rate</p>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-1">Avg. Sales Cycle</h3>
              <p className="text-2xl font-bold text-purple-600">
                {Math.round(pipeline.reduce((sum, stage) => sum + (stage.avgTimeInStage || 0), 0))}d
              </p>
              <p className="text-xs text-muted-foreground">Time to close</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { EnhancedPipeline };