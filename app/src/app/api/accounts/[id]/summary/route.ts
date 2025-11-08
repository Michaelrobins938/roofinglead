import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function getCallScript(vertical?: string | null) {
  const v = (vertical || "").toLowerCase();
  if (v.includes("dental")) {
    return `Intro: Hi, this is [Your Name] with Forsythe. We help dental offices increase answered calls and booked consults without adding front desk load.
Discovery: Are mornings or late afternoons your heaviest call times? Do you see missed calls leading to voicemail?
Value: Our AI receptionist answers 24/7 with your tone, books new patient consults, and routes emergencies to on-call.
Close: We can run a 10-minute demo tailored to your front desk flow. Does tomorrow at 10am or 2pm work?`;
  }
  if (v.includes("veter") || v.includes("animal")) {
    return `Intro: Hi, this is [Your Name] with Forsythe. We help veterinary clinics handle surge call volume and urgent triage with a trained AI receptionist.
Discovery: Do call spikes during lunch or after 4pm lead to voicemails? Any pain around triaging ER vs routine?
Value: We answer immediately, capture intake, route EMERGENCY vs ROUTINE, and schedule consults per your rules.
Close: Quick 10-minute walkthrough this week?`;
  }
  if (v.includes("auto") || v.includes("repair") || v.includes("home")) {
    return `Intro: Hi, this is [Your Name] with Forsythe. We help service businesses answer every call, qualify jobs, and schedule estimates fast.
Discovery: Are you missing calls when techs are on site? What's your current after-hours process?
Value: Our AI dispatcher answers 24/7, captures job details, and books time windows using your calendar rules.
Close: Can we show you in 10 minutes how it fits your workflow?`;
  }
  return `Intro: Hi, this is [Your Name] with Forsythe. We make sure every inbound call is answered and routed, 24/7.
Discovery: Where do missed calls or voicemails create the most friction today?
Value: Our AI receptionist follows your script, books appointments, and logs all interactions.
Close: Open to a quick 10-minute demo this week?`;
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const account = await prisma.account.findUnique({
      where: { id },
      include: { deals: true, contacts: true },
    });
    if (!account) return NextResponse.json({ error: "Account not found" }, { status: 404 });

    const [callCount, lastActivity, myActivities7] = await Promise.all([
      prisma.callLog.count({ where: { accountId: account.id } }),
      prisma.activity.findFirst({
        where: { accountId: account.id },
        orderBy: { createdAt: "desc" },
        select: { createdAt: true, type: true },
      }),
      prisma.activity.count({
        where: {
          userId: session.user.id,
          createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
      }),
    ]);

    const script = getCallScript(account.vertical);

    return NextResponse.json({
      success: true,
      data: {
        account,
        metrics: {
          totalCalls: callCount,
          lastActivityAt: lastActivity?.createdAt || null,
          myActivityLast7Days: myActivities7,
        },
        script,
      },
    });
  } catch (error) {
    console.error("Account summary error:", error);
    return NextResponse.json({ error: "Failed to fetch summary" }, { status: 500 });
  }
}
