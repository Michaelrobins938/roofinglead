// src/app/api/meetings/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { MeetingIntegrationsService, MeetingDetails, MeetingAttendee } from '@/lib/meeting-integrations';
import { withTenantIsolation } from '@/lib/tenant-middleware';
import { serverPrisma as prisma } from '@/lib/server-prisma-tenant';
import { getTenantIdFromRequest, verifyTenantResource } from '@/lib/server-tenant-utils';
import { MeetingProvider } from '@prisma/client';

export async function GET(request: NextRequest) {
  return withTenantIsolation(request, async (tenantId) => {
    try {
      const { searchParams } = new URL(request.url);
      const contactId = searchParams.get('contactId');
      const accountId = searchParams.get('accountId');
      const status = searchParams.get('status');
      const limit = parseInt(searchParams.get('limit') || '50');
      const offset = parseInt(searchParams.get('offset') || '0');
      const from = searchParams.get('from');
      const to = searchParams.get('to');

      const whereClause: any = { tenantId };
      if (contactId) whereClause.contactId = contactId;
      if (accountId) whereClause.accountId = accountId;
      if (status) whereClause.status = status;
      if (from) whereClause.startTime = { ...whereClause.startTime, gte: new Date(from) };
      if (to) whereClause.startTime = { ...whereClause.startTime, lte: new Date(to) };

      const meetings = await prisma.meeting.findMany({
        where: whereClause,
        include: {
          contact: {
            select: {
              name: true,
              email: true
            }
          },
          account: {
            select: {
              name: true
            }
          },
          meetingAttendances: true
        },
        orderBy: { startTime: 'desc' },
        take: limit,
        skip: offset
      });

      const total = await prisma.meeting.count({
        where: whereClause
      });

      return NextResponse.json({
        meetings,
        total,
        limit,
        offset
      });
    } catch (error) {
      console.error('Error fetching meetings:', error);
      return NextResponse.json(
        { 
          error: 'Failed to fetch meetings',
          message: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }
  });
}

export async function POST(request: NextRequest) {
  return withTenantIsolation(request, async (tenantId) => {
    try {
      const body = await request.json();
      const { 
        topic, 
        startTime, 
        duration, 
        timezone, 
        agenda, 
        password, 
        provider, 
        attendees, 
        accountId, 
        contactId, 
        dealId,
        settings 
      } = body;

      if (!topic || !startTime || !duration) {
        return NextResponse.json(
          { error: 'Topic, start time, and duration are required' },
          { status: 400 }
        );
      }

      // Validate that the account/contact belongs to this tenant
      if (accountId) {
        const account = await prisma.account.findFirst({
          where: {
            id: accountId,
            tenantClientAccounts: {
              some: { tenantId }
            }
          }
        });
        
        if (!account) {
          return NextResponse.json(
            { error: 'Account not found in your tenant' },
            { status: 404 }
          );
        }
      }

      if (contactId) {
        const contact = await prisma.contact.findFirst({
          where: {
            id: contactId,
            account: {
              tenantClientAccounts: {
                some: { tenantId }
              }
            }
          }
        });
        
        if (!contact) {
          return NextResponse.json(
            { error: 'Contact not found in your tenant' },
            { status: 404 }
          );
        }
      }

      // Create the meeting
      const meetingDetails: MeetingDetails = {
        topic,
        startTime: new Date(startTime),
        duration,
        timezone: timezone || 'America/Chicago',
        agenda,
        password,
        settings
      };

      // Create the meeting through the integration service
      const result = await MeetingIntegrationsService.createMeeting(
        meetingDetails,
        attendees || [],
        provider || MeetingProvider.ZOOM
      );

      if (!result.success) {
        return NextResponse.json(
          { error: result.error || 'Failed to create meeting' },
          { status: 500 }
        );
      }

      // Update the meeting in our system with tenant-specific data
      const updatedMeeting = await prisma.meeting.update({
        where: { id: result.meetingId },
        data: {
          accountId: accountId || undefined,
          contactId: contactId || undefined,
          dealId: dealId || undefined,
          tenantId
        },
        include: {
          contact: {
            select: {
              name: true,
              email: true
            }
          },
          account: {
            select: {
              name: true
            }
          },
          meetingAttendances: true
        }
      });

      return NextResponse.json({ meeting: updatedMeeting });
    } catch (error) {
      console.error('Error creating meeting:', error);
      return NextResponse.json(
        { 
          error: 'Failed to create meeting',
          message: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }
  });
}

export async function PUT(request: NextRequest) {
  return withTenantIsolation(request, async (tenantId) => {
    try {
      const body = await request.json();
      const { id, topic, startTime, duration, timezone, agenda, attendees, settings } = body;

      if (!id) {
        return NextResponse.json(
          { error: 'Meeting ID is required' },
          { status: 400 }
        );
      }

      // Verify the meeting belongs to this tenant
      const existingMeeting = await prisma.meeting.findUnique({
        where: { id }
      });

      if (!existingMeeting || existingMeeting.tenantId !== tenantId) {
        return NextResponse.json(
          { error: 'Meeting not found or not accessible' },
          { status: 404 }
        );
      }

      // Update the meeting
      const meetingDetails: Partial<MeetingDetails> = {};
      if (topic) meetingDetails.topic = topic;
      if (startTime) meetingDetails.startTime = new Date(startTime);
      if (duration !== undefined) meetingDetails.duration = duration;
      if (timezone) meetingDetails.timezone = timezone;
      if (agenda) meetingDetails.agenda = agenda;
      if (settings) meetingDetails.settings = settings;

      const result = await MeetingIntegrationsService.updateMeeting(
        id,
        meetingDetails,
        attendees
      );

      if (!result.success) {
        return NextResponse.json(
          { error: result.error || 'Failed to update meeting' },
          { status: 500 }
        );
      }

      const updatedMeeting = await prisma.meeting.findUnique({
        where: { id },
        include: {
          contact: {
            select: {
              name: true,
              email: true
            }
          },
          account: {
            select: {
              name: true
            }
          },
          meetingAttendances: true
        }
      });

      return NextResponse.json({ meeting: updatedMeeting });
    } catch (error) {
      console.error('Error updating meeting:', error);
      return NextResponse.json(
        { 
          error: 'Failed to update meeting',
          message: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }
  });
}

export async function DELETE(request: NextRequest) {
  return withTenantIsolation(request, async (tenantId) => {
    try {
      const { searchParams } = new URL(request.url);
      const id = searchParams.get('id');

      if (!id) {
        return NextResponse.json(
          { error: 'Meeting ID is required' },
          { status: 400 }
        );
      }

      // Verify the meeting belongs to this tenant
      const existingMeeting = await prisma.meeting.findUnique({
        where: { id }
      });

      if (!existingMeeting || existingMeeting.tenantId !== tenantId) {
        return NextResponse.json(
          { error: 'Meeting not found or not accessible' },
          { status: 404 }
        );
      }

      // Cancel the meeting in the provider system
      const result = await MeetingIntegrationsService.cancelMeeting(id);

      if (!result.success) {
        return NextResponse.json(
          { error: result.error || 'Failed to cancel meeting' },
          { status: 500 }
        );
      }

      return NextResponse.json({ message: 'Meeting cancelled successfully' });
    } catch (error) {
      console.error('Error cancelling meeting:', error);
      return NextResponse.json(
        { 
          error: 'Failed to cancel meeting',
          message: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }
  });
}