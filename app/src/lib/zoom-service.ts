/**
 * Zoom API Integration Service
 * Handles meeting creation, management, and calendar integration
 */

import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import { addMinutes, format } from 'date-fns';

const prisma = new PrismaClient();

export interface ZoomMeetingRequest {
  topic: string;
  startTime: Date;
  duration?: number; // in minutes
  attendeeEmail?: string;
  attendeeName?: string;
  agenda?: string;
  password?: string;
}

export interface ZoomMeetingResponse {
  id: string;
  joinUrl: string;
  password?: string;
  startTime: string;
  duration: number;
}

export interface ZoomOAuthToken {
  access_token: string;
  token_type: string;
  refresh_token: string;
  expires_in: number;
  scope: string;
}

export class ZoomService {
  private clientId: string;
  private clientSecret: string;
  private redirectUri: string;
  private baseUrl: string = 'https://api.zoom.us/v2';

  constructor() {
    this.clientId = process.env.ZOOM_CLIENT_ID || '';
    this.clientSecret = process.env.ZOOM_CLIENT_SECRET || '';
    this.redirectUri = process.env.ZOOM_REDIRECT_URI || `${process.env.NEXT_PUBLIC_APP_URL}/api/zoom/callback`;
    
    if (!this.clientId || !this.clientSecret) {
      throw new Error('Zoom OAuth credentials are required');
    }
  }

