// src/lib/meeting-integrations.ts

import { prisma } from './prisma-tenant';
import { getCurrentTenantId } from './tenant';
import { MeetingProvider, MeetingStatus, AttendanceStatus, CalendarProvider } from '@prisma/client';

export interface MeetingDetails {
  topic: string;
  startTime: Date;
  duration: number; // in minutes
  timezone: string;
  agenda?: string;
  password?: string;
  settings?: {
    autoRecord?: boolean;
    allowRecording?: boolean;
    waitingRoom?: boolean;
    muteParticipants?: boolean;
    joinBeforeHost?: boolean;
  };
}

export interface MeetingAttendee {
  name: string;
  email: string;
  recordingConsent?: boolean;
}

export interface MeetingResponse {
  success: boolean;
  meetingId?: string;
  providerMeetingId?: string;
  meetingUrl?: string;
  error?: string;
}

export interface CalendarEventDetails {
  title: string;
  description?: string;
  start: Date;
  end: Date;
  attendees?: string[];
  timezone?: string;
}

export class MeetingIntegrationsService {
  /**
   * Create a new meeting using the specified provider
   */
  static async createMeeting(
    meetingDetails: MeetingDetails,
    attendees: MeetingAttendee[],
    provider: MeetingProvider = MeetingProvider.ZOOM,
    userId?: string
  ): Promise<MeetingResponse> {
    try {
      const tenantId = await getCurrentTenantId();
      if (!tenantId) {
        throw new Error('No tenant context available');
      }

      let meetingResult: any;

      switch (provider) {
        case MeetingProvider.ZOOM:
          meetingResult = await this.createZoomMeeting(meetingDetails);
          break;
        case MeetingProvider.GOOGLE_MEET:
          meetingResult = await this.createGoogleMeetEvent(meetingDetails, attendees);
          break;
        default:
          return { success: false, error: `Unsupported meeting provider: ${provider}` };
      }

      if (!meetingResult.success) {
        return meetingResult;
      }

      // Create meeting record in our database
      const meeting = await prisma.meeting.create({
        data: {
          accountId: meetingDetails['accountId'] || '', // This needs to come from context
          contactId: meetingDetails['contactId'], // This needs to come from context
          dealId: meetingDetails['dealId'], // This needs to come from context
          userId: userId,
          meetingProvider: provider,
          providerMeetingId: meetingResult.providerMeetingId,
          meetingUrl: meetingResult.meetingUrl,
          password: meetingDetails.password,
          startTime: meetingDetails.startTime,
          endTime: new Date(meetingDetails.startTime.getTime() + meetingDetails.duration * 60000),
          duration: meetingDetails.duration,
          topic: meetingDetails.topic,
          agenda: meetingDetails.agenda,
          status: MeetingStatus.SCHEDULED,
          timezone: meetingDetails.timezone,
          autoRecord: meetingDetails.settings?.autoRecord || false,
          allowRecording: meetingDetails.settings?.allowRecording || true,
          waitingRoom: meetingDetails.settings?.waitingRoom || false,
          muteParticipants: meetingDetails.settings?.muteParticipants || true,
          joinBeforeHost: meetingDetails.settings?.joinBeforeHost || false,
          tenantId: tenantId
        }
      });

      // Create attendance records
      for (const attendee of attendees) {
        await prisma.meetingAttendance.create({
          data: {
            meetingId: meeting.id,
            name: attendee.name,
            email: attendee.email,
            status: AttendanceStatus.PENDING,
            recordingConsent: attendee.recordingConsent || false
          }
        });
      }

      return {
        success: true,
        meetingId: meeting.id,
        providerMeetingId: meetingResult.providerMeetingId,
        meetingUrl: meetingResult.meetingUrl
      };
    } catch (error) {
      console.error('Error creating meeting:', error);
      return { 
        success: false, 
        error: (error as Error).message 
      };
    }
  }

