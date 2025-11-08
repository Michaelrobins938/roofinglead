"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Calendar, Clock, Users, Video, Link as LinkIcon, CheckCircle, XCircle } from 'lucide-react';
import { useGoogleAnalytics } from '@/lib/google-analytics';

interface CalendarSchedulerProps {
  accountId?: string;
  accountName?: string;
  contactEmail?: string;
  onEventCreated?: (eventId: string) => void;
}

interface TimeSlot {
  start: string;
  end: string;
  available: boolean;
}

export function CalendarScheduler({ 
  accountId, 
  accountName, 
  contactEmail,
  onEventCreated 
}: CalendarSchedulerProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [eventTitle, setEventTitle] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [attendeeEmail, setAttendeeEmail] = useState(contactEmail || '');
  const [createMeetLink, setCreateMeetLink] = useState(true);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [lastStatus, setLastStatus] = useState<{
    success: boolean;
    message: string;
    eventId?: string;
  } | null>(null);

  const analytics = useGoogleAnalytics();

  useEffect(() => {
    checkCalendarConnection();
    if (accountName && !eventTitle) {
      setEventTitle(`Demo with ${accountName}`);
    }
  }, [accountName, eventTitle]);

  const checkCalendarConnection = async () => {
    try {
      const response = await fetch('/api/calendar/auth');
      if (response.ok) {
        setIsConnected(true);
      }
    } catch (error) {
      console.error('Error checking calendar connection:', error);
    }
  };

  const connectCalendar = async () => {
    try {
      const response = await fetch('/api/calendar/auth');
      const data = await response.json();
      
      if (data.success) {
        window.open(data.authUrl, '_blank');
      }
    } catch (error) {
      console.error('Error connecting calendar:', error);
    }
  };

  const fetchAvailableSlots = async () => {
    if (!selectedDate) return;

    setIsLoading(true);
    try {
      const startDate = new Date(selectedDate);
      const endDate = new Date(selectedDate);
      endDate.setDate(endDate.getDate() + 1);

      const response = await fetch(
        `/api/calendar/events?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`
      );
      
      if (response.ok) {
        const data = await response.json();
        // Generate time slots for the selected date
        const slots = generateTimeSlots(selectedDate, data.data || []);
        setAvailableSlots(slots);
      }
    } catch (error) {
      console.error('Error fetching available slots:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateTimeSlots = (date: string, existingEvents: any[]): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    const selectedDate = new Date(date);
    
    // Generate hourly slots from 9 AM to 5 PM
    for (let hour = 9; hour < 17; hour++) {
      const start = new Date(selectedDate);
      start.setHours(hour, 0, 0, 0);
      
      const end = new Date(selectedDate);
      end.setHours(hour + 1, 0, 0, 0);

      // Check if this slot conflicts with existing events
      const hasConflict = existingEvents.some(event => {
        const eventStart = new Date(event.start.dateTime);
        const eventEnd = new Date(event.end.dateTime);
        return (start < eventEnd && end > eventStart);
      });

      slots.push({
        start: start.toISOString(),
        end: end.toISOString(),
        available: !hasConflict,
      });
    }

    return slots;
  };

  const createEvent = async () => {
    if (!selectedDate || !selectedTime || !eventTitle || !attendeeEmail) {
      setLastStatus({
        success: false,
        message: 'Please fill in all required fields'
      });
      return;
    }

    setIsLoading(true);
    setLastStatus(null);

    try {
      const [date, time] = selectedTime.split('T');
      const startDateTime = new Date(selectedDate + 'T' + time);
      const endDateTime = new Date(startDateTime.getTime() + 60 * 60 * 1000); // 1 hour duration

      const eventData = {
        summary: eventTitle,
        description: eventDescription,
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
        attendeeEmails: [attendeeEmail],
        timeZone: 'America/Chicago',
        createMeetLink,
        custom_parameters: {
          accountId,
          accountName,
        },
      };

      const response = await fetch('/api/calendar/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData),
      });

      const data = await response.json();

      if (data.success) {
        setLastStatus({
          success: true,
          message: 'Calendar event created successfully!',
          eventId: data.data.id
        });

        // Track analytics
        analytics.trackCalendarEventCreated('demo_booking', accountId);
        
        // Clear form
        setEventTitle('');
        setEventDescription('');
        setSelectedDate('');
        setSelectedTime('');
        
        // Call callback if provided
        if (onEventCreated && data.data.id) {
          onEventCreated(data.data.id);
        }
      } else {
        setLastStatus({
          success: false,
          message: data.error || 'Failed to create calendar event'
        });
      }
    } catch (error) {
      setLastStatus({
        success: false,
        message: 'Network error. Please try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimeSlot = (start: string) => {
    const date = new Date(start);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  if (!isConnected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-gold" />
            Connect Google Calendar
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-text-muted">
            Connect your Google Calendar to schedule demos and meetings with clients.
          </p>
          <Button 
            onClick={connectCalendar}
            className="bg-gold text-black hover:opacity-90"
          >
            <LinkIcon className="h-4 w-4 mr-2" />
            Connect Google Calendar
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-gold" />
          Schedule Meeting
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label htmlFor="eventTitle" className="block text-sm font-medium mb-1">
            Event Title *
          </label>
          <Input
            id="eventTitle"
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
            placeholder="Demo with [Company Name]"
          />
        </div>

        <div>
          <label htmlFor="eventDescription" className="block text-sm font-medium mb-1">
            Description
          </label>
          <Input
            id="eventDescription"
            value={eventDescription}
            onChange={(e) => setEventDescription(e.target.value)}
            placeholder="Brief description of the meeting"
          />
        </div>

        <div>
          <label htmlFor="attendeeEmail" className="block text-sm font-medium mb-1">
            Attendee Email *
          </label>
          <Input
            id="attendeeEmail"
            type="email"
            value={attendeeEmail}
            onChange={(e) => setAttendeeEmail(e.target.value)}
            placeholder="client@company.com"
          />
        </div>

        <div>
          <label htmlFor="date" className="block text-sm font-medium mb-1">
            Select Date *
          </label>
          <Input
            id="date"
            type="date"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setSelectedTime('');
              setAvailableSlots([]);
            }}
            min={new Date().toISOString().split('T')[0]}
          />
        </div>

        {selectedDate && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium">
                Available Time Slots *
              </label>
              <Button
                size="sm"
                variant="outline"
                onClick={fetchAvailableSlots}
                disabled={isLoading}
              >
                <Clock className="h-4 w-4 mr-1" />
                Refresh
              </Button>
            </div>
            
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
              {availableSlots.map((slot, index) => (
                <Button
                  key={index}
                  variant={selectedTime === slot.start ? "default" : "outline"}
                  size="sm"
                  disabled={!slot.available}
                  onClick={() => setSelectedTime(slot.start)}
                  className={!slot.available ? "opacity-50" : ""}
                >
                  {formatTimeSlot(slot.start)}
                </Button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="createMeetLink"
            checked={createMeetLink}
            onChange={(e) => setCreateMeetLink(e.target.checked)}
            className="rounded"
          />
          <label htmlFor="createMeetLink" className="text-sm">
            <Video className="h-4 w-4 inline mr-1" />
            Create Google Meet link
          </label>
        </div>

        {lastStatus && (
          <div className={`flex items-center gap-2 p-3 rounded-lg ${
            lastStatus.success 
              ? 'bg-green-500/10 text-green-600 border border-green-500/20' 
              : 'bg-red-500/10 text-red-600 border border-red-500/20'
          }`}>
            {lastStatus.success ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
            <span className="text-sm">{lastStatus.message}</span>
          </div>
        )}

        <Button 
          onClick={createEvent} 
          disabled={isLoading || !selectedDate || !selectedTime || !eventTitle || !attendeeEmail}
          className="w-full bg-gold text-black hover:opacity-90"
        >
          {isLoading ? (
            <>
              <Clock className="h-4 w-4 mr-2 animate-spin" />
              Creating Event...
            </>
          ) : (
            <>
              <Calendar className="h-4 w-4 mr-2" />
              Create Calendar Event
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
