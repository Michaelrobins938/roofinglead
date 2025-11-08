'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Phone, 
  Clock, 
  Target, 
  Users, 
  Bot, 
  Zap, 
  Volume2, 
  VolumeX,
  Mic,
  MicOff,
  Video,
  Settings,
  Filter,
  Search,
  MessageSquare,
  Calendar,
  TrendingUp,
  Award,
  Star,
  Circle,
  Square,
  Flag
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface CallQueueEntry {
  id: string;
  name: string;
  company: string;
  priority: 'A+' | 'A' | 'B+' | 'B' | 'C' | 'cold';
  status: 'ready' | 'calling' | 'connected' | 'busy' | 'no-answer' | 'completed';
  contactMethod: 'phone' | 'sms' | 'email';
  phone: string;
  vertical: string;
  lastContact: string;
  nextAction?: string;
  aiConfidence: number; // 0-1
  aiSuggestion: string;
  estimatedValue?: number;
  tags: string[];
  timeInQueue: string; // in minutes
  callAttempts: number;
  doNotCall?: boolean;
  callBackTime?: string;
}

const CallQueueManagement = () => {
  const [queue, setQueue] = useState<CallQueueEntry[]>([
    {
      id: '1',
      name: 'John Smith',
      company: 'Tech Solutions Inc.',
      priority: 'A+',
      status: 'ready',
      contactMethod: 'phone',
      phone: '(555) 123-4567',
      vertical: 'Technology',
      lastContact: '2024-10-14T10:30:00Z',
      aiConfidence: 0.92,
      aiSuggestion: 'Lead showed strong interest in AI implementation. 89% chance to book demo if contacted between 9-11 AM with personalized tech stack reference.',
      estimatedValue: 28500,
      tags: ['hot-lead', 'decision-maker', 'ai-interested'],
      timeInQueue: '12',
      callAttempts: 1,
      callBackTime: '2024-10-15T10:00:00Z'
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      company: 'Marketing Pros LLC',
      priority: 'A',
      status: 'ready',
      contactMethod: 'phone',
      phone: '(555) 987-6543',
      vertical: 'Marketing',
      lastContact: '2024-10-13T14:20:00Z',
      aiConfidence: 0.85,
      aiSuggestion: 'Responded positively to email. Best time to call is 1-3 PM based on email engagement patterns.',
      estimatedValue: 19200,
      tags: ['responsive', 'b2b', 'email-engaged'],
      timeInQueue: '24',
      callAttempts: 0
    },
    {
      id: '3',
      name: 'Michael Brown',
      company: 'Retail Dynamics',
      priority: 'B+',
      status: 'no-answer',
      contactMethod: 'phone',
      phone: '(555) 456-7890',
      vertical: 'Retail',
      lastContact: '2024-10-12T16:45:00Z',
      aiConfidence: 0.72,
      aiSuggestion: 'Called twice with no answer. Schedule callback for tomorrow between 10-11 AM based on best practices for retail leads.',
      estimatedValue: 12500,
      tags: ['no-answer', 'callback-scheduled'],
      timeInQueue: '168',
      callAttempts: 2,
      callBackTime: '2024-10-16T10:30:00Z'
    },
    {
      id: '4',
      name: 'Jennifer Davis',
      company: 'Service Excellence Group',
      priority: 'B',
      status: 'ready',
      contactMethod: 'phone',
      phone: '(555) 321-0987',
      vertical: 'Service',
      lastContact: '2024-10-11T09:15:00Z',
      aiConfidence: 0.68,
      aiSuggestion: 'Cold contact likely to require multiple touches. Prepare value proposition around efficiency gains.',
      estimatedValue: 8700,
      tags: ['cold-prospect', 'efficiency-focused'],
      timeInQueue: '36',
      callAttempts: 0
    },
    {
      id: '5',
      name: 'Robert Wilson',
      company: 'Finance Innovators',
      priority: 'A+',
      status: 'calling',
      contactMethod: 'phone',
      phone: '(555) 654-3210',
      vertical: 'Finance',
      lastContact: '2024-10-10T15:30:00Z',
      aiConfidence: 0.95,
      aiSuggestion: 'High-value lead with urgent need. Current caller should prioritize closing conversation rather than extensive demo.',
      estimatedValue: 35600,
      tags: ['high-value', 'urgent-need', 'decision-maker'],
      timeInQueue: '2',
      callAttempts: 0
    }
  ]);
  
  const [filteredQueue, setFilteredQueue] = useState<CallQueueEntry[]>(queue);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [activeCall, setActiveCall] = useState<CallQueueEntry | null>(null);
  const [autoDialEnabled, setAutoDialEnabled] = useState(false);
  const [volume, setVolume] = useState(80);
  const [micMuted, setMicMuted] = useState(false);
  const [loading, setLoading] = useState(true);

  // Mock data initialization
  useEffect(() => {
    // Simulate loading data
    setTimeout(() => {
      setLoading(false);
    }, 800);
  }, []);

  // Filter the queue based on search and filters
  useEffect(() => {
    let result = [...queue];
    
    if (searchTerm) {
      result = result.filter(entry => 
        entry.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.phone.includes(searchTerm)
      );
    }
    
    if (filterPriority !== 'all') {
      result = result.filter(entry => entry.priority === filterPriority);
    }
    
    if (filterStatus !== 'all') {
      result = result.filter(entry => entry.status === filterStatus);
    }
    
    setFilteredQueue(result);
  }, [searchTerm, filterPriority, filterStatus, queue]);

  const handleStartCall = (entry: CallQueueEntry) => {
    setActiveCall(entry);
    // In a real app, this would initiate the actual call through an API
    setQueue(queue.map(item => 
      item.id === entry.id ? { ...item, status: 'calling' } : item
    ));
  };

  const handleEndCall = () => {
    if (activeCall) {
      setQueue(queue.map(item => 
        item.id === activeCall.id ? { ...item, status: 'completed' } : item
      ));
    }
    setActiveCall(null);
  };

  const handleSkipLead = (entryId: string) => {
    setQueue(queue.map(item => 
      item.id === entryId ? { ...item, status: 'ready' } : item
    ));
  };

  const handleCallBackLater = (entryId: string, time: string) => {
    setQueue(queue.map(item => 
      item.id === entryId ? { ...item, callBackTime: time, status: 'ready' } : item
    ));
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'A+': return 'bg-red-100 text-red-800 border-red-200';
      case 'A': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'B+': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'B': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'C': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'cold': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready': return 'bg-green-100 text-green-800';
      case 'calling': return 'bg-blue-100 text-blue-800';
      case 'connected': return 'bg-purple-100 text-purple-800';
      case 'busy': return 'bg-yellow-100 text-yellow-800';
      case 'no-answer': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getVerticalIcon = (vertical: string) => {
    switch (vertical.toLowerCase()) {
      case 'technology': return <Bot className="h-4 w-4" />;
      case 'marketing': return <Target className="h-4 w-4" />;
      case 'retail': return <ShoppingBag className="h-4 w-4" />;
      case 'finance': return <DollarSign className="h-4 w-4" />;
      case 'service': return <Users className="h-4 w-4" />;
      default: return <Building2 className="h-4 w-4" />;
    }
  };

  const formatTimeInQueue = (minutes: string) => {
    const mins = parseInt(minutes);
    if (mins < 60) return `${mins}m`;
    const hours = Math.floor(mins / 60);
    const remainingMins = mins % 60;
    return `${hours}h ${remainingMins}m`;
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            Call Queue Management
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
                <Phone className="h-5 w-5" />
                Enhanced Call Queue Management
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                AI-optimized queue with smart prioritization and real-time adjustments
              </p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant={autoDialEnabled ? 'default' : 'outline'}
                onClick={() => setAutoDialEnabled(!autoDialEnabled)}
              >
                <Zap className="h-4 w-4 mr-2" />
                Auto-Dial
              </Button>
              <Button>
                <Phone className="h-4 w-4 mr-2" />
                Start Power Hour
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Queue Controls */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search leads by name, company, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            
            <div className="flex gap-2">
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="all">All Priorities</option>
                <option value="A+">A+ Priority</option>
                <option value="A">A Priority</option>
                <option value="B+">B+ Priority</option>
                <option value="B">B Priority</option>
                <option value="C">C Priority</option>
                <option value="cold">Cold</option>
              </select>
              
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="all">All Status</option>
                <option value="ready">Ready</option>
                <option value="calling">Calling</option>
                <option value="connected">Connected</option>
                <option value="no-answer">No Answer</option>
                <option value="completed">Completed</option>
              </select>
              
              <Button variant="outline">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          {/* Queue Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-1">
                <Target className="h-4 w-4 text-blue-500" />
                <h3 className="font-medium text-sm">Total Leads</h3>
              </div>
              <p className="text-2xl font-bold text-blue-600">{queue.length}</p>
              <p className="text-xs text-muted-foreground">In queue</p>
            </div>
            
            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-1">
                <Phone className="h-4 w-4 text-green-500" />
                <h3 className="font-medium text-sm">Ready to Call</h3>
              </div>
              <p className="text-2xl font-bold text-green-600">
                {queue.filter(q => q.status === 'ready').length}
              </p>
              <p className="text-xs text-muted-foreground">Ready for outreach</p>
            </div>
            
            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-1">
                <Zap className="h-4 w-4 text-purple-500" />
                <h3 className="font-medium text-sm">A+ Leads</h3>
              </div>
              <p className="text-2xl font-bold text-purple-600">
                {queue.filter(q => q.priority === 'A+').length}
              </p>
              <p className="text-xs text-muted-foreground">High priority</p>
            </div>
            
            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="h-4 w-4 text-amber-500" />
                <h3 className="font-medium text-sm">Avg. Confidence</h3>
              </div>
              <p className="text-2xl font-bold text-amber-600">
                {Math.round(queue.reduce((sum, q) => sum + (q.aiConfidence || 0), 0) / queue.length * 100)}%
              </p>
              <p className="text-xs text-muted-foreground">AI prediction accuracy</p>
            </div>
          </div>
          
          {/* Queue List */}
          <div className="space-y-3">
            {filteredQueue.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <Phone className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No leads match your current filters</p>
                <p className="text-sm">Try adjusting your search or filter criteria</p>
              </div>
            ) : (
              filteredQueue.map(entry => (
                <div 
                  key={entry.id} 
                  className={`border rounded-lg p-4 hover:bg-muted/30 transition-colors ${
                    activeCall?.id === entry.id ? 'ring-2 ring-primary' : ''
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${
                        entry.priority === 'A+' ? 'bg-red-100' :
                        entry.priority === 'A' ? 'bg-orange-100' :
                        entry.priority === 'B+' ? 'bg-yellow-100' :
                        entry.priority === 'B' ? 'bg-blue-100' :
                        entry.priority === 'C' ? 'bg-indigo-100' : 'bg-gray-100'
                      }`}>
                        {getVerticalIcon(entry.vertical)}
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">{entry.name}</h3>
                          <Badge className={getPriorityColor(entry.priority)}>
                            {entry.priority}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {entry.vertical}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{entry.company}</p>
                      </div>
                    </div>
                    
                    <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Phone</p>
                        <p className="font-medium">{entry.phone}</p>
                      </div>
                      
                      <div>
                        <p className="text-muted-foreground">Time in Queue</p>
                        <p className="font-medium">{formatTimeInQueue(entry.timeInQueue)}</p>
                      </div>
                      
                      <div>
                        <p className="text-muted-foreground">Value</p>
                        <p className="font-medium">
                          {entry.estimatedValue ? `$${entry.estimatedValue.toLocaleString()}` : 'N/A'}
                        </p>
                      </div>
                      
                      <div>
                        <p className="text-muted-foreground">Confidence</p>
                        <p className="font-medium">{Math.round(entry.aiConfidence * 100)}%</p>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {entry.status !== 'calling' && entry.status !== 'connected' && (
                        <Button 
                          size="sm"
                          onClick={() => handleStartCall(entry)}
                        >
                          <Phone className="h-4 w-4 mr-2" />
                          Call Now
                        </Button>
                      )}
                      
                      {entry.status === 'calling' && (
                        <Button 
                          size="sm" 
                          variant="destructive"
                          onClick={handleEndCall}
                        >
                          <Phone className="h-4 w-4 mr-2" />
                          End Call
                        </Button>
                      )}
                      
                      <Button 
                        size="sm" 
                        variant="outline"
                      >
                        <MessageSquare className="h-4 w-4 mr-2" />
                        SMS
                      </Button>
                      
                      <Button 
                        size="sm" 
                        variant="outline"
                      >
                        <Calendar className="h-4 w-4 mr-2" />
                        Schedule
                      </Button>
                    </div>
                  </div>
                  
                  {/* AI Suggestion */}
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-start gap-2">
                      <Bot className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-medium text-sm text-blue-800 flex items-center gap-2">
                          AI Suggestion
                          <Badge variant="outline" className="text-xs">
                            {Math.round(entry.aiConfidence * 100)}% confidence
                          </Badge>
                        </h4>
                        <p className="text-sm mt-1">{entry.aiSuggestion}</p>
                        
                        {entry.callBackTime && (
                          <p className="text-xs text-blue-600 mt-2 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Callback scheduled for {new Date(entry.callBackTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Lead Tags */}
                  <div className="flex flex-wrap gap-1 mt-3">
                    {entry.tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* AI-Powered Queue Optimization */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            AI Queue Optimization
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Intelligent recommendations for queue management and calling strategies
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2 flex items-center gap-2">
                <Target className="h-4 w-4" />
                Optimal Calling Times
              </h3>
              <ul className="space-y-2 text-sm">
                <li className="flex justify-between">
                  <span>Technology</span>
                  <span className="font-medium">10-11 AM</span>
                </li>
                <li className="flex justify-between">
                  <span>Marketing</span>
                  <span className="font-medium">2-4 PM</span>
                </li>
                <li className="flex justify-between">
                  <span>Retail</span>
                  <span className="font-medium">9-10 AM</span>
                </li>
              </ul>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2 flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Priority Adjustments
              </h3>
              <ul className="space-y-2 text-sm">
                <li className="flex justify-between">
                  <span>Tech Solutions Inc.</span>
                  <Badge variant="outline">A+ → A</Badge>
                </li>
                <li className="flex justify-between">
                  <span>Marketing Pros LLC</span>
                  <Badge variant="outline">A → A+</Badge>
                </li>
                <li className="flex justify-between">
                  <span>Retail Dynamics</span>
                  <Badge variant="outline">B+ → B</Badge>
                </li>
              </ul>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Conversion Predictions
              </h3>
              <ul className="space-y-2 text-sm">
                <li className="flex justify-between">
                  <span>John Smith</span>
                  <span className="font-medium text-green-600">89%</span>
                </li>
                <li className="flex justify-between">
                  <span>Sarah Johnson</span>
                  <span className="font-medium text-green-600">76%</span>
                </li>
                <li className="flex justify-between">
                  <span>Michael Brown</span>
                  <span className="font-medium text-yellow-600">45%</span>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Call Controls Panel */}
      {activeCall && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Phone className="h-5 w-5 text-green-500 animate-pulse" />
                Calling {activeCall.name}
              </div>
              <Badge variant="outline">{activeCall.company}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap justify-between items-center gap-4">
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Volume2 className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => setMicMuted(!micMuted)}>
                  {micMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Button variant="outline" size="sm">
                  <MessageSquare className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm">
                  <Calendar className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="text-sm text-muted-foreground">
                Connected for 2:34
              </div>
              
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Square className="h-4 w-4" />
                  Skip
                </Button>
                <Button variant="outline" size="sm">
                  <Flag className="h-4 w-4 mr-2" />
                  Mark as Busy
                </Button>
                <Button size="sm" onClick={handleEndCall}>
                  <Phone className="h-4 w-4 mr-2 rotate-135" />
                  End Call
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export { CallQueueManagement };