  /**
   * Create a Zoom meeting
   */
  private static async createZoomMeeting(meetingDetails: MeetingDetails): Promise<MeetingResponse> {
    try {
      // In a real implementation, this would call the Zoom API
      // For now, we'll simulate the API call
      
      // Get the user's Zoom access token from their calendar integration
      const zoomIntegration = await prisma.calendarIntegration.findFirst({
        where: {
          provider: CalendarProvider.CUSTOM, // We'll need a separate Zoom integration model
          isActive: true
        }
      });

      // If no Zoom integration exists, return an error
      if (!zoomIntegration) {
        return {
          success: false,
          error: 'No Zoom integration found. Please connect your Zoom account.'
        };
      }

      // Simulate API call to Zoom
      const zoomMeeting = {
        id: `zoom-${Date.now()}`,
        join_url: `https://zoom.us/j/${Math.floor(100000000 + Math.random() * 900000000)}`,
        password: meetingDetails.password || '123456',
        start_time: meetingDetails.startTime.toISOString(),
        duration: meetingDetails.duration,
        timezone: meetingDetails.timezone,
        topic: meetingDetails.topic
      };

      return {
        success: true,
        providerMeetingId: zoomMeeting.id,
        meetingUrl: zoomMeeting.join_url
      };
    } catch (error) {
      console.error('Error creating Zoom meeting:', error);
      return { 
        success: false, 
        error: (error as Error).message 
      };
    }
  }

  /**
   * Create a Google Meet event
   */
  private static async createGoogleMeetEvent(
    meetingDetails: MeetingDetails, 
    attendees: MeetingAttendee[]
  ): Promise<MeetingResponse> {
    try {
      // Get the user's Google Calendar access token
      const googleIntegration = await prisma.calendarIntegration.findFirst({
        where: {
          provider: CalendarProvider.GOOGLE,
          isActive: true
        }
      });

      // If no Google integration exists, return an error
      if (!googleIntegration) {
        return {
          success: false,
          error: 'No Google Calendar integration found. Please connect your Google account.'
        };
      }

      // Simulate API call to Google Calendar to create event with Google Meet
      const googleEvent = {
        id: `event-${Date.now()}`,
        htmlLink: `https://calendar.google.com/calendar/event?eid=...`,
        conferenceData: {
          conferenceId: `meet-${Math.floor(1000000 + Math.random() * 9000000)}`,
          conferenceSolution: {
            name: 'Google Meet',
            conferenceId: `meet-${Math.floor(1000000 + Math.random() * 9000000)}`,
            iconUri: 'https://meet.google.com/images/meet_og_image.png'
          }
        },
        start: { dateTime: meetingDetails.startTime.toISOString() },
        end: { 
          dateTime: new Date(
            meetingDetails.startTime.getTime() + meetingDetails.duration * 60000
          ).toISOString() 
        }
      };

      return {
        success: true,
        providerMeetingId: googleEvent.id,
        meetingUrl: googleEvent.conferenceData?.conferenceSolution?.iconUri 
          ? `https://meet.google.com/${googleEvent.conferenceData.conferenceId}`
          : ''
      };
    } catch (error) {
      console.error('Error creating Google Meet event:', error);
      return { 
        success: false, 
        error: (error as Error).message 
      };
    }
  }

