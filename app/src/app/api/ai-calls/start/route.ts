/**
 * API Route: Start AI Voice Call
 * POST /api/ai-calls/start
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { retellAIService } from '@/lib/retell-ai-service';
import { z } from 'zod';

const prisma = new PrismaClient();

const startCallSchema = z.object({
  accountId: z.string(),
  contactId: z.string().optional(),
  agentType: z.enum(['FORSYTHE_OUTBOUND', 'FORSYTHE_FOLLOWUP']).default('FORSYTHE_OUTBOUND'),
  phoneNumber: z.string().min(10),
  userId: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { accountId, contactId, agentType, phoneNumber, userId } = startCallSchema.parse(body);

    // Get account details
    const account = await prisma.account.findUnique({
      where: { id: accountId },
      include: { contacts: contactId ? { where: { id: contactId } } : false },
    });

    if (!account) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 });
    }

    // Get the appropriate Retell agent
    const retellAgent = await prisma.retellAgent.findFirst({
      where: {
        agentType,
        isDefaultOutbound: agentType === 'FORSYTHE_OUTBOUND',
      },
    });

    if (!retellAgent || !retellAgent.retellId) {
      return NextResponse.json({ error: 'Retell agent not found' }, { status: 404 });
    }

    // Create AI voice call record
    const aiCall = await prisma.aIVoiceCall.create({
      data: {
        accountId,
        contactId,
        retellAgentId: retellAgent.id,
        phoneNumber,
        agentType,
        voice: retellAgent.voice,
        userId,
        status: 'PENDING',
      },
    });

    // Start the call with Retell AI
    const retellResponse = await retellAIService.createCall({
      phoneNumber,
      agentId: retellAgent.retellId,
      metadata: {
        accountId,
        contactId,
        aiCallId: aiCall.id,
        accountName: account.name,
        contactName: contactId ? account.contacts?.[0]?.name : null,
      },
      webhookUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/retell/webhook`,
    });

    // Update call with Retell call ID
    await prisma.aIVoiceCall.update({
      where: { id: aiCall.id },
      data: {
        retellCallId: retellResponse.callId,
        status: 'INITIATING',
        startedAt: new Date(),
      },
    });

    // Create initial call event
    await prisma.aIVoiceCallEvent.create({
      data: {
        callId: aiCall.id,
        eventType: 'CALL_STARTED',
        message: 'AI voice call initiated',
        data: {
          retellCallId: retellResponse.callId,
          agentType,
          phoneNumber,
        },
      },
    });

    return NextResponse.json({
      success: true,
      callId: aiCall.id,
      retellCallId: retellResponse.callId,
      status: 'INITIATING',
      message: 'AI voice call started successfully',
    });

  } catch (error) {
    console.error('Error starting AI call:', error);
    return NextResponse.json(
      { error: 'Failed to start AI call', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

