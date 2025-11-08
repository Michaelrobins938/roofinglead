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
    const weekStart = searchParams.get("weekStart");

    const whereClause: any = {};

    if (weekStart) {
      const startDate = new Date(weekStart);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 7);

      whereClause.scheduledAt = {
        gte: startDate,
        lt: endDate,
      };
    }

    const items = await prisma.contentSchedule.findMany({
      where: whereClause,
      orderBy: { scheduledAt: "asc" },
    });

    return NextResponse.json({ success: true, data: items });
  } catch (error: any) {
    console.error("Error fetching content schedule:", error);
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
    const {
      scheduledAt,
      content,
      contentType,
      channel,
      visibility,
      notes,
    } = body;

    if (!scheduledAt || !content || !contentType) {
      return NextResponse.json(
        { error: "scheduledAt, content, and contentType are required" },
        { status: 400 }
      );
    }

    const item = await prisma.contentSchedule.create({
      data: {
        scheduledAt: new Date(scheduledAt),
        content,
        contentType,
        channel,
        visibility: visibility || "EXTERNAL",
        notes,
        userId: (session.user as any)?.id || null,
      },
    });

    return NextResponse.json({ success: true, data: item });
  } catch (error: any) {
    console.error("Error creating content schedule:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
