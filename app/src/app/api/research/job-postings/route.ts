import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { runJobPostingResearch } from '../../../../lib/job-posting-research-service';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    // Verify the request comes from an authorized source
    const authHeader = request.headers.get('authorization');
    const secret = process.env.CRON_SECRET;
    
    if (secret && authHeader !== `Bearer ${secret}`) {
      return new Response('Unauthorized', { status: 401 });
    }
    
    // Run the job posting research system
    await runJobPostingResearch();
    
    return new Response(
      JSON.stringify({ message: 'Job posting research and conversion completed successfully' }), 
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error('Error in job posting research API:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error during job posting research' }), 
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
    
    const totalAccounts = await prisma.account.count();
    const activeAccounts = await prisma.account.count({
      where: { status: 'ACTIVE' }
    });
    
    return new Response(
      JSON.stringify({ 
        jobLeads,
        totalAccounts,
        activeAccounts,
        message: 'Job posting research stats retrieved successfully'
      }), 
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error('Error in job posting research GET API:', error);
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