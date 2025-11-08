// src/app/api/meetings/automation/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { MeetingAutomationService } from '@/lib/meeting-automation';
import { withTenantIsolation } from '@/lib/tenant-middleware';
import { serverPrisma as prisma } from '@/lib/server-prisma-tenant';

export async function POST(request: NextRequest) {
  return withTenantIsolation(request, async (tenantId) => {
    try {
      const body = await request.json();
      const { action, meetingId, params } = body;

      switch (action) {
        case 'sendReminders':
          const minutesBefore = params?.minutesBefore || 15;
          const reminderResult = await MeetingAutomationService.sendMeetingReminders(minutesBefore);
          return NextResponse.json(reminderResult);
          
        case 'createFollowUp':
          if (!meetingId) {
            return NextResponse.json(
              { error: 'Meeting ID is required for follow-up creation' },
              { status: 400 }
            );
          }
          const followUpResult = await MeetingAutomationService.createFollowUpTasks(meetingId);
          return NextResponse.json(followUpResult);
          
        case 'autoReschedule':
          if (!meetingId) {
            return NextResponse.json(
              { error: 'Meeting ID is required for auto-rescheduling' },
              { status: 400 }
            );
          }
          const rescheduleResult = await MeetingAutomationService.autoRescheduleMeeting(meetingId);
          return NextResponse.json(rescheduleResult);
          
        case 'processRecordings':
          if (!meetingId) {
            return NextResponse.json(
              { error: 'Meeting ID is required for processing recordings' },
              { status: 400 }
            );
          }
          const recordingResult = await MeetingAutomationService.processMeetingRecordings(meetingId);
          return NextResponse.json(recordingResult);
          
        case 'processNoShows':
          if (!meetingId) {
            return NextResponse.json(
              { error: 'Meeting ID is required for processing no-shows' },
              { status: 400 }
            );
          }
          const noShowResult = await MeetingAutomationService.processNoShows(meetingId);
          return NextResponse.json(noShowResult);
          
        default:
          return NextResponse.json(
            { error: `Unknown automation action: ${action}` },
            { status: 400 }
          );
      }
    } catch (error) {
      console.error('Error in meeting automation:', error);
      return NextResponse.json(
        { 
          error: 'Failed to execute automation action',
          message: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }
  });
}

// Cron endpoint for automated tasks
export async function PUT(request: NextRequest) {
  try {
    // Verify the request is coming from a legitimate source (e.g., Vercel Cron)
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;
    
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Process meeting reminders automatically (e.g., send 15-min reminders)
    const reminderResult = await MeetingAutomationService.sendMeetingReminders(15);
    
    // Process any other automated tasks
    // For example: sync with calendars, process recordings, etc.
    
    return NextResponse.json({
      message: 'Meeting automation tasks processed successfully',
      reminderResult
    });
  } catch (error) {
    console.error('Error in automated meeting tasks:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process automated meeting tasks',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}