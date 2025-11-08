import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type BucketKey = `${number}-${number}`; // day(0-6)-hour(0-23)

const SUCCESS_OUTCOMES = new Set(["CONNECTED", "QUALIFIED", "DEMO_SET"]);

function dayName(day: number) {
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][day] || String(day);
}

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    const accountId = id;
    if (!accountId) return NextResponse.json({ error: "Missing account id" }, { status: 400 });

    // Look at last 90 days of call logs for this account
    const since = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
    const logs = await prisma.callLog.findMany({
      where: { accountId, timestamp: { gte: since } },
      select: { timestamp: true, outcome: true },
    });

    const buckets = new Map<BucketKey, { attempts: number; success: number }>();
    for (const l of logs) {
      const d = new Date(l.timestamp || Date.now());
      const key = `${d.getDay()}-${d.getHours()}` as BucketKey;
      const b = buckets.get(key) || { attempts: 0, success: 0 };
      b.attempts += 1;
      if (l.outcome && SUCCESS_OUTCOMES.has(l.outcome)) b.success += 1;
      buckets.set(key, b);
    }

    // Compute ranked windows; require at least 2 attempts to avoid noise
    const rows = Array.from(buckets.entries()).map(([k, v]) => {
      const [dayStr, hourStr] = k.split("-");
      const day = Number(dayStr);
      const hour = Number(hourStr);
      const rate = v.attempts > 0 ? v.success / v.attempts : 0;
      return {
        day,
        dayName: dayName(day),
        hour,
        attempts: v.attempts,
        success: v.success,
        successRate: rate,
      };
    });

    const filtered = rows.filter((r) => r.attempts >= 2);
    filtered.sort((a, b) => {
      if (b.successRate !== a.successRate) return b.successRate - a.successRate;
      if (b.success !== a.success) return b.success - a.success;
      return b.attempts - a.attempts;
    });

    // Top 5 suggestions; also group into readable time ranges (hour:00 - hour+1:00)
    const top = filtered.slice(0, 5).map((r) => ({
      label: `${r.dayName} ${String(r.hour).padStart(2, "0")}:00-${String((r.hour + 1) % 24).padStart(2, "0")}:00`,
      day: r.day,
      hour: r.hour,
      attempts: r.attempts,
      success: r.success,
      successRate: Number((r.successRate * 100).toFixed(0)),
    }));

    // If too sparse, return generic business hours suggestion
    const fallback = [
      { label: "Tue 10:00-12:00", hint: "Mid-morning often has higher pickup" },
      { label: "Thu 14:00-16:00", hint: "Post-lunch windows perform well" },
      { label: "Fri 09:00-11:00", hint: "Early-day catch-ups before weekend" },
    ];

    return NextResponse.json({
      success: true,
      data: { suggestions: top.length > 0 ? top : fallback, sample: logs.length },
    });
  } catch (error) {
    console.error("Best-times error:", error);
    return NextResponse.json({ error: "Failed to compute best times" }, { status: 500 });
  }
}
