import { NextRequest, NextResponse } from 'next/server';
import { CalComService } from '@/lib/cal-com';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const calCom = new CalComService();
    const bookings = await calCom.getBookings(startDate || undefined, endDate || undefined);

    return NextResponse.json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    console.error('Cal.com events fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch Cal.com events' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const {
      eventTypeId,
      startTime,
      endTime,
      attendeeEmail,
      attendeeName,
      accountId,
      retellConfigId,
    } = await request.json();

    if (!eventTypeId || !startTime || !endTime || !attendeeEmail || !attendeeName) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: eventTypeId, startTime, endTime, attendeeEmail, attendeeName',
      }, { status: 400 });
    }

    const calCom = new CalComService();
    const booking = await calCom.createRetellBooking(
      eventTypeId,
      startTime,
      endTime,
      attendeeEmail,
      attendeeName,
      accountId,
      retellConfigId
    );

    return NextResponse.json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error('Cal.com booking creation error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create Cal.com booking' },
      { status: 500 }
    );
  }
}

