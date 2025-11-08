// src/app/api/cron/process-scheduled-workflows/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { WorkflowEngine } from '@/lib/workflow-engine';
import { prisma } from '@/lib/prisma-tenant';

export async function POST(request: NextRequest) {
  try {
    // Verify the request is coming from a legitimate source (e.g., Vercel Cron)
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;
    
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Process scheduled workflow actions
    const processedCount = await WorkflowEngine.processScheduledActions();

    return NextResponse.json({
      message: 'Scheduled workflows processed successfully',
      processed: processedCount
    });
  } catch (error) {
    console.error('Error processing scheduled workflows:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process scheduled workflows',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}