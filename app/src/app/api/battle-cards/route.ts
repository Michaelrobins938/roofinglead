import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const cardType = searchParams.get("cardType");
  const category = searchParams.get("category");
  const competitor = searchParams.get("competitor");

  const cards = await prisma.battleCard.findMany({
    where: {
      ...(cardType && { cardType }),
      ...(category && { category }),
      ...(competitor && { competitor }),
    },
    orderBy: [
      { successRate: "desc" },
      { usageCount: "desc" },
      { createdAt: "desc" },
    ],
  });

  return NextResponse.json(cards);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { title, cardType, competitor, category, content, talkingPoints } = await req.json();

  const card = await prisma.battleCard.create({
    data: {
      title,
      cardType,
      competitor,
      category,
      content,
      talkingPoints: talkingPoints || [],
      createdBy: session.user.id,
    },
  });

  return NextResponse.json(card);
}
