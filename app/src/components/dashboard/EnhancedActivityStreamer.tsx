'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Activity, 
  Bot, 
  Phone, 
  Mail, 
  MessageSquare, 
  Calendar,
  Users,
  Target,
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  Filter,
  Search,
  Sparkles,
  MessageCircle,
  Smartphone,
  Globe,
  Award,
  BarChart3
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface ActivityEvent {
  id: string;
  type: 'call' | 'demo' | 'deal' | 'email' | 'sms' | 'meeting' | 'task' | 'note' | 'pipeline-update';
  title: string;
  description: string;
  timestamp: string;
  status: 'success' | 'failed' | 'in-progress' | 'scheduled' | 'missed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  source: string;
  relatedTo: string; // Lead, Deal, Account ID
  aiInsight?: string;
  confidence?: number; // 0-1
  nextAction?: string;
  nextActionTime?: string;
  user: string;
  duration?: number; // in minutes
  outcome?: string;
  tags: string[];
}

const EnhancedActivityStreamer = () => {
  const [activities, setActivities] = useState<ActivityEvent[]>([
    {
      id: '1',
      type: 'call',
      title: 'Connected with John Smith',
      description: 'Discussed AI voice agent implementation with decision maker',
      timestamp: '2024-10-15T10:30:00Z',
      status: 'success',
      priority: 'high',
      source: 'Direct dial',
      relatedTo: 'lead-1',
      aiInsight: 'Lead showed strong interest in enterprise features. 89% chance to move to demo stage based on engagement patterns.',
      confidence: 0.89,
      nextAction: 'Send demo invitation',
      nextActionTime: '2024-10-15T14:00:00Z',
      user: 'Demo Setter',
      duration: 18,
      tags: ['hot-lead', 'decision-maker', 'ai-interest']
    },
    {
      id: '2',
      type: 'demo',
      title: 'Demo scheduled with Marketing Pros',
      description: 'Tech Solutions Inc. scheduled for tomorrow at 2 PM EST',
      timestamp: '2024-10-15T09:45:00Z',
      status: 'scheduled',
      priority: 'medium',
      source: 'Email response',
      relatedTo: 'lead-2',
      aiInsight: 'Best time based on email engagement patterns. Prepare use case specific to marketing agencies.',
      confidence: 0.82,
      nextAction: 'Prepare demo materials',
      nextActionTime: '2024-10-15T12:00:00Z',
      user: 'Demo Setter',
      tags: ['b2b', 'marketing-focused', 'demo-scheduled']
    },
    {
      id: '3',
      type: 'email',
      title: 'Follow-up email sent',
      description: 'Sent case study to Retail Dynamics regarding ROI metrics',
      timestamp: '2024-10-15T08:15:00Z',
      status: 'success',
      priority: 'medium',
      source: 'Automated sequence',
      relatedTo: 'lead-3',
      aiInsight: 'Email opened after 4 minutes and link clicked. High engagement indicator, prioritize follow-up call.',
      confidence: 0.76,
      nextAction: 'Call back within 1 hour',
      nextActionTime: '2024-10-15T09:15:00Z',
      user: 'AI Assistant',
      tags: ['engaged-lead', 'roi-focused', 'follow-up-needed']
    },
    {
      id: '4',
      type: 'deal',
      title: 'New deal created',
      description: 'Innovate Co. deal created with $32,500 value',
      timestamp: '2024-10-14T16:20:00Z',
      status: 'success',
      priority: 'high',
      source: 'Demo completed',
      relatedTo: 'deal-1',
      aiInsight: 'Standard close rate for this vertical is 78%. Keep engagement high with weekly check-ins.',
      confidence: 0.78,
      nextAction: 'Schedule implementation call',
      nextActionTime: '2024-10-17T10:00:00Z',
      user: 'Closer 1',
      tags: ['new-deal', 'high-value', 'implementation-phase']
    },
    {
      id: '5',
      type: 'pipeline-update',
      title: 'Lead moved to qualified',
      description: 'Tech Solutions Inc. moved from contacted to qualified stage',
      timestamp: '2024-10-14T14:30:00Z',
      status: 'success',
      priority: 'medium',
      source: 'Manual update',
      relatedTo: 'lead-1',
      aiInsight: 'Typical time to demo from qualified stage is 3.2 days in this vertical. Schedule demo within 72 hours for optimal conversion.',
      confidence: 0.85,
      nextAction: 'Book demo within 72h',
      nextActionTime: '2024-10-17T15:00:00Z',
      user: 'Demo Setter',
      tags: ['qualified-lead', 'timing-optimized', 'demo-target']
    },
    {
      id: '6',
      type: 'meeting',
      title: 'Missed meeting with Service Excellence',
      description: 'Client did not attend scheduled strategy meeting',
      timestamp: '2024-10-14T11:00:00Z',
      status: 'missed',
      priority: 'high',
      source: 'Calendar',
      relatedTo: 'lead-4',
      aiInsight: '73% of missed meetings rescheduled within 48 hours if contacted same day. Send personalized apology + reschedule option.',
      confidence: 0.73,
      nextAction: 'Call to reschedule',
      nextActionTime: '2024-10-14T13:00:00Z',
      user: 'Account Manager',
      tags: ['missed-meeting', 'follow-up-critical', 'reschedule-needed']
    }
  ]);
  
  const [filteredActivities, setFilteredActivities] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterByType, setFilterByType] = useState<string>('all');
  const [filterByPriority, setFilterByPriority] = useState<string>('all');
  const [showAiInsights, setShowAiInsights] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Filter activities based on search and filters
  useEffect(() => {
    let result = [...activities];

    // Apply search filter
    if (searchTerm) {
      result = result.filter(activity => 
        activity.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.user.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply type filter
    if (filterByType !== 'all') {
      result = result.filter(activity => activity.type === filterByType);
    }

    // Apply priority filter
    if (filterByPriority !== 'all') {
      result = result.filter(activity => activity.priority === filterByPriority);
    }

    setFilteredActivities(result);
  }, [activities, searchTerm, filterByType, filterByPriority]);

  // Auto-refresh simulation
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      // Simulate receiving new activities
      const newActivityTypes: ActivityEvent['type'][] = ['call', 'email', 'demo', 'meeting', 'deal', 'pipeline-update'];
      const randomType = newActivityTypes[Math.floor(Math.random() * newActivityTypes.length)];
      
      const newActivity: ActivityEvent = {
        id: `act-${Date.now()}`,
        type: randomType,
        title: `New ${randomType} activity`,
        description: `Automated ${randomType} activity for testing purposes`,
        timestamp: new Date().toISOString(),
        status: 'success',
        priority: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as any,
        source: 'System',
        relatedTo: `item-${Math.floor(Math.random() * 100)}`,
        aiInsight: 'AI insight generated automatically based on activity pattern',
        confidence: Math.random() * 0.5 + 0.5, // 0.5-1.0
        user: 'System',
        tags: ['automated']
      };

      setActivities(prev => [newActivity, ...prev.slice(0, 9)]); // Keep only 10 most recent
      setLastUpdated(new Date());
    }, 5000); // Refresh every 5 seconds

    return () => clearInterval(interval);
  }, [autoRefresh]);

  // Mock initialization
  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
      setLastUpdated(new Date());
    }, 600);
  }, []);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'call': return <Phone className="h-4 w-4" />;
      case 'demo': return <Calendar className="h-4 w-4" />;
      case 'meeting': return <Users className="h-4 w-4" />;
      case 'email': return <Mail className="h-4 w-4" />;
      case 'sms': return <MessageSquare className="h-4 w-4" />;
      case 'deal': return <DollarSign className="h-4 w-4" />;
      case 'pipeline-update': return <TrendingUp className="h-4 w-4" />;
      case 'task': return <CheckCircle className="h-4 w-4" />;
      case 'note': return <FileText className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'call': return 'text-blue-500 bg-blue-100';
      case 'demo': return 'text-purple-500 bg-purple-100';
      case 'meeting': return 'text-green-500 bg-green-100';
      case 'email': return 'text-yellow-500 bg-yellow-100';
      case 'sms': return 'text-indigo-500 bg-indigo-100';
      case 'deal': return 'text-emerald-500 bg-emerald-100';
      case 'pipeline-update': return 'text-orange-500 bg-orange-100';
      case 'task': return 'text-cyan-500 bg-cyan-100';
      case 'note': return 'text-gray-500 bg-gray-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'missed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
    if (diffInSeconds < 3600) {
      const diffInMinutes = Math.floor(diffInSeconds / 60);
      return `${diffInMinutes}m ago`;
    }
    if (diffInSeconds < 86400) {
      const diffInHours = Math.floor(diffInSeconds / 3600);
      return `${diffInHours}h ago`;
    }
    
    const diffInDays = Math.floor(diffInSeconds / 86400);
    return `${diffInDays}d ago`;
  };

  const handleRefresh = () => {
    // Trigger manual refresh by fetching data again
    console.log('Refreshing activity data...');
    // In a real implementation, this would call the API to fetch latest data
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Enhanced Activity Streamer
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
                <Activity className="h-5 w-5" />
                Enhanced Activity Streamer
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Real-time updates with AI-powered insights and recommendations
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setAutoRefresh(!autoRefresh)}
              >
                <Activity className={`h-4 w-4 mr-2 ${autoRefresh ? 'animate-pulse' : ''}`} />
                {autoRefresh ? 'Auto Refresh On' : 'Auto Refresh Off'}
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowAiInsights(!showAiInsights)}
              >
                {showAiInsights ? <Eye className="h-4 w-4 mr-2" /> : <EyeOff className="h-4 w-4 mr-2" />}
                {showAiInsights ? 'Hide AI Insights' : 'Show AI Insights'}
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleRefresh}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search activities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            
            <select
              value={filterByType}
              onChange={(e) => setFilterByType(e.target.value)}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="all">All Types</option>
              <option value="call">Calls</option>
              <option value="demo">Demos</option>
              <option value="email">Emails</option>
              <option value="meeting">Meetings</option>
              <option value="deal">Deals</option>
              <option value="pipeline-update">Pipeline</option>
            </select>
            
            <select
              value={filterByPriority}
              onChange={(e) => setFilterByPriority(e.target.value)}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="all">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Activity List */}
          <div className="space-y-4">
            {filteredActivities.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No activities match your filters</p>
                <p className="text-sm">Try adjusting your search or filter criteria</p>
              </div>
            ) : (
              filteredActivities.map(activity => (
                <div 
                  key={activity.id} 
                  className="border rounded-lg p-4 hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-2 rounded-full ${getActivityColor(activity.type).split(' ')[0]} ${getActivityColor(activity.type).split(' ')[1]}`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div>
                          <h3 className="font-medium">{activity.title}</h3>
                          <p className="text-sm text-muted-foreground">{activity.description}</p>
                        </div>
                        
                        <div className="flex flex-wrap gap-2">
                          <Badge className={getStatusColor(activity.status)}>
                            {activity.status.replace('-', ' ')}
                          </Badge>
                          <Badge className={getPriorityColor(activity.priority)}>
                            {activity.priority}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {formatTimeAgo(activity.timestamp)}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <User className="h-4 w-4" />
                          <span>{activity.user}</span>
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <Target className="h-4 w-4" />
                          <span>{activity.relatedTo}</span>
                        </div>
                        
                        {activity.duration && (
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>{activity.duration}m</span>
                          </div>
                        )}
                        
                        {activity.outcome && (
                          <div className="flex items-center gap-1">
                            <CheckCircle className="h-4 w-4" />
                            <span>{activity.outcome}</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Tags */}
                      <div className="flex flex-wrap gap-1 mt-3">
                        {activity.tags.slice(0, 3).map(tag => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {activity.tags.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{activity.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                      
                      {/* AI Insight */}
                      {showAiInsights && activity.aiInsight && (
                        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                          <div className="flex items-start gap-2">
                            <Bot className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium text-sm text-blue-800">AI Insight</h4>
                                <Badge variant="outline" className="text-xs">
                                  {activity.confidence ? `${Math.round(activity.confidence * 100)}% confidence` : 'N/A'}
                                </Badge>
                              </div>
                              <p className="text-sm">{activity.aiInsight}</p>
                              
                              {activity.nextAction && (
                                <div className="mt-2 pt-2 border-t border-blue-200">
                                  <div className="flex items-center gap-2">
                                    <Target className="h-4 w-4 text-blue-500" />
                                    <span className="text-xs font-medium text-blue-700">NEXT ACTION:</span>
                                    <span className="text-sm">{activity.nextAction}</span>
                                  </div>
                                  {activity.nextActionTime && (
                                    <p className="text-xs text-blue-600 mt-1">
                                      Recommended: {new Date(activity.nextActionTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* AI-Powered Insights Summary */}
      {isFeatureEnabled('AI_ACTIVITY_INSIGHTS') && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              AI Activity Insights
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Intelligent analysis of activities with recommendations
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  Best Conversion Time
                </h3>
                <p className="text-2xl font-bold text-green-600">10:00-11:00 AM</p>
                <p className="text-xs text-muted-foreground mt-1">Based on activity data</p>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Target className="h-4 w-4 text-blue-500" />
                  Optimal Channel
                </h3>
                <p className="text-2xl font-bold text-blue-600">Direct Call</p>
                <p className="text-xs text-muted-foreground mt-1">For qualified leads</p>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  Anomaly Detected
                </h3>
                <p className="text-2xl font-bold text-amber-600">Medium</p>
                <p className="text-xs text-muted-foreground mt-1">Unusual activity pattern</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Activity Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Activity Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            <div className="border rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-primary">{activities.length}</p>
              <p className="text-xs text-muted-foreground">Total Activities</p>
            </div>
            
            <div className="border rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-green-600">
                {activities.filter(a => a.status === 'success').length}
              </p>
              <p className="text-xs text-muted-foreground">Successful</p>
            </div>
            
            <div className="border rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-purple-600">
                {activities.filter(a => a.priority === 'high' || a.priority === 'urgent').length}
              </p>
              <p className="text-xs text-muted-foreground">High Priority</p>
            </div>
            
            <div className="border rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-yellow-600">
                {activities.filter(a => a.type === 'call').length}
              </p>
              <p className="text-xs text-muted-foreground">Calls</p>
            </div>
            
            <div className="border rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-blue-600">
                {activities.filter(a => a.type === 'demo').length}
              </p>
              <p className="text-xs text-muted-foreground">Demos</p>
            </div>
            
            <div className="border rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-amber-600">
                {activities.filter(a => a.aiInsight).length}
              </p>
              <p className="text-xs text-muted-foreground">AI Insights</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { EnhancedActivityStreamer };