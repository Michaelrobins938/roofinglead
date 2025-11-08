/**
 * API Route: Initialize AI Voice Agent System
 * POST /api/ai-calls/initialize
 */

import { NextRequest, NextResponse } from 'next/server';
import { retellAIService } from '@/lib/retell-ai-service';
import { automatedCallScheduler } from '@/lib/automated-call-scheduler';

export async function POST(request: NextRequest) {
  try {
    console.log('Initializing AI Voice Agent System...');

    // Initialize Retell agents
    console.log('Creating default Retell agents...');
    await retellAIService.initializeForsytheAgents();
    
    // Sync agents with database
    console.log('Syncing Retell agents with database...');
    await retellAIService.syncAgents();

    // Create default automation rules
    console.log('Creating default automation rules...');
    await automatedCallScheduler.createDefaultRules();

    // Get system status
    const agents = await retellAIService.listAgents();
    const stats = await automatedCallScheduler.getCallStatistics();

    console.log('AI Voice Agent System initialized successfully');

    return NextResponse.json({
      success: true,
      message: 'AI Voice Agent System initialized successfully',
      agents: agents.length,
      statistics: stats,
    });

  } catch (error) {
    console.error('Error initializing AI Voice Agent System:', error);
    return NextResponse.json(
      { 
        error: 'Failed to initialize system', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}

