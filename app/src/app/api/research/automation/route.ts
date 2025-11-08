import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { runResearchToAutomationPipeline } from '../../../../lib/research-to-automation-service';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    // Verify the request comes from an authorized source
    const authHeader = request.headers.get('authorization');
    const secret = process.env.CRON_SECRET;
    
    if (secret && authHeader !== `Bearer ${secret}`) {
      return new Response('Unauthorized', { status: 401 });
    }
    
    // Run the research-to-automation pipeline
    await runResearchToAutomationPipeline();
    
    return new Response(
      JSON.stringify({ message: 'Research-to-automation pipeline completed successfully' }), 
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error('Error in research-to-automation API:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error during research-to-automation pipeline' }), 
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
    const jobLeads = await prisma.activity.count({
      where: {
        type: 'JOB_POSTING_LEAD'
      }
    });
    
    const leadsWithAIConfig = await prisma.retellConfig.count({
      where: {
        account: {
          source: {
            contains: "Job Posting"
          }
        }
      }
    });
    
    const totalAccounts = await prisma.account.count();
    
    return new Response(
      JSON.stringify({ 
        jobLeads,
        leadsWithAIConfig,
        totalAccounts,
        message: 'Research-to-automation stats retrieved successfully'
      }), 
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error('Error in research-to-automation GET API:', error);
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