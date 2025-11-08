import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    // Test database connection first
    try {
      await prisma.$connect();
    } catch (dbError) {
      console.error("Database connection error:", dbError);
      // Return empty data if database is not available
      return NextResponse.json({ 
        success: true, 
        data: [],
        message: "Database not available, returning empty data"
      });
    }

    const { searchParams } = new URL(req.url);
    const stage = searchParams.get("stage");
    const limit = Math.min(parseInt(searchParams.get("limit") || "200", 10), 1000);

    const where: any = {};
    if (stage && stage !== "all") where.stage = stage;

    const deals = await prisma.deal.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }],
      include: { account: true, owner: true },
      take: limit,
    });

    const shaped = deals.map((d) => ({
      id: d.id,
      accountName: d.account?.name || "",
      amount: d.amount || 0,
      plan: d.plan || "",
      stage: d.stage,
      probability: d.probability || 0,
      owner: d.owner?.name || d.owner?.email || "",
      createdAt: d.createdAt,
      updatedAt: d.updatedAt,
    }));

    return NextResponse.json({ success: true, data: shaped });
  } catch (error) {
    console.error("Deals API error:", error);
    // Return empty data instead of error to prevent dashboard failure
    return NextResponse.json({ 
      success: true, 
      data: [],
      error: "Failed to fetch deals, returning empty data"
    });
  }
}

