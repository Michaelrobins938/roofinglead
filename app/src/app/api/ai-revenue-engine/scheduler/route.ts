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

    const { leadId, contactId, meetingDetails } = await request.json();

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

    // Create calendar event
    const event = await createCalendarEvent({
      accountId: leadId,
      contactId,
      meetingDetails,
      tenantId
    });

    // Create demo record
    const demo = await prisma.demo.create({
      data: {
        accountId: leadId,
        scheduledAt: meetingDetails.time,
        notes: `AI Revenue Engine scheduled demo: ${meetingDetails.reason || 'Initial outreach'}`,
      }
    });

    // Update lead status
    await prisma.account.update({
      where: { id: leadId },
      data: { 
        status: 'ACTIVE', // Could be a specific demo-scheduled status
        // Update deal stage if exists
      }
    });

    // Create activity log
    await prisma.activity.create({
      data: {
        type: 'demo_scheduled',
        accountId: leadId,
        meta: {
          meetingDetails,
          scheduledBy: 'AI Revenue Agent'
        }
      }
    });

    return NextResponse.json({ 
      ok: true, 
      message: 'Meeting scheduled successfully',
      eventId: event.id,
      demoId: demo.id
    });
  } catch (error) {
    console.error('Error scheduling meeting:', error);
    return NextResponse.json({ error: 'Failed to schedule meeting' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

// Function to create calendar event
async function createCalendarEvent({ accountId, contactId, meetingDetails, tenantId }: { 
  accountId: string; 
  contactId: string | null; 
  meetingDetails: any; 
  tenantId: string; 
}) {
  // Find or create primary calendar for tenant user
  let calendar = await prisma.calendar.findFirst({
    where: {
      userId: null, // For system events
      name: 'AI Revenue Agent Calendar'
    }
  });

  if (!calendar) {
    calendar = await prisma.calendar.create({
      data: {
        name: 'AI Revenue Agent Calendar',
        type: 'SHARED',
        color: '#3b82f6',
        userId: null,
        isVisible: true
      }
    });
  }

  // Create calendar event
  const event = await prisma.calendarEvent.create({
    data: {
      title: `Demo with ${accountId}`,
      description: meetingDetails.description || 'AI Revenue Engine scheduled demo',
      start: meetingDetails.time,
      end: new Date(new Date(meetingDetails.time).getTime() + 30 * 60000), // 30 minutes
      timezone: meetingDetails.timezone || 'America/Chicago',
      location: meetingDetails.location || 'Virtual Meeting',
      status: 'CONFIRMED',
      visibility: 'PRIVATE',
      calendarId: calendar.id,
      accountId,
      contactId: contactId || undefined,
      meetingProvider: 'Zoom', // Placeholder
      meetingLink: meetingDetails.meetingLink || generateMeetingLink(accountId)
    }
  });

  return event;
}

// Helper function to generate meeting link
function generateMeetingLink(accountId: string) {
  // In a real implementation, this would create a Zoom meeting or similar
  return `https://zoom.us/ai-revenue-demo/${accountId}`;
}