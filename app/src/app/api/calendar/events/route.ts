import { NextRequest, NextResponse } from 'next/server';
import { GoogleCalendarService, CreateEventRequest } from '@/lib/google-calendar';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';


export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's Google Calendar tokens
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        googleAccessToken: true,
        googleRefreshToken: true,
        googleTokenExpiry: true,
      },
    });

    if (!user?.googleAccessToken) {
      return NextResponse.json({ 
        success: false, 
        error: 'Google Calendar not connected. Please connect your calendar first.' 
      }, { status: 400 });
    }

    const eventData: CreateEventRequest = await request.json();
    const googleCalendar = new GoogleCalendarService(user.googleAccessToken as string, (user.googleRefreshToken || undefined) as string | undefined);

    const event = await googleCalendar.createEvent(eventData);

    // Log the calendar event creation
    await prisma.activity.create({
      data: {
        userId: session.user.id,
        type: 'CALENDAR_EVENT_CREATED',
        meta: { summary: eventData.summary },
      },
    });

    return NextResponse.json({
      success: true,
      data: event,
    });
  } catch (error) {
    console.error('Calendar event creation error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create calendar event' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    if (!startDate || !endDate) {
      return NextResponse.json({ 
        success: false, 
        error: 'Start date and end date are required' 
      }, { status: 400 });
    }

    // Get user's Google Calendar tokens
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        googleAccessToken: true,
        googleRefreshToken: true,
      },
    });

    if (!user?.googleAccessToken) {
      return NextResponse.json({ 
        success: false, 
        error: 'Google Calendar not connected' 
      }, { status: 400 });
    }

    const googleCalendar = new GoogleCalendarService(user.googleAccessToken as string, (user.googleRefreshToken || undefined) as string | undefined);
    const events = await googleCalendar.getEvents(startDate as string, endDate as string);

    return NextResponse.json({
      success: true,
      data: events,
    });
  } catch (error) {
    console.error('Calendar events fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch calendar events' },
      { status: 500 }
    );
  }
}
