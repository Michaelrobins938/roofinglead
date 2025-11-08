// src/app/api/meetings/analytics/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { MeetingAnalyticsService } from '@/lib/meeting-analytics';
import { withTenantIsolation } from '@/lib/tenant-middleware';
import { serverPrisma as prisma } from '@/lib/server-prisma-tenant';

export async function GET(request: NextRequest) {
  return withTenantIsolation(request, async (tenantId) => {
    try {
      const { searchParams } = new URL(request.url);
      const userId = searchParams.get('userId');
      const startDate = searchParams.get('startDate') ? new Date(searchParams.get('startDate')!) : undefined;
      const endDate = searchParams.get('endDate') ? new Date(searchParams.get('endDate')!) : undefined;
      const meetingId = searchParams.get('meetingId');
      const groupBy = searchParams.get('groupBy') as 'day' | 'week' | 'month' | undefined;
      const analyticsType = searchParams.get('type') || 'overview';

      switch (analyticsType) {
        case 'overview':
          const analytics = await MeetingAnalyticsService.getMeetingAnalytics(
            tenantId,
            startDate,
            endDate,
            userId
          );
          return NextResponse.json({ analytics });

        case 'performance':
          if (!userId) {
            return NextResponse.json(
              { error: 'User ID is required for performance analytics' },
              { status: 400 }
            );
          }
          const performance = await MeetingAnalyticsService.getUserMeetingPerformance(
            userId,
            startDate,
            endDate
          );
          return NextResponse.json({ performance });

        case 'engagement':
          const engagement = await MeetingAnalyticsService.getMeetingEngagementMetrics(
            tenantId,
            meetingId,
            startDate,
            endDate
          );
          return NextResponse.json({ engagement });

        case 'provider-comparison':
          const providerComparison = await MeetingAnalyticsService.getProviderComparison(
            tenantId,
            startDate,
            endDate
          );
          return NextResponse.json({ providerComparison });

        case 'summary':
          const summary = await MeetingAnalyticsService.generateMeetingSummary(
            tenantId,
            userId,
            startDate,
            endDate,
            groupBy
          );
          return NextResponse.json({ summary });

        default:
          return NextResponse.json(
            { error: `Unknown analytics type: ${analyticsType}` },
            { status: 400 }
          );
      }
    } catch (error) {
      console.error('Error getting meeting analytics:', error);
      return NextResponse.json(
        { 
          error: 'Failed to get meeting analytics',
          message: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }
  });
}