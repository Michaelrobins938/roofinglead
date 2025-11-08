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

    const calCom = new CalComService();
    const eventTypes = await calCom.getEventTypes();

    return NextResponse.json({
      success: true,
      data: eventTypes,
    });
  } catch (error) {
    console.error('Cal.com event types fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch Cal.com event types' },
      { status: 500 }
    );
  }
}

