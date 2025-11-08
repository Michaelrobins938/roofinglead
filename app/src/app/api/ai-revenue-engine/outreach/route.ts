import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma-tenant';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../../lib/auth';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    // Get session to identify tenant
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const tenantId = session.user.tenantId;
    if (!tenantId) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 400 });
    }

    const { leadId, channels = ['email'] } = await request.json();

    // Verify this lead belongs to the tenant
    const tenantClientAccount = await prisma.tenantClientAccount.findFirst({
      where: {
        tenantId,
        accountId: leadId
      }
    });

    if (!tenantClientAccount) {
      return NextResponse.json({ error: 'Lead not found or not accessible' }, { status: 404 });
    }

    // Get account details
    const account = await prisma.account.findUnique({
      where: { id: leadId }
    });

    if (!account) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 });
    }

    // Initiate AI agent to generate outreach content
    const aiResponse = await runAIAgent({ 
      lead: {
        id: account.id,
        company: account.name,
        website: account.website,
        city: account.city
      },
      tenantId
    });

    // Create outreach tasks based on AI recommendations
    for (const channel of channels) {
      if (channel === 'email') {
        await createEmailOutreachTask(account.id, aiResponse.email);
      } else if (channel === 'sms') {
        await createSmsOutreachTask(account.id, aiResponse.sms);
      }
    }

    return NextResponse.json({ 
      ok: true, 
      message: `Outreach initiated for lead ${leadId} via ${channels.join(', ')}`,
      tasksCreated: channels.length
    });
  } catch (error) {
    console.error('Error initiating outreach:', error);
    return NextResponse.json({ error: 'Failed to initiate outreach' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

// Function to run AI agent and generate outreach content
async function runAIAgent({ lead, tenantId }: { lead: any; tenantId: string }) {
  // In a real implementation, this would call an LLM service
  // For now, we'll return mock data that follows the required format
  
  // Get tenant configuration
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId }
  });

  const tenantName = tenant?.name || 'Forsythe';
  const brandVoice = tenant?.settings?.brandVoice || 'professional, concise';
  
  // This is where the AI agent would process the lead information
  // and generate personalized outreach content
  return {
    email: {
      subject: `How ${tenantName} can help ${lead.company} reduce front desk costs`,
      body: `Hi ${lead.company} team,\n\nI noticed your company is looking for front desk solutions. ${tenantName} offers an AI receptionist service that can save you significant costs while improving customer service.\n\nWould you be interested in a quick 15-minute demo? I can send over some more information.\n\nBest regards,\nAI Revenue Agent`,
      followUps: [
        {
          delayHours: 24,
          subject: `Following up: AI receptionist for ${lead.company}`,
          body: `Hi again,\n\nJust wanted to follow up on my previous message. Our AI receptionist has helped similar companies save 80% on front desk costs.\n\nWould you be available for a brief call this week?`
        }
      ],
      callToAction: {
        type: 'schedule_link',
        url: 'https://calendar.appointy.com/book'
      }
    },
    sms: {
      body: `Hi, I'm reaching out from ${tenantName} about your front desk needs. Would you be interested in learning about our AI receptionist that's saving companies like yours money?`
    }
  };
}

// Function to create email outreach task
async function createEmailOutreachTask(accountId: string, emailContent: any) {
  // In a real implementation, this would add to an email queue
  // For now, we'll log the action
  console.log(`Email outreach task created for account ${accountId}`);
  
  // Find contacts for this account
  const contacts = await prisma.contact.findMany({
    where: { accountId }
  });
  
  // Create communication records
  for (const contact of contacts) {
    if (contact.email) {
      await prisma.communication.create({
        data: {
          accountId,
          contactId: contact.id,
          type: 'EMAIL',
          direction: 'OUTBOUND',
          subject: emailContent.subject,
          content: emailContent.body,
          status: 'SCHEDULED'
        }
      });
    }
  }
  
  return true;
}

// Function to create SMS outreach task
async function createSmsOutreachTask(accountId: string, smsContent: any) {
  // In a real implementation, this would add to an SMS queue
  // For now, we'll log the action
  console.log(`SMS outreach task created for account ${accountId}`);
  
  // Find contacts for this account
  const contacts = await prisma.contact.findMany({
    where: { accountId }
  });
  
  // Create SMS log records
  for (const contact of contacts) {
    if (contact.phone) {
      await prisma.smsLog.create({
        data: {
          accountId,
          contactId: contact.id,
          to: contact.phone,
          from: 'AI Revenue Agent',
          body: smsContent.body,
          status: 'queued'
        }
      });
    }
  }
  
  return true;
}