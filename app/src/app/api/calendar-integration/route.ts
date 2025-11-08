// src/app/api/calendar-integration/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { withTenantIsolation } from '@/lib/tenant-middleware';
import { prisma } from '@/lib/prisma-tenant';
import { CalendarProvider } from '@prisma/client';

// This would typically be set in your environment variables
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || `${process.env.NEXTAUTH_URL}/api/calendar-integration/callback`;

export async function GET(request: NextRequest) {
  return withTenantIsolation(request, async (tenantId) => {
    try {
      const { searchParams } = new URL(request.url);
      const provider = searchParams.get('provider');
      const userId = request.headers.get('x-user-id'); // Assuming you have user context

      if (!userId) {
        return NextResponse.json(
          { error: 'User ID is required' },
          { status: 400 }
        );
      }

      const whereClause: any = { userId };
      if (provider) whereClause.provider = provider;

      const integrations = await prisma.calendarIntegration.findMany({
        where: whereClause,
        select: {
          id: true,
          provider: true,
          providerId: true,
          isPrimary: true,
          isActive: true,
          lastSyncAt: true,
          createdAt: true
        }
      });

      return NextResponse.json({ integrations });
    } catch (error) {
      console.error('Error fetching calendar integrations:', error);
      return NextResponse.json(
        { 
          error: 'Failed to fetch calendar integrations',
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
      const { provider, code } = body;
      const userId = request.headers.get('x-user-id'); // Assuming you have user context

      if (!userId) {
        return NextResponse.json(
          { error: 'User ID is required' },
          { status: 400 }
        );
      }

      if (!provider || !code) {
        return NextResponse.json(
          { error: 'Provider and authorization code are required' },
          { status: 400 }
        );
      }

      // Exchange the authorization code for an access token
      let tokenResponse;
      if (provider === 'GOOGLE') {
        if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
          return NextResponse.json(
            { error: 'Google OAuth credentials not configured' },
            { status: 500 }
          );
        }

        tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            client_id: GOOGLE_CLIENT_ID,
            client_secret: GOOGLE_CLIENT_SECRET,
            code,
            grant_type: 'authorization_code',
            redirect_uri: GOOGLE_REDIRECT_URI,
          }),
        });
      } else {
        return NextResponse.json(
          { error: `Unsupported calendar provider: ${provider}` },
          { status: 400 }
        );
      }

      const tokenData = await tokenResponse.json();

      if (!tokenResponse.ok) {
        return NextResponse.json(
          { error: `Failed to get access token: ${tokenData.error_description || tokenData.error}` },
          { status: 500 }
        );
      }

      // Store the integration in the database
      const calendarIntegration = await prisma.calendarIntegration.create({
        data: {
          userId,
          provider: provider.toUpperCase() as CalendarProvider,
          providerId: tokenData.id_token || tokenData.user_id || '', // Google uses id_token, other providers might use user_id
          accessToken: tokenData.access_token,
          refreshToken: tokenData.refresh_token,
          expiresAt: new Date(Date.now() + tokenData.expires_in * 1000),
          scopes: tokenData.scope ? tokenData.scope.split(' ') : [],
          isActive: true,
          settings: {
            syncMeetings: true,
            autoAddProviderMeetings: true,
            defaultMeetingDuration: 30
          }
        }
      });

      // If this is the first calendar integration for this user, make it primary
      const integrationCount = await prisma.calendarIntegration.count({
        where: { userId }
      });

      if (integrationCount === 1) {
        await prisma.calendarIntegration.update({
          where: { id: calendarIntegration.id },
          data: { isPrimary: true }
        });
      }

      return NextResponse.json({ 
        success: true, 
        integration: {
          id: calendarIntegration.id,
          provider: calendarIntegration.provider,
          isPrimary: calendarIntegration.isPrimary,
          isActive: calendarIntegration.isActive
        }
      });
    } catch (error) {
      console.error('Error creating calendar integration:', error);
      return NextResponse.json(
        { 
          error: 'Failed to create calendar integration',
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
      const { id, isPrimary, isActive, settings } = body;
      const userId = request.headers.get('x-user-id');

      if (!userId) {
        return NextResponse.json(
          { error: 'User ID is required' },
          { status: 400 }
        );
      }

      if (!id) {
        return NextResponse.json(
          { error: 'Integration ID is required' },
          { status: 400 }
        );
      }

      // Verify the integration belongs to this user
      const existingIntegration = await prisma.calendarIntegration.findUnique({
        where: { id }
      });

      if (!existingIntegration || existingIntegration.userId !== userId) {
        return NextResponse.json(
          { error: 'Integration not found or not accessible' },
          { status: 404 }
        );
      }

      // If setting as primary, make sure to unset other primary integrations for this user
      if (isPrimary) {
        await prisma.calendarIntegration.updateMany({
          where: { 
            userId,
            provider: existingIntegration.provider
          },
          data: { isPrimary: false }
        });
      }

      // Update the integration
      const updatedIntegration = await prisma.calendarIntegration.update({
        where: { id },
        data: {
          isPrimary,
          isActive,
          settings: settings || existingIntegration.settings
        }
      });

      return NextResponse.json({ integration: updatedIntegration });
    } catch (error) {
      console.error('Error updating calendar integration:', error);
      return NextResponse.json(
        { 
          error: 'Failed to update calendar integration',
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
      const userId = request.headers.get('x-user-id');

      if (!userId) {
        return NextResponse.json(
          { error: 'User ID is required' },
          { status: 400 }
        );
      }

      if (!id) {
        return NextResponse.json(
          { error: 'Integration ID is required' },
          { status: 400 }
        );
      }

      // Verify the integration belongs to this user
      const existingIntegration = await prisma.calendarIntegration.findUnique({
        where: { id }
      });

      if (!existingIntegration || existingIntegration.userId !== userId) {
        return NextResponse.json(
          { error: 'Integration not found or not accessible' },
          { status: 404 }
        );
      }

      await prisma.calendarIntegration.delete({
        where: { id }
      });

      return NextResponse.json({ message: 'Calendar integration removed successfully' });
    } catch (error) {
      console.error('Error removing calendar integration:', error);
      return NextResponse.json(
        { 
          error: 'Failed to remove calendar integration',
          message: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }
  });
}

// OAuth redirect handler for Google Calendar - this should be in a separate route
// Let me create a new file for this