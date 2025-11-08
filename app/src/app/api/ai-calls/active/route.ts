/**
 * API Route: List Active AI Calls
 * GET /api/ai-calls/active
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '50');

    const whereClause: any = {};
    if (status) {
      whereClause.status = status;
    } else {
      // Default to active calls
      whereClause.status = {
        in: ['PENDING', 'INITIATING', 'RINGING', 'IN_PROGRESS'],
      };
    }

    const aiCalls = await prisma.aIVoiceCall.findMany({
      where: whereClause,
      include: {
        account: {
          select: {
            id: true,
            name: true,
            phone: true,
            vertical: true,
            priorityTier: true,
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
          },
        },
        callEvents: {
          orderBy: { timestamp: 'desc' },
          take: 5,
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return NextResponse.json({
      success: true,
      calls: aiCalls,
      count: aiCalls.length,
    });

  } catch (error) {
    console.error('Error getting active AI calls:', error);
    return NextResponse.json(
      { error: 'Failed to get active calls', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

