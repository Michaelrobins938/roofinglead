import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const accountId = searchParams.get("accountId");
    const start = searchParams.get("start");
    const end = searchParams.get("end");
    const limit = Math.min(parseInt(searchParams.get("limit") || "100", 10), 500);

    const where: any = {};
    if (userId) where.userId = userId;
    if (accountId) where.accountId = accountId;
    
    if (start && end) {
      where.start = {
        gte: new Date(start),
        lte: new Date(end)
      };
    }

    const calendarEvents = await prisma.calendarEvent.findMany({
      where,
      orderBy: [{ start: "asc" }],
      include: { 
        account: {
          select: {
            id: true,
            name: true,
            phone: true,
            city: true,
            vertical: true
          }
        },
        contact: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        calendar: {
          select: {
            id: true,
            name: true,
            color: true
          }
        }
      },
      take: limit,
    });

    // Format events for calendar view
    const events = calendarEvents.map(event => ({
      id: event.id,
      title: event.title,
      description: event.description,
      start: event.start,
      end: event.end,
      timezone: event.timezone,
      location: event.location,
      attendees: event.attendees,
      status: event.status,
      visibility: event.visibility,
      isAllDay: event.isAllDay,
      isRecurring: event.isRecurring,
      recurrenceRule: event.recurrenceRule,
      accountId: event.accountId,
      account: event.account,
      contactId: event.contactId,
      contact: event.contact,
      calendarId: event.calendarId,
      calendar: event.calendar,
      meetingLink: event.meetingLink,
      meetingProvider: event.meetingProvider,
      createdAt: event.createdAt,
      updatedAt: event.updatedAt
    }));

    return NextResponse.json({ success: true, data: events, count: events.length });
  } catch (error) {
    console.error("Calendar API error:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to fetch calendar events",
      details: error instanceof Error ? error.message : String(error)
    });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { 
      title, 
      description, 
      start, 
      end, 
      timezone, 
      location, 
      attendees, 
      visibility,
      isAllDay,
      accountId,
      contactId,
      meetingLink,
      meetingProvider
    } = await req.json();

    if (!title || !start || !end) {
      return NextResponse.json({ error: "Title, start, and end are required" }, { status: 400 });
    }

    // Create new calendar event
    const event = await prisma.calendarEvent.create({
      data: {
        title,
        description: description || '',
        start: new Date(start),
        end: new Date(end),
        timezone: timezone || 'America/Chicago',
        location: location || '',
        attendees: attendees || [],
        status: 'CONFIRMED',
        visibility: visibility || 'PRIVATE',
        isAllDay: isAllDay || false,
        isRecurring: false, // Default to non-recurring
        userId: session.user.id, // Assign to current user
        accountId: accountId || undefined,
        contactId: contactId || undefined,
        meetingLink: meetingLink || undefined,
        meetingProvider: meetingProvider || undefined
      },
      include: {
        account: {
          select: {
            id: true,
            name: true,
            phone: true
          }
        },
        contact: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    return NextResponse.json({ 
      success: true, 
      message: "Event created successfully",
      data: {
        id: event.id,
        title: event.title,
        start: event.start,
        end: event.end,
        accountId: event.accountId,
        accountName: event.account?.name,
        contactId: event.contactId,
        contactName: event.contact?.name,
        createdAt: event.createdAt
      }
    });
  } catch (error) {
    console.error('Error creating calendar event:', error);
    return NextResponse.json({ 
      error: "Failed to create calendar event", 
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}