  /**
   * Update a meeting
   */
  static async updateMeeting(
    meetingId: string,
    meetingDetails: Partial<MeetingDetails>,
    attendees?: MeetingAttendee[]
  ): Promise<MeetingResponse> {
    try {
      // Fetch the existing meeting
      const meeting = await prisma.meeting.findUnique({
        where: { id: meetingId },
        include: { meetingAttendances: true }
      });

      if (!meeting) {
        return { success: false, error: 'Meeting not found' };
      }

      // Update the meeting in the provider system
      let updateResult: any;
      switch (meeting.meetingProvider) {
        case MeetingProvider.ZOOM:
          updateResult = await this.updateZoomMeeting(meeting.providerMeetingId, meetingDetails);
          break;
        case MeetingProvider.GOOGLE_MEET:
          updateResult = await this.updateGoogleMeetEvent(meeting.providerMeetingId, meetingDetails);
          break;
        default:
          return { success: false, error: `Unsupported meeting provider: ${meeting.meetingProvider}` };
      }

      if (!updateResult.success) {
        return updateResult;
      }

      // Update the meeting in our database
      const updatedMeeting = await prisma.meeting.update({
        where: { id: meetingId },
        data: {
          topic: meetingDetails.topic || meeting.topic,
          startTime: meetingDetails.startTime || meeting.startTime,
          endTime: meetingDetails.duration 
            ? new Date((meetingDetails.startTime || meeting.startTime).getTime() + (meetingDetails.duration || meeting.duration) * 60000)
            : meeting.endTime,
          duration: meetingDetails.duration !== undefined ? meetingDetails.duration : meeting.duration,
          agenda: meetingDetails.agenda || meeting.agenda,
          timezone: meetingDetails.timezone || meeting.timezone,
          ...(meetingDetails.settings && {
            autoRecord: meetingDetails.settings.autoRecord !== undefined ? meetingDetails.settings.autoRecord : meeting.autoRecord,
            allowRecording: meetingDetails.settings.allowRecording !== undefined ? meetingDetails.settings.allowRecording : meeting.allowRecording,
            waitingRoom: meetingDetails.settings.waitingRoom !== undefined ? meetingDetails.settings.waitingRoom : meeting.waitingRoom,
            muteParticipants: meetingDetails.settings.muteParticipants !== undefined ? meetingDetails.settings.muteParticipants : meeting.muteParticipants,
            joinBeforeHost: meetingDetails.settings.joinBeforeHost !== undefined ? meetingDetails.settings.joinBeforeHost : meeting.joinBeforeHost,
          })
        }
      });

      // Update attendees if provided
      if (attendees && attendees.length > 0) {
        // First, remove all existing attendees
        await prisma.meetingAttendance.deleteMany({
          where: { meetingId }
        });

        // Then add new attendees
        for (const attendee of attendees) {
          await prisma.meetingAttendance.create({
            data: {
              meetingId,
              name: attendee.name,
              email: attendee.email,
              status: AttendanceStatus.PENDING,
              recordingConsent: attendee.recordingConsent || false
            }
          });
        }
      }

      return {
        success: true,
        meetingId: updatedMeeting.id,
        providerMeetingId: updatedMeeting.providerMeetingId,
        meetingUrl: updatedMeeting.meetingUrl
      };
    } catch (error) {
      console.error('Error updating meeting:', error);
      return { 
        success: false, 
        error: (error as Error).message 
      };
    }
  }

  /**
   * Update Zoom meeting
   */
  private static async updateZoomMeeting(
    providerMeetingId: string,
    meetingDetails: Partial<MeetingDetails>
  ): Promise<MeetingResponse> {
    try {
      // In a real implementation, this would call the Zoom API to update the meeting
      // For now, we'll simulate the API call
      
      // Simulate Zoom API update
      return {
        success: true,
        providerMeetingId,
        meetingUrl: `https://zoom.us/j/${providerMeetingId.split('-')[1] || '123456789'}`
      };
    } catch (error) {
      console.error('Error updating Zoom meeting:', error);
      return { 
        success: false, 
        error: (error as Error).message 
      };
    }
  }

  /**
   * Update Google Meet event
   */
  private static async updateGoogleMeetEvent(
    providerMeetingId: string,
    meetingDetails: Partial<MeetingDetails>
  ): Promise<MeetingResponse> {
    try {
      // In a real implementation, this would call the Google Calendar API to update the event
      // For now, we'll simulate the API call
      
      // Simulate Google Calendar API update
      return {
        success: true,
        providerMeetingId,
        meetingUrl: `https://meet.google.com/${providerMeetingId.replace('event-', 'meet-')}`
      };
    } catch (error) {
      console.error('Error updating Google Meet event:', error);
      return { 
        success: false, 
        error: (error as Error).message 
      };
    }
  }

