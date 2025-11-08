import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { runAutomationSystem } from '@/scripts/ai-automation-workflow';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    // Verify the request comes from an authorized source (e.g., via a secret)
    const authHeader = request.headers.get('authorization');
    const secret = process.env.CRON_SECRET;
    
    if (secret && authHeader !== `Bearer ${secret}`) {
      return new Response('Unauthorized', { status: 401 });
    }
    
    // Run the automation system
    await runAutomationSystem();
    
    return new Response(
      JSON.stringify({ message: 'AI agent/receptionist automation system executed successfully' }), 
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error('Error in AI automation API:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error during automation' }), 
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function GET(request: NextRequest) {
  try {
    // Verify the request comes from an authorized source
    const authHeader = request.headers.get('authorization');
    const secret = process.env.CRON_SECRET;
    
    if (secret && authHeader !== `Bearer ${secret}`) {
      return new Response('Unauthorized', { status: 401 });
    }
    
    // Just return current stats without running the system
    const totalFollowUpTasks = await prisma.followUpTask.count();
    const pendingTasks = await prisma.followUpTask.count({
      where: { status: 'PENDING' }
    });
    
    const highValueProspects = await prisma.account.count({
      where: {
        ticketValue: { gte: 1000 },
        conversionProbability: { gte: 0.7 }
      }
    });
    
    return new Response(
      JSON.stringify({ 
        totalFollowUpTasks, 
        pendingTasks, 
        highValueProspects,
        message: 'AI automation stats retrieved successfully'
      }), 
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error('Error in AI automation GET API:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error retrieving stats' }), 
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } finally {
    await prisma.$disconnect();
  }
}