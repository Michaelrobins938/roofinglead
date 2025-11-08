// src/lib/meeting-automation.ts

import { serverPrisma as prisma } from './server-prisma-tenant';
import { MeetingStatus, MeetingProvider, AttendanceStatus } from '@prisma/client';
import { MeetingIntegrationsService } from './meeting-integrations';

export class MeetingAutomationService {
  /**
   * Send automated meeting reminders
   */
  static async sendMeetingReminders(minutesBefore: number = 15) {
    try {
      const now = new Date();
      const reminderTime = new Date(now.getTime() + minutesBefore * 60000);
      
      // Find meetings that start in the specified time window
      const upcomingMeetings = await prisma.meeting.findMany({
        where: {
          startTime: {
            gte: new Date(reminderTime.getTime() - 5 * 60000), // 5 min buffer to catch meetings
            lte: reminderTime
          },
          status: MeetingStatus.SCHEDULED
        },
        include: {
          meetingAttendances: true,
          account: true,
          contact: true
        }
      });

      let remindersSent = 0;
      
      for (const meeting of upcomingMeetings) {
        // Send reminder to each attendee
        for (const attendance of meeting.meetingAttendances) {
          // In a real implementation, this would send an email/SMS reminder
          console.log(`Sending reminder for meeting ${meeting.topic} to ${attendance.email} at ${minutesBefore} minutes before`);
          
          // Create a notification or send email/SMS
          await this.sendMeetingReminderNotification(
            attendance.email,
            meeting.topic,
            meeting.meetingUrl,
            meeting.startTime,
            attendance.name
          );
        }
        
        remindersSent++;
      }
      
      return { success: true, remindersSent };
    } catch (error) {
      console.error('Error sending meeting reminders:', error);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Send meeting reminder notification
   */
  private static async sendMeetingReminderNotification(
    email: string,
    topic: string,
    meetingUrl: string,
    startTime: Date,
    attendeeName: string
  ) {
    // In a real implementation, this would:
    // 1. Send an email using your email service (SendGrid, etc.)
    // 2. Send an SMS if the attendee has a phone number
    // 3. Create a notification in the app
    
    console.log(`Reminder sent to ${email} for meeting "${topic}" at ${startTime}`);
    return { success: true };
  }

  /**
   * Create follow-up tasks after meetings
   */
  static async createFollowUpTasks(meetingId: string) {
    try {
      const meeting = await prisma.meeting.findUnique({
        where: { id: meetingId },
        include: {
          account: true,
          contact: true,
          deal: true
        }
      });

      if (!meeting) {
        throw new Error('Meeting not found');
      }

      // Create a follow-up task after the meeting
      const followUpTask = await prisma.followUpTask.create({
        data: {
          sequenceId: 'meeting-follow-up', // Default sequence for meeting follow-ups
          accountId: meeting.accountId,
          contactId: meeting.contactId || undefined,
          userId: meeting.userId || undefined,
          channel: 'EMAIL', // Default follow-up channel
          scheduledFor: new Date(meeting.endTime.getTime() + 24 * 60 * 60000), // 24 hours after meeting
          status: 'PENDING',
          content: `Follow up on meeting "${meeting.topic}" that took place on ${meeting.startTime.toLocaleDateString()}`,
          createdAt: new Date()
        }
      });

      // Update the meeting to link to the follow-up task
      await prisma.meeting.update({
        where: { id: meetingId },
        data: {
          followUpTaskId: followUpTask.id
        }
      });

      return { success: true, followUpTaskId: followUpTask.id };
    } catch (error) {
      console.error('Error creating follow-up task:', error);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Process meeting attendance and update statuses
   */
  static async processMeetingAttendance(meetingId: string) {
    try {
      // This would typically be called when receiving webhooks from Zoom/Google Meet
      // to track when attendees join/leave the meeting
      
      const meeting = await prisma.meeting.findUnique({
        where: { id: meetingId },
        include: {
          meetingAttendances: true
        }
      });

      if (!meeting) {
        throw new Error('Meeting not found');
      }

      // Update meeting status based on attendance
      const allAttendances = meeting.meetingAttendances;
      const joinedAttendances = allAttendances.filter(a => a.status === AttendanceStatus.JOINED);
      const noShowAttendances = allAttendances.filter(a => a.status === AttendanceStatus.NO_SHOW);
      
      // If meeting has ended but still has JOINED attendees, mark them as LEFT
      if (meeting.status === MeetingStatus.COMPLETED) {
        for (const attendance of joinedAttendances) {
          await prisma.meetingAttendance.update({
            where: { id: attendance.id },
            data: {
              status: AttendanceStatus.LEFT,
              leaveTime: meeting.endTime
            }
          });
        }
      }

      return { success: true, processedAttendances: allAttendances.length };
    } catch (error) {
      console.error('Error processing meeting attendance:', error);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Automatically reschedule cancelled meetings
   */
  static async autoRescheduleMeeting(meetingId: string, newDateTime?: Date, maxAttempts = 3) {
    try {
      const meeting = await prisma.meeting.findUnique({
        where: { id: meetingId },
        include: {
          account: true,
          contact: true,
          meetingAttendances: true
        }
      });

      if (!meeting) {
        throw new Error('Meeting not found');
      }

      if (meeting.status !== MeetingStatus.CANCELLED) {
        throw new Error('Meeting must be cancelled to reschedule');
      }

      // Get the user's available times
      const availability = await prisma.meetingAvailability.findFirst({
        where: {
          userId: meeting.userId || undefined,
          accountId: meeting.accountId
        }
      });

      if (!availability) {
        throw new Error('No availability settings found for user');
      }

      // In a real implementation, this would find the next available time slot
      // For now, we'll just schedule for 2 days from now at the same time
      const newStartTime = newDateTime || new Date(
        Date.now() + 2 * 24 * 60 * 60000 // 2 days from now
      );

      // Prepare meeting details for rescheduling
      const meetingDetails = {
        topic: meeting.topic,
        startTime: newStartTime,
        duration: meeting.duration,
        timezone: meeting.timezone,
        agenda: meeting.agenda,
        password: meeting.password,
        settings: {
          autoRecord: meeting.autoRecord,
          allowRecording: meeting.allowRecording,
          waitingRoom: meeting.waitingRoom,
          muteParticipants: meeting.muteParticipants,
          joinBeforeHost: meeting.joinBeforeHost
        }
      };

      // Get attendees
      const attendees = meeting.meetingAttendances.map(attendance => ({
        name: attendance.name,
        email: attendance.email,
        recordingConsent: attendance.recordingConsent
      }));

      // Create the new meeting
      const result = await MeetingIntegrationsService.createMeeting(
        meetingDetails,
        attendees,
        meeting.meetingProvider,
        meeting.userId || undefined
      );

      if (!result.success) {
        throw new Error(result.error);
      }

      // Update the original meeting to mark as rescheduled
      await prisma.meeting.update({
        where: { id: meetingId },
        data: {
          status: MeetingStatus.RESCHEDULED,
          providerMeetingId: result.providerMeetingId,
          meetingUrl: result.meetingUrl,
          startTime: newStartTime,
          endTime: new Date(newStartTime.getTime() + meeting.duration * 60000)
        }
      });

      // Create a new meeting record for the rescheduled meeting
      const rescheduledMeeting = await prisma.meeting.create({
        data: {
          accountId: meeting.accountId,
          contactId: meeting.contactId,
          dealId: meeting.dealId,
          userId: meeting.userId,
          meetingProvider: meeting.meetingProvider,
          providerMeetingId: result.providerMeetingId,
          meetingUrl: result.meetingUrl,
          password: meeting.password,
          startTime: newStartTime,
          endTime: new Date(newStartTime.getTime() + meeting.duration * 60000),
          duration: meeting.duration,
          topic: meeting.topic,
          agenda: meeting.agenda,
          status: MeetingStatus.SCHEDULED,
          timezone: meeting.timezone,
          autoRecord: meeting.autoRecord,
          allowRecording: meeting.allowRecording,
          waitingRoom: meeting.waitingRoom,
          muteParticipants: meeting.muteParticipants,
          joinBeforeHost: meeting.joinBeforeHost,
          tenantId: meeting.tenantId
        }
      });

      // Copy attendance records to the new meeting
      for (const attendance of meeting.meetingAttendances) {
        await prisma.meetingAttendance.create({
          data: {
            meetingId: rescheduledMeeting.id,
            name: attendance.name,
            email: attendance.email,
            status: AttendanceStatus.PENDING,
            recordingConsent: attendance.recordingConsent
          }
        });
      }

      return { 
        success: true, 
        newMeetingId: rescheduledMeeting.id,
        newMeetingUrl: result.meetingUrl
      };
    } catch (error) {
      console.error('Error auto-rescheduling meeting:', error);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Process meeting recordings and create follow-up tasks
   */
  static async processMeetingRecordings(meetingId: string) {
    try {
      const meeting = await prisma.meeting.findUnique({
        where: { id: meetingId },
        include: {
          meetingRecordings: true,
          account: true,
          contact: true
        }
      });

      if (!meeting) {
        throw new Error('Meeting not found');
      }

      // For each recording, create an AI transcription task
      for (const recording of meeting.meetingRecordings) {
        if (recording.status === 'AVAILABLE') {
          // Create an AI transcription task
          await prisma.aIGeneratedContent.create({
            data: {
              type: 'TRANSCRIPT',
              inputPrompt: `Transcribe the following meeting recording: ${recording.recordingUrl}`,
              content: `Transcription for meeting ${meeting.topic} will be generated here...`,
              contentType: 'transcript',
              category: 'meeting_notes',
              status: 'GENERATED',
              userId: meeting.userId,
              accountId: meeting.accountId
            }
          });

          // Create follow-up tasks based on the meeting content
          await this.createActionItemsFromMeeting(meetingId, recording.id);
        }
      }

      return { success: true, recordingsProcessed: meeting.meetingRecordings.length };
    } catch (error) {
      console.error('Error processing meeting recordings:', error);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Create action items from meeting content
   */
  private static async createActionItemsFromMeeting(meetingId: string, recordingId: string) {
    try {
      // In a real implementation, this would:
      // 1. Analyze the meeting transcript using AI
      // 2. Extract action items, decisions, and follow-up tasks
      // 3. Create tasks in the system assigned to relevant users
      
      // For now, we'll simulate by creating a generic follow-up task
      const meeting = await prisma.meeting.findUnique({
        where: { id: meetingId }
      });

      if (!meeting) return;

      await prisma.followUpTask.create({
        data: {
          sequenceId: 'meeting-action-items',
          accountId: meeting.accountId,
          contactId: meeting.contactId || undefined,
          userId: meeting.userId || undefined,
          channel: 'TASK',
          scheduledFor: new Date(Date.now() + 24 * 60 * 60000), // 24 hours
          status: 'PENDING',
          content: `Action items from meeting "${meeting.topic}" - review recording and transcript`,
          createdAt: new Date()
        }
      });
    } catch (error) {
      console.error('Error creating action items:', error);
    }
  }

  /**
   * Sync meeting with calendar providers
   */
  static async syncMeetingsWithCalendar(userId: string) {
    try {
      // Get the user's calendar integration
      const calendarIntegration = await prisma.calendarIntegration.findFirst({
        where: {
          userId,
          isActive: true
        }
      });

      if (!calendarIntegration) {
        throw new Error('No active calendar integration found');
      }

      // Get upcoming meetings for this user
      const upcomingMeetings = await prisma.meeting.findMany({
        where: {
          userId,
          startTime: {
            gte: new Date()
          },
          status: MeetingStatus.SCHEDULED
        }
      });

      // Sync each meeting to the user's calendar
      for (const meeting of upcomingMeetings) {
        // In a real implementation, this would make API calls to the calendar provider
        console.log(`Syncing meeting ${meeting.topic} to calendar`);
      }

      return { success: true, meetingsSynced: upcomingMeetings.length };
    } catch (error) {
      console.error('Error syncing meetings with calendar:', error);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Process meeting no-shows and reschedule if necessary
   */
  static async processNoShows(meetingId: string) {
    try {
      const meeting = await prisma.meeting.findUnique({
        where: { id: meetingId },
        include: {
          meetingAttendances: true,
          account: true,
          contact: true
        }
      });

      if (!meeting) {
        throw new Error('Meeting not found');
      }

      // Check if meeting has ended
      if (meeting.endTime > new Date()) {
        throw new Error('Meeting has not ended yet');
      }

      // Find attendees who didn't show up
      const noShows = meeting.meetingAttendances.filter(
        attendance => attendance.status === AttendanceStatus.NO_SHOW
      );

      if (noShows.length > 0) {
        // Create follow-up tasks for no-shows
        for (const noShow of noShows) {
          await prisma.followUpTask.create({
            data: {
              sequenceId: 'no-show-follow-up',
              accountId: meeting.accountId,
              contactId: meeting.contactId || undefined,
              userId: meeting.userId || undefined,
              channel: 'EMAIL',
              scheduledFor: new Date(Date.now() + 2 * 60 * 60000), // 2 hours
              status: 'PENDING',
              content: `Follow up with ${noShow.name} (${noShow.email}) regarding no-show to "${meeting.topic}"`,
              createdAt: new Date()
            }
          });
        }

        // Update meeting record to track no-shows
        await prisma.meeting.update({
          where: { id: meetingId },
          data: {
            providerData: {
              ...(meeting.providerData as any || {}),
              noShows: noShows.length
            }
          }
        });
      }

      return { success: true, noShowsProcessed: noShows.length };
    } catch (error) {
      console.error('Error processing no-shows:', error);
      return { success: false, error: (error as Error).message };
    }
  }
}