  /**
   * Cancel a meeting
   */
  static async cancelMeeting(meetingId: string): Promise<{ success: boolean; error?: string }> {
    try {
      // Fetch the meeting
      const meeting = await prisma.meeting.findUnique({
        where: { id: meetingId }
      });

      if (!meeting) {
        return { success: false, error: 'Meeting not found' };
      }

      // Remove the meeting from the provider system
      let cancelResult: any;
      switch (meeting.meetingProvider) {
        case MeetingProvider.ZOOM:
          cancelResult = await this.cancelZoomMeeting(meeting.providerMeetingId);
          break;
        case MeetingProvider.GOOGLE_MEET:
          cancelResult = await this.cancelGoogleMeetEvent(meeting.providerMeetingId);
          break;
        default:
          return { success: false, error: `Unsupported meeting provider: ${meeting.meetingProvider}` };
      }

      if (!cancelResult.success) {
        return cancelResult;
      }

      // Update the meeting status in our database
      await prisma.meeting.update({
        where: { id: meetingId },
        data: {
          status: MeetingStatus.CANCELLED
        }
      });

      return { success: true };
    } catch (error) {
      console.error('Error canceling meeting:', error);
      return { 
        success: false, 
        error: (error as Error).message 
      };
    }
  }

  /**
   * Cancel Zoom meeting
   */
  private static async cancelZoomMeeting(providerMeetingId: string): Promise<{ success: boolean; error?: string }> {
    try {
      // In a real implementation, this would call the Zoom API to delete the meeting
      // For now, we'll simulate the API call
      
      return { success: true };
    } catch (error) {
      console.error('Error canceling Zoom meeting:', error);
      return { 
        success: false, 
        error: (error as Error).message 
      };
    }
  }

  /**
   * Cancel Google Meet event
   */
  private static async cancelGoogleMeetEvent(providerMeetingId: string): Promise<{ success: boolean; error?: string }> {
    try {
      // In a real implementation, this would call the Google Calendar API to delete the event
      // For now, we'll simulate the API call
      
      return { success: true };
    } catch (error) {
      console.error('Error canceling Google Meet event:', error);
      return { 
        success: false, 
        error: (error as Error).message 
      };
    }
  }

  /**
   * Handle meeting attendance
   */
  static async updateMeetingAttendance(
    meetingId: string,
    email: string,
    status: AttendanceStatus,
    joinTime?: Date,
    leaveTime?: Date
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Find the attendance record
      const attendance = await prisma.meetingAttendance.findFirst({
        where: {
          meetingId,
          email
        }
      });

      if (!attendance) {
        return { success: false, error: 'Attendance record not found' };
      }

      // Update the attendance record
      await prisma.meetingAttendance.update({
        where: { id: attendance.id },
        data: {
          status,
          ...(joinTime && { joinTime }),
          ...(leaveTime && { leaveTime }),
          ...(joinTime && leaveTime && {
            duration: Math.floor((leaveTime.getTime() - joinTime.getTime()) / 1000) // in seconds
          })
        }
      });

      // If the meeting is completed and all attendees have left, update meeting status
      if (status === AttendanceStatus.LEFT) {
        const allAttendeesLeft = await prisma.meetingAttendance.findFirst({
          where: {
            meetingId,
            status: { not: AttendanceStatus.LEFT }
          }
        });

        if (!allAttendeesLeft) {
          await prisma.meeting.update({
            where: { id: meetingId },
            data: { 
              status: MeetingStatus.COMPLETED,
              endTime: leaveTime || new Date()
            }
          });
        }
      }

      return { success: true };
    } catch (error) {
      console.error('Error updating meeting attendance:', error);
      return { 
        success: false, 
        error: (error as Error).message 
      };
    }
  }

  /**
   * Get user's calendar availability
   */
  static async getUserAvailability(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<Array<{ start: Date; end: Date; available: boolean }>> {
    try {
      // Get the user's calendar integration
      const calendarIntegration = await prisma.calendarIntegration.findFirst({
        where: {
          userId,
          provider: CalendarProvider.GOOGLE, // For now, assuming Google
          isActive: true
        }
      });

      if (!calendarIntegration) {
        throw new Error('No calendar integration found');
      }

      // Get the user's availability settings
      const availability = await prisma.meetingAvailability.findFirst({
        where: {
          userId
        }
      });

      if (!availability) {
        throw new Error('No availability settings found');
      }

      // In a real implementation, this would sync with the calendar provider
      // to get actual busy times and compare with availability settings
      // For now, we'll return a simplified version based on availability settings
      
      return [
        {
          start: startDate,
          end: endDate,
          available: true // In a real app, this would check against actual calendar events
        }
      ];
    } catch (error) {
      console.error('Error getting user availability:', error);
      throw error;
    }
  }
}