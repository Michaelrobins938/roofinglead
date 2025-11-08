/**
 * API Route: Get AI Call Status
 * GET /api/ai-calls/status/[callId]
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { callId: string } }
) {
  try {
    const { callId } = params;

    const aiCall = await prisma.aIVoiceCall.findUnique({
      where: { id: callId },
      include: {
        account: {
          select: {
            id: true,
            name: true,
            phone: true,
            vertical: true,
          },
        },
        contact: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
          },
        },
        retellAgent: {
          select: {
            id: true,
            name: true,
            voice: true,
            agentType: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        callEvents: {
          orderBy: { timestamp: 'desc' },
          take: 10,
        },
      },
    });

    if (!aiCall) {
      return NextResponse.json({ error: 'Call not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      call: aiCall,
    });

  } catch (error) {
    console.error('Error getting AI call status:', error);
    return NextResponse.json(
      { error: 'Failed to get call status', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

