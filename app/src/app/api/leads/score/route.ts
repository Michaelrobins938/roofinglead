import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';
import {
  runLeadScoringSystem,
  updateLeadScoring,
  implementLeadRollover
} from '@/scripts/lead-scoring-system';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    // Verify the request comes from an authorized source (e.g., via a secret)
    const authHeader = request.headers.get('authorization');
    const secret = process.env.CRON_SECRET;
    
    if (secret && authHeader !== `Bearer ${secret}`) {
      return new Response('Unauthorized', { status: 401 });
    }
    
    // Run the lead scoring system
    await runLeadScoringSystem();
    
    return new Response(
      JSON.stringify({ message: 'Lead scoring and rollover completed successfully' }), 
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error('Error in lead scoring API:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error during lead scoring' }), 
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
    const totalAccounts = await prisma.account.count();
    const highValueProspects = await prisma.account.count({
      where: {
        ticketValue: { gte: 1000 },
        conversionProbability: { gte: 0.7 }
      }
    });
    
    const inactiveAccounts = await prisma.account.count({
      where: { status: 'INACTIVE' }
    });
    
    return new Response(
      JSON.stringify({ 
        totalAccounts, 
        highValueProspects, 
        inactiveAccounts,
        message: 'Lead scoring stats retrieved successfully'
      }), 
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error('Error in lead scoring GET API:', error);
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