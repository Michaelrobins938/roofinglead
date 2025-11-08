import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startOfDay, startOfWeek, startOfMonth } from "date-fns";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const period = searchParams.get("period") || "TODAY"; // TODAY | THIS_WEEK | THIS_MONTH

  let periodStart: Date;
  switch (period) {
    case "THIS_WEEK":
      periodStart = startOfWeek(new Date(), { weekStartsOn: 1 });
      break;
    case "THIS_MONTH":
      periodStart = startOfMonth(new Date());
      break;
    default:
      periodStart = startOfDay(new Date());
  }

  // Get leaderboard entries for this period
  const entries = await prisma.leaderboardEntry.findMany({
    where: {
      period,
      periodStart: {
        gte: periodStart,
      },
    },
    orderBy: [
      { totalRevenue: "desc" },
      { totalDemos: "desc" },
      { totalConnects: "desc" },
    ],
    take: 10,
  });

  // Enrich with user data
  const enriched = await Promise.all(
    entries.map(async (entry) => {
      const user = await prisma.user.findUnique({
        where: { id: entry.userId },
        select: { id: true, name: true, email: true, role: true },
      });
      return {
        ...entry,
        user,
      };
    })
  );

  return NextResponse.json(enriched);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { period = "TODAY" } = await req.json();

  let periodStart: Date;
  switch (period) {
    case "THIS_WEEK":
      periodStart = startOfWeek(new Date(), { weekStartsOn: 1 });
      break;
    case "THIS_MONTH":
      periodStart = startOfMonth(new Date());
      break;
    default:
      periodStart = startOfDay(new Date());
  }

  // Calculate stats from call logs and deals
  const userId = session.user.id;

  const callLogs = await prisma.callLog.findMany({
    where: {
      userId,
      timestamp: { gte: periodStart },
    },
  });

  const deals = await prisma.deal.findMany({
    where: {
      ownerId: userId,
      updatedAt: { gte: periodStart },
    },
  });

  const totalCalls = callLogs.length;
  const totalConnects = callLogs.filter((c) =>
    ["CONNECTED", "QUALIFIED", "DEMO_SET", "DEMO_COMPLETED"].includes(c.outcome)
  ).length;
  const totalDemos = callLogs.filter((c) =>
    ["DEMO_SET", "DEMO_COMPLETED"].includes(c.outcome)
  ).length;
  const totalCloses = deals.filter((d) => d.stage === "WON").length;
  const totalRevenue = deals
    .filter((d) => d.stage === "WON")
    .reduce((sum, d) => sum + (d.amount || 0), 0);

  const connectRate = totalCalls > 0 ? (totalConnects / totalCalls) * 100 : 0;
  const conversionRate = totalCalls > 0 ? (totalDemos / totalCalls) * 100 : 0;

  // Upsert leaderboard entry
  const entry = await prisma.leaderboardEntry.upsert({
    where: {
      userId_period_periodStart: {
        userId,
        period,
        periodStart,
      },
    },
    update: {
      totalCalls,
      totalConnects,
      totalDemos,
      totalCloses,
      totalRevenue,
      connectRate,
      conversionRate,
      lastUpdated: new Date(),
    },
    create: {
      userId,
      period,
      periodStart,
      totalCalls,
      totalConnects,
      totalDemos,
      totalCloses,
      totalRevenue,
      connectRate,
      conversionRate,
    },
  });

  return NextResponse.json(entry);
}
