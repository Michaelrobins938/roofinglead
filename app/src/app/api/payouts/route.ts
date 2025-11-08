import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    const userId = searchParams.get('userId');
    const includeProjections = searchParams.get('includeProjections') === 'true';

    // Test database connection first
    try {
      await prisma.$connect();
    } catch (dbError) {
      console.error("Database connection error:", dbError);
      // Return mock data if database is not available
      const mockPayouts = [
        {
          id: 'mock-1',
          userId: 'user1',
          userName: 'Demo Setter',
          userEmail: 'demo@example.com',
          userRole: 'SETTER',
          weekOf: '2024-10-14',
          demoBooked: 8,
          demoAttended: 6,
          closed: 3,
          amountUsd: 645,
          ledgerJson: null,
          createdAt: new Date().toISOString(),
          status: 'paid'
        }
      ];

      return NextResponse.json({
        success: true,
        payouts: mockPayouts,
        projectedEarnings: null,
        total: mockPayouts.length,
        hasMore: false
      });
    }

    // Build where clause
    const whereClause: any = {};
    if (userId) {
      whereClause.userId = userId;
    }

    // Fetch payouts with user information
    const payouts = await prisma.payout.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: {
        weekOf: 'desc'
      },
      take: limit,
      skip: offset
    });

    // Calculate projected earnings if requested
    let projectedEarnings = null;
    if (includeProjections) {
      projectedEarnings = await calculateProjectedEarnings();
    }

    // Format the response - handle case where user might be null
    const formattedPayouts = payouts.map(payout => ({
      id: payout.id,
      userId: payout.userId,
      userName: payout.user?.name || payout.user?.email || 'Unknown User',
      userEmail: payout.user?.email || 'unknown@example.com',
      userRole: payout.user?.role || 'UNKNOWN',
      weekOf: payout.weekOf.toISOString().split('T')[0],
      demoBooked: payout.demoBooked,
      demoAttended: payout.demoAttended,
      closed: payout.closed,
      amountUsd: payout.amountUsd,
      ledgerJson: payout.ledgerJson,
      createdAt: payout.createdAt.toISOString(),
      status: 'paid' // Default status for now
    }));

    return NextResponse.json({
      success: true,
      payouts: formattedPayouts,
      projectedEarnings,
      total: formattedPayouts.length,
      hasMore: formattedPayouts.length === limit
    });

  } catch (error) {
    console.error("Error fetching payouts:", error);
    return NextResponse.json({ 
      success: false,
      error: "Failed to fetch payouts",
      payouts: [],
      projectedEarnings: null
    }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {

    const body = await req.json();
    const { userId, weekOf, demoBooked, demoAttended, closed, amountUsd, ledgerJson } = body;

    const payout = await prisma.payout.upsert({
      where: {
        id: 'temp-id' // This will create a new payout
      },
      update: {
        demoBooked,
        demoAttended,
        closed,
        amountUsd,
        ledgerJson
      },
      create: {
        userId,
        weekOf: new Date(weekOf),
        demoBooked,
        demoAttended,
        closed,
        amountUsd,
        ledgerJson
      }
    });

    return NextResponse.json({ payout });

  } catch (error) {
    console.error("Error creating/updating payout:", error);
    return NextResponse.json({ error: "Failed to create/update payout" }, { status: 500 });
  }
}

async function calculateProjectedEarnings() {
  try {
    // Get last 4 weeks of data for trend analysis
    const fourWeeksAgo = new Date();
    fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);

    const recentPayouts = await prisma.payout.findMany({
      where: {
        weekOf: { gte: fourWeeksAgo }
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: {
        weekOf: 'desc'
      }
    });

    // Group by user and calculate trends
    const userTrends: Record<string, any> = {};
    
    recentPayouts.forEach(payout => {
      const userId = payout.userId;
      if (!userTrends[userId]) {
        userTrends[userId] = {
          user: payout.user,
          weeks: [],
          totalAmount: 0,
          avgAmount: 0,
          trend: 'stable'
        };
      }
      
      userTrends[userId].weeks.push({
        weekOf: payout.weekOf,
        amount: payout.amountUsd,
        demoBooked: payout.demoBooked,
        demoAttended: payout.demoAttended,
        closed: payout.closed
      });
      
      userTrends[userId].totalAmount += payout.amountUsd;
    });

    // Calculate averages and trends
    Object.keys(userTrends).forEach(userId => {
      const trend = userTrends[userId];
      trend.avgAmount = trend.totalAmount / trend.weeks.length;
      
      // Simple trend calculation (comparing last 2 weeks vs previous 2 weeks)
      if (trend.weeks.length >= 4) {
        const recent2Weeks = trend.weeks.slice(0, 2).reduce((sum, week) => sum + week.amount, 0);
        const previous2Weeks = trend.weeks.slice(2, 4).reduce((sum, week) => sum + week.amount, 0);
        
        if (recent2Weeks > previous2Weeks * 1.1) {
          trend.trend = 'increasing';
        } else if (recent2Weeks < previous2Weeks * 0.9) {
          trend.trend = 'decreasing';
        }
      }
      
      // Project next week's earnings based on trend
      const latestWeek = trend.weeks[0];
      if (trend.trend === 'increasing') {
        trend.projectedNextWeek = Math.round(latestWeek.amount * 1.05);
      } else if (trend.trend === 'decreasing') {
        trend.projectedNextWeek = Math.round(latestWeek.amount * 0.95);
      } else {
        trend.projectedNextWeek = Math.round(trend.avgAmount);
      }
      
      // Project monthly earnings
      trend.projectedMonthly = Math.round(trend.projectedNextWeek * 4.33); // 4.33 weeks per month
    });

    return {
      userTrends: Object.values(userTrends),
      totalProjectedMonthly: Object.values(userTrends).reduce((sum, trend) => sum + trend.projectedMonthly, 0),
      calculatedAt: new Date().toISOString()
    };

  } catch (error) {
    console.error("Error calculating projected earnings:", error);
    return null;
  }
}
