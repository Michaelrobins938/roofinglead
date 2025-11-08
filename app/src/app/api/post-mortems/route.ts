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
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100);

    const postMortems = await prisma.postMortem.findMany({
      take: limit,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: postMortems });
  } catch (error: any) {
    console.error("Error fetching post-mortems:", error);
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
    const { dealId, sponsorCredit, teamCredit, outcome, lessonsLearned } = body;

    if (!dealId || !outcome) {
      return NextResponse.json(
        { error: "dealId and outcome are required" },
        { status: 400 }
      );
    }

    const postMortem = await prisma.postMortem.create({
      data: {
        dealId,
        ownerId: (session.user as any)?.id || "unknown",
        sponsorCredit,
        teamCredit,
        outcome,
        lessonsLearned,
      },
    });

    return NextResponse.json({ success: true, data: postMortem });
  } catch (error: any) {
    console.error("Error creating post-mortem:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
