'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Clock, 
  Target, 
  Calendar,
  Phone, 
  Mail, 
  MessageSquare, 
  Bot, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  User,
  Users,
  BarChart3,
  Zap
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  vertical: string;
  priority: string;
  score: number;
  status: 'new' | 'contacted' | 'qualified' | 'demo-booked' | 'closed-won' | 'closed-lost';
  lastContact: string;
  nextAction?: string;
  nextActionDate?: string;
  timezone: string;
  contactHistory: Array<{
    type: 'call' | 'email' | 'sms' | 'meeting';
    outcome: 'success' | 'failed' | 'no-answer' | 'callback-scheduled';
    timestamp: string;
    notes: string;
  }>;
  preferences: {
    bestTimeToContact: string; // e.g., "09:00-10:00"
    preferredContactMethod: 'call' | 'email' | 'sms';
    timezone: string;
  };
}

interface FollowUpSuggestion {
  id: string;
  leadId: string;
  leadName: string;
  leadCompany: string;
  suggestedTime: Date;
  optimalTime: boolean;
  confidence: number; // 0-1
  channel: 'call' | 'email' | 'sms';
  reason: string;
  personalization: string;
  isUrgent: boolean;
}

interface TimeSlot {
  time: string;
  score: number; // 0-100
  dayOfWeek: string;
  isOptimal: boolean;
}

