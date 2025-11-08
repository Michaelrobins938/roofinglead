import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../../lib/auth';

const prisma = new PrismaClient();

interface LeadData {
  id: string;
  company: string;
  website?: string;
  city?: string;
  contacts?: Contact[];
  vertical?: string;
  source?: string;
  priorityTier?: string;
  score?: number;
  status: string;
}

interface Contact {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
}

interface TenantConfig {
  name: string;
  settings?: Record<string, unknown>;
  brandVoice: string;
}

interface AIRecommendations {
  recommendedChannel: string;
  outreachContent: OutreachContent;
  priority: string;
  nextFollowUp: Date;
  qualificationScore: number;
  callToAction: CallToAction;
}

interface OutreachContent {
  email: EmailContent;
  sms: SMSContent;
  followUps: FollowUp[];
}

interface EmailContent {
  subject: string;
  body: string;
}

interface SMSContent {
  body: string;
}

interface FollowUp {
  delayHours: number;
  subject?: string;
  body: string;
}

interface CallToAction {
  type: string;
  text: string;
  url: string;
}

export async function POST(request: NextRequest) {
  try {
    // Get session to identify user
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action, data }: { action: string; data?: Record<string, unknown> } = await request.json();

    switch (action) {
      case 'run-agent':
        return await runAgent();
      case 'get-status':
        return await getAgentStatus();
      case 'pause-agent':
        return await pauseAgent();
      case 'resume-agent':
        return await resumeAgent();
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('Error in AI agent API:', error);
    return NextResponse.json({ error: 'AI agent operation failed' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

// Function to run the AI agent
async function runAgent(): Promise<NextResponse> {
  try {
    // Get user and their associated accounts
    const accounts = await prisma.account.findMany({
      where: {
        status: 'ACTIVE',
        priorityTier: { in: ['A+', 'A', 'B+'] } // Only process qualified leads
      },
      include: {
        contacts: true,
        deals: true
      },
      take: 10 // Process up to 10 leads at a time
    });

    let processedCount = 0;

    // Process each account with the AI agent
    for (const account of accounts) {
      // Run AI agent for this specific account
      const aiRecommendations = await processLeadWithAI({
        lead: {
          id: account.id,
          company: account.name || 'Unknown Company',
          website: account.website || undefined,
          city: account.city || undefined,
          contacts: (account.contacts || []).map(contact => ({
            id: contact.id,
            name: contact.name || undefined,
            email: contact.email || undefined,
            phone: contact.phone || undefined,
          })),
          vertical: account.vertical || undefined,
          source: account.source || undefined,
          priorityTier: account.priorityTier || undefined,
          score: account.score || undefined,
          status: account.status
        },
        tenantConfig: {
          name: 'Default Company',
          settings: {},
          brandVoice: 'professional, concise'
        }
      });

      // Execute recommendations
      await executeAIAgentRecommendations(account.id, aiRecommendations);

      processedCount++;
    }

    return NextResponse.json({
      ok: true,
      message: `AI agent processed ${processedCount} accounts`,
      processed: processedCount,
      totalLeads: accounts.length
    });
  } catch (error) {
    console.error('Error running AI agent:', error);
    return NextResponse.json({ error: 'Failed to run AI agent' }, { status: 500 });
  }
}

// Main AI agent processing function
async function processLeadWithAI({ lead, tenantConfig }: { lead: LeadData; tenantConfig: TenantConfig }): Promise<AIRecommendations> {
  // In a real implementation, this would call an LLM service with specific prompts
  // For now, we'll return mock data based on the lead information

  // Determine the best outreach approach based on lead data
  let outreachChannel = 'email';
  if (lead.contacts && lead.contacts.length > 0) {
    const hasPhone = lead.contacts.some((contact: Contact) => contact.phone);
    const hasEmail = lead.contacts.some((contact: Contact) => contact.email);
    
    // Choose channel based on available contact info and lead priority
    if (lead.priorityTier === 'A+' && hasPhone) {
      outreachChannel = 'sms';
    } else if (hasEmail) {
      outreachChannel = 'email';
    } else if (hasPhone) {
      outreachChannel = 'sms';
    }
  }

  // Generate personalized outreach content
  const outreachContent = generateOutreachContent(lead, tenantConfig);

  return {
    recommendedChannel: outreachChannel,
    outreachContent,
    priority: lead.priorityTier || 'B',
    nextFollowUp: calculateNextFollowUp(lead.priorityTier),
    qualificationScore: calculateQualificationScore(lead),
    callToAction: generateCallToAction(lead, tenantConfig)
  };
}

// Generate personalized outreach content
function generateOutreachContent(lead: LeadData, tenantConfig: TenantConfig): OutreachContent {
  const tenantName = tenantConfig.name;

  return {
    email: {
      subject: `How ${tenantName} helps ${lead.company} save on front desk costs`,
      body: `Hi ${lead.company} team,\n\nI noticed you might be looking for ways to streamline your front office operations. ${tenantName} offers an AI receptionist service that can save you significant costs while improving customer service.\n\nOur AI receptionist handles:\n- Call answering and routing\n- Appointment scheduling\n- Basic customer inquiries\n- Lead qualification\n\nWould you be interested in a quick 15-minute demo to see how this could work for ${lead.company}? I can send over more details.\n\nBest regards,\nAI Revenue Agent`
    },
    sms: {
      body: `Hello! I'm reaching out from ${tenantName} about reducing front office costs at ${lead.company}. Would you be interested in learning about our AI receptionist solution?`
    },
    followUps: [
      {
        delayHours: 24,
        subject: `Following up: AI receptionist demo for ${lead.company}`,
        body: `Hi again,\n\nJust wanted to follow up on my previous message. Our AI receptionist has helped similar companies save 80% on front desk costs while improving response times.\n\nWould you be available for a brief call this week?`
      },
      {
        delayHours: 72,
        subject: `Final follow-up: AI receptionist for ${lead.company}`,
        body: `Hi,\n\nLast chance to schedule a demo of our AI receptionist service for ${lead.company}. This could save you significant costs and improve efficiency.\n\nLet me know if you'd like to schedule a time.`
      }
    ]
  };
}

// Calculate follow-up time based on lead priority
function calculateNextFollowUp(priorityTier: string | undefined) {
  switch (priorityTier) {
    case 'A+':
      return new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours
    case 'A':
      return new Date(Date.now() + 6 * 60 * 60 * 1000); // 6 hours
    case 'B+':
      return new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    default:
      return new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 hours
  }
}

// Calculate qualification score based on available data
function calculateQualificationScore(lead: LeadData): number {
  let score = 0;

  // Add points for various factors
  if (lead.priorityTier === 'A+') score += 40;
  if (lead.priorityTier === 'A') score += 30;
  if (lead.priorityTier === 'B+') score += 20;

  if (lead.score && lead.score > 0) score += lead.score * 10;

  if (lead.contacts && lead.contacts.length > 0) score += 10;
  if (lead.website) score += 5;
  if (lead.vertical && lead.vertical.toLowerCase().includes('service')) score += 15;

  // Cap at 100
  return Math.min(score, 100);
}

// Generate appropriate call to action
function generateCallToAction(lead: LeadData, tenantConfig: TenantConfig): CallToAction {
  return {
    type: 'schedule_demo',
    text: 'Schedule Demo',
    url: `https://${tenantConfig.name.toLowerCase().replace(/\s+/g, '')}.com/schedule-demo`
  };
}

// Execute AI agent recommendations
async function executeAIAgentRecommendations(accountId: string, recommendations: AIRecommendations): Promise<void> {
  // Based on recommendations, create appropriate tasks
  const { recommendedChannel, outreachContent, qualificationScore, callToAction } = recommendations;

  if (recommendedChannel === 'email') {
    // Create email communication task
    await createEmailTask(accountId, outreachContent.email);
  } else if (recommendedChannel === 'sms') {
    // Create SMS task
    await createSmsTask(accountId, outreachContent.sms);
  }

  // Update lead score if changed
  if (qualificationScore !== undefined) {
    await prisma.account.update({
      where: { id: accountId },
      data: { 
        score: qualificationScore / 10 // Normalize to 0-10 scale
      }
    });
  }

  // Create follow-up tasks
  if (outreachContent.followUps) {
    for (const followUp of outreachContent.followUps) {
      await createFollowUpTask(accountId, followUp);
    }
  }

  // Log the AI agent action
  await prisma.activity.create({
    data: {
      type: 'ai_agent_outreach',
      accountId,
      meta: {
        channel: recommendedChannel,
        qualificationScore,
        callToAction,
        executedBy: 'AI Revenue Agent'
      }
    }
  });
}

// Create email task
async function createEmailTask(accountId: string, emailData: EmailContent): Promise<void> {
  const contacts = await prisma.contact.findMany({
    where: { accountId, email: { not: null } }
  });

  for (const contact of contacts) {
    await prisma.communication.create({
      data: {
        accountId,
        contactId: contact.id,
        type: 'EMAIL',
        direction: 'OUTBOUND',
        subject: emailData.subject,
        content: emailData.body,
        status: 'SCHEDULED'
      }
    });
  }
}

// Create SMS task
async function createSmsTask(accountId: string, smsData: SMSContent): Promise<void> {
  const contacts = await prisma.contact.findMany({
    where: { accountId, phone: { not: null } }
  });

  for (const contact of contacts) {
    await prisma.smsLog.create({
      data: {
        accountId,
        contactId: contact.id,
        to: contact.phone!,
        from: 'AI Revenue Agent',
        body: smsData.body,
        status: 'queued'
      }
    });
  }
}

// Create follow-up task
async function createFollowUpTask(accountId: string, followUpData: FollowUp): Promise<void> {
  // In a real implementation, this would add to a follow-up queue
  // For now, we'll schedule it in the database
  await prisma.followUpTask.create({
    data: {
      sequenceId: 'ai-agent-default', // Default sequence
      accountId,
      channel: followUpData.subject ? 'email' : 'sms',
      scheduledFor: new Date(Date.now() + followUpData.delayHours * 60 * 60 * 1000),
      status: 'PENDING',
      content: followUpData.body,
    }
  });
}

// Get AI agent status
async function getAgentStatus(): Promise<NextResponse> {
  // Get stats for the AI agent
  const stats = await prisma.activity.groupBy({
    by: ['type'],
    where: {
      createdAt: {
        gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
      }
    },
    _count: true
  });

  const accountStats = await prisma.account.aggregate({
    where: {
      status: 'ACTIVE'
    },
    _count: true
  });

  return NextResponse.json({
    ok: true,
    status: 'ACTIVE', // Would reflect actual agent status
    stats: {
      leadsProcessed: stats.find(s => s.type === 'ai_agent_outreach')?._count || 0,
      totalLeads: accountStats._count,
      repliesReceived: stats.find(s => s.type === 'reply_received')?._count || 0,
      demosScheduled: stats.find(s => s.type === 'demo_scheduled')?._count || 0
    }
  });
}

// Pause agent functionality
async function pauseAgent(): Promise<NextResponse> {
  // For now, we'll just return success (in a real implementation, this would update user settings)
  return NextResponse.json({ ok: true, message: 'AI agent paused' });
}

// Resume agent functionality
async function resumeAgent(): Promise<NextResponse> {
  // For now, we'll just return success (in a real implementation, this would update user settings)
  return NextResponse.json({ ok: true, message: 'AI agent resumed' });
}