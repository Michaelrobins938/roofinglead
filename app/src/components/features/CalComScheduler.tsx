"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Clock, Users, Video, Link as LinkIcon, CheckCircle, XCircle, Bot } from 'lucide-react';
import { useGoogleAnalytics } from '@/lib/google-analytics';

interface CalComSchedulerProps {
  accountId?: string;
  accountName?: string;
  contactEmail?: string;
  contactName?: string;
  onBookingCreated?: (bookingId: number) => void;
}

interface CalComEventType {
  id: number;
  title: string;
  slug: string;
  description?: string;
  length: number;
  locations: Array<{
    type: string;
    displayLocationPublicly?: boolean;
  }>;
  metadata?: Record<string, any>;
}

export function CalComScheduler({ 
  accountId, 
  accountName, 
  contactEmail,
  contactName,
  onBookingCreated 
}: CalComSchedulerProps) {
  const [eventTypes, setEventTypes] = useState<CalComEventType[]>([]);
  const [selectedEventType, setSelectedEventType] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [attendeeName, setAttendeeName] = useState(contactName || '');
  const [attendeeEmail, setAttendeeEmail] = useState(contactEmail || '');
  const [attendeeNotes, setAttendeeNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastStatus, setLastStatus] = useState<{
    success: boolean;
    message: string;
    bookingId?: number;
  } | null>(null);
  const [availableSlots, setAvailableSlots] = useState<Array<{ start: string; end: string }>>([]);

  const analytics = useGoogleAnalytics();

  useEffect(() => {
    fetchEventTypes();
    if (accountName && !attendeeNotes) {
      setAttendeeNotes(`Demo with ${accountName}`);
    }
  }, [accountName, attendeeNotes]);

  const fetchEventTypes = async () => {
    try {
      const response = await fetch('/api/cal-com/event-types');
      const data = await response.json();
      
      if (data.success) {
        setEventTypes(data.data);
        // Auto-select first event type if only one available
        if (data.data.length === 1) {
          setSelectedEventType(data.data[0].id);
        }
      }
    } catch (error) {
      console.error('Error fetching event types:', error);
    }
  };

  const fetchAvailableSlots = async () => {
    if (!selectedEventType || !selectedDate) return;

    setIsLoading(true);
    try {
      const startDate = new Date(selectedDate);
      const endDate = new Date(selectedDate);
      endDate.setDate(endDate.getDate() + 1);

      const response = await fetch(
        `/api/cal-com/events?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`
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

  const generateTimeSlots = (date: string, existingBookings: any[]): Array<{ start: string; end: string }> => {
    const slots: Array<{ start: string; end: string }> = [];
    const selectedDate = new Date(date);
    
    // Get selected event type duration
    const eventType = eventTypes.find(et => et.id === selectedEventType);
    const duration = eventType?.length || 60; // Default to 60 minutes
    
    // Generate hourly slots from 9 AM to 5 PM
    for (let hour = 9; hour < 17; hour++) {
      const start = new Date(selectedDate);
      start.setHours(hour, 0, 0, 0);
      
      const end = new Date(selectedDate);
      end.setHours(hour + (duration / 60), 0, 0, 0);

      // Check if this slot conflicts with existing bookings
      const hasConflict = existingBookings.some(booking => {
        const bookingStart = new Date(booking.startTime);
        const bookingEnd = new Date(booking.endTime);
        return (start < bookingEnd && end > bookingStart);
      });

      if (!hasConflict) {
        slots.push({
          start: start.toISOString(),
          end: end.toISOString(),
        });
      }
    }

    return slots;
  };

  const createBooking = async () => {
    if (!selectedEventType || !selectedDate || !selectedTime || !attendeeName || !attendeeEmail) {
      setLastStatus({
        success: false,
        message: 'Please fill in all required fields'
      });
      return;
    }

    setIsLoading(true);
    setLastStatus(null);

    try {
      const bookingData = {
        eventTypeId: selectedEventType,
        startTime: selectedTime,
        endTime: new Date(new Date(selectedTime).getTime() + (eventTypes.find(et => et.id === selectedEventType)?.length || 60) * 60000).toISOString(),
        attendeeEmail,
        attendeeName,
        accountId,
        retellConfigId: accountId, // Use account ID as retell config ID for now
      };

      const response = await fetch('/api/cal-com/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData),
      });

      const data = await response.json();

      if (data.success) {
        setLastStatus({
          success: true,
          message: 'Booking created successfully!',
          bookingId: data.data.id
        });

        // Track analytics
        analytics.trackCalendarEventCreated('calcom_booking', accountId);
        
        // Clear form
        setSelectedDate('');
        setSelectedTime('');
        setAvailableSlots([]);
        
        // Call callback if provided
        if (onBookingCreated && data.data.id) {
          onBookingCreated(data.data.id);
        }
      } else {
        setLastStatus({
          success: false,
          message: data.error || 'Failed to create booking'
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

  const selectedEventTypeData = eventTypes.find(et => et.id === selectedEventType);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-gold" />
          Schedule with Cal.com
          <Bot className="h-4 w-4 text-blue-500" />
        </CardTitle>
        <p className="text-sm text-text-muted">
          AI-powered meeting scheduling with Retell AI integration
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label htmlFor="eventType" className="block text-sm font-medium mb-1">
            Meeting Type *
          </label>
          <Select value={selectedEventType?.toString() || ''} onValueChange={(value) => {
            setSelectedEventType(parseInt(value));
            setSelectedDate('');
            setSelectedTime('');
            setAvailableSlots([]);
          }}>
            <SelectTrigger>
              <SelectValue placeholder="Select meeting type" />
            </SelectTrigger>
            <SelectContent>
              {eventTypes.map((eventType) => (
                <SelectItem key={eventType.id} value={eventType.id.toString()}>
                  {eventType.title} ({eventType.length} min)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedEventTypeData?.description && (
            <p className="text-xs text-text-muted mt-1">{selectedEventTypeData.description}</p>
          )}
        </div>

        <div>
          <label htmlFor="attendeeName" className="block text-sm font-medium mb-1">
            Attendee Name *
          </label>
          <Input
            id="attendeeName"
            value={attendeeName}
            onChange={(e) => setAttendeeName(e.target.value)}
            placeholder="Full name"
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
            placeholder="email@company.com"
          />
        </div>

        <div>
          <label htmlFor="attendeeNotes" className="block text-sm font-medium mb-1">
            Notes
          </label>
          <Input
            id="attendeeNotes"
            value={attendeeNotes}
            onChange={(e) => setAttendeeNotes(e.target.value)}
            placeholder="Additional notes for the meeting"
          />
        </div>

        {selectedEventType && (
          <>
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
                      onClick={() => setSelectedTime(slot.start)}
                    >
                      {formatTimeSlot(slot.start)}
                    </Button>
                  ))}
                </div>
                
                {availableSlots.length === 0 && (
                  <p className="text-sm text-text-muted text-center py-4">
                    No available slots found for this date
                  </p>
                )}
              </div>
            )}
          </>
        )}

        {selectedEventTypeData?.locations?.some(loc => loc.type === 'integrations:google:meet') && (
          <div className="flex items-center space-x-2 p-3 bg-blue-50 rounded-lg">
            <Video className="h-4 w-4 text-blue-600" />
            <span className="text-sm text-blue-800">
              This meeting will include a Google Meet link
            </span>
          </div>
        )}

        {selectedEventTypeData?.metadata?.retellEnabled && (
          <div className="flex items-center space-x-2 p-3 bg-purple-50 rounded-lg">
            <Bot className="h-4 w-4 text-purple-600" />
            <span className="text-sm text-purple-800">
              AI-powered meeting with Retell AI
            </span>
          </div>
        )}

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
          onClick={createBooking} 
          disabled={isLoading || !selectedEventType || !selectedDate || !selectedTime || !attendeeName || !attendeeEmail}
          className="w-full bg-gold text-black hover:opacity-90"
        >
          {isLoading ? (
            <>
              <Clock className="h-4 w-4 mr-2 animate-spin" />
              Creating Booking...
            </>
          ) : (
            <>
              <Calendar className="h-4 w-4 mr-2" />
              Create Cal.com Booking
            </>
          )}
        </Button>

        <div className="text-xs text-text-muted text-center">
          Powered by Cal.com with Retell AI integration
        </div>
      </CardContent>
    </Card>
  );
}
