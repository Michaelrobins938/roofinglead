'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Calendar,
  Clock,
  Users,
  Phone,
  MessageSquare,
  Bot,
  Target,
  TrendingUp,
  Mail,
  Settings,
  Plus,
  Search,
  Filter,
  Download,
  Upload
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface CalendarEvent {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  attendees: string[];
  locationType: 'in-person' | 'virtual' | 'phone';
  location?: string; // URL for virtual, address for in-person, phone for phone
  status: 'confirmed' | 'pending' | 'cancelled';
  type: 'demo' | 'meeting' | 'follow-up' | 'consultation' | 'training';
  leadId?: string;
  leadName?: string;
  description?: string;
  createdDate: string;
  creator: string;
}

interface BookingRequest {
  id: string;
  leadName: string;
  leadEmail: string;
  requestedTime: string;
  preferredTimezone: string;
  meetingType: 'quick-call' | 'demo' | 'consultation' | 'follow-up';
  duration: number; // in minutes
  status: 'pending' | 'approved' | 'rejected' | 'scheduled';
  requestedDate: string;
  notes?: string;
}

const AdvancedCalendarBooking = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([
    {
      id: '1',
      title: 'Demo with Tech Solutions Inc.',
      startTime: '2024-10-16T10:00:00Z',
      endTime: '2024-10-16T10:30:00Z',
      attendees: ['john@techsolutions.com', 'demo@forsythe.com'],
      locationType: 'virtual',
      location: 'https://zoom.us/my/forsythe',
      status: 'confirmed',
      type: 'demo',
      leadId: 'lead-1',
      leadName: 'John Smith',
      description: 'AI voice agent demo for Tech Solutions Inc.',
      createdDate: '2024-10-15T08:30:00Z',
      creator: 'Demo Setter'
    },
    {
      id: '2',
      title: 'Follow-up with Marketing Pros LLC',
      startTime: '2024-10-16T14:00:00Z',
      endTime: '2024-10-16T14:15:00Z',
      attendees: ['sarah@marketingpros.com', 'closer@forsythe.com'],
      locationType: 'phone',
      location: '(555) 987-6543',
      status: 'confirmed',
      type: 'follow-up',
      leadId: 'lead-2',
      leadName: 'Sarah Johnson',
      description: 'Follow up on proposal sent last week',
      createdDate: '2024-10-15T14:20:00Z',
      creator: 'Closer 1'
    },
    {
      id: '3',
      title: 'Consultation with Retail Dynamics',
      startTime: '2024-10-17T09:00:00Z',
      endTime: '2024-10-17T10:00:00Z',
      attendees: ['michael@retaildynamics.com', 'consultant@forsythe.com'],
      locationType: 'virtual',
      location: 'https://teams.microsoft.com/l/meetup-join/...',
      status: 'pending',
      type: 'consultation',
      leadId: 'lead-3',
      leadName: 'Michael Brown',
      description: 'Initial consultation for retail automation solution',
      createdDate: '2024-10-14T16:45:00Z',
      creator: 'Advisor'
    }
  ]);
  
  const [bookingRequests, setBookingRequests] = useState<BookingRequest[]>([
    {
      id: 'req-1',
      leadName: 'Jennifer Davis',
      leadEmail: 'jennifer@inovateco.com',
      requestedTime: '2024-10-18T11:00:00Z',
      preferredTimezone: 'America/New_York',
      meetingType: 'demo',
      duration: 30,
      status: 'pending',
      requestedDate: '2024-10-15T10:15:00Z',
      notes: 'Interested in AI voice features specifically'
    },
    {
      id: 'req-2',
      leadName: 'Robert Wilson',
      leadEmail: 'robert@servicesolutions.com',
      requestedTime: '2024-10-19T15:30:00Z',
      preferredTimezone: 'America/Chicago',
      meetingType: 'consultation',
      duration: 45,
      status: 'approved',
      requestedDate: '2024-10-14T14:30:00Z',
      notes: 'Need to discuss implementation timeline'
    }
  ]);
  
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [view, setView] = useState<'day' | 'week' | 'month'>('week');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'calendar' | 'booking-requests' | 'availability'>('calendar');
  const [newBooking, setNewBooking] = useState({
    leadName: '',
    leadEmail: '',
    requestedTime: '',
    meetingType: 'demo' as const,
    duration: 30,
    notes: ''
  });
  const [loading, setLoading] = useState(true);

  // Mock data initialization
  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setLoading(false);
    }, 600);
  }, []);

  const handleCreateBooking = () => {
    if (!newBooking.leadName.trim() || !newBooking.leadEmail.trim() || !newBooking.requestedTime) return;
    
    const bookingRequest: BookingRequest = {
      id: `req-${Date.now()}`,
      leadName: newBooking.leadName,
      leadEmail: newBooking.leadEmail,
      requestedTime: newBooking.requestedTime,
      preferredTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      meetingType: newBooking.meetingType,
      duration: newBooking.duration,
      status: 'pending',
      requestedDate: new Date().toISOString(),
      notes: newBooking.notes
    };
    
    setBookingRequests([...bookingRequests, bookingRequest]);
    setNewBooking({
      leadName: '',
      leadEmail: '',
      requestedTime: '',
      meetingType: 'demo',
      duration: 30,
      notes: ''
    });
    setShowBookingModal(false);
  };

  const handleApproveBooking = (requestId: string) => {
    setBookingRequests(bookingRequests.map(req => 
      req.id === requestId 
        ? { ...req, status: 'approved' } 
        : req
    ));
  };

  const handleRejectBooking = (requestId: string) => {
    setBookingRequests(bookingRequests.map(req => 
      req.id === requestId 
        ? { ...req, status: 'rejected' } 
        : req
    ));
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'demo': return 'bg-blue-100 border-blue-200 text-blue-800';
      case 'meeting': return 'bg-purple-100 border-purple-200 text-purple-800';
      case 'follow-up': return 'bg-green-100 border-green-200 text-green-800';
      case 'consultation': return 'bg-yellow-100 border-yellow-200 text-yellow-800';
      case 'training': return 'bg-indigo-100 border-indigo-200 text-indigo-800';
      default: return 'bg-gray-100 border-gray-200 text-gray-800';
    }
  };

  const getRequestStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getLocationIcon = (type: string) => {
    switch (type) {
      case 'virtual': return <MessageSquare className="h-4 w-4" />;
      case 'in-person': return <Users className="h-4 w-4" />;
      case 'phone': return <Phone className="h-4 w-4" />;
      default: return <Calendar className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Advanced Calendar & Booking Assistant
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
                <Calendar className="h-5 w-5" />
                Advanced Calendar & Booking Assistant
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                AI-optimized scheduling with smart availability detection
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowBookingModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                New Booking
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Availability
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Tab Navigation */}
          <div className="border-b mb-6">
            <nav className="flex space-x-8">
              <Button
                variant={activeTab === 'calendar' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('calendar')}
              >
                <Calendar className="h-4 w-4 mr-2" />
                Calendar
              </Button>
              <Button
                variant={activeTab === 'booking-requests' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('booking-requests')}
              >
                <Target className="h-4 w-4 mr-2" />
                Booking Requests
              </Button>
              <Button
                variant={activeTab === 'availability' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('availability')}
              >
                <Clock className="h-4 w-4 mr-2" />
                Availability
              </Button>
            </nav>
          </div>

          {/* Calendar View */}
          {activeTab === 'calendar' && (
            <div className="space-y-6">
              {/* Calendar Controls */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Button variant="outline" size="sm">
                    <Clock className="h-4 w-4 mr-2" />
                    {selectedDate.toLocaleDateString()}
                  </Button>
                  <div className="flex gap-1">
                    <Button variant="outline" size="sm" onClick={() => setSelectedDate(new Date(selectedDate.setDate(selectedDate.getDate() - 1)))}>
                      &lt;
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setView('day')}>
                      Day
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setView('week')}>
                      Week
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setView('month')}>
                      Month
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setSelectedDate(new Date(selectedDate.getDate() + 1))}>
                      &gt;
                    </Button>
                  </div>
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
                </div>
              </div>
              
              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center font-medium text-sm text-muted-foreground p-2">
                    {day}
                  </div>
                ))}
                
                {/* Calendar Days */}
                {Array.from({ length: 35 }, (_, i) => {
                  const date = new Date();
                  date.setDate(1 - date.getDay() + i); // Starting from Sunday of the current week
                  
                  const dayEvents = events.filter(event => 
                    new Date(event.startTime).toDateString() === date.toDateString()
                  );
                  
                  return (
                    <div key={i} className="border rounded-lg p-2 min-h-24">
                      <div className="text-center font-medium">
                        {date.getDate()}
                      </div>
                      <div className="space-y-1 mt-1">
                        {dayEvents.slice(0, 2).map(event => (
                          <div 
                            key={event.id} 
                            className={`text-xs p-1 rounded truncate border ${getEventTypeColor(event.type)}`}
                          >
                            {event.title}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <div className="text-xs text-center text-muted-foreground">
                            +{dayEvents.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* Upcoming Events */}
              <div>
                <h3 className="font-medium mb-3">Upcoming Events</h3>
                <div className="space-y-3">
                  {events.slice(0, 5).map(event => (
                    <div key={event.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <Calendar className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <div className="font-medium">{event.title}</div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>
                                {new Date(event.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                                {new Date(event.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              {getLocationIcon(event.locationType)}
                              <span className="capitalize">{event.locationType}</span>
                            </div>
                            {event.leadName && (
                              <div className="flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                <span>{event.leadName}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getEventTypeColor(event.type)}>
                          {event.type}
                        </Badge>
                        <Button size="sm" variant="outline">
                          <Phone className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          
          {/* Booking Requests */}
          {activeTab === 'booking-requests' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="font-medium flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Booking Requests
                </h3>
                <Badge variant="outline">
                  {bookingRequests.filter(r => r.status === 'pending').length} pending
                </Badge>
              </div>
              
              <div className="space-y-4">
                {bookingRequests.map(request => (
                  <div key={request.id} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-medium">{request.leadName}</h3>
                        <p className="text-sm text-muted-foreground">{request.leadEmail}</p>
                      </div>
                      <Badge className={getRequestStatusColor(request.status)}>
                        {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Requested Time</p>
                        <p className="text-sm">
                          {new Date(request.requestedTime).toLocaleString([], { 
                            month: 'short', 
                            day: 'numeric', 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </p>
                      </div>
                      
                      <div>
                        <p className="text-xs text-muted-foreground">Meeting Type</p>
                        <p className="text-sm capitalize">{request.meetingType.replace('-', ' ')}</p>
                      </div>
                      
                      <div>
                        <p className="text-xs text-muted-foreground">Duration</p>
                        <p className="text-sm">{request.duration} min</p>
                      </div>
                      
                      <div>
                        <p className="text-xs text-muted-foreground">Requested</p>
                        <p className="text-sm">{new Date(request.requestedDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                    
                    {request.notes && (
                      <div className="mb-4 p-3 bg-muted rounded text-sm">
                        <p className="font-medium text-sm mb-1">Notes:</p>
                        <p>{request.notes}</p>
                      </div>
                    )}
                    
                    {request.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          onClick={() => handleApproveBooking(request.id)}
                        >
                          Approve
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => handleRejectBooking(request.id)}
                        >
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Availability Settings */}
          {activeTab === 'availability' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-medium mb-4 flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Your Availability
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3">Business Hours</h4>
                    <div className="space-y-3">
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                        <div key={day} className="flex items-center justify-between">
                          <span className="text-sm font-medium">{day}</span>
                          <div className="flex items-center gap-2">
                            <select className="rounded-md border border-input bg-background px-2 py-1 text-sm w-24">
                              <option value="9:00">9:00 AM</option>
                              <option value="10:00">10:00 AM</option>
                              <option value="11:00">11:00 AM</option>
                            </select>
                            <span className="text-sm">to</span>
                            <select className="rounded-md border border-input bg-background px-2 py-1 text-sm w-24">
                              <option value="5:00">5:00 PM</option>
                              <option value="6:00">6:00 PM</option>
                              <option value="7:00">7:00 PM</option>
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3">Meeting Duration Options</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Quick Call</span>
                        <span className="text-sm font-medium">15 min</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Demo</span>
                        <span className="text-sm font-medium">30 min</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Consultation</span>
                        <span className="text-sm font-medium">45 min</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Deep Dive</span>
                        <span className="text-sm font-medium">60 min</span>
                      </div>
                    </div>
                    
                    <div className="mt-6">
                      <h4 className="font-medium mb-3">Buffer Time</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Between Meetings</span>
                          <select className="rounded-md border border-input bg-background px-2 py-1 text-sm w-20">
                            <option value="5">5 min</option>
                            <option value="10">10 min</option>
                            <option value="15">15 min</option>
                          </select>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">After Meeting</span>
                          <select className="rounded-md border border-input bg-background px-2 py-1 text-sm w-20">
                            <option value="5">5 min</option>
                            <option value="10">10 min</option>
                            <option value="15">15 min</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="border rounded-lg p-4 mt-6">
                  <h4 className="font-medium mb-3">AI Booking Assistant</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Auto-suggest optimal times</span>
                        <div className="flex items-center">
                          <div 
                            className={`w-10 h-5 flex items-center rounded-full p-1 cursor-pointer ${aiSuggestOptimalTimes ? 'bg-blue-500' : 'bg-gray-300'}`}
                            onClick={() => setAiSuggestOptimalTimes(!aiSuggestOptimalTimes)}
                          >
                            <div className={`bg-white w-3 h-3 rounded-full transform transition-transform ${aiSuggestOptimalTimes ? 'translate-x-5' : ''}`}></div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Send automatic confirmations</span>
                        <div className="flex items-center">
                          <div 
                            className={`w-10 h-5 flex items-center rounded-full p-1 cursor-pointer ${autoConfirmBookings ? 'bg-blue-500' : 'bg-gray-300'}`}
                            onClick={() => setAutoConfirmBookings(!autoConfirmBookings)}
                          >
                            <div className={`bg-white w-3 h-3 rounded-full transform transition-transform ${autoConfirmBookings ? 'translate-x-5' : ''}`}></div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Auto-send calendar invites</span>
                        <div className="flex items-center">
                          <div 
                            className={`w-10 h-5 flex items-center rounded-full p-1 cursor-pointer ${autoSendInvites ? 'bg-blue-500' : 'bg-gray-300'}`}
                            onClick={() => setAutoSendInvites(!autoSendInvites)}
                          >
                            <div className={`bg-white w-3 h-3 rounded-full transform transition-transform ${autoSendInvites ? 'translate-x-5' : ''}`}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium mb-2">AI Insights:</p>
                      <ul className="text-sm space-y-1">
                        <li className="flex items-start gap-2">
                          <Target className="h-4 w-4 text-green-500 mt-0.5" />
                          <span>Best booking times: 10-11 AM and 2-3 PM</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <TrendingUp className="h-4 w-4 text-blue-500 mt-0.5" />
                          <span>Conversion increases by 23% with 24h follow-up</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Zap className="h-4 w-4 text-purple-500 mt-0.5" />
                          <span>Optimal demo length: 22 min for best engagement</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI-Powered Scheduling Insights */}
      {isFeatureEnabled('AI_SCHEDULING_INSIGHTS') && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              AI Scheduling Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Target className="h-5 w-5 text-blue-500" />
                  Optimal Booking Times
                </h3>
                <ul className="space-y-2">
                  <li className="flex justify-between text-sm">
                    <span>Monday, Wednesday, Friday</span>
                    <span className="font-medium">10-11 AM</span>
                  </li>
                  <li className="flex justify-between text-sm">
                    <span>Tuesday, Thursday</span>
                    <span className="font-medium">2-3 PM</span>
                  </li>
                  <li className="flex justify-between text-sm">
                    <span>Best for demos</span>
                    <span className="font-medium">10:30-11:30 AM</span>
                  </li>
                </ul>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  Conversion Patterns
                </h3>
                <ul className="space-y-2">
                  <li className="flex justify-between text-sm">
                    <span>Follow-up timing</span>
                    <span className="font-medium">24h after demo</span>
                  </li>
                  <li className="flex justify-between text-sm">
                    <span>Re-engagement window</span>
                    <span className="font-medium">72h after no response</span>
                  </li>
                  <li className="flex justify-between text-sm">
                    <span>Best day for closing</span>
                    <span className="font-medium">Thursday</span>
                  </li>
                </ul>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-purple-500" />
                  Efficiency Tips
                </h3>
                <ul className="space-y-2">
                  <li className="text-sm">Block calendar for deep work: 9-10 AM</li>
                  <li className="text-sm">Group meetings by type for efficiency</li>
                  <li className="text-sm">Use buffer time between meetings</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Booking Request Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Schedule New Meeting</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Lead Name *</label>
                <Input
                  value={newBooking.leadName}
                  onChange={(e) => setNewBooking({...newBooking, leadName: e.target.value})}
                  placeholder="Enter lead name..."
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Email *</label>
                <Input
                  value={newBooking.leadEmail}
                  onChange={(e) => setNewBooking({...newBooking, leadEmail: e.target.value})}
                  placeholder="Enter email address..."
                  type="email"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Meeting Type</label>
                <select
                  value={newBooking.meetingType}
                  onChange={(e) => setNewBooking({...newBooking, meetingType: e.target.value as any})}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="quick-call">Quick Call (15 min)</option>
                  <option value="demo">Product Demo (30 min)</option>
                  <option value="consultation">Consultation (45 min)</option>
                  <option value="follow-up">Follow-up (20 min)</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Duration (minutes)</label>
                <select
                  value={newBooking.duration}
                  onChange={(e) => setNewBooking({...newBooking, duration: Number(e.target.value)})}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Preferred Time</label>
                <input
                  type="datetime-local"
                  value={newBooking.requestedTime}
                  onChange={(e) => setNewBooking({...newBooking, requestedTime: e.target.value})}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Additional Notes</label>
                <textarea
                  value={newBooking.notes}
                  onChange={(e) => setNewBooking({...newBooking, notes: e.target.value})}
                  placeholder="Any special requirements or topics to cover..."
                  rows={3}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setShowBookingModal(false)}>Cancel</Button>
              <Button onClick={handleCreateBooking}>Schedule Meeting</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export { AdvancedCalendarBooking };