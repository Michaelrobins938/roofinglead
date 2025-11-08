import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const currentWeek = getWeekStart(new Date());
    const lastWeek = new Date(currentWeek);
    lastWeek.setDate(lastWeek.getDate() - 7);

    const users = await prisma.user.findMany({ where: { role: { in: ["SETTER", "CLOSER"] } } });

    for (const user of users) {
      const activities = await prisma.activity.findMany({
        where: { userId: user.id, createdAt: { gte: lastWeek, lt: currentWeek } },
        include: { deal: { include: { account: true } } },
      });

      let demoBooked = 0;
      let demoAttended = 0;
      let closed = 0;
      let totalCommission = 0;

      const DEMO_BOOKED_COMMISSION = 35;
      const DEMO_ATTENDED_COMMISSION = 25;
      const STARTER_PLAN_COMMISSION = 150;
      const PRO_PLAN_COMMISSION = 200;
      const ELITE_PLAN_COMMISSION = 250;

      for (const activity of activities) {
        if (activity.type === "DEMO_BOOKED") { demoBooked++; totalCommission += DEMO_BOOKED_COMMISSION; }
        if (activity.type === "DEMO_ATTENDED") { demoAttended++; totalCommission += DEMO_ATTENDED_COMMISSION; }
        if (activity.type === "DEAL_CLOSED" && activity.deal) {
          closed++;
          switch (activity.deal.plan) {
            case "Starter": totalCommission += STARTER_PLAN_COMMISSION; break;
            case "Pro": totalCommission += PRO_PLAN_COMMISSION; break;
            case "Elite": totalCommission += ELITE_PLAN_COMMISSION; break;
          }
        }
      }

      const existing = await prisma.payout.findFirst({ where: { userId: user.id, weekOf: lastWeek } });
      if (existing) {
        await prisma.payout.update({
          where: { id: existing.id },
          data: {
            demoBooked, demoAttended, closed,
            amountUsd: totalCommission,
            ledgerJson: {
              activities: activities.length,
              commissionBreakdown: { demoBooked, demoAttended, closed, totalCommission },
            },
          },
        });
      } else {
        await prisma.payout.create({
          data: {
            userId: user.id,
            weekOf: lastWeek,
            demoBooked, demoAttended, closed,
            amountUsd: totalCommission,
            ledgerJson: {
              activities: activities.length,
              commissionBreakdown: { demoBooked, demoAttended, closed, totalCommission },
            },
          },
        });
      }
    }

    return NextResponse.json({ success: true, message: `Recalculated commissions for ${users.length} users`, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error("Commission recalculation error:", error);
    return NextResponse.json({ error: "Commission recalculation failed" }, { status: 500 });
  }
}

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const start = new Date(d.setDate(diff));
  start.setHours(0, 0, 0, 0);
  return start;
}

