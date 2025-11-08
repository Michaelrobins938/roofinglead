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
  Phone, 
  MessageSquare, 
  Bot, 
  Move,
  GripVertical,
  Plus,
  Settings,
  Filter,
  Search,
  BarChart3,
  User,
  Clock
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface Deal {
  id: string;
  name: string;
  accountName: string;
  amount: number;
  probability: number; // 0-100
  stage: string;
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
  deals: Deal[];
  capacity?: number; // Maximum deals this stage can hold
  avgTimeInStage?: number; // Average days in this stage
  conversionRate?: number; // Percentage chance of moving to next stage
}

const PipelineEnhancement = () => {
  const [pipeline, setPipeline] = useState<PipelineStage[]>([
    {
      id: 'new',
      name: 'New',
      deals: [
        {
          id: '1',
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
          id: '2',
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
        }
      ]
    },
    {
      id: 'contacted',
      name: 'Contacted',
      deals: [
        {
          id: '3',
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
        }
      ]
    },
    {
      id: 'qualified',
      name: 'Qualified',
      deals: [
        {
          id: '4',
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
        }
      ]
    },
    {
      id: 'demo-booked',
      name: 'Demo Booked',
      deals: [
        {
          id: '5',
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
        }
      ]
    },
    {
      id: 'closed-won',
      name: 'Closed Won',
      deals: [
        {
          id: '6',
          name: 'Enterprise AI Package',
          accountName: 'Enterprise Corp',
          amount: 52000,
          probability: 100,
          stage: 'closed-won',
          owner: 'Closer 1',
          createdAt: '2024-10-10T15:20:00Z',
          updatedAt: '2024-10-10T15:20:00Z',
          lastContact: '2024-10-10',
          priority: 'A+',
          tags: ['closed', 'large-deal']
        }
      ]
    }
  ]);
  
  const [draggedDeal, setDraggedDeal] = useState<Deal | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStageFilter, setSelectedStageFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'amount' | 'probability' | 'created'>('amount');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [loading, setLoading] = useState(true);

  // Mock data initialization
  useEffect(() => {
    // Simulate loading pipeline data
    setTimeout(() => {
      setLoading(false);
    }, 800);
  }, []);

  const handleDragStart = (e: React.DragEvent, deal: Deal) => {
    setDraggedDeal(deal);
    e.dataTransfer.setData('text/plain', deal.id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, stageId: string) => {
    e.preventDefault();
    
    if (draggedDeal) {
      // Find the stage where the deal is currently located
      const sourceStageIndex = pipeline.findIndex(stage => 
        stage.deals.some(deal => deal.id === draggedDeal.id)
      );
      
      // Find the target stage
      const targetStageIndex = pipeline.findIndex(stage => stage.id === stageId);
      
      if (sourceStageIndex !== -1 && targetStageIndex !== -1 && sourceStageIndex !== targetStageIndex) {
        const newPipeline = [...pipeline];
        
        // Remove deal from source stage
        const sourceStage = { ...newPipeline[sourceStageIndex] };
        sourceStage.deals = sourceStage.deals.filter(deal => deal.id !== draggedDeal.id);
        
        // Update deal stage
        const updatedDeal = { ...draggedDeal, stage: stageId, updatedAt: new Date().toISOString() };
        
        // Add deal to target stage
        const targetStage = { ...newPipeline[targetStageIndex] };
        targetStage.deals = [...targetStage.deals, updatedDeal];
        
        // Update pipeline
        newPipeline[sourceStageIndex] = sourceStage;
        newPipeline[targetStageIndex] = targetStage;
        
        setPipeline(newPipeline);
        setDraggedDeal(null);
      }
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'A+': return 'bg-red-100 text-red-800';
      case 'A': return 'bg-orange-100 text-orange-800';
      case 'B+': return 'bg-yellow-100 text-yellow-800';
      case 'B': return 'bg-blue-100 text-blue-800';
      case 'C': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'new': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'contacted': return 'bg-green-100 text-green-800 border-green-200';
      case 'qualified': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'demo-booked': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'closed-won': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    return `${diffInDays} days ago`;
  };

  // Filter and sort deals
  const filteredAndSortedPipeline = pipeline.map(stage => {
    let stageDeals = stage.deals;
    
    // Apply search filter
    if (searchTerm) {
      stageDeals = stageDeals.filter(deal => 
        deal.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        deal.accountName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply stage filter
    if (selectedStageFilter !== 'all' && stage.id !== selectedStageFilter) {
      stageDeals = [];
    }
    
    // Apply sorting
    stageDeals.sort((a, b) => {
      let aValue: any = a[sortBy];
      let bValue: any = b[sortBy];
      
      if (sortBy === 'created' || sortBy === 'updated' || sortBy === 'lastContact') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
    
    return {
      ...stage,
      deals: stageDeals
    };
  });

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
                Drag-and-drop deals between stages with AI-powered next-step suggestions
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Deal
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search deals, accounts, or contacts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="amount">Amount</option>
                <option value="probability">Probability</option>
                <option value="created">Created Date</option>
              </select>
              
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="desc">Desc</option>
                <option value="asc">Asc</option>
              </select>
            </div>
          </div>

          {/* Pipeline Stages */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {filteredAndSortedPipeline.map(stage => (
              <div 
                key={stage.id}
                className="border rounded-lg"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, stage.id)}
              >
                <div className="p-3 border-b bg-muted rounded-t-lg">
                  <div className="flex justify-between items-center">
                    <h3 className="font-medium capitalize">{stage.name}</h3>
                    <Badge variant="outline" className={getStageColor(stage.id)}>
                      {stage.deals.length}
                    </Badge>
                  </div>
                  {stage.capacity && (
                    <div className="text-xs text-muted-foreground mt-1">
                      {stage.deals.length}/{stage.capacity} (Capacity)
                    </div>
                  )}
                </div>
                
                <div className="p-2 min-h-[400px]">
                  {stage.deals.map(deal => (
                    <div 
                      key={deal.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, deal)}
                      className="border rounded-lg p-3 mb-3 cursor-move hover:shadow-md transition-shadow hover:ring-1 hover:ring-primary"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-sm truncate">{deal.name}</h4>
                        <Badge className={getPriorityColor(deal.priority)}>
                          {deal.priority}
                        </Badge>
                      </div>
                      
                      <div className="text-sm mb-3">
                        <p className="font-medium">{deal.accountName}</p>
                        <p className="text-muted-foreground">{formatCurrency(deal.amount)}</p>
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
                        <div className="mt-2 p-2 bg-blue-50 rounded text-xs">
                          <p className="font-medium text-blue-800 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Next: {deal.nextAction}
                          </p>
                          {deal.nextActionDate && (
                            <p className="text-blue-600">{new Date(deal.nextActionDate).toLocaleDateString()}</p>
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
                    </div>
                  ))}
                  
                  {stage.deals.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Target className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No deals in this stage</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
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
          <p className="text-sm text-muted-foreground">
            Conversion rates, deal velocity, and stage progression insights
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Total Pipeline Value</h3>
              <p className="text-2xl font-bold text-blue-600">
                {formatCurrency(pipeline.reduce((sum, stage) => 
                  stage.deals.reduce((stageSum, deal) => stageSum + deal.amount, 0) + sum, 0
                ))}
              </p>
              <p className="text-sm text-muted-foreground">Across all stages</p>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Win Rate</h3>
              <p className="text-2xl font-bold text-green-600">
                {pipeline.length > 0 ? 
                  Math.round((pipeline.find(s => s.id === 'closed-won')?.deals.length || 0) / 
                  (pipeline.reduce((sum, stage) => sum + stage.deals.length, 0) - (pipeline.find(s => s.id === 'closed-won')?.deals.length || 0)) * 100
                ) : 0}%
              </p>
              <p className="text-sm text-muted-foreground">Conversion from active to won</p>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Avg. Deal Size</h3>
              <p className="text-2xl font-bold text-purple-600">
                {formatCurrency(
                  pipeline.length > 0 
                    ? Math.round(pipeline.reduce((sum, stage) => 
                        sum + stage.deals.reduce((stageSum, deal) => stageSum + deal.amount, 0), 0
                      ) / pipeline.reduce((sum, stage) => sum + stage.deals.length, 0))
                    : 0
                )}
              </p>
              <p className="text-sm text-muted-foreground">Across all active deals</p>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Deal Velocity</h3>
              <p className="text-2xl font-bold text-amber-600">
                {pipeline.reduce((sum, stage) => sum + (stage.avgTimeInStage || 0), 0)} days
              </p>
              <p className="text-sm text-muted-foreground">Average time to close</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI-Powered Next Steps */}
      {isFeatureEnabled('PIPELINE_AI_RECOMMENDATIONS') && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              AI-Powered Next Steps
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              AI suggestions for moving deals forward efficiently
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <Phone className="h-4 w-4 text-blue-500" />
                  <h3 className="font-medium">Immediate Follow-Up</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  3 deals in "Contacted" stage need immediate follow-up to prevent stagnation
                </p>
                <Badge variant="outline" className="text-xs">Recommended Action: Call within 24h</Badge>
              </div>
              
              <div className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="h-4 w-4 text-green-500" />
                  <h3 className="font-medium">High Probability Deals</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  2 deals in "Qualified" stage have {'>'}80% probability - accelerate close process
                </p>
                <Badge variant="outline" className="text-xs">Recommended Action: Schedule demo</Badge>
              </div>
              
              <div className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-4 w-4 text-purple-500" />
                  <h3 className="font-medium">Pipeline Optimization</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Move 2 deals from "Demo Booked" to "In Negotiation" to improve flow
                </p>
                <Badge variant="outline" className="text-xs">Recommended Action: Follow up after demo</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add New Deal Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add New Deal
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Deal Name</label>
              <Input placeholder="Enter deal name..." />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Account</label>
              <Input placeholder="Account name..." />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Amount</label>
              <Input placeholder="$0.00" type="number" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Initial Stage</label>
              <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="qualified">Qualified</option>
                <option value="demo-booked">Demo Booked</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Deal
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { PipelineEnhancement };