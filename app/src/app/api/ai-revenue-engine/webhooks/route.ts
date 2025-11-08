import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma-tenant';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Handle different webhook types
    const webhookType = request.headers.get('webhook-type') || 'generic';
    
    if (webhookType === 'sendgrid') {
      return await handleSendGridWebhook(body);
    } else if (webhookType === 'twilio') {
      return await handleTwilioWebhook(body);
    } else {
      return await handleGenericWebhook(body);
    }
  } catch (error) {
    console.error('Error handling webhook:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

async function handleSendGridWebhook(events: any[]) {
  // Process SendGrid webhook events
  for (const event of events) {
    const { email, event: eventType, timestamp, sg_message_id } = event;
    
    // Find the communication record based on email
    const communication = await prisma.communication.findFirst({
      where: {
        content: {
          contains: sg_message_id || email
        },
        type: 'EMAIL'
      },
      include: {
        account: {
          include: {
            tenantClientAccounts: true
          }
        }
      }
    });
    
    if (communication) {
      // Update communication status based on event
      await prisma.communication.update({
        where: { id: communication.id },
        data: {
          status: mapSendGridEventToStatus(eventType),
          deliveredAt: eventType === 'delivered' ? new Date(timestamp * 1000) : undefined,
          readAt: eventType === 'open' ? new Date(timestamp * 1000) : undefined
        }
      });
      
      // If it's a reply, process AI response
      if (eventType === 'reply') {
        await processReply(communication.accountId, email, event);
      }
    }
  }
  
  return NextResponse.json({ ok: true, message: 'SendGrid webhook processed' });
}

async function handleTwilioWebhook(body: any) {
  // Process Twilio webhook events (SMS, voice calls)
  const { MessageSid, From, Body, AccountSid, SmsStatus } = body;
  
  // Find the SMS log record
  const smsLog = await prisma.smsLog.findFirst({
    where: {
      OR: [
        { messageSid: MessageSid },
        { to: From } // For replies
      ]
    },
    include: {
      account: {
        include: {
          tenantClientAccounts: true
        }
      }
    }
  });
  
  if (smsLog && smsLog.account) {
    // Update status
    if (SmsStatus) {
      await prisma.smsLog.update({
        where: { id: smsLog.id },
        data: { status: SmsStatus }
      });
    }
    
    // If it's a reply, process AI response
    if (Body && smsLog.status === 'delivered') { // This is a reply
      await processReply(smsLog.accountId, From, { body: Body, from: From });
    }
  }
  
  return NextResponse.json({ ok: true, message: 'Twilio webhook processed' });
}

async function handleGenericWebhook(body: any) {
  // Handle other webhook types or generic processing
  console.log('Processing generic webhook:', body);
  
  return NextResponse.json({ ok: true, message: 'Generic webhook processed' });
}

// Map SendGrid event types to communication statuses
function mapSendGridEventToStatus(eventType: string): 'DRAFT' | 'SCHEDULED' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED' {
  switch (eventType) {
    case 'processed':
      return 'SENT';
    case 'delivered':
      return 'DELIVERED';
    case 'open':
      return 'READ';
    case 'bounce':
    case 'blocked':
      return 'FAILED';
    case 'click':
      return 'READ'; // Clicks also indicate the email was read
    default:
      return 'SENT';
  }
}

// Process incoming replies with AI agent
async function processReply(accountId: string, fromContact: string, replyData: any) {
  console.log(`Processing reply from ${fromContact} for account ${accountId}`);
  
  // In a real implementation, this would:
  // 1. Run the AI agent to interpret the reply
  // 2. Determine sentiment and intent
  // 3. Update lead status accordingly
  // 4. Schedule follow-up actions if needed
  
  // For now, we'll update the account status and create an activity
  await prisma.account.update({
    where: { id: accountId },
    data: { 
      status: 'ACTIVE', // Update to appropriate status based on reply
      lastRolloverDate: new Date() // Mark as recently active
    }
  });
  
  // Create activity log for the reply
  await prisma.activity.create({
    data: {
      type: 'reply_received',
      accountId,
      meta: {
        from: fromContact,
        content: typeof replyData === 'object' ? replyData.body : replyData,
        processedBy: 'AI Revenue Agent'
      }
    }
  });
  
  // In a real system, we would analyze the reply sentiment here
  // and potentially trigger additional actions like scheduling a meeting
}