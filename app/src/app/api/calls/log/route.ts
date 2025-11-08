import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { callLogSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const limit = Math.min(parseInt(searchParams.get("limit") || "50", 10), 200);

    const callLogs = await prisma.callLog.findMany({
      take: limit,
      orderBy: { timestamp: "desc" },
      include: {
        account: { select: { name: true } },
        contact: { select: { name: true, phone: true } },
        user: { select: { name: true, email: true } }
      }
    });

    return NextResponse.json({ success: true, data: callLogs });
  } catch (error: any) {
    console.error("Call logs fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch call logs" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const validatedData = callLogSchema.parse(body);

    const callLog = await prisma.callLog.create({
      data: {
        userId: session.user.id,
        accountId: validatedData.accountId,
        contactId: validatedData.contactId,
        phoneDialed: validatedData.phoneDialed,
        outcome: validatedData.outcome,
        disposition: validatedData.disposition,
        notes: validatedData.notes,
        timestamp: new Date(),
      },
      include: { account: true, contact: true, user: true },
    });

    await prisma.activity.create({
      data: {
        type: "CALL",
        userId: session.user.id,
        accountId: validatedData.accountId,
        meta: {
          callId: callLog.id,
          outcome: validatedData.outcome,
          disposition: validatedData.disposition,
          timestamp: new Date(),
        },
      },
    });

    if (validatedData.accountId && validatedData.outcome === "DEMO_SET") {
      await prisma.deal.updateMany({
        where: { accountId: validatedData.accountId, stage: "INTERESTED" },
        data: { stage: "DEMO_BOOKED", updatedAt: new Date() },
      });
    }

    return NextResponse.json({ success: true, data: callLog, message: "Call logged successfully" });
  } catch (error: any) {
    console.error("Call log error:", error);
    if (error?.name === "ZodError") {
      return NextResponse.json({ error: "Invalid request data", details: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to log call" }, { status: 500 });
  }
}

