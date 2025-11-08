import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../../lib/auth';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    // Get session to identify user
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const leadData = await request.json();

    // Create lead in database (remove tenant isolation for now)
    const lead = await prisma.account.create({
      data: {
        name: leadData.company || 'Unknown Company',
        city: leadData.city || '',
        website: leadData.website || '',
        source: leadData.source || 'AI Revenue Engine',
        priorityTier: leadData.priorityTier || 'B',
        score: leadData.score || 0,
        status: 'ACTIVE',
        // Remove tenantClientAccounts creation for now
      }
    });

    // TODO: Add to enrichment queue (would use BullMQ or similar)
    // For now, we'll simulate the enrichment process
    await initiateLeadEnrichment(lead.id);

    return NextResponse.json({ ok: true, id: lead.id });
  } catch (error) {
    console.error('Error creating lead:', error);
    return NextResponse.json({ error: 'Failed to create lead' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

// Function to initiate lead enrichment process
async function initiateLeadEnrichment(leadId: string) {
  // In a real implementation, this would add a job to a queue (like BullMQ)
  // For now, we'll simulate by directly calling an enrichment function
  try {
    // This is where we'd normally queue enrichment process
    // await enrichmentQueue.add('enrich', { leadId });
    
    // Simulating the enrichment process
    console.log(`Enrichment job queued for lead: ${leadId}`);
  } catch (error) {
    console.error('Error queuing enrichment:', error);
  }
}

export async function GET(request: NextRequest) {
  try {
    // Get session to identify user
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'ACTIVE';

    // Get leads without tenant isolation for now
    const leads = await prisma.account.findMany({
      where: {
        status: status as "ACTIVE" | "INACTIVE" | "LOST" | "DO_NOT_CALL"
      },
      take: 50 // Limit results
    });

    return NextResponse.json({
      leads: leads.map(account => ({
        id: account.id,
        company: account.name,
        website: account.website,
        city: account.city,
        status: account.status,
        score: account.score,
        priorityTier: account.priorityTier,
        createdAt: account.createdAt
      }))
    });
  } catch (error) {
    console.error('Error fetching leads:', error);
    return NextResponse.json({ error: 'Failed to fetch leads' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}