const PredictiveFollowUpSystem = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [suggestions, setSuggestions] = useState<FollowUpSuggestion[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [selectedLead, setSelectedLead] = useState<string | null>(null);
  const [customMessage, setCustomMessage] = useState('');
  const [selectedChannel, setSelectedChannel] = useState<'call' | 'email' | 'sms'>('call');
  const [followUpTime, setFollowUpTime] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'suggestions' | 'scheduler' | 'analytics'>('suggestions');

  // Mock data initialization
  useEffect(() => {
    const loadData = async () => {
      // Simulate API call to load leads and generate suggestions
      setTimeout(() => {
        const mockLeads: Lead[] = [
          {
            id: '1',
            name: 'John Smith',
            company: 'Tech Solutions Inc.',
            email: 'john@techsolutions.com',
            phone: '(555) 123-4567',
            vertical: 'Technology',
            priority: 'A+',
            score: 92,
            status: 'qualified',
            lastContact: '2024-10-15T10:30:00Z',
            nextAction: 'Follow up on demo request',
            nextActionDate: '2024-10-17T14:00:00Z',
            timezone: 'America/Chicago',
            contactHistory: [
              {
                type: 'call',
                outcome: 'success',
                timestamp: '2024-10-15T10:30:00Z',
                notes: 'Discussed demo scheduling, interested in enterprise solution'
              },
              {
                type: 'email',
                outcome: 'success',
                timestamp: '2024-10-14T09:15:00Z',
                notes: 'Sent proposal, waiting for review'
              }
            ],
            preferences: {
              bestTimeToContact: '09:00-11:00',
              preferredContactMethod: 'call',
              timezone: 'America/Chicago'
            }
          },
          {
            id: '2',
            name: 'Sarah Johnson',
            company: 'Marketing Pros LLC',
            email: 'sarah@marketingpros.com',
            phone: '(555) 987-6543',
            vertical: 'Marketing',
            priority: 'A',
            score: 78,
            status: 'demo-booked',
            lastContact: '2024-10-14T14:20:00Z',
            nextAction: 'Prepare demo materials',
            nextActionDate: '2024-10-16T10:00:00Z',
            timezone: 'America/New_York',
            contactHistory: [
              {
                type: 'email',
                outcome: 'success',
                timestamp: '2024-10-14T14:20:00Z',
                notes: 'Responded to proposal, wants more details on pricing'
              },
              {
                type: 'call',
                outcome: 'no-answer',
                timestamp: '2024-10-13T11:30:00Z',
                notes: 'Called but went to voicemail'
              }
            ],
            preferences: {
              bestTimeToContact: '08:00-09:00',
              preferredContactMethod: 'email',
              timezone: 'America/New_York'
            }
          },
          {
            id: '3',
            name: 'Michael Brown',
            company: 'Retail Dynamics',
            email: 'michael@retaildynamics.com',
            phone: '(555) 456-7890',
            vertical: 'Retail',
            priority: 'B+',
            score: 65,
            status: 'contacted',
            lastContact: '2024-10-13T16:45:00Z',
            nextAction: 'Send proposal',
            nextActionDate: '2024-10-18T15:00:00Z',
            timezone: 'America/Los_Angeles',
            contactHistory: [
              {
                type: 'meeting',
                outcome: 'success',
                timestamp: '2024-10-13T16:45:00Z',
                notes: 'Product demo completed, positive feedback but needs budget approval'
              }
            ],
            preferences: {
              bestTimeToContact: '15:00-16:00',
              preferredContactMethod: 'call',
              timezone: 'America/Los_Angeles'
            }
          }
        ];

        // Generate follow-up suggestions based on lead data
        const mockSuggestions: FollowUpSuggestion[] = [
          {
            id: 's1',
            leadId: '1',
            leadName: 'John Smith',
            leadCompany: 'Tech Solutions Inc.',
            suggestedTime: new Date(),
            optimalTime: true,
            confidence: 0.92,
            channel: 'call',
            reason: 'High priority lead who requested demo follow-up',
            personalization: 'Mention specific enterprise features he inquired about',
            isUrgent: true
          },
          {
            id: 's2',
            leadId: '2',
            leadName: 'Sarah Johnson',
            leadCompany: 'Marketing Pros LLC',
            suggestedTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
            optimalTime: true,
            confidence: 0.85,
            channel: 'email',
            reason: 'Needs pricing details after proposal review',
            personalization: 'Include customized pricing based on company size',
            isUrgent: false
          },
          {
            id: 's3',
            leadId: '3',
            leadName: 'Michael Brown',
            leadCompany: 'Retail Dynamics',
            suggestedTime: new Date(Date.now() + 48 * 60 * 60 * 1000), // In 2 days
            optimalTime: false,
            confidence: 0.72,
            channel: 'call',
            reason: 'Follow up on budget approval status',
            personalization: 'Reference specific ROI metrics from demo',
            isUrgent: false
          }
        ];

        // Generate optimal time slots based on historical data
        const mockTimeSlots: TimeSlot[] = [
          { time: '09:00', score: 78, dayOfWeek: 'Monday', isOptimal: false },
          { time: '10:00', score: 92, dayOfWeek: 'Monday', isOptimal: true },
          { time: '11:00', score: 85, dayOfWeek: 'Monday', isOptimal: false },
          { time: '14:00', score: 75, dayOfWeek: 'Monday', isOptimal: false },
          { time: '09:00', score: 82, dayOfWeek: 'Tuesday', isOptimal: false },
          { time: '10:00', score: 89, dayOfWeek: 'Tuesday', isOptimal: true },
          { time: '11:00', score: 86, dayOfWeek: 'Tuesday', isOptimal: false },
          { time: '15:00', score: 79, dayOfWeek: 'Wednesday', isOptimal: false },
          { time: '16:00', score: 87, dayOfWeek: 'Wednesday', isOptimal: true },
          { time: '10:00', score: 76, dayOfWeek: 'Thursday', isOptimal: false },
          { time: '11:00', score: 84, dayOfWeek: 'Thursday', isOptimal: false },
          { time: '14:00', score: 81, dayOfWeek: 'Friday', isOptimal: false }
        ];

        setLeads(mockLeads);
        setSuggestions(mockSuggestions);
        setTimeSlots(mockTimeSlots);
        setLoading(false);
      }, 1000);
    };

    loadData();
  }, []);

  const handleScheduleFollowUp = () => {
    if (!selectedLead || !followUpTime) return;

    // In a real implementation, this would schedule the follow-up in the system
    console.log('Scheduling follow-up for:', selectedLead, 'at', followUpTime, 'via', selectedChannel);
    setCustomMessage('');
    setFollowUpTime('');
  };

  const getOptimalTimesForLead = (leadId: string) => {
    const lead = leads.find(l => l.id === leadId);
    if (!lead) return [];

    // In a real implementation, this would analyze the lead's specific patterns
    // For now, return the overall optimal times
    return timeSlots.filter(slot => slot.isOptimal).slice(0, 3);
  };

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'call': return <Phone className="h-4 w-4" />;
      case 'email': return <Mail className="h-4 w-4" />;
      case 'sms': return <MessageSquare className="h-4 w-4" />;
      default: return <Send className="h-4 w-4" />;
    }
  };

  const getOutcomeColor = (outcome: string) => {
    switch (outcome) {
      case 'success': return 'text-green-600 bg-green-100';
      case 'failed': return 'text-red-600 bg-red-100';
      case 'no-answer': return 'text-yellow-600 bg-yellow-100';
      case 'callback-scheduled': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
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
              <p className="text-sm text-muted-foreground mt-1">
                AI-predicted optimal times with personalized messaging per lead
              </p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant={activeTab === 'suggestions' ? 'default' : 'ghost'} 
                size="sm"
                onClick={() => setActiveTab('suggestions')}
              >
                <Target className="h-4 w-4 mr-2" />
                Suggestions
              </Button>
              <Button 
                variant={activeTab === 'scheduler' ? 'default' : 'ghost'} 
                size="sm"
                onClick={() => setActiveTab('scheduler')}
              >
                <Calendar className="h-4 w-4 mr-2" />
                Scheduler
              </Button>
              <Button 
                variant={activeTab === 'analytics' ? 'default' : 'ghost'} 
                size="sm"
                onClick={() => setActiveTab('analytics')}
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                Analytics
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {activeTab === 'suggestions' && (
            <div className="space-y-6">
              {/* AI Suggestions */}
              <div>
                <h3 className="font-medium mb-4 flex items-center gap-2">
                  <Bot className="h-5 w-5" />
                  AI-Predicted Follow-Up Suggestions
                </h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {suggestions.map(suggestion => {
                    const lead = leads.find(l => l.id === suggestion.leadId);
                    const optimalTimes = getOptimalTimesForLead(suggestion.leadId);
                    
                    return (
                      <div key={suggestion.id} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium">{suggestion.leadName}</h3>
                              <Badge variant="outline">{suggestion.leadCompany}</Badge>
                              {suggestion.isUrgent && (
                                <Badge variant="destructive">URGENT</Badge>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                {getChannelIcon(suggestion.channel)}
                                <span className="capitalize">{suggestion.channel}</span>
                              </div>
                              
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                <span>{suggestion.suggestedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                              
                              <div className={`flex items-center gap-1 ${getConfidenceColor(suggestion.confidence)}`}>
                                <Target className="h-4 w-4" />
                                <span>{Math.round(suggestion.confidence * 100)}% confidence</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex flex-col items-end">
                            <Badge className={suggestion.optimalTime ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}>
                              {suggestion.optimalTime ? 'Optimal Time' : 'Good Time'}
                            </Badge>
                            {optimalTimes.length > 0 && (
                              <Badge variant="secondary" className="text-xs mt-1">
                                Best: {optimalTimes[0].time} {optimalTimes[0].dayOfWeek}
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        <div className="mb-3 p-3 bg-blue-50 rounded">
                          <p className="font-medium text-sm mb-1">AI Reasoning:</p>
                          <p className="text-sm">{suggestion.reason}</p>
                        </div>
                        
                        <div className="mb-4 p-3 bg-green-50 rounded">
                          <p className="font-medium text-sm mb-1">Personalization Suggestion:</p>
                          <p className="text-sm">{suggestion.personalization}</p>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button size="sm" className="flex-1">
                            <Send className="h-4 w-4 mr-2" />
                            Schedule Now
                          </Button>
                          <Button size="sm" variant="outline">
                            <MessageSquare className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Optimal Time Slots */}
              <div>
                <h3 className="font-medium mb-4 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Optimal Follow-Up Times
                </h3>
                
                <div className="border rounded-lg overflow-hidden">
                  <div className="grid grid-cols-8 gap-4 p-3 bg-muted font-medium text-sm">
                    <div className="col-span-2">Time Slot</div>
                    <div>Score</div>
                    <div>Day</div>
                    <div>Status</div>
                    <div>Trend</div>
                    <div>Volume</div>
                    <div>Action</div>
                  </div>
                  
                  {timeSlots.map((slot, index) => (
                    <div 
                      key={index} 
                      className="grid grid-cols-8 gap-4 p-3 border-t hover:bg-muted/20"
                    >
                      <div className="col-span-2 font-medium">{slot.time}</div>
                      <div>
                        <div className="text-lg font-bold text-center">{slot.score}</div>
                        <div className="text-xs text-muted-foreground">out of 100</div>
                      </div>
                      <div className="capitalize">{slot.dayOfWeek}</div>
                      <div>
                        <Badge variant={slot.isOptimal ? 'default' : 'secondary'}>
                          {slot.isOptimal ? 'Optimal' : 'Good'}
                        </Badge>
                      </div>
                      <div>
                        <div className="flex items-center gap-1">
                          <TrendingUp className="h-4 w-4 text-green-500" />
                          <span className="text-xs">+2.4%</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground">High volume</div>
                      </div>
                      <div>
                        <Button size="sm">
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'scheduler' && (
            <div className="space-y-6">
              {/* Manual Follow-Up Scheduler */}
              <div>
                <h3 className="font-medium mb-4 flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Schedule Follow-Up Manually
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Select Lead</label>
                      <select
                        value={selectedLead || ''}
                        onChange={(e) => setSelectedLead(e.target.value)}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      >
                        <option value="">Choose a lead...</option>
                        {leads.map(lead => (
                          <option key={lead.id} value={lead.id}>
                            {lead.name} - {lead.company}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    {selectedLead && (
                      <div>
                        <label className="text-sm font-medium mb-1 block">Preferred Contact Method</label>
                        <div className="flex gap-2">
                          {(['call', 'email', 'sms'] as const).map(method => (
                            <Button
                              key={method}
                              variant={selectedChannel === method ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => setSelectedChannel(method)}
                              className="capitalize"
                            >
                              {getChannelIcon(method)}
                              <span className="ml-2">{method}</span>
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div>
                      <label className="text-sm font-medium mb-1 block">Follow-Up Time</label>
                      <input
                        type="datetime-local"
                        value={followUpTime}
                        onChange={(e) => setFollowUpTime(e.target.value)}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-1 block">Custom Message</label>
                      <textarea
                        value={customMessage}
                        onChange={(e) => setCustomMessage(e.target.value)}
                        placeholder="Enter personalized follow-up message..."
                        rows={4}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      />
                    </div>
                    
                    <Button 
                      className="w-full" 
                      onClick={handleScheduleFollowUp}
                      disabled={!selectedLead || !followUpTime}
                    >
                      <Calendar className="h-4 w-4 mr-2" />
                      Schedule Follow-Up
                    </Button>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-3">AI Recommendations for Selected Lead</h4>
                    
                    {selectedLead ? (
                      <div className="space-y-4">
                        {suggestions
                          .filter(s => s.leadId === selectedLead)
                          .map(suggestion => (
                            <div key={suggestion.id} className="border rounded-lg p-4">
                              <div className="flex items-center justify-between mb-2">
                                <h5 className="font-medium">{suggestion.reason}</h5>
                                <Badge className={getConfidenceColor(suggestion.confidence)}>
                                  {Math.round(suggestion.confidence * 100)}% confidence
                                </Badge>
                              </div>
                              
                              <p className="text-sm text-muted-foreground mb-3">
                                {suggestion.personalization}
                              </p>
                              
                              <div className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-1">
                                  <Clock className="h-4 w-4" />
                                  Optimal time: {suggestion.suggestedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                <span className={suggestion.optimalTime ? 'text-green-600' : 'text-yellow-600'}>
                                  {suggestion.optimalTime ? 'OPTIMAL' : 'GOOD'}
                                </span>
                              </div>
                            </div>
                          ))
                        }
                        
                        {getOptimalTimesForLead(selectedLead)
                          .slice(0, 3)
                          .map((slot, idx) => (
                            <div key={idx} className="border rounded-lg p-4 bg-blue-50">
                              <h5 className="font-medium flex items-center gap-2 mb-2">
                                <Target className="h-4 w-4" />
                                Optimal Time Slot
                              </h5>
                              <p className="text-sm">
                                <span className="font-medium">{slot.time}</span> on <span className="capitalize">{slot.dayOfWeek}</span><br/>
                                <span className="text-xs text-muted-foreground">Success score: {slot.score}/100</span>
                              </p>
                            </div>
                          ))
                        }
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>Select a lead to see AI recommendations</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              {/* Follow-Up Analytics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="h-5 w-5 text-green-500" />
                    <h3 className="font-medium">Success Rate</h3>
                  </div>
                  <p className="text-2xl font-bold text-green-600">78%</p>
                  <p className="text-sm text-muted-foreground">Based on optimal timing</p>
                </div>
                
                <div className="border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="h-5 w-5 text-blue-500" />
                    <h3 className="font-medium">Avg. Response Time</h3>
                  </div>
                  <p className="text-2xl font-bold text-blue-600">2.4h</p>
                  <p className="text-sm text-muted-foreground">Faster than baseline</p>
                </div>
                
                <div className="border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Phone className="h-5 w-5 text-purple-500" />
                    <h3 className="font-medium">Connect Rate</h3>
                  </div>
                  <p className="text-2xl font-bold text-purple-600">32%</p>
                  <p className="text-sm text-muted-foreground">+8% improvement</p>
                </div>
                
                <div className="border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="h-5 w-5 text-amber-500" />
                    <h3 className="font-medium">AI Accuracy</h3>
                  </div>
                  <p className="text-2xl font-bold text-amber-600">91%</p>
                  <p className="text-sm text-muted-foreground">Prediction accuracy</p>
                </div>
              </div>
              
              {/* Lead Performance by Timing */}
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-4 flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Performance by Contact Time
                </h3>
                
                <div className="space-y-4">
                  {['09:00-10:00', '10:00-11:00', '11:00-12:00', '14:00-15:00', '15:00-16:00'].map(timeSlot => (
                    <div key={timeSlot} className="flex items-center">
                      <div className="w-32 text-sm">{timeSlot}</div>
                      <div className="flex-1 flex items-center gap-2">
                        <div className="w-full bg-muted rounded-full h-2.5">
                          <div 
                            className="bg-blue-600 h-2.5 rounded-full" 
                            style={{ width: `${Math.floor(Math.random() * 40) + 50}%` }}
                          ></div>
                        </div>
                        <div className="w-12 text-right text-sm font-medium">
                          {Math.floor(Math.random() * 20) + 40}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* AI Insights */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <Bot className="h-4 w-4" />
                    Best Contact Days
                  </h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex justify-between">
                      <span>Monday</span>
                      <span className="font-medium">23% higher response</span>
                    </li>
                    <li className="flex justify-between">
                      <span>Wednesday</span>
                      <span className="font-medium">18% higher response</span>
                    </li>
                    <li className="flex justify-between">
                      <span>Tuesday</span>
                      <span className="font-medium">15% higher response</span>
                    </li>
                  </ul>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <Target className="h-4 w-4" />
                    Optimal Verticals
                  </h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex justify-between">
                      <span>Technology</span>
                      <span className="font-medium">89% success</span>
                    </li>
                    <li className="flex justify-between">
                      <span>Marketing</span>
                      <span className="font-medium">76% success</span>
                    </li>
                    <li className="flex justify-between">
                      <span>Retail</span>
                      <span className="font-medium">64% success</span>
                    </li>
                  </ul>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    Follow-Up Timing
                  </h4>
                  <ul className="space-y-1 text-sm">
                    <li className="flex justify-between">
                      <span>Hot Leads</span>
                      <span className="font-medium">1h max</span>
                    </li>
                    <li className="flex justify-between">
                      <span>Warm Leads</span>
                      <span className="font-medium">24h max</span>
                    </li>
                    <li className="flex justify-between">
                      <span>Cold Leads</span>
                      <span className="font-medium">72h max</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI Insights Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            AI Follow-Up Insights
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Intelligence behind optimal timing and channel selection
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-500" />
                Best Conversion Times
              </h3>
              <ul className="text-sm space-y-1">
                <li className="flex justify-between">
                  <span>10:00-11:00 AM</span>
                  <span className="font-medium">23% higher</span>
                </li>
                <li className="flex justify-between">
                  <span>2:00-3:00 PM</span>
                  <span className="font-medium">18% higher</span>
                </li>
                <li className="flex justify-between">
                  <span>Monday, Wednesday</span>
                  <span className="font-medium">15% higher</span>
                </li>
              </ul>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2 flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-500" />
                Optimal Channels by Vertical
              </h3>
              <ul className="text-sm space-y-1">
                <li className="flex justify-between">
                  <span>Technology</span>
                  <span className="font-medium">Direct Call</span>
                </li>
                <li className="flex justify-between">
                  <span>Healthcare</span>
                  <span className="font-medium">Email</span>
                </li>
                <li className="flex justify-between">
                  <span>Financial</span>
                  <span className="font-medium">Direct Call</span>
                </li>
              </ul>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Follow-Up Timing
              </h3>
              <ul className="text-sm space-y-1">
                <li className="flex justify-between">
                  <span>Hot Leads</span>
                  <span className="font-medium">Within 1 hour</span>
                </li>
                <li className="flex justify-between">
                  <span>Warm Leads</span>
                  <span className="font-medium">Within 24 hours</span>
                </li>
                <li className="flex justify-between">
                  <span>Cold Leads</span>
                  <span className="font-medium">Within 72 hours</span>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { PredictiveFollowUpSystem };