import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { subDays } from "date-fns";

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const acknowledged = searchParams.get("acknowledged") === "true";

  const alerts = await prisma.dealRiskAlert.findMany({
    where: {
      acknowledged,
    },
    orderBy: [{ severity: "desc" }, { createdAt: "desc" }],
    take: 50,
  });

  // Enrich with deal data
  const enriched = await Promise.all(
    alerts.map(async (alert) => {
      const deal = await prisma.deal.findUnique({
        where: { id: alert.dealId },
        include: {
          account: { select: { name: true } },
          owner: { select: { name: true, email: true } },
        },
      });
      return { ...alert, deal };
    })
  );

  return NextResponse.json(enriched);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { dealId, alertType, severity, message, suggestedAction } = await req.json();

  const alert = await prisma.dealRiskAlert.create({
    data: {
      dealId,
      alertType,
      severity,
      message,
      suggestedAction,
    },
  });

  return NextResponse.json(alert);
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, acknowledged } = await req.json();

  const alert = await prisma.dealRiskAlert.update({
    where: { id },
    data: {
      acknowledged,
      acknowledgedBy: acknowledged ? session.user.id : null,
      acknowledgedAt: acknowledged ? new Date() : null,
    },
  });

  return NextResponse.json(alert);
}
