/**
 * API Route: Book Demo Meeting
 * POST /api/ai-calls/book-demo
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { zoomService } from '@/lib/zoom-service';
import { z } from 'zod';
import { addMinutes } from 'date-fns';

const prisma = new PrismaClient();

const bookDemoSchema = z.object({
  callId: z.string(),
  attendeeName: z.string().optional(),
  attendeeEmail: z.string().email().optional(),
  preferredTime: z.string().optional(), // ISO string
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { callId, attendeeName, attendeeEmail, preferredTime } = bookDemoSchema.parse(body);

    // Get the AI call details
    const aiCall = await prisma.aIVoiceCall.findUnique({
      where: { id: callId },
      include: {
        account: {
          include: { contacts: true },
        },
        contact: true,
      },
    });

    if (!aiCall) {
      return NextResponse.json({ error: 'Call not found' }, { status: 404 });
    }

    // Parse preferred time or use default (30 minutes from now)
    const meetingTime = preferredTime ? new Date(preferredTime) : addMinutes(new Date(), 30);

    // Create Zoom meeting
    const meeting = await zoomService.createDemoMeeting(
      aiCall.accountId,
      aiCall.contactId,
      aiCall.id,
      attendeeName,
      attendeeEmail,
      meetingTime
    );

    // Update AI call with meeting details
    await prisma.aIVoiceCall.update({
      where: { id: callId },
      data: {
        status: 'COMPLETED',
        outcome: 'BOOKED_DEMO',
        zoomMeetingUrl: meeting.joinUrl,
        zoomMeetingId: meeting.id,
        endedAt: new Date(),
      },
    });

    // Create call event
    await prisma.aIVoiceCallEvent.create({
      data: {
        callId,
        eventType: 'DEMO_BOOKED',
        message: 'Demo meeting booked successfully',
        data: {
          meetingId: meeting.id,
          meetingUrl: meeting.joinUrl,
          meetingTime: meetingTime.toISOString(),
          attendeeName,
          attendeeEmail,
        },
      },
    });

    // Update account status if needed
    await prisma.account.update({
      where: { id: aiCall.accountId },
      data: {
        status: 'ACTIVE', // Ensure account is active
      },
    });

    // Create a demo record
    await prisma.demo.create({
      data: {
        accountId: aiCall.accountId,
        scheduledAt: meetingTime,
        notes: `Demo booked via AI voice call. Meeting ID: ${meeting.id}`,
      },
    });

    return NextResponse.json({
      success: true,
      meeting: {
        id: meeting.id,
        joinUrl: meeting.joinUrl,
        password: meeting.password,
        startTime: meetingTime.toISOString(),
        duration: meeting.duration,
      },
      message: 'Demo meeting booked successfully',
    });

  } catch (error) {
    console.error('Error booking demo:', error);
    return NextResponse.json(
      { error: 'Failed to book demo', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