  /**
   * Generate OAuth authorization URL
   */
  getAuthUrl(): string {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      scope: 'meeting:write meeting:read user:read',
    });

    return `https://zoom.us/oauth/authorize?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCodeForToken(code: string): Promise<ZoomOAuthToken> {
    try {
      const response = await axios.post('https://zoom.us/oauth/token', {
        grant_type: 'authorization_code',
        code,
        redirect_uri: this.redirectUri,
      }, {
        headers: {
          'Authorization': `Basic ${Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      return response.data;
    } catch (error) {
      console.error('Error exchanging code for token:', error);
      throw new Error('Failed to exchange authorization code');
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<ZoomOAuthToken> {
    try {
      const response = await axios.post('https://zoom.us/oauth/token', {
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
      }, {
        headers: {
          'Authorization': `Basic ${Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      return response.data;
    } catch (error) {
      console.error('Error refreshing token:', error);
      throw new Error('Failed to refresh access token');
    }
  }

  /**
   * Create a Zoom meeting
   */
  async createMeeting(request: ZoomMeetingRequest, accessToken: string): Promise<ZoomMeetingResponse> {
    try {
      const meetingData = {
        topic: request.topic,
        type: 2, // Scheduled meeting
        start_time: request.startTime.toISOString(),
        duration: request.duration || 15,
        timezone: 'America/Chicago',
        agenda: request.agenda || 'Forsythe AI Agency Demo',
        settings: {
          host_video: true,
          participant_video: true,
          join_before_host: true,
          mute_upon_entry: false,
          watermark: false,
          use_pmi: false,
          approval_type: 0, // Automatically approve
          audio: 'both',
          auto_recording: 'cloud',
          waiting_room: false,
        },
      };

      // Add password if provided
      if (request.password) {
        meetingData.settings.meeting_authentication = true;
        meetingData.password = request.password;
      }

      const response = await axios.post(
        `${this.baseUrl}/users/me/meetings`,
        meetingData,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        id: response.data.id.toString(),
        joinUrl: response.data.join_url,
        password: response.data.password,
        startTime: response.data.start_time,
        duration: response.data.duration,
      };
    } catch (error) {
      console.error('Error creating Zoom meeting:', error);
      throw new Error(`Failed to create meeting: ${error}`);
    }
  }

  /**
   * Create a demo meeting for a lead
   */
  async createDemoMeeting(
    accountId: string,
    contactId: string | null,
    callId: string | null,
    attendeeName?: string,
    attendeeEmail?: string,
    preferredTime?: Date
  ): Promise<ZoomMeetingResponse> {
    try {
      // Get account details
      const account = await prisma.account.findUnique({
        where: { id: accountId },
        include: { contacts: contactId ? { where: { id: contactId } } : false },
      });

      if (!account) {
        throw new Error('Account not found');
      }

      const contact = contactId ? account.contacts?.[0] : null;
      const meetingTime = preferredTime || addMinutes(new Date(), 30); // Default to 30 minutes from now

      const meetingRequest: ZoomMeetingRequest = {
        topic: `Forsythe AI Demo - ${account.name}`,
        startTime: meetingTime,
        duration: 15,
        attendeeEmail: attendeeEmail || contact?.email,
        attendeeName: attendeeName || contact?.name || 'Lead',
        agenda: `Demo of AI solutions for ${account.name}. We'll show you how our AI agents can help streamline your business operations and increase revenue.`,
        password: this.generateMeetingPassword(),
      };

      // For now, use a default access token - in production, you'd store this per user
      const accessToken = process.env.ZOOM_ACCESS_TOKEN || '';
      if (!accessToken) {
        throw new Error('Zoom access token not configured');
      }

      const meeting = await this.createMeeting(meetingRequest, accessToken);

      // Save meeting to database
      await prisma.zoomMeeting.create({
        data: {
          accountId,
          contactId,
          callId,
          zoomMeetingId: meeting.id,
          meetingUrl: meeting.joinUrl,
          password: meeting.password,
          startTime: meetingTime,
          duration: meeting.duration,
          topic: meetingRequest.topic,
          agenda: meetingRequest.agenda,
          attendeeEmail: meetingRequest.attendeeEmail,
          attendeeName: meetingRequest.attendeeName,
        },
      });

      return meeting;
    } catch (error) {
      console.error('Error creating demo meeting:', error);
      throw error;
    }
  }

  /**
   * Get meeting details
   */
  async getMeeting(meetingId: string, accessToken: string): Promise<any> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/meetings/${meetingId}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error('Error getting meeting:', error);
      throw new Error(`Failed to get meeting: ${error}`);
    }
  }

  /**
   * Update meeting details
   */
  async updateMeeting(meetingId: string, updates: any, accessToken: string): Promise<any> {
    try {
      const response = await axios.patch(
        `${this.baseUrl}/meetings/${meetingId}`,
        updates,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error('Error updating meeting:', error);
      throw new Error(`Failed to update meeting: ${error}`);
    }
  }

  /**
   * Delete a meeting
   */
  async deleteMeeting(meetingId: string, accessToken: string): Promise<void> {
    try {
      await axios.delete(
        `${this.baseUrl}/meetings/${meetingId}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
    } catch (error) {
      console.error('Error deleting meeting:', error);
      throw new Error(`Failed to delete meeting: ${error}`);
    }
  }

  /**
   * Generate a secure meeting password
   */
  private generateMeetingPassword(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let password = '';
    for (let i = 0; i < 6; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }

  /**
   * Format meeting time for display
   */
  formatMeetingTime(startTime: Date): string {
    return format(startTime, 'EEEE, MMMM do, yyyy \'at\' h:mm a');
  }

  /**
   * Send meeting invitation email (placeholder - would integrate with email service)
   */
  async sendMeetingInvitation(
    meetingUrl: string,
    attendeeEmail: string,
    attendeeName: string,
    meetingTime: Date,
    password?: string
  ): Promise<void> {
    // This would integrate with your email service (SendGrid, AWS SES, etc.)
    console.log(`Sending meeting invitation to ${attendeeEmail}`);
    console.log(`Meeting URL: ${meetingUrl}`);
    console.log(`Password: ${password}`);
    console.log(`Time: ${this.formatMeetingTime(meetingTime)}`);
    
    // TODO: Implement actual email sending
    // await emailService.send({
    //   to: attendeeEmail,
    //   subject: 'Forsythe AI Demo - Meeting Invitation',
    //   template: 'meeting-invitation',
    //   data: {
    //     attendeeName,
    //     meetingUrl,
    //     password,
    //     meetingTime: this.formatMeetingTime(meetingTime),
    //   },
    // });
  }
}

export const zoomService = new ZoomService();

