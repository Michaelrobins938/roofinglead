import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { won } = await req.json(); // Did this battle card help win the deal?

  const card = await prisma.battleCard.findUnique({ where: { id } });
  if (!card) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  // Update usage count and success rate
  const newUsageCount = card.usageCount + 1;
  const currentWins = (card.successRate || 0) * card.usageCount;
  const newWins = won ? currentWins + 1 : currentWins;
  const newSuccessRate = (newWins / newUsageCount) * 100;

  await prisma.battleCard.update({
    where: { id },
    data: {
      usageCount: newUsageCount,
      successRate: newSuccessRate,
      lastUsed: new Date(),
    },
  });

  return NextResponse.json({ success: true });
}
