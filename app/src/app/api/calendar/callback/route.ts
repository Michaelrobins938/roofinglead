import { NextRequest, NextResponse } from 'next/server';
import { GoogleCalendarService } from '@/lib/google-calendar';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');

    if (!code) {
      return NextResponse.json({ success: false, error: 'Authorization code not provided' }, { status: 400 });
    }

    const googleCalendar = new GoogleCalendarService();
    const tokens = await googleCalendar.getTokens(code);

    // Store tokens in database (in a real app, you'd want to encrypt these)
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        // Store tokens securely - in production, encrypt these
        googleAccessToken: tokens.access_token,
        googleRefreshToken: tokens.refresh_token,
        googleTokenExpiry: tokens.expiry_date ? new Date(tokens.expiry_date) : null,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Google Calendar connected successfully',
    });
  } catch (error) {
    console.error('Calendar callback error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to connect Google Calendar' },
      { status: 500 }
    );
  }
}

