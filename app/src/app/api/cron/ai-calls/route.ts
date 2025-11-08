/**
 * API Route: Automated Call Scheduler Cron Job
 * POST /api/cron/ai-calls
 */

import { NextRequest, NextResponse } from 'next/server';
import { automatedCallScheduler } from '@/lib/automated-call-scheduler';

export async function POST(request: NextRequest) {
  try {
    // Verify this is a legitimate cron request (add auth if needed)
    const authHeader = request.headers.get('authorization');
    const expectedToken = process.env.CRON_SECRET_TOKEN;
    
    if (expectedToken && authHeader !== `Bearer ${expectedToken}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('Starting automated AI call scheduler...');
    
    // Process the call queue
    await automatedCallScheduler.processCallQueue();
    
    // Get statistics
    const stats = await automatedCallScheduler.getCallStatistics();
    
    console.log('Automated AI call scheduler completed:', stats);

    return NextResponse.json({
      success: true,
      message: 'Automated call scheduler completed',
      statistics: stats,
    });

  } catch (error) {
    console.error('Error in automated call scheduler:', error);
    return NextResponse.json(
      { 
        error: 'Automated call scheduler failed', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}

