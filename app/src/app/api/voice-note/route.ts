import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { transcript, accountId, dealId, audioUrl } = await req.json();

  if (!transcript) {
    return NextResponse.json({ error: "Transcript required" }, { status: 400 });
  }

  // Simple AI extraction (in production, use OpenAI)
  const extractedData = extractDataFromTranscript(transcript);

  const voiceNote = await prisma.voiceNote.create({
    data: {
      userId: session.user.id,
      accountId,
      dealId,
      audioUrl,
      transcript,
      extractedData,
    },
  });

  return NextResponse.json(voiceNote);
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, apply } = await req.json();

  if (!apply) {
    return NextResponse.json({ error: "apply flag required" }, { status: 400 });
  }

  const voiceNote = await prisma.voiceNote.findUnique({ where: { id } });
  if (!voiceNote) {
    return NextResponse.json({ error: "Voice note not found" }, { status: 404 });
  }

  const data = voiceNote.extractedData as any;

  // Apply extracted data to deal/account
  if (voiceNote.dealId && data.stage) {
    await prisma.deal.update({
      where: { id: voiceNote.dealId },
      data: {
        stage: data.stage,
        ...(data.amount && { amount: parseInt(data.amount) }),
        ...(data.plan && { plan: data.plan }),
      },
    });
  }

  if (data.notes && voiceNote.accountId) {
    await prisma.activity.create({
      data: {
        type: "NOTE",
        accountId: voiceNote.accountId,
        dealId: voiceNote.dealId,
        userId: session.user.id,
        meta: { note: data.notes },
      },
    });
  }

  await prisma.voiceNote.update({
    where: { id },
    data: {
      applied: true,
      appliedAt: new Date(),
    },
  });

  return NextResponse.json({ success: true });
}

function extractDataFromTranscript(transcript: string): any {
  const extracted: any = {};

  // Simple keyword extraction (in production, use GPT-4)
  const lowerTranscript = transcript.toLowerCase();

  // Extract stage
  if (lowerTranscript.includes("interested")) extracted.stage = "INTERESTED";
  if (lowerTranscript.includes("demo") && lowerTranscript.includes("book"))
    extracted.stage = "DEMO_BOOKED";
  if (lowerTranscript.includes("won") || lowerTranscript.includes("closed"))
    extracted.stage = "WON";
  if (lowerTranscript.includes("not interested")) extracted.stage = "LOST";

  // Extract plan
  if (lowerTranscript.includes("elite")) extracted.plan = "Elite";
  if (lowerTranscript.includes("pro")) extracted.plan = "Pro";
  if (lowerTranscript.includes("starter")) extracted.plan = "Starter";

  // Extract competitor
  if (lowerTranscript.includes("callrail")) extracted.competitor = "CallRail";
  if (lowerTranscript.includes("conversica")) extracted.competitor = "Conversica";

  // Extract notes (first 200 chars for now)
  extracted.notes = transcript.substring(0, 200);

  return extracted;
}

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId") || session.user.id;
  const applied = searchParams.get("applied") === "true";

  const voiceNotes = await prisma.voiceNote.findMany({
    where: {
      userId,
      ...(applied !== undefined && { applied }),
    },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return NextResponse.json(voiceNotes);
}
