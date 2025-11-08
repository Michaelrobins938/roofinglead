/**
 * AI Voice Calls Dashboard Component
 * Main component for managing AI voice agent calls
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Phone, 
  PhoneCall, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Play,
  Pause,
  Mic,
  Calendar,
  Users,
  Activity
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface AIVoiceCall {
  id: string;
  status: string;
  phoneNumber: string;
  agentType: string;
  voice?: string;
  startedAt?: string;
  endedAt?: string;
  duration?: number;
  transcript?: string;
  summary?: string;
  outcome?: string;
  recordingUrl?: string;
  zoomMeetingUrl?: string;
  retryCount: number;
  maxRetries: number;
  nextRetryAt?: string;
  account: {
    id: string;
    name: string;
    phone?: string;
    vertical?: string;
    priorityTier?: string;
  };
  contact?: {
    id: string;
    name?: string;
    phone?: string;
    email?: string;
  };
  retellAgent: {
    id: string;
    name: string;
    voice?: string;
    agentType: string;
  };
  user?: {
    id: string;
    name?: string;
  };
  callEvents: Array<{
    id: string;
    eventType: string;
    timestamp: string;
    message?: string;
    data?: any;
  }>;
}

const statusConfig = {
  PENDING: { color: 'bg-yellow-100 text-yellow-800', icon: Clock, label: 'Pending' },
  INITIATING: { color: 'bg-blue-100 text-blue-800', icon: Play, label: 'Initiating' },
  RINGING: { color: 'bg-orange-100 text-orange-800', icon: PhoneCall, label: 'Ringing' },
  IN_PROGRESS: { color: 'bg-green-100 text-green-800', icon: Mic, label: 'In Progress' },
  COMPLETED: { color: 'bg-green-100 text-green-800', icon: CheckCircle, label: 'Completed' },
  FAILED: { color: 'bg-red-100 text-red-800', icon: XCircle, label: 'Failed' },
  CANCELLED: { color: 'bg-gray-100 text-gray-800', icon: XCircle, label: 'Cancelled' },
  RETRY_SCHEDULED: { color: 'bg-purple-100 text-purple-800', icon: Clock, label: 'Retry Scheduled' },
};

const outcomeConfig = {
  CONNECTED: { color: 'bg-green-100 text-green-800', label: 'Connected' },
  NO_ANSWER: { color: 'bg-yellow-100 text-yellow-800', label: 'No Answer' },
  VOICEMAIL: { color: 'bg-blue-100 text-blue-800', label: 'Voicemail' },
  BOOKED_DEMO: { color: 'bg-emerald-100 text-emerald-800', label: 'Demo Booked' },
  NOT_INTERESTED: { color: 'bg-red-100 text-red-800', label: 'Not Interested' },
};

export default function AIVoiceCallsDashboard() {
  const [calls, setCalls] = useState<AIVoiceCall[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCall, setSelectedCall] = useState<AIVoiceCall | null>(null);
  const [activeTab, setActiveTab] = useState('active');

  useEffect(() => {
    fetchCalls();
    // Set up real-time updates
    const interval = setInterval(fetchCalls, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, [activeTab]);

  const fetchCalls = async () => {
    try {
      const status = activeTab === 'active' ? 'active' : 'all';
      const response = await fetch(`/api/ai-calls/active?status=${status}`);
      const data = await response.json();
      
      if (data.success) {
        setCalls(data.calls);
      }
    } catch (error) {
      console.error('Error fetching calls:', error);
    } finally {
      setLoading(false);
    }
  };

  const startCall = async (accountId: string, contactId?: string, phoneNumber?: string) => {
    try {
      const response = await fetch('/api/ai-calls/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accountId,
          contactId,
          phoneNumber,
          agentType: 'FORSYTHE_OUTBOUND',
        }),
      });

      const data = await response.json();
      if (data.success) {
        await fetchCalls(); // Refresh the list
      } else {
        console.error('Failed to start call:', data.error);
      }
    } catch (error) {
      console.error('Error starting call:', error);
    }
  };

  const bookDemo = async (callId: string, attendeeName?: string, attendeeEmail?: string) => {
    try {
      const response = await fetch('/api/ai-calls/book-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          callId,
          attendeeName,
          attendeeEmail,
        }),
      });

      const data = await response.json();
      if (data.success) {
        await fetchCalls(); // Refresh the list
        alert('Demo meeting booked successfully!');
      } else {
        console.error('Failed to book demo:', data.error);
      }
    } catch (error) {
      console.error('Error booking demo:', error);
    }
  };

  const getStatusConfig = (status: string) => {
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.PENDING;
  };

  const getOutcomeConfig = (outcome?: string) => {
    if (!outcome) return null;
    return outcomeConfig[outcome as keyof typeof outcomeConfig];
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return 'N/A';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Voice Calls</h1>
          <p className="text-muted-foreground">
            Manage AI voice agent calls and track demo bookings
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Activity className="h-5 w-5 text-green-500" />
          <span className="text-sm text-muted-foreground">
            {calls.filter(call => ['PENDING', 'INITIATING', 'RINGING', 'IN_PROGRESS'].includes(call.status)).length} active calls
          </span>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="active">Active Calls</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="failed">Failed</TabsTrigger>
          <TabsTrigger value="all">All Calls</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {calls.length === 0 ? (
            <Card>
              <CardContent className="flex items-center justify-center h-32">
                <p className="text-muted-foreground">No {activeTab} calls found</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {calls.map((call) => {
                const StatusIcon = getStatusConfig(call.status).icon;
                const outcomeConfig = getOutcomeConfig(call.outcome);

                return (
                  <Card key={call.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <StatusIcon className="h-5 w-5" />
                          <div>
                            <CardTitle className="text-lg">{call.account.name}</CardTitle>
                            <CardDescription>
                              {call.contact?.name || 'No contact'} • {call.phoneNumber}
                            </CardDescription>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge className={getStatusConfig(call.status).color}>
                            {getStatusConfig(call.status).label}
                          </Badge>
                          {outcomeConfig && (
                            <Badge className={outcomeConfig.color}>
                              {outcomeConfig.label}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Agent</p>
                          <p className="font-medium">{call.retellAgent.name}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Voice</p>
                          <p className="font-medium">{call.voice || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Duration</p>
                          <p className="font-medium">{formatDuration(call.duration)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Started</p>
                          <p className="font-medium">
                            {call.startedAt ? formatDistanceToNow(new Date(call.startedAt), { addSuffix: true }) : 'N/A'}
                          </p>
                        </div>
                      </div>

                      {call.transcript && (
                        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm text-muted-foreground mb-2">Transcript:</p>
                          <p className="text-sm">{call.transcript.substring(0, 200)}...</p>
                        </div>
                      )}

                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center space-x-2">
                          {call.status === 'PENDING' && (
                            <Button
                              size="sm"
                              onClick={() => startCall(call.account.id, call.contact?.id, call.phoneNumber)}
                            >
                              <Phone className="h-4 w-4 mr-2" />
                              Call Now
                            </Button>
                          )}
                          {call.outcome === 'BOOKED_DEMO' && call.zoomMeetingUrl && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => window.open(call.zoomMeetingUrl, '_blank')}
                            >
                              <Calendar className="h-4 w-4 mr-2" />
                              Join Meeting
                            </Button>
                          )}
                          {call.outcome === 'CONNECTED' && call.status === 'COMPLETED' && (
                            <Button
                              size="sm"
                              onClick={() => bookDemo(call.id, call.contact?.name, call.contact?.email)}
                            >
                              <Calendar className="h-4 w-4 mr-2" />
                              Book Demo
                            </Button>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedCall(call)}
                        >
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Call Details Modal */}
      {selectedCall && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Call Details - {selectedCall.account.name}</CardTitle>
                <Button variant="ghost" onClick={() => setSelectedCall(null)}>
                  <XCircle className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge className={getStatusConfig(selectedCall.status).color}>
                    {getStatusConfig(selectedCall.status).label}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Outcome</p>
                  {selectedCall.outcome ? (
                    <Badge className={getOutcomeConfig(selectedCall.outcome)?.color}>
                      {getOutcomeConfig(selectedCall.outcome)?.label}
                    </Badge>
                  ) : (
                    <span className="text-sm">N/A</span>
                  )}
                </div>
              </div>

              {selectedCall.transcript && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Full Transcript</p>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm whitespace-pre-wrap">{selectedCall.transcript}</p>
                  </div>
                </div>
              )}

              {selectedCall.summary && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">AI Summary</p>
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm">{selectedCall.summary}</p>
                  </div>
                </div>
              )}

              <div>
                <p className="text-sm text-muted-foreground mb-2">Call Events</p>
                <div className="space-y-2">
                  {selectedCall.callEvents.map((event) => (
                    <div key={event.id} className="flex items-center space-x-2 text-sm">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                      </span>
                      <span>{event.message}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

