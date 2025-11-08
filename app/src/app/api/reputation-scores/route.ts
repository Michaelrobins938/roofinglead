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
    const userId = searchParams.get("userId") || (session.user as any)?.id;
    const limit = Math.min(parseInt(searchParams.get("limit") || "10"), 50);

    const scores = await prisma.reputationScore.findMany({
      where: userId ? { userId } : undefined,
      take: limit,
      orderBy: { weekOf: "desc" },
    });

    return NextResponse.json({ success: true, data: scores });
  } catch (error: any) {
    console.error("Error fetching reputation scores:", error);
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
      weekOf,
      avgResponseMin,
      promiseKeptRate,
      npsScore,
      publicWins,
      totalInteractions,
    } = body;

    if (!weekOf) {
      return NextResponse.json({ error: "weekOf is required" }, { status: 400 });
    }

    const userId = (session.user as any)?.id || "unknown";

    const score = await prisma.reputationScore.upsert({
      where: {
        userId_weekOf: {
          userId,
          weekOf: new Date(weekOf),
        },
      },
      update: {
        avgResponseMin,
        promiseKeptRate,
        npsScore,
        publicWins: publicWins || 0,
        totalInteractions: totalInteractions || 0,
      },
      create: {
        userId,
        weekOf: new Date(weekOf),
        avgResponseMin,
        promiseKeptRate,
        npsScore,
        publicWins: publicWins || 0,
        totalInteractions: totalInteractions || 0,
      },
    });

    return NextResponse.json({ success: true, data: score });
  } catch (error: any) {
    console.error("Error creating/updating reputation score:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
