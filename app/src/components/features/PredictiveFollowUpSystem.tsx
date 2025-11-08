'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Target,
  Clock,
  Calendar,
  MessageSquare,
  Mail,
  Phone,
  Bot,
  TrendingUp,
  Users,
  AlertTriangle,
  CheckCircle,
  XCircle,
  MapPin,
  Zap
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  lastContact: string;
  contactMethod: 'email' | 'phone' | 'sms';
  responsePattern: 'quick' | 'slow' | 'variable' | 'none';
  timezone: string;
  preferredTime: string; // e.g. 'morning', 'afternoon', 'evening'
  industry: string;
  priority: 'A+' | 'A' | 'B+' | 'B' | 'C';
  nextAction: string;
  nextActionDate: string;
  optimalFollowUpTime: string;
  followUpConfidence: number; // 0-1
  followUpChannel: 'email' | 'phone' | 'sms' | 'linkedin';
}

interface FollowUpSuggestion {
  id: string;
  leadId: string;
  leadName: string;
  suggestedTime: string;
  suggestedChannel: string;
  confidence: number;
  reason: string;
  createdAt: string;
  template?: string;
}

const PredictiveFollowUpSystem = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [followUpSuggestions, setFollowUpSuggestions] = useState<FollowUpSuggestion[]>([]);
  const [selectedLead, setSelectedLead] = useState<string | null>(null);
  const [customFollowUp, setCustomFollowUp] = useState({
    message: '',
    channel: 'email' as 'email' | 'phone' | 'sms' | 'linkedin',
    scheduledTime: '',
    personalization: ''
  });
  const [loading, setLoading] = useState(true);

  // Mock data initialization
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      const mockLeads: Lead[] = [
        {
          id: '1',
          name: 'John Smith',
          company: 'Tech Solutions Inc.',
          email: 'john@techsolutions.com',
          lastContact: '2024-10-15T10:30:00Z',
          contactMethod: 'email',
          responsePattern: 'quick',
          timezone: 'America/Chicago',
          preferredTime: 'morning',
          industry: 'Technology',
          priority: 'A+',
          nextAction: 'Follow up on demo interest',
          nextActionDate: '2024-10-17T09:00:00Z',
          optimalFollowUpTime: '2024-10-17T10:00:00Z',
          followUpConfidence: 0.92,
          followUpChannel: 'email'
        },
        {
          id: '2',
          name: 'Sarah Johnson',
          company: 'Marketing Pros LLC',
          email: 'sarah@marketingpros.com',
          lastContact: '2024-10-14T14:20:00Z',
          contactMethod: 'phone',
          responsePattern: 'slow',
          timezone: 'America/New_York',
          preferredTime: 'afternoon',
          industry: 'Marketing',
          priority: 'A',
          nextAction: 'Send case study',
          nextActionDate: '2024-10-18T14:00:00Z',
          optimalFollowUpTime: '2024-10-18T15:30:00Z',
          followUpConfidence: 0.78,
          followUpChannel: 'email'
        },
        {
          id: '3',
          name: 'Michael Brown',
          company: 'Retail Dynamics',
          email: 'michael@retaildynamics.com',
          lastContact: '2024-10-13T09:15:00Z',
          contactMethod: 'sms',
          responsePattern: 'variable',
          timezone: 'America/Los_Angeles',
          preferredTime: 'morning',
          industry: 'Retail',
          priority: 'B+',
          nextAction: 'Check on budget approval',
          nextActionDate: '2024-10-19T11:00:00Z',
          optimalFollowUpTime: '2024-10-19T11:00:00Z',
          followUpConfidence: 0.65,
          followUpChannel: 'phone'
        }
      ];

      const mockSuggestions: FollowUpSuggestion[] = [
        {
          id: 's1',
          leadId: '1',
          leadName: 'John Smith',
          suggestedTime: '2024-10-17T10:00:00Z',
          suggestedChannel: 'email',
          confidence: 0.92,
          reason: 'Historical data shows 92% response rate for this lead at this time',
          createdAt: '2024-10-15T10:30:00Z',
          template: 'Hi John, following up on our conversation about the AI solution. Are you available for a quick demo this week?'
        },
        {
          id: 's2',
          leadId: '2',
          leadName: 'Sarah Johnson',
          suggestedTime: '2024-10-18T15:30:00Z',
          suggestedChannel: 'email',
          confidence: 0.78,
          reason: 'Best time based on previous email engagement patterns',
          createdAt: '2024-10-15T09:15:00Z',
          template: 'Hi Sarah, thought you might find this case study relevant to your marketing challenges. Would love your thoughts!'
        },
        {
          id: 's3',
          leadId: '3',
          leadName: 'Michael Brown',
          suggestedTime: '2024-10-19T11:00:00Z',
          suggestedChannel: 'phone',
          confidence: 0.65,
          reason: 'Phone follow-up after 48 hours since last contact based on response patterns',
          createdAt: '2024-10-15T08:45:00Z',
          template: 'Hi Michael, just checking in on the budget approval timeline we discussed.'
        }
      ];

      setLeads(mockLeads);
      setFollowUpSuggestions(mockSuggestions);
      setSelectedLead('1');
      setLoading(false);
    }, 800);
  }, []);

  const handleScheduleFollowUp = () => {
    if (!selectedLead) return;
    
    // Simulate scheduling follow-up
    const newSuggestion: FollowUpSuggestion = {
      id: `s-${Date.now()}`,
      leadId: selectedLead,
      leadName: leads.find(l => l.id === selectedLead)?.name || 'Unknown',
      suggestedTime: customFollowUp.scheduledTime || new Date().toISOString(),
      suggestedChannel: customFollowUp.channel,
      confidence: 0.80,
      reason: `Custom follow-up scheduled via ${customFollowUp.channel}`,
      createdAt: new Date().toISOString(),
      template: customFollowUp.message
    };
    
    setFollowUpSuggestions([...followUpSuggestions, newSuggestion]);
    setCustomFollowUp({
      message: '',
      channel: 'email',
      scheduledTime: '',
      personalization: ''
    });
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

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'email': return <Mail className="h-4 w-4" />;
      case 'phone': return <Phone className="h-4 w-4" />;
      case 'sms': return <MessageSquare className="h-4 w-4" />;
      case 'linkedin': return <Users className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const getResponsePatternLabel = (pattern: string) => {
    switch (pattern) {
      case 'quick': return 'Fast Responder';
      case 'slow': return 'Slow Responder';
      case 'variable': return 'Variable Response';
      case 'none': return 'No Response';
      default: return pattern;
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Predictive Follow-Up System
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
                <Clock className="h-5 w-5" />
                Predictive Follow-Up System
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                AI predicts optimal follow-up time to increase response rate
              </p>
            </div>
            <Badge variant="outline" className="bg-blue-50 border-blue-200 text-blue-800">
              <Bot className="h-3 w-3 mr-1" />
              AI-Powered
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Lead Suggestions Panel */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-medium flex items-center gap-2">
                <Target className="h-4 w-4" />
                AI Follow-Up Suggestions
              </h3>
              
              <div className="space-y-4">
                {followUpSuggestions.map(suggestion => {
                  const lead = leads.find(l => l.id === suggestion.leadId);
                  return (
                    <div key={suggestion.id} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-medium">{suggestion.leadName}</h3>
                            {lead && (
                              <Badge className={getPriorityColor(lead.priority)}>
                                {lead.priority}
                              </Badge>
                            )}
                            <Badge variant="outline" className="text-xs">
                              {(suggestion.confidence * 100).toFixed(0)}% confidence
                            </Badge>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                            <div className="flex items-center gap-1">
                              {getChannelIcon(suggestion.suggestedChannel)}
                              <span className="capitalize">{suggestion.suggestedChannel}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>{formatTime(suggestion.suggestedTime)}</span>
                            </div>
                          </div>
                          
                          <p className="text-sm mb-2">{suggestion.reason}</p>
                          
                          {suggestion.template && (
                            <div className="mt-2 p-3 bg-blue-50 rounded text-sm">
                              <p className="font-medium mb-1">Message Preview:</p>
                              <p>{suggestion.template}</p>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex flex-col gap-2">
                          <Button size="sm">
                            <Zap className="h-4 w-4 mr-2" />
                            Schedule
                          </Button>
                          <Button size="sm" variant="outline">
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Follow-Up Controls */}
            <div className="space-y-4">
              <h3 className="font-medium flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Schedule Follow-Up
              </h3>
              
              <div className="border rounded-lg p-4">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Select Lead</label>
                    <select
                      value={selectedLead || ''}
                      onChange={(e) => setSelectedLead(e.target.value)}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      {leads.map(lead => (
                        <option key={lead.id} value={lead.id}>
                          {lead.name} - {lead.company}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1 block">Channel</label>
                    <div className="grid grid-cols-4 gap-2">
                      {['email', 'phone', 'sms', 'linkedin'].map(channel => (
                        <Button
                          key={channel}
                          variant={customFollowUp.channel === channel ? 'default' : 'outline'}
                          size="sm"
                          className="text-xs"
                          onClick={() => setCustomFollowUp({...customFollowUp, channel: channel as any})}
                        >
                          {getChannelIcon(channel)}
                        </Button>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1 block">Follow-Up Time</label>
                    <Input
                      type="datetime-local"
                      value={customFollowUp.scheduledTime}
                      onChange={(e) => setCustomFollowUp({...customFollowUp, scheduledTime: e.target.value})}
                      className="text-sm"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1 block">Message</label>
                    <Textarea
                      value={customFollowUp.message}
                      onChange={(e) => setCustomFollowUp({...customFollowUp, message: e.target.value})}
                      placeholder="Type your follow-up message..."
                      rows={3}
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1 block">Personalization</label>
                    <Input
                      value={customFollowUp.personalization}
                      onChange={(e) => setCustomFollowUp({...customFollowUp, personalization: e.target.value})}
                      placeholder="Add personal details..."
                      className="text-sm"
                    />
                  </div>
                  
                  <Button className="w-full" onClick={handleScheduleFollowUp}>
                    <Calendar className="h-4 w-4 mr-2" />
                    Schedule Follow-Up
                  </Button>
                </div>
              </div>

              {/* Optimal Timing Insights */}
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-3 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Optimal Timing Insights
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                    <span className="text-sm">Best time for John</span>
                    <span className="text-sm font-medium">10:00 AM</span>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-blue-50 rounded">
                    <span className="text-sm">Best time for Sarah</span>
                    <span className="text-sm font-medium">3:30 PM</span>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-yellow-50 rounded">
                    <span className="text-sm">Best time for Michael</span>
                    <span className="text-sm font-medium">11:00 AM</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lead Response Patterns */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Lead Response Patterns
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Analyze and predict response behavior for better follow-up timing
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {leads.map(lead => (
              <div key={lead.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium">{lead.name}</h3>
                  <Badge className={getPriorityColor(lead.priority)}>
                    {lead.priority}
                  </Badge>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                  <span className="text-muted-foreground">Response:</span>
                  <span>{getResponsePatternLabel(lead.responsePattern)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Preferred Time:</span>
                    <span>{lead.preferredTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Optimal Channel:</span>
                    <span className="capitalize">{lead.followUpChannel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Confidence:</span>
                    <span>{(lead.followUpConfidence * 100).toFixed(0)}%</span>
                  </div>
                </div>
                
                <div className="mt-3 pt-3 border-t text-xs text-muted-foreground">
                  <div className="flex items-center gap-1 mb-1">
                    <Clock className="h-3 w-3" />
                    <span>Follow up: {formatTime(lead.nextActionDate)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Target className="h-3 w-3" />
                    <span>Action: {lead.nextAction}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Follow-Up Automation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            Follow-Up Automation Rules
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">Email Follow-Up</h3>
                <ul className="text-sm space-y-1">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>24 hours after initial contact</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Best time based on timezone</span>
                  </li>
                </ul>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">Phone Follow-Up</h3>
                <ul className="text-sm space-y-1">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>48 hours after email</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Morning calls for best results</span>
                  </li>
                </ul>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">SMS Follow-Up</h3>
                <ul className="text-sm space-y-1">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>After 72 hours if no response</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Personalized based on industry</span>
                  </li>
                </ul>
              </div>
            </div>
            
            <div className="pt-4">
              <h3 className="font-medium mb-2">AI-Predicted Timing Factors</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div className="border rounded-lg p-3">
                  <p className="text-sm font-medium">Industry Average</p>
                  <p className="text-lg font-bold">23%</p>
                  <p className="text-xs text-muted-foreground">Response Rate</p>
                </div>
                <div className="border rounded-lg p-3">
                  <p className="text-sm font-medium">Best Day</p>
                  <p className="text-lg font-bold">Tuesday</p>
                  <p className="text-xs text-muted-foreground">For Tech Leads</p>
                </div>
                <div className="border rounded-lg p-3">
                  <p className="text-sm font-medium">Best Time</p>
                  <p className="text-lg font-bold">10-11 AM</p>
                  <p className="text-xs text-muted-foreground">Local Time</p>
                </div>
                <div className="border rounded-lg p-3">
                  <p className="text-sm font-medium">Follow-Up Gap</p>
                  <p className="text-lg font-bold">24-48h</p>
                  <p className="text-xs text-muted-foreground">Optimal Window</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { PredictiveFollowUpSystem };