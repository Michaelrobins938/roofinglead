/**
 * API Route: Retell AI Webhook Handler
 * POST /api/retell/webhook
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { zoomService } from '@/lib/zoom-service';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const webhookData = await request.json();
    console.log('Retell webhook received:', webhookData);

    const { call_id, event, data } = webhookData;

    // Find the AI call by Retell call ID
    const aiCall = await prisma.aIVoiceCall.findFirst({
      where: { retellCallId: call_id },
      include: {
        account: true,
        contact: true,
      },
    });

    if (!aiCall) {
      console.warn(`AI call not found for Retell call ID: ${call_id}`);
      return NextResponse.json({ success: true, message: 'Call not found in database' });
    }

    // Handle different webhook events
    switch (event) {
      case 'call_started':
        await prisma.aIVoiceCall.update({
          where: { id: aiCall.id },
          data: { status: 'RINGING' },
        });
        break;

      case 'call_answered':
        await prisma.aIVoiceCall.update({
          where: { id: aiCall.id },
          data: { status: 'IN_PROGRESS' },
        });
        break;

      case 'call_ended':
        const { duration, recording_url, transcript, summary } = data || {};
        
        await prisma.aIVoiceCall.update({
          where: { id: aiCall.id },
          data: {
            status: 'COMPLETED',
            duration: duration ? Math.round(duration) : null,
            recordingUrl: recording_url,
            transcript: transcript,
            summary: summary,
            endedAt: new Date(),
            outcome: transcript?.toLowerCase().includes('demo') ? 'BOOKED_DEMO' : 'CONNECTED',
          },
        });

        // If demo was mentioned, automatically book it
        if (transcript?.toLowerCase().includes('demo') || transcript?.toLowerCase().includes('meeting')) {
          try {
            await zoomService.createDemoMeeting(
              aiCall.accountId,
              aiCall.contactId,
              aiCall.id
            );

            await prisma.aIVoiceCall.update({
              where: { id: aiCall.id },
              data: {
                outcome: 'BOOKED_DEMO',
              },
            });

            await prisma.aIVoiceCallEvent.create({
              data: {
                callId: aiCall.id,
                eventType: 'DEMO_BOOKED',
                message: 'Demo automatically booked based on call transcript',
                data: { autoBooked: true },
              },
            });
          } catch (error) {
            console.error('Error auto-booking demo:', error);
          }
        }
        break;

      case 'call_failed':
        await prisma.aIVoiceCall.update({
          where: { id: aiCall.id },
          data: { 
            status: 'FAILED',
            endedAt: new Date(),
          },
        });
        break;

      case 'transcript_updated':
        await prisma.aIVoiceCall.update({
          where: { id: aiCall.id },
          data: { transcript: data.transcript },
        });
        break;

      default:
        console.log(`Unhandled webhook event: ${event}`);
    }

    // Create call event for all webhook events
    await prisma.aIVoiceCallEvent.create({
      data: {
        callId: aiCall.id,
        eventType: event.toUpperCase(),
        message: `Webhook event: ${event}`,
        data: data,
      },
    });

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error processing Retell webhook:', error);
    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500 }
    );
  }
}