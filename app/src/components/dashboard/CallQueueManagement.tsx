'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
  Pause,
  Play,
  SkipForward,
  Flag,
  Circle,
  Square,
  Heart,
  Star,
  SquareStack
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface CallQueueEntry {
  id: string;
  name: string;
  company: string;
  phone: string;
  priority: 'A+' | 'A' | 'B+' | 'B' | 'C' | 'cold';
  status: 'ready' | 'calling' | 'connected' | 'busy' | 'no-answer' | 'completed' | 'callback-scheduled';
  contactMethod: 'phone' | 'sms' | 'email';
  vertical: string;
  lastContact: string;
  nextAction?: string;
  aiConfidence: number; // 0-1
  aiSuggestion: string;
  estimatedValue?: number;
  tags: string[];
  timeInQueue: number; // in minutes
  callAttempts: number;
  doNotCall?: boolean;
  callBackTime?: string;
  timezone: string;
  bestTimeToCall?: string;
}

interface CallMetrics {
  totalCalls: number;
  totalConnects: number;
  totalDemos: number;
  connectRate: number;
  conversionRate: number;
  avgCallDuration: number;
  activeCallers: number;
}

const CallQueueManagement = () => {
  const [queue, setQueue] = useState<CallQueueEntry[]>([
    {
      id: '1',
      name: 'John Smith',
      company: 'Tech Solutions Inc.',
      phone: '(555) 123-4567',
      priority: 'A+',
      status: 'ready',
      contactMethod: 'phone',
      vertical: 'Technology',
      lastContact: '2024-10-15T10:30:00Z',
      aiConfidence: 0.92,
      aiSuggestion: 'Lead showed strong interest in AI implementation. 89% chance to book demo if contacted with personalized tech stack reference.',
      estimatedValue: 28500,
      tags: ['hot-lead', 'decision-maker', 'ai-interested'],
      timeInQueue: 12,
      callAttempts: 1,
      timeZone: 'America/Chicago',
      bestTimeToCall: '10:00-11:00'
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      company: 'Marketing Pros LLC',
      phone: '(555) 987-6543',
      priority: 'A',
      status: 'ready',
      contactMethod: 'phone',
      vertical: 'Marketing',
      lastContact: '2024-10-14T14:20:00Z',
      aiConfidence: 0.85,
      aiSuggestion: 'Responded positively to email. Best time to call is 1-3 PM based on email engagement patterns.',
      estimatedValue: 19200,
      tags: ['responsive', 'b2b', 'email-engaged'],
      timeInQueue: 24,
      callAttempts: 0,
      timeZone: 'America/New_York',
      bestTimeToCall: '14:00-15:00'
    },
    {
      id: '3',
      name: 'Michael Brown',
      company: 'Retail Dynamics',
      phone: '(555) 456-7890',
      priority: 'B+',
      status: 'no-answer',
      contactMethod: 'phone',
      vertical: 'Retail',
      lastContact: '2024-10-13T16:45:00Z',
      aiConfidence: 0.72,
      aiSuggestion: 'Called twice with no answer. Schedule callback for tomorrow between 10-11 AM based on best practices for retail leads.',
      estimatedValue: 12500,
      tags: ['no-answer', 'callback-scheduled'],
      timeInQueue: 168,
      callAttempts: 2,
      callBackTime: '2024-10-17T10:00:00Z',
      timeZone: 'America/Los_Angeles',
      bestTimeToCall: '10:00-11:00'
    },
    {
      id: '4',
      name: 'Jennifer Davis',
      company: 'Service Excellence Group',
      phone: '(555) 321-0987',
      priority: 'B',
      status: 'ready',
      contactMethod: 'phone',
      vertical: 'Service',
      lastContact: '2024-10-12T09:15:00Z',
      aiConfidence: 0.68,
      aiSuggestion: 'Cold contact likely to require multiple touches. Prepare value proposition around efficiency gains.',
      estimatedValue: 8700,
      tags: ['cold-prospect', 'efficiency-focused'],
      timeInQueue: 36,
      callAttempts: 0,
      timeZone: 'America/Chicago',
      bestTimeToCall: '09:00-10:00'
    },
    {
      id: '5',
      name: 'Robert Wilson',
      company: 'Finance Innovators',
      priority: 'A+',
      status: 'ready',
      contactMethod: 'phone',
      phone: '(555) 654-3210',
      vertical: 'Finance',
      lastContact: '2024-10-11T15:30:00Z',
      aiConfidence: 0.95,
      aiSuggestion: 'High-value lead with urgent need. Prepare value prop focused on ROI and implementation speed.',
      estimatedValue: 35600,
      tags: ['high-value', 'urgent-need', 'decision-maker'],
      timeInQueue: 2,
      callAttempts: 0,
      timeZone: 'America/New_York',
      bestTimeToCall: '09:30-10:30'
    }
  ]);
  
  const [filteredQueue, setFilteredQueue] = useState<CallQueueEntry[]>(queue);
  const [activeCall, setActiveCall] = useState<CallQueueEntry | null>(null);
  const [callMetrics, setCallMetrics] = useState<CallMetrics>({
    totalCalls: 0,
    totalConnects: 0,
    totalDemos: 0,
    connectRate: 0,
    conversionRate: 0,
    avgCallDuration: 0,
    activeCallers: 2
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterVertical, setFilterVertical] = useState<string>('all');
  const [autoDialEnabled, setAutoDialEnabled] = useState(false);
  const [volume, setVolume] = useState(80);
  const [micMuted, setMicMuted] = useState(false);
  const [loading, setLoading] = useState(true);

  // Simulate data loading
  useEffect(() => {
    setTimeout(() => {
      // Calculate metrics from queue data
      setCallMetrics({
        totalCalls: queue.filter(q => q.status === 'completed').length,
        totalConnects: queue.filter(q => q.status === 'connected').length,
        totalDemos: queue.filter(q => q.tags.includes('demo')).length,
        connectRate: queue.length > 0 ? (queue.filter(q => q.status === 'connected').length / queue.length) * 100 : 0,
        conversionRate: 0, // Placeholder
        avgCallDuration: 0, // Placeholder
        activeCallers: 2
      });
      setLoading(false);
    }, 600);
  }, []);

  // Filter queue based on search and filters
  useEffect(() => {
    let result = [...queue];
    
    // Apply search filter
    if (searchTerm) {
      result = result.filter(entry => 
        entry.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.phone.includes(searchTerm)
      );
    }
    
    // Apply priority filter
    if (filterPriority !== 'all') {
      result = result.filter(entry => entry.priority === filterPriority);
    }
    
    // Apply vertical filter
    if (filterVertical !== 'all') {
      result = result.filter(entry => entry.vertical.toLowerCase() === filterVertical.toLowerCase());
    }
    
    setFilteredQueue(result);
  }, [searchTerm, filterPriority, filterVertical, queue]);

  const handleStartCall = (entry: CallQueueEntry) => {
    setActiveCall(entry);
    // Update entry status to calling
    setQueue(queue.map(item => 
      item.id === entry.id ? { ...item, status: 'calling' } : item
    ));
  };

  const handleEndCall = () => {
    if (activeCall) {
      // Update call status to completed
      setQueue(queue.map(item => 
        item.id === activeCall.id ? { ...item, status: 'completed' } : item
      ));
      
      // Update metrics
      setCallMetrics(prev => ({
        ...prev,
        totalCalls: prev.totalCalls + 1,
        totalConnects: activeCall.status === 'connected' ? prev.totalConnects + 1 : prev.totalConnects
      }));
    }
    setActiveCall(null);
  };

  const handleSkipLead = (entryId: string) => {
    setQueue(queue.map(item => 
      item.id === entryId ? { ...item, status: 'ready' } : item
    )); // Move to back of queue
  };

  const handleScheduleCallback = (entryId: string, time: string) => {
    setQueue(queue.map(item => 
      item.id === entryId ? { ...item, callBackTime: time, status: 'callback-scheduled' } : item
    ));
  };

  const handleMarkAsBusy = (entryId: string) => {
    setQueue(queue.map(item => 
      item.id === entryId ? { ...item, status: 'busy' } : item
    ));
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'A+': return 'bg-red-100 text-red-800';
      case 'A': return 'bg-orange-100 text-orange-800';
      case 'B+': return 'bg-yellow-100 text-yellow-800';
      case 'B': return 'bg-blue-100 text-blue-800';
      case 'C': return 'bg-indigo-100 text-indigo-800';
      case 'cold': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready': return 'bg-green-100 text-green-800';
      case 'calling': return 'bg-yellow-100 text-yellow-800';
      case 'connected': return 'bg-blue-100 text-blue-800';
      case 'busy': return 'bg-red-100 text-red-800';
      case 'no-answer': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-emerald-100 text-emerald-800';
      case 'callback-scheduled': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getVerticalIcon = (vertical: string) => {
    switch (vertical.toLowerCase()) {
      case 'technology': return <Bot className="h-4 w-4" />;
      case 'marketing': return <Target className="h-4 w-4" />;
      case 'retail': return <ShoppingCart className="h-4 w-4" />;
      case 'finance': return <DollarSign className="h-4 w-4" />;
      case 'service': return <Users className="h-4 w-4" />;
      default: return <Building2 className="h-4 w-4" />;
    }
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
                {autoDialEnabled ? <Pause className="h-4 w-4 mr-2" /> : <Play className="h-4 w-4 mr-2" />}
                {autoDialEnabled ? 'Pause Auto-Dial' : 'Start Auto-Dial'}
              </Button>
              <Button>
                <Zap className="h-4 w-4 mr-2" />
                Start Power Hour
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Call Controls */}
          <div className="flex flex-wrap gap-4 mb-6 p-4 border rounded-lg bg-muted">
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline">
                <Volume2 className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium">Vol:</span>
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(e) => setVolume(parseInt(e.target.value))}
                className="w-24"
              />
              <span className="text-sm">{volume}%</span>
            </div>
            
            <div className="flex items-center gap-2">
              <Button 
                size="sm" 
                variant={micMuted ? 'default' : 'outline'}
                onClick={() => setMicMuted(!micMuted)}
              >
                {micMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
              <span className="text-sm">Microphone</span>
            </div>
            
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline">
                <Video className="h-4 w-4" />
              </Button>
              <span className="text-sm">Video</span>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Active Callers:</span>
              <span className="text-sm font-bold">{callMetrics.activeCallers}</span>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search leads by name, company, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
            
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
              value={filterVertical}
              onChange={(e) => setFilterVertical(e.target.value)}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="all">All Verticals</option>
              <option value="technology">Technology</option>
              <option value="marketing">Marketing</option>
              <option value="retail">Retail</option>
              <option value="finance">Finance</option>
              <option value="service">Service</option>
            </select>
          </div>

          {/* Queue Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium text-sm text-muted-foreground">Total Leads</h3>
              <p className="text-2xl font-bold text-primary">{queue.length}</p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-medium text-sm text-muted-foreground">Connects Today</h3>
              <p className="text-2xl font-bold text-green-600">{callMetrics.totalConnects}</p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-medium text-sm text-muted-foreground">A+ Leads</h3>
              <p className="text-2xl font-bold text-red-600">
                {queue.filter(q => q.priority === 'A+').length}
              </p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-medium text-sm text-muted-foreground">Avg. Connect Rate</h3>
              <p className="text-2xl font-bold text-blue-600">{callMetrics.connectRate.toFixed(1)}%</p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-medium text-sm text-muted-foreground">Time in Queue</h3>
              <p className="text-2xl font-bold text-purple-600">
                {Math.round(queue.reduce((sum, q) => sum + q.timeInQueue, 0) / Math.max(1, queue.length))}m avg
              </p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-medium text-sm text-muted-foreground">AI Confidence</h3>
              <p className="text-2xl font-bold text-amber-600">
                {Math.round(queue.reduce((sum, q) => sum + q.aiConfidence, 0) / Math.max(1, queue.length) * 100)}% avg
              </p>
            </div>
          </div>

          {/* Call Queue */}
          <div className="space-y-3">
            {filteredQueue.map(entry => (
              <div 
                key={entry.id} 
                className={`border rounded-lg p-4 transition-all ${
                  activeCall?.id === entry.id ? 'ring-2 ring-primary bg-primary/5' : 'hover:bg-muted/30'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-surface-2">
                      {getVerticalIcon(entry.vertical)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <h3 className="font-medium">{entry.name}</h3>
                        <div className="flex flex-wrap gap-2">
                          <Badge className={getPriorityColor(entry.priority)}>
                            {entry.priority}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {entry.vertical}
                          </Badge>
                          <Badge className={getStatusColor(entry.status)}>
                            {entry.status.replace('-', ' ')}
                          </Badge>
                        </div>
                      </div>
                      
                      <p className="text-sm text-muted-foreground">{entry.company}</p>
                      <p className="text-sm">{entry.phone}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Time in Queue</p>
                      <p>{entry.timeInQueue}m</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">AI Confidence</p>
                      <p>{Math.round(entry.aiConfidence * 100)}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Value</p>
                      <p>{entry.estimatedValue ? `$${entry.estimatedValue.toLocaleString()}` : 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Best Time</p>
                      <p>{entry.bestTimeToCall || 'N/A'}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 justify-end">
                    {entry.status !== 'calling' && entry.status !== 'connected' && (
                      <Button 
                        size="sm"
                        onClick={() => handleStartCall(entry)}
                        variant={activeCall?.id === entry.id ? 'default' : 'outline'}
                      >
                        <Phone className="h-4 w-4 mr-2" />
                        Call Now
                      </Button>
                    )}
                    
                    {entry.status === 'no-answer' && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleScheduleCallback(entry.id, '2024-10-16T10:00:00Z')}
                      >
                        <Calendar className="h-4 w-4 mr-2" />
                        Schedule Callback
                      </Button>
                    )}
                    
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleSkipLead(entry.id)}
                    >
                      <SkipForward className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                {/* AI Suggestion */}
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-start gap-2">
                    <Bot className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-sm text-blue-800">AI Suggestion</h4>
                        <Badge variant="outline" className="text-xs">
                          {Math.round(entry.aiConfidence * 100)}% confidence
                        </Badge>
                      </div>
                      <p className="text-sm">{entry.aiSuggestion}</p>
                    </div>
                  </div>
                </div>
                
                {/* Tags */}
                <div className="flex flex-wrap gap-1 mt-3">
                  {entry.tags.map(tag => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
            
            {filteredQueue.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Phone className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No leads match your current filters</p>
                <p className="text-sm">Try adjusting your search or filter criteria</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Call Controls Panel */}
      {activeCall && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5 text-green-500 animate-pulse" />
                Calling {activeCall.name}
              </CardTitle>
              <Badge variant="outline">{activeCall.company}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap justify-between items-center gap-4">
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Volume2 className="h-4 w-4" />
                </Button>
                <Button variant={micMuted ? "default" : "outline"} size="sm" onClick={() => setMicMuted(!micMuted)}>
                  {micMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Button variant="outline" size="sm">
                  <MessageSquare className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm">
                  <Calendar className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Square className="h-4 w-4" />
                  Skip Lead
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleMarkAsBusy(activeCall.id)}>
                  <Flag className="h-4 w-4 mr-2" />
                  Mark Busy
                </Button>
                <Button size="sm" onClick={handleEndCall} variant="destructive">
                  <Phone className="h-4 w-4 mr-2 rotate-135" />
                  End Call
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Insights for Calling */}
      {isFeatureEnabled('AI_CALLING_INSIGHTS') && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              AI Calling Insights
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Intelligence behind optimal time windows and call sequences
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Best Calling Times
                </h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex justify-between">
                    <span>Technology</span>
                    <span className="font-medium">9-11 AM</span>
                  </li>
                  <li className="flex justify-between">
                    <span>Marketing</span>
                    <span className="font-medium">1-3 PM</span>
                  </li>
                  <li className="flex justify-between">
                    <span>Retail</span>
                    <span className="font-medium">10-12 PM</span>
                  </li>
                </ul>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Connect Rate Optimization
                </h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex justify-between">
                    <span>Day of Week</span>
                    <span className="font-medium">Tuesday, Thursday</span>
                  </li>
                  <li className="flex justify-between">
                    <span>Call Duration</span>
                    <span className="font-medium">18-22 min</span>
                  </li>
                  <li className="flex justify-between">
                    <span>Follow-up Timing</span>
                    <span className="font-medium">12-24h</span>
                  </li>
                </ul>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  Conversion Tips
                </h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Lead with ROI metrics</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Reference similar clients</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Offer free trial/demo</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export { CallQueueManagement };