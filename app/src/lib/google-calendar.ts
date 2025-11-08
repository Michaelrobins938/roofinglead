import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';

// Google Calendar API configuration
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || `${process.env.APP_BASE_URL}/api/auth/google/callback`;

// Initialize OAuth2 client
export const oauth2Client = new OAuth2Client(
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_REDIRECT_URI
);

// Google Calendar service
export const calendar = google.calendar({ version: 'v3' });

export interface CalendarEvent {
  id?: string;
  summary: string;
  description?: string;
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
  attendees?: Array<{
    email: string;
    displayName?: string;
    responseStatus?: 'needsAction' | 'declined' | 'tentative' | 'accepted';
  }>;
  conferenceData?: {
    createRequest: {
      requestId: string;
      conferenceSolutionKey: {
        type: 'hangoutsMeet';
      };
    };
  };
  reminders?: {
    useDefault: boolean;
    overrides?: Array<{
      method: 'email' | 'popup';
      minutes: number;
    }>;
  };
}

export interface CreateEventRequest {
  summary: string;
  description?: string;
  startTime: string;
  endTime: string;
  attendeeEmails?: string[];
  timeZone?: string;
  createMeetLink?: boolean;
  reminderMinutes?: number[];
}

export class GoogleCalendarService {
  private auth: OAuth2Client;

  constructor(accessToken?: string, refreshToken?: string) {
    this.auth = oauth2Client;
    
    if (accessToken) {
      this.auth.setCredentials({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
    }
  }

  /**
   * Get authorization URL for OAuth flow
   */
  getAuthUrl(): string {
    const scopes = [
      'https://www.googleapis.com/auth/calendar',
      'https://www.googleapis.com/auth/calendar.events',
    ];

    return this.auth.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent',
    });
  }

  /**
   * Exchange authorization code for tokens
   */
  async getTokens(code: string) {
    const { tokens } = await this.auth.getToken(code);
    this.auth.setCredentials(tokens);
    return tokens;
  }

  /**
   * Set credentials for authenticated requests
   */
  setCredentials(accessToken: string, refreshToken?: string) {
    this.auth.setCredentials({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
  }

  /**
   * Create a calendar event
   */
  async createEvent(eventData: CreateEventRequest): Promise<CalendarEvent> {
    const event: CalendarEvent = {
      summary: eventData.summary,
      description: eventData.description,
      start: {
        dateTime: eventData.startTime,
        timeZone: eventData.timeZone || 'America/Chicago',
      },
      end: {
        dateTime: eventData.endTime,
        timeZone: eventData.timeZone || 'America/Chicago',
      },
      attendees: eventData.attendeeEmails?.map(email => ({
        email,
        responseStatus: 'needsAction' as const,
      })),
      reminders: {
        useDefault: false,
        overrides: eventData.reminderMinutes?.map(minutes => ({
          method: 'popup' as const,
          minutes,
        })) || [
          { method: 'popup', minutes: 10 },
          { method: 'email', minutes: 60 },
        ],
      },
    };

    // Add Google Meet link if requested
    if (eventData.createMeetLink) {
      event.conferenceData = {
        createRequest: {
          requestId: `meet-${Date.now()}`,
          conferenceSolutionKey: {
            type: 'hangoutsMeet',
          },
        },
      };
    }

    const response = await calendar.events.insert({
      auth: this.auth,
      calendarId: 'primary',
      requestBody: event,
      conferenceDataVersion: eventData.createMeetLink ? 1 : 0,
    });

    return response.data as CalendarEvent;
  }

  /**
   * Update a calendar event
   */
  async updateEvent(eventId: string, eventData: Partial<CreateEventRequest>): Promise<CalendarEvent> {
    const event: Partial<CalendarEvent> = {};

    if (eventData.summary) event.summary = eventData.summary;
    if (eventData.description) event.description = eventData.description;
    if (eventData.startTime) {
      event.start = {
        dateTime: eventData.startTime,
        timeZone: eventData.timeZone || 'America/Chicago',
      };
    }
    if (eventData.endTime) {
      event.end = {
        dateTime: eventData.endTime,
        timeZone: eventData.timeZone || 'America/Chicago',
      };
    }

    const response = await calendar.events.update({
      auth: this.auth,
      calendarId: 'primary',
      eventId,
      requestBody: event,
    });

    return response.data as CalendarEvent;
  }

  /**
   * Delete a calendar event
   */
  async deleteEvent(eventId: string): Promise<void> {
    await calendar.events.delete({
      auth: this.auth,
      calendarId: 'primary',
      eventId,
    });
  }

  /**
   * Get calendar events for a date range
   */
  async getEvents(startDate: string, endDate: string): Promise<CalendarEvent[]> {
    const response = await calendar.events.list({
      auth: this.auth,
      calendarId: 'primary',
      timeMin: startDate,
      timeMax: endDate,
      singleEvents: true,
      orderBy: 'startTime',
    });

    const items = response.data.items || [];
    // Map Google Schema$Event to our CalendarEvent shape
    return items.map((e) => ({
      id: e.id ?? undefined,
      summary: e.summary || '',
      description: e.description || undefined,
      start: {
        dateTime: e.start?.dateTime || e.start?.date || new Date().toISOString(),
        timeZone: e.start?.timeZone || 'UTC',
      },
      end: {
        dateTime: e.end?.dateTime || e.end?.date || new Date().toISOString(),
        timeZone: e.end?.timeZone || 'UTC',
      },
      attendees: e.attendees?.map((a) => ({
        email: a.email!,
        displayName: a.displayName || undefined,
        responseStatus: a.responseStatus as any,
      })),
      conferenceData: e.conferenceData as any,
      hangoutLink: e.hangoutLink || undefined,
    }));
  }

  /**
   * Get available time slots for booking
   */
  async getAvailableSlots(
    startDate: string,
    endDate: string,
    durationMinutes: number = 60
  ): Promise<Array<{ start: string; end: string }>> {
    const events = await this.getEvents(startDate, endDate);
    const busySlots: Array<{ start: Date; end: Date }> = [];

    // Convert events to busy time slots
    events.forEach(event => {
      if (event.start?.dateTime && event.end?.dateTime) {
        busySlots.push({
          start: new Date(event.start.dateTime),
          end: new Date(event.end.dateTime),
        });
      }
    });

    // Find available slots (simplified - in real app, consider working hours, etc.)
    const availableSlots: Array<{ start: string; end: string }> = [];
    const start = new Date(startDate);
    const end = new Date(endDate);

    // For demo purposes, return hourly slots that don't conflict
    for (let time = new Date(start); time < end; time.setHours(time.getHours() + 1)) {
      const slotEnd = new Date(time.getTime() + durationMinutes * 60000);
      
      const isConflicting = busySlots.some(busy => 
        (time >= busy.start && time < busy.end) ||
        (slotEnd > busy.start && slotEnd <= busy.end) ||
        (time <= busy.start && slotEnd >= busy.end)
      );

      if (!isConflicting) {
        availableSlots.push({
          start: time.toISOString(),
          end: slotEnd.toISOString(),
        });
      }
    }

    return availableSlots;
  }
}

export default GoogleCalendarService;

