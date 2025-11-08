import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tier = searchParams.get("tier");
    const qRaw = searchParams.get("q");
    const limit = Math.min(parseInt(searchParams.get("limit") || "100", 10), 500);

    const where: any = { status: "ACTIVE" };
    if (tier && tier !== "all") where.priorityTier = tier;
    const q = (qRaw || "").trim();
    if (q && q.length >= 2) {
      const lowerQ = q.toLowerCase();
      
      // Handle priority-based searches
      if (lowerQ.includes('high priority') || lowerQ.includes('priority a') || lowerQ.includes('tier a')) {
        where.priorityTier = 'A';
      } else if (lowerQ.includes('medium priority') || lowerQ.includes('priority b') || lowerQ.includes('tier b')) {
        where.priorityTier = 'B';
      } else if (lowerQ.includes('low priority') || lowerQ.includes('priority c') || lowerQ.includes('tier c')) {
        where.priorityTier = 'C';
      } else {
        // Regular text search
        where.OR = [
          { name: { contains: q, mode: "insensitive" } },
          { city: { contains: q, mode: "insensitive" } },
          { vertical: { contains: q, mode: "insensitive" } },
        ];
      }
    }

    const accounts = await prisma.account.findMany({
      where,
      orderBy: [{ priorityTier: "asc" }, { score: "desc" }, { name: "asc" }],
      include: { retellConfig: true },
      take: limit,
    });

    return NextResponse.json({ success: true, data: accounts });
  } catch (error) {
    console.error("Accounts API error:", error);
    return NextResponse.json({ success: true, data: [] });
  }
}
