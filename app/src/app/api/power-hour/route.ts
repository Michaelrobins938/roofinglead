import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get active power hour session
  const activeSession = await prisma.powerHourSession.findFirst({
    where: {
      userId: session.user.id,
      isActive: true,
    },
    orderBy: { startedAt: "desc" },
  });

  return NextResponse.json(activeSession);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { action, targetCallsPerHour = 15, sessionType = "SOLO" } = await req.json();

  if (action === "start") {
    // End any existing active sessions
    await prisma.powerHourSession.updateMany({
      where: {
        userId: session.user.id,
        isActive: true,
      },
      data: {
        isActive: false,
        endedAt: new Date(),
      },
    });

    // Create new session
    const newSession = await prisma.powerHourSession.create({
      data: {
        userId: session.user.id,
        targetCallsPerHour,
        sessionType,
        isActive: true,
      },
    });

    return NextResponse.json(newSession);
  } else if (action === "end") {
    // End active session
    const active = await prisma.powerHourSession.findFirst({
      where: {
        userId: session.user.id,
        isActive: true,
      },
    });

    if (!active) {
      return NextResponse.json({ error: "No active session" }, { status: 404 });
    }

    const updated = await prisma.powerHourSession.update({
      where: { id: active.id },
      data: {
        isActive: false,
        endedAt: new Date(),
      },
    });

    return NextResponse.json(updated);
  } else if (action === "update") {
    // Update stats
    const { calls, connects, demos } = await req.json();

    const active2 = await prisma.powerHourSession.findFirst({
      where: {
        userId: session.user.id,
        isActive: true,
      },
    });

    if (!active2) {
      return NextResponse.json({ error: "No active session" }, { status: 404 });
    }

    const updated = await prisma.powerHourSession.update({
      where: { id: active2.id },
      data: {
        actualCalls: calls !== undefined ? calls : active2.actualCalls,
        connects: connects !== undefined ? connects : active2.connects,
        demos: demos !== undefined ? demos : active2.demos,
      },
    });

    return NextResponse.json(updated);
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
