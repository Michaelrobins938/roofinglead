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

  // Increment usage count
  await prisma.smsTemplate.update({
    where: { id },
    data: {
      usageCount: {
        increment: 1,
      },
    },
  });

  return NextResponse.json({ success: true });
}
