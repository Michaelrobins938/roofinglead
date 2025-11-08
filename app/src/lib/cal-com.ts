import { PrismaClient } from '@prisma/client';

// Cal.com API configuration
const CALCOM_API_KEY = process.env.CALCOM_API_KEY;
const CALCOM_WEBHOOK_SECRET = process.env.CALCOM_WEBHOOK_SECRET;
const CALCOM_BASE_URL = process.env.CALCOM_BASE_URL || 'https://api.cal.com/v1';

export interface CalComEvent {
  id: number;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  attendees: Array<{
    email: string;
    name?: string;
  }>;
  location?: string;
  metadata?: Record<string, any>;
  status: 'ACCEPTED' | 'PENDING' | 'CANCELLED' | 'REJECTED';
  eventTypeId: number;
  userId: number;
}

export interface CreateBookingRequest {
  eventTypeId: number;
  start: string;
  end: string;
  responses: {
    name: string;
    email: string;
    notes?: string;
  };
  timeZone?: string;
  language?: string;
  metadata?: Record<string, any>;
}

export interface CalComEventType {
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
  schedulingType?: 'ROUND_ROBIN' | 'COLLECTIVE' | 'MANAGED';
}

export class CalComService {
  private apiKey: string;
  private baseUrl: string;
  private prisma: PrismaClient;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || CALCOM_API_KEY || '';
    this.baseUrl = CALCOM_BASE_URL;
    this.prisma = new PrismaClient();
  }

  /**
   * Make authenticated request to Cal.com API
   */
  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`Cal.com API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get user's event types
   */
  async getEventTypes(): Promise<CalComEventType[]> {
    const data = await this.makeRequest('/event-types');
    return data.event_types || [];
  }

  /**
   * Create a new booking
   */
  async createBooking(bookingData: CreateBookingRequest): Promise<CalComEvent> {
    const data = await this.makeRequest('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });

    return data.booking;
  }

  /**
   * Get booking by ID
   */
  async getBooking(bookingId: number): Promise<CalComEvent> {
    const data = await this.makeRequest(`/bookings/${bookingId}`);
    return data.booking;
  }

  /**
   * Cancel a booking
   */
  async cancelBooking(bookingId: number, reason?: string): Promise<void> {
    await this.makeRequest(`/bookings/${bookingId}`, {
      method: 'DELETE',
      body: JSON.stringify({ reason }),
    });
  }

  /**
   * Reschedule a booking
   */
  async rescheduleBooking(bookingId: number, start: string, end: string): Promise<CalComEvent> {
    const data = await this.makeRequest(`/bookings/${bookingId}`, {
      method: 'PATCH',
      body: JSON.stringify({ start, end }),
    });

    return data.booking;
  }

  /**
   * Get user's bookings
   */
  async getBookings(startDate?: string, endDate?: string): Promise<CalComEvent[]> {
    const params = new URLSearchParams();
    if (startDate) params.append('start', startDate);
    if (endDate) params.append('end', endDate);

    const endpoint = `/bookings${params.toString() ? `?${params.toString()}` : ''}`;
    const data = await this.makeRequest(endpoint);
    return data.bookings || [];
  }

  /**
   * Create a booking with Retell AI integration
   */
  async createRetellBooking(
    eventTypeId: number,
    startTime: string,
    endTime: string,
    attendeeEmail: string,
    attendeeName: string,
    accountId?: string,
    retellConfigId?: string
  ): Promise<CalComEvent> {
    const bookingData: CreateBookingRequest = {
      eventTypeId,
      start: startTime,
      end: endTime,
      responses: {
        name: attendeeName,
        email: attendeeEmail,
      },
      timeZone: 'America/Chicago',
      metadata: {
        accountId,
        retellConfigId,
        aiEnabled: true,
        platform: 'forsythe',
      },
    };

    const booking = await this.createBooking(bookingData);

    // Log the booking creation in our database
    if (accountId) {
      await this.prisma.activity.create({
        data: {
          accountId,
          type: 'CALCOM_BOOKING_CREATED',
          meta: { title: booking.title },
        },
      });
    }

    return booking;
  }

  /**
   * Generate Cal.com embed URL for inline scheduling
   */
  generateEmbedUrl(username: string, eventTypeSlug?: string, options?: {
    hideEventTypeDetails?: boolean;
    theme?: 'light' | 'dark';
    layout?: 'month_view' | 'week_view' | 'column_view';
  }): string {
    const baseUrl = `https://cal.com/${username}`;
    const params = new URLSearchParams();

    if (eventTypeSlug) {
      params.append('eventType', eventTypeSlug);
    }

    if (options?.hideEventTypeDetails) {
      params.append('hideEventTypeDetails', 'true');
    }

    if (options?.theme) {
      params.append('theme', options.theme);
    }

    if (options?.layout) {
      params.append('layout', options.layout);
    }

    return `${baseUrl}${params.toString() ? `?${params.toString()}` : ''}`;
  }

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(payload: string, signature: string): boolean {
    if (!CALCOM_WEBHOOK_SECRET) {
      console.warn('Cal.com webhook secret not configured');
      return false;
    }

    // In a real implementation, you would verify the signature
    // For now, we'll just check if the signature exists
    return signature.length > 0;
  }

  /**
   * Handle webhook events
   */
  async handleWebhook(eventType: string, data: any): Promise<void> {
    console.log(`Cal.com webhook received: ${eventType}`, data);

    switch (eventType) {
      case 'BOOKING_CREATED':
        await this.handleBookingCreated(data);
        break;
      case 'BOOKING_CANCELLED':
        await this.handleBookingCancelled(data);
        break;
      case 'BOOKING_RESCHEDULED':
        await this.handleBookingRescheduled(data);
        break;
      default:
        console.log(`Unhandled webhook event: ${eventType}`);
    }
  }

  private async handleBookingCreated(data: any): Promise<void> {
    const { booking } = data;
    
    // Update our database with the booking information
    await this.prisma.activity.create({
      data: {
        type: 'CALCOM_BOOKING_CREATED',
        meta: {
          bookingId: booking.id,
          title: booking.title,
          startTime: booking.startTime,
          endTime: booking.endTime,
          attendees: booking.attendees,
          accountId: booking.metadata?.accountId,
          retellConfigId: booking.metadata?.retellConfigId,
        },
      },
    });
  }

  private async handleBookingCancelled(data: any): Promise<void> {
    const { booking } = data;
    
    await this.prisma.activity.create({
      data: {
        type: 'CALCOM_BOOKING_CANCELLED',
        meta: {
          bookingId: booking.id,
          title: booking.title,
          accountId: booking.metadata?.accountId,
        },
      },
    });
  }

  private async handleBookingRescheduled(data: any): Promise<void> {
    const { booking, oldBooking } = data;
    
    await this.prisma.activity.create({
      data: {
        type: 'CALCOM_BOOKING_RESCHEDULED',
        meta: {
          bookingId: booking.id,
          title: booking.title,
          oldStartTime: oldBooking.startTime,
          newStartTime: booking.startTime,
          accountId: booking.metadata?.accountId,
        },
      },
    });
  }
}

export default CalComService;

