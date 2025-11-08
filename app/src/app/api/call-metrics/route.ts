import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const limit = Math.min(parseInt(searchParams.get("limit") || "10"), 100);

    const metrics = await prisma.callMetrics.findMany({
      take: limit,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: metrics });
  } catch (error: any) {
    console.error("Error fetching call metrics:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { callLogId, talkTimeMs, listenTimeMs, questionCount, pauseCount } = body;

    if (!callLogId || talkTimeMs === undefined || listenTimeMs === undefined) {
      return NextResponse.json(
        { error: "callLogId, talkTimeMs, and listenTimeMs are required" },
        { status: 400 }
      );
    }

    // Calculate talk ratio
    const totalTime = talkTimeMs + listenTimeMs;
    const talkRatio = totalTime > 0 ? talkTimeMs / totalTime : null;

    const metric = await prisma.callMetrics.create({
      data: {
        callLogId,
        talkTimeMs,
        listenTimeMs,
        talkRatio,
        questionCount: questionCount || 0,
        pauseCount: pauseCount || 0,
      },
    });

    return NextResponse.json({ success: true, data: metric });
  } catch (error: any) {
    console.error("Error creating call metric:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
