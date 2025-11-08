'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Bot, 
  Target, 
  Zap, 
  Calendar, 
  Phone, 
  MessageSquare, 
  TrendingUp, 
  Clock, 
  ArrowRight,
  BarChart3,
  Users,
  DollarSign
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface NextBestAction {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  confidence: number; // 0-1
  estimatedValue?: number;
  estimatedTime: string; // in minutes
  leadId?: string;
  leadName?: string;
  actionType: 'call' | 'email' | 'meeting' | 'follow-up' | 'demo';
  suggestedTime?: string;
}

const NextBestActionSuggester = () => {
  const [actions, setActions] = useState<NextBestAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeAction, setActiveAction] = useState<NextBestAction | null>(null);

  // Mock data initialization
  useEffect(() => {
    const loadActions = async () => {
      // Simulate AI analysis
      setTimeout(() => {
        const mockActions: NextBestAction[] = [
          {
            id: '1',
            title: 'Follow up with Tech Solutions',
            description: 'John Smith from Tech Solutions Inc. showed high interest. Book demo this week.',
            priority: 'high',
            confidence: 0.92,
            estimatedValue: 12500,
            estimatedTime: '15 min',
            leadId: 'lead-1',
            leadName: 'John Smith',
            actionType: 'call',
            suggestedTime: '10:00 AM'
          },
          {
            id: '2',
            title: 'Send case study to Marketing Pros',
            description: 'Sarah Johnson requested more details about similar company implementations.',
            priority: 'high',
            confidence: 0.87,
            estimatedValue: 8500,
            estimatedTime: '10 min',
            leadId: 'lead-2',
            leadName: 'Sarah Johnson',
            actionType: 'email',
            suggestedTime: 'Today'
          },
          {
            id: '3',
            title: 'Schedule demo with Retail Dynamics',
            description: 'Michael Brown is ready for a full product demo after initial consultation.',
            priority: 'medium',
            confidence: 0.78,
            estimatedValue: 6200,
            estimatedTime: '30 min',
            leadId: 'lead-3',
            leadName: 'Michael Brown',
            actionType: 'meeting',
            suggestedTime: 'Tomorrow'
          },
          {
            id: '4',
            title: 'Check in with Service Excellence Group',
            description: 'Follow up on proposal sent last week to gauge interest level.',
            priority: 'medium',
            confidence: 0.72,
            estimatedValue: 4200,
            estimatedTime: '5 min',
            leadId: 'lead-4',
            leadName: 'Service Excellence Group',
            actionType: 'follow-up',
            suggestedTime: 'Afternoon'
          },
          {
            id: '5',
            title: 'Re-engage dormant lead',
            description: 'Jane Doe from Innovate Co. stopped responding 2 weeks ago. Try new approach.',
            priority: 'low',
            confidence: 0.56,
            estimatedValue: 3100,
            estimatedTime: '10 min',
            leadId: 'lead-5',
            leadName: 'Jane Doe',
            actionType: 'follow-up',
            suggestedTime: 'This week'
          }
        ];
        
        setActions(mockActions);
        setLoading(false);
      }, 1000);
    };

    loadActions();
  }, []);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-destructive text-destructive-foreground';
      case 'medium': return 'bg-warning text-warning-foreground';
      case 'low': return 'bg-secondary text-secondary-foreground';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case 'call': return <Phone className="h-4 w-4" />;
      case 'email': return <MessageSquare className="h-4 w-4" />;
      case 'meeting': return <Calendar className="h-4 w-4" />;
      case 'follow-up': return <Target className="h-4 w-4" />;
      case 'demo': return <TrendingUp className="h-4 w-4" />;
      default: return <Zap className="h-4 w-4" />;
    }
  };

  const handleActionClick = (action: NextBestAction) => {
    setActiveAction(action);
  };

  const handleExecuteAction = (actionId: string) => {
    // In a real implementation, this would call an API to execute the action
    setActions(actions.map(action => 
      action.id === actionId 
        ? { ...action, priority: 'low', confidence: 0.3 } // Mark as completed
        : action
    ));
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            AI Next-Best-Action Suggester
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
                <Bot className="h-5 w-5" />
                AI Next-Best-Action Suggester
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                AI-predicted optimal next actions for maximum conversions
              </p>
            </div>
            <Badge variant="outline">
              <Zap className="h-3 w-3 mr-1" />
              AI-Powered
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {actions.length === 0 ? (
              <div className="text-center py-8">
                <Bot className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No recommended actions at this time</p>
                <p className="text-sm text-muted-foreground mt-1">AI is analyzing your pipeline</p>
              </div>
            ) : (
              actions.map(action => (
                <div 
                  key={action.id} 
                  className={`border rounded-lg p-4 hover:bg-muted/30 transition-colors cursor-pointer ${
                    activeAction?.id === action.id ? 'ring-2 ring-gold' : ''
                  }`}
                  onClick={() => handleActionClick(action)}
                >
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${
                        action.priority === 'high' ? 'bg-destructive/20' :
                        action.priority === 'medium' ? 'bg-warning/20' : 'bg-secondary/20'
                      }`}>
                        {getActionIcon(action.actionType)}
                      </div>
                      <div>
                        <h3 className="font-medium">{action.title}</h3>
                        <p className="text-sm text-muted-foreground">{action.leadName}</p>
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-sm text-muted-foreground">Estimated Value</p>
                      <p className="font-medium">{action.estimatedValue ? `$${action.estimatedValue.toLocaleString()}` : 'N/A'}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-muted-foreground">Confidence</p>
                      <p className="font-medium">{Math.round(action.confidence * 100)}%</p>
                    </div>
                    
                    <div className="flex justify-end gap-2">
                      <Badge className={getPriorityColor(action.priority)}>
                        {action.priority.toUpperCase()}
                      </Badge>
                      <Button 
                        size="sm" 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleExecuteAction(action.id);
                        }}
                      >
                        <Zap className="h-4 w-4 mr-2" />
                        Execute
                      </Button>
                    </div>
                  </div>
                  
                  <div className="mt-3 text-sm text-muted-foreground grid grid-cols-1 md:grid-cols-3 gap-2">
                    <div>{action.description}</div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      <span>Est. {action.estimatedTime}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      <span>Suggested: {action.suggestedTime}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* AI Insights */}
      {isFeatureEnabled('AI_ACTION_INSIGHTS') && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              AI Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="h-5 w-5 text-green-500" />
                  <h3 className="font-medium">Top Action Type</h3>
                </div>
                <p className="text-2xl font-bold text-green-600">Call</p>
                <p className="text-xs text-muted-foreground">68% conversion rate</p>
              </div>
              
              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-5 w-5 text-blue-500" />
                  <h3 className="font-medium">Best Time</h3>
                </div>
                <p className="text-2xl font-bold text-blue-600">10-11 AM</p>
                <p className="text-xs text-muted-foreground">23% higher response</p>
              </div>
              
              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-5 w-5 text-purple-500" />
                  <h3 className="font-medium">Success Rate</h3>
                </div>
                <p className="text-2xl font-bold text-purple-600">82%</p>
                <p className="text-xs text-muted-foreground">Following AI suggestions</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Details */}
      {activeAction && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Action Details: {activeAction.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium mb-2">Description</h3>
                  <p className="text-sm text-muted-foreground">{activeAction.description}</p>
                </div>
                <div>
                  <h3 className="font-medium mb-2">Lead Information</h3>
                  <div className="text-sm">
                    <p><span className="text-muted-foreground">Name:</span> {activeAction.leadName}</p>
                    <p><span className="text-muted-foreground">Priority:</span> <Badge className={getPriorityColor(activeAction.priority)}>{activeAction.priority}</Badge></p>
                    <p><span className="text-muted-foreground">Confidence:</span> {Math.round(activeAction.confidence * 100)}%</p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-1">Est. Value</h3>
                  <p className="text-xl font-bold">{activeAction.estimatedValue ? `$${activeAction.estimatedValue.toLocaleString()}` : 'N/A'}</p>
                </div>
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-1">Time Required</h3>
                  <p className="text-xl font-bold">{activeAction.estimatedTime}</p>
                </div>
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-1">Suggested Time</h3>
                  <p className="text-xl font-bold">{activeAction.suggestedTime}</p>
                </div>
              </div>
              
              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Prepare Message
                </Button>
                <Button>
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule Action
                </Button>
                <Button>
                  <Zap className="h-4 w-4 mr-2" />
                  Execute Now
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export { NextBestActionSuggester };