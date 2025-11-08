import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const stage = searchParams.get("stage");
    const ownerId = searchParams.get("ownerId");
    const accountId = searchParams.get("accountId");
    const limit = Math.min(parseInt(searchParams.get("limit") || "100", 10), 500);

    const where: any = {};
    if (stage) where.stage = stage;
    if (ownerId) where.ownerId = ownerId;
    if (accountId) where.accountId = accountId;

    const deals = await prisma.deal.findMany({
      where,
      orderBy: [{ stage: "asc" }, { amount: "desc" }, { createdAt: "desc" }],
      include: { 
        account: true,
        owner: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        demo: true
      },
      take: limit,
    });

    // Format deals for pipeline view
    const pipelineDeals = deals.map(deal => ({
      id: deal.id,
      accountId: deal.accountId,
      accountName: deal.account.name,
      accountCity: deal.account.city,
      accountVertical: deal.account.vertical,
      stage: deal.stage,
      amount: deal.amount || 0,
      probability: deal.probability || 0,
      source: deal.source || 'Unknown',
      ownerName: deal.owner?.name || 'Unassigned',
      ownerEmail: deal.owner?.email || null,
      createdAt: deal.createdAt,
      updatedAt: deal.updatedAt,
      demoScheduled: !!deal.demo,
      demoDate: deal.demo?.scheduledAt || null,
      attended: deal.demo?.attended || false
    }));

    return NextResponse.json({ success: true, data: pipelineDeals, count: pipelineDeals.length });
  } catch (error) {
    console.error("Pipeline API error:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to fetch pipeline data",
      details: error instanceof Error ? error.message : String(error)
    });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { accountId, stage, amount, probability, source, demoId } = await req.json();

    if (!accountId) {
      return NextResponse.json({ error: "Account ID is required" }, { status: 400 });
    }

    // Create new deal in the pipeline
    const deal = await prisma.deal.create({
      data: {
        accountId,
        ownerId: session.user.id, // Assign to current user
        stage: stage || 'NEW',
        amount: amount || null,
        probability: probability || 10, // Default 10% probability
        source: source || 'Unknown',
        demoId: demoId || undefined
      },
      include: {
        account: true,
        owner: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    return NextResponse.json({ 
      success: true, 
      message: "Deal added to pipeline successfully",
      data: {
        id: deal.id,
        accountId: deal.accountId,
        accountName: deal.account.name,
        stage: deal.stage,
        amount: deal.amount,
        probability: deal.probability,
        source: deal.source,
        ownerName: deal.owner?.name,
        createdAt: deal.createdAt
      }
    });
  } catch (error) {
    console.error('Error creating deal:', error);
    return NextResponse.json({ 
      error: "Failed to create deal", 
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = params;
    const { stage, amount, probability, demoId } = await req.json();

    // Update deal in the pipeline
    const deal = await prisma.deal.update({
      where: { id },
      data: {
        stage: stage || undefined,
        amount: amount || undefined,
        probability: probability || undefined,
        demoId: demoId || undefined,
        updatedAt: new Date()
      },
      include: {
        account: true,
        owner: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    return NextResponse.json({ 
      success: true, 
      message: "Deal updated successfully",
      data: {
        id: deal.id,
        accountId: deal.accountId,
        accountName: deal.account.name,
        stage: deal.stage,
        amount: deal.amount,
        probability: deal.probability,
        ownerName: deal.owner?.name,
        updatedAt: deal.updatedAt
      }
    });
  } catch (error) {
    console.error('Error updating deal:', error);
    return NextResponse.json({ 
      error: "Failed to update deal", 
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}