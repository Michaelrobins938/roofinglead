import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pipelineMoveSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const validatedData = pipelineMoveSchema.parse(body);

    const deal = await prisma.deal.findUnique({ where: { id: validatedData.dealId }, include: { account: true } });
    if (!deal) return NextResponse.json({ error: "Deal not found" }, { status: 404 });

    const updatedDeal = await prisma.deal.update({
      where: { id: validatedData.dealId },
      data: { stage: validatedData.to, updatedAt: new Date() },
      include: { account: true, owner: true },
    });

    await prisma.activity.create({
      data: {
        type: "DEAL_UPDATE",
        userId: session.user.id,
        accountId: deal.accountId,
        dealId: deal.id,
        meta: { action: "stage_change", from: deal.stage, to: validatedData.to, changedBy: session.user.name, timestamp: new Date() },
      },
    });

    return NextResponse.json({ success: true, data: updatedDeal, message: `Deal moved from ${deal.stage} to ${validatedData.to}` });
  } catch (error: any) {
    console.error("Pipeline move error:", error);
    if (error?.name === "ZodError") {
      return NextResponse.json({ error: "Invalid request data", details: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to move deal" }, { status: 500 });
  }
}

