import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { startOfMonth, endOfMonth } from "date-fns";

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId") || session.user.id;

  // Get all active deals for user
  const deals = await prisma.deal.findMany({
    where: {
      ownerId: userId,
      stage: {
        not: "LOST",
      },
    },
    include: {
      account: { select: { name: true } },
    },
  });

  // Calculate close probability for each deal based on stage
  const stageProbability: Record<string, number> = {
    NEW: 0.05,
    ATTEMPTING: 0.1,
    CONNECTED: 0.2,
    INTERESTED: 0.3,
    DEMO_BOOKED: 0.5,
    DEMO_COMPLETED: 0.7,
    WON: 1.0,
    NURTURE: 0.15,
  };

  const forecast = deals.map((deal) => {
    const probability = deal.probability || stageProbability[deal.stage] || 0.1;
    const weightedValue = (deal.amount || 0) * probability;

    return {
      deal,
      probability,
      weightedValue,
    };
  });

  // Calculate totals
  const totalPotential = deals.reduce((sum, d) => sum + (d.amount || 0), 0);
  const totalWeighted = forecast.reduce((sum, f) => sum + f.weightedValue, 0);
  const totalDeals = deals.length;

  // Get commission rate (would need to be configurable)
  const commissionRate = 0.1; // 10%
  const projectedCommission = totalWeighted * commissionRate;

  // Get current month won deals
  const thisMonth = startOfMonth(new Date());
  const wonThisMonth = await prisma.deal.findMany({
    where: {
      ownerId: userId,
      stage: "WON",
      updatedAt: {
        gte: thisMonth,
        lte: endOfMonth(new Date()),
      },
    },
  });

  const actualRevenue = wonThisMonth.reduce((sum, d) => sum + (d.amount || 0), 0);
  const actualCommission = actualRevenue * commissionRate;

  return NextResponse.json({
    forecast,
    summary: {
      totalPotential,
      totalWeighted,
      totalDeals,
      projectedCommission,
      actualRevenue,
      actualCommission,
    },
  });
}
