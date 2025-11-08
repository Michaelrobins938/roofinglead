'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  Users, 
  Plus, 
  Edit,
  Trash2,
  Video,
  Phone,
  Mail
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  start: Date;
  end: Date;
  location?: string;
  attendees?: string[];
  status: 'TENTATIVE' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  visibility: 'PUBLIC' | 'PRIVATE' | 'CONFIDENTIAL';
  isAllDay: boolean;
  isRecurring: boolean;
  meetingLink?: string;
  meetingProvider?: string;
  accountId?: string;
  contactId?: string;
}

const AdvancedCalendar = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [newEvent, setNewEvent] = useState<Partial<CalendarEvent>>({
    title: '',
    description: '',
    start: new Date(),
    end: new Date(Date.now() + 3600000), // 1 hour later
    isAllDay: false,
    status: 'CONFIRMED',
    visibility: 'PRIVATE'
  });

  // Mock events initialization
  useEffect(() => {
    const mockEvents: CalendarEvent[] = [
      {
        id: '1',
        title: 'Demo with Tech Solutions Inc.',
        description: 'AI voice agent demo for lead qualification',
        start: new Date(new Date().setHours(10, 0, 0, 0)),
        end: new Date(new Date().setHours(11, 0, 0, 0)),
        location: 'Zoom Meeting',
        attendees: ['john@techsolutions.com', 'sarah@techsolutions.com'],
        status: 'CONFIRMED',
        visibility: 'PRIVATE',
        isAllDay: false,
        isRecurring: false,
        meetingLink: 'https://zoom.us/j/123456789',
        meetingProvider: 'zoom',
        accountId: 'acc-1',
        contactId: 'cont-1'
      },
      {
        id: '2',
        title: 'Team Standup',
        description: 'Weekly team standup meeting',
        start: new Date(new Date().setHours(9, 0, 0, 0)),
        end: new Date(new Date().setHours(9, 30, 0, 0)),
        location: 'Office Conference Room',
        attendees: ['user1@company.com', 'user2@company.com'],
        status: 'CONFIRMED',
        visibility: 'PUBLIC',
        isAllDay: false,
        isRecurring: true,
        accountId: 'acc-team'
      },
      {
        id: '3',
        title: 'Follow-up call with Marketing Pros',
        description: 'Follow-up on demo feedback',
        start: new Date(new Date().setDate(new Date().getDate() + 1)).setHours(14, 0, 0, 0),
        end: new Date(new Date().setDate(new Date().getDate() + 1)).setHours(14, 30, 0, 0),
        attendees: ['sarah@marketingpros.com'],
        status: 'TENTATIVE',
        visibility: 'PRIVATE',
        isAllDay: false,
        isRecurring: false,
        accountId: 'acc-2',
        contactId: 'cont-2'
      }
    ];
    setEvents(mockEvents);
  }, []);

  const getEventsForDay = (date: Date) => {
    return events.filter(event => {
      const eventDate = new Date(event.start);
      return (
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setDate(newDate.getDate() - 1);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }
    setCurrentDate(newDate);
  };

  const handleCreateEvent = () => {
    if (newEvent.title) {
      const eventToAdd: CalendarEvent = {
        id: `event-${Date.now()}`,
        title: newEvent.title || '',
        description: newEvent.description || '',
        start: newEvent.start || new Date(),
        end: newEvent.end || new Date(),
        location: newEvent.location,
        attendees: newEvent.attendees || [],
        status: newEvent.status || 'CONFIRMED',
        visibility: newEvent.visibility || 'PRIVATE',
        isAllDay: newEvent.isAllDay || false,
        isRecurring: newEvent.isRecurring || false,
        meetingLink: newEvent.meetingLink,
        meetingProvider: newEvent.meetingProvider,
        accountId: newEvent.accountId,
        contactId: newEvent.contactId
      };

      setEvents([...events, eventToAdd]);
      setNewEvent({
        title: '',
        description: '',
        start: new Date(),
        end: new Date(Date.now() + 3600000),
        isAllDay: false,
        status: 'CONFIRMED',
        visibility: 'PRIVATE'
      });
      setShowEventModal(false);
    }
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(events.filter(event => event.id !== id));
  };

  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setNewEvent({ ...event });
    setShowEventModal(true);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              Advanced Calendar
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Manage all your appointments and meetings
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigateDate('prev')}>
              Prev
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setCurrentDate(new Date())}
              className="px-4"
            >
              Today
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigateDate('next')}>
              Next
            </Button>
            <Button size="sm" onClick={() => setShowEventModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Event
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Calendar Day View */}
          <div className="lg:w-1/3 space-y-6">
            <div className="text-center p-4 bg-muted rounded-lg">
              <h2 className="text-2xl font-bold">
                {formatDate(currentDate)}
              </h2>
              <p className="text-muted-foreground">
                {currentDate.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long' })}
              </p>
            </div>

            <div className="space-y-3">
              {getEventsForDay(currentDate).length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No events scheduled for this day</p>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-4"
                    onClick={() => setShowEventModal(true)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Event
                  </Button>
                </div>
              ) : (
                getEventsForDay(currentDate).map(event => (
                  <div 
                    key={event.id} 
                    className="border rounded-lg p-4 hover:bg-muted/30 transition-colors cursor-pointer"
                    onClick={() => handleSelectEvent(event)}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium">{event.title}</h3>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          <span>
                            {formatTime(new Date(event.start))} - {formatTime(new Date(event.end))}
                          </span>
                        </div>
                        {event.location && (
                          <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            <span>{event.location}</span>
                          </div>
                        )}
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {event.status}
                      </Badge>
                    </div>
                    {event.attendees && event.attendees.length > 0 && (
                      <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>{event.attendees.length} attendees</span>
                      </div>
                    )}
                    {event.meetingLink && (
                      <div className="flex items-center gap-2 mt-2">
                        <Video className="h-4 w-4 text-red-500" />
                        <a 
                          href={event.meetingLink} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm text-blue-500 hover:underline"
                        >
                          Join Meeting
                        </a>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Day Events Detail */}
          <div className="lg:w-2/3">
            <h3 className="text-lg font-semibold mb-4">Events for {formatDate(currentDate)}</h3>
            <div className="space-y-4">
              {getEventsForDay(currentDate).map(event => (
                <div key={event.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-medium">{event.title}</h3>
                      {event.description && (
                        <p className="text-muted-foreground mt-1">{event.description}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectEvent(event);
                        }}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteEvent(event.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Time</p>
                      <p>
                        {formatTime(new Date(event.start))} - {formatTime(new Date(event.end))}
                        {event.isAllDay && <span className="ml-2">(All day)</span>}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Status</p>
                      <Badge variant="outline">{event.status}</Badge>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Location</p>
                      <p>{event.location || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Visibility</p>
                      <Badge variant="outline">{event.visibility}</Badge>
                    </div>
                  </div>
                  
                  {event.attendees && event.attendees.length > 0 && (
                    <div className="mt-4">
                      <p className="text-muted-foreground">Attendees</p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {event.attendees.map((attendee, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {attendee}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {event.meetingLink && (
                    <div className="mt-4">
                      <p className="text-muted-foreground">Meeting Link</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Video className="h-4 w-4 text-red-500" />
                        <a 
                          href={event.meetingLink} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-500 hover:underline"
                        >
                          {event.meetingLink}
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>

      {/* Event Modal */}
      {showEventModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">
              {selectedEvent ? 'Edit Event' : 'Create New Event'}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Title</label>
                <Input
                  value={newEvent.title || ''}
                  onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                  placeholder="Event title..."
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Start Time</label>
                  <Input
                    type="datetime-local"
                    value={newEvent.start ? new Date(newEvent.start).toISOString().slice(0, 16) : ''}
                    onChange={(e) => setNewEvent({...newEvent, start: new Date(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">End Time</label>
                  <Input
                    type="datetime-local"
                    value={newEvent.end ? new Date(newEvent.end).toISOString().slice(0, 16) : ''}
                    onChange={(e) => setNewEvent({...newEvent, end: new Date(e.target.value)})}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Status</label>
                  <select
                    value={newEvent.status || 'CONFIRMED'}
                    onChange={(e) => setNewEvent({...newEvent, status: e.target.value as any})}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="TENTATIVE">Tentative</option>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="CANCELLED">Cancelled</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Visibility</label>
                  <select
                    value={newEvent.visibility || 'PRIVATE'}
                    onChange={(e) => setNewEvent({...newEvent, visibility: e.target.value as any})}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="PUBLIC">Public</option>
                    <option value="PRIVATE">Private</option>
                    <option value="CONFIDENTIAL">Confidential</option>
                  </select>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="all-day"
                  checked={newEvent.isAllDay || false}
                  onChange={(e) => setNewEvent({...newEvent, isAllDay: e.target.checked})}
                  className="h-4 w-4 rounded border-input bg-background ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
                />
                <label htmlFor="all-day" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  All day event
                </label>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Location</label>
                <Input
                  value={newEvent.location || ''}
                  onChange={(e) => setNewEvent({...newEvent, location: e.target.value})}
                  placeholder="Meeting location or address..."
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Description</label>
                <Textarea
                  value={newEvent.description || ''}
                  onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
                  placeholder="Event description..."
                  rows={3}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Attendees</label>
                <Textarea
                  value={newEvent.attendees ? newEvent.attendees.join(', ') : ''}
                  onChange={(e) => setNewEvent({...newEvent, attendees: e.target.value.split(',').map(email => email.trim())})}
                  placeholder="Enter email addresses separated by commas..."
                  rows={2}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Meeting Link</label>
                <Input
                  value={newEvent.meetingLink || ''}
                  onChange={(e) => setNewEvent({...newEvent, meetingLink: e.target.value})}
                  placeholder="Meeting URL (Zoom, Google Meet, etc.)..."
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => {
                setShowEventModal(false);
                setSelectedEvent(null);
                setNewEvent({
                  title: '',
                  description: '',
                  start: new Date(),
                  end: new Date(Date.now() + 3600000),
                  isAllDay: false,
                  status: 'CONFIRMED',
                  visibility: 'PRIVATE'
                });
              }}>
                Cancel
              </Button>
              <Button onClick={handleCreateEvent}>
                {selectedEvent ? 'Update Event' : 'Create Event'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

export { AdvancedCalendar };