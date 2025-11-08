import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { callLogId } = await req.json();

  if (!callLogId) {
    return NextResponse.json({ error: "callLogId required" }, { status: 400 });
  }

  // Get call log and metrics
  const callLog = await prisma.callLog.findUnique({
    where: { id: callLogId },
  });

  if (!callLog) {
    return NextResponse.json({ error: "Call log not found" }, { status: 404 });
  }

  const metrics = await prisma.callMetrics.findUnique({
    where: { callLogId },
  });

  // Calculate quality scores
  let talkListenScore = 5.0;
  const sentimentScore = 5.0;
  let questionScore = 5.0;
  let outcomeScore = 5.0;
  const strengths: string[] = [];
  const improvements: string[] = [];

  // Talk/Listen balance (ideal: 30/70 - listen more)
  if (metrics) {
    const talkRatio = metrics.talkRatio || 0;
    if (talkRatio >= 0.25 && talkRatio <= 0.35) {
      talkListenScore = 10.0;
      strengths.push("Perfect talk/listen balance");
    } else if (talkRatio >= 0.2 && talkRatio <= 0.4) {
      talkListenScore = 8.0;
      strengths.push("Good talk/listen ratio");
    } else if (talkRatio > 0.5) {
      talkListenScore = 3.0;
      improvements.push("Listen more - you talked too much");
    } else if (talkRatio < 0.2) {
      talkListenScore = 4.0;
      improvements.push("Engage more - prospect did all the talking");
    }

    // Question count (ideal: 5-10 questions)
    if (metrics.questionCount >= 5 && metrics.questionCount <= 10) {
      questionScore = 10.0;
      strengths.push(`Great discovery - ${metrics.questionCount} questions asked`);
    } else if (metrics.questionCount >= 3) {
      questionScore = 7.0;
    } else {
      questionScore = 4.0;
      improvements.push("Ask more questions to uncover needs");
    }
  }

  // Outcome quality
  const outcomeScoreMap: Record<string, number> = {
    DEMO_SET: 10.0,
    QUALIFIED: 9.0,
    CONNECTED: 7.0,
    CALLBACK: 6.0,
    VOICEMAIL: 5.0,
    NO_ANSWER: 3.0,
    NOT_INTERESTED: 4.0,
    DO_NOT_CALL: 2.0,
  };
  outcomeScore = outcomeScoreMap[callLog.outcome] || 5.0;

  if (callLog.outcome === "DEMO_SET") {
    strengths.push("Demo booked - excellent result!");
  } else if (callLog.outcome === "QUALIFIED") {
    strengths.push("Lead qualified successfully");
  } else if (callLog.outcome === "NOT_INTERESTED") {
    improvements.push("Try addressing objections earlier");
  }

  // Overall score (weighted average)
  const overallScore =
    talkListenScore * 0.3 +
    sentimentScore * 0.2 +
    questionScore * 0.2 +
    outcomeScore * 0.3;

  // Generate feedback
  let feedback = "";
  if (overallScore >= 8.5) {
    feedback = "Excellent call! Keep up the great work.";
  } else if (overallScore >= 7.0) {
    feedback = "Good call. A few areas to refine.";
  } else if (overallScore >= 5.0) {
    feedback = "Decent call. Focus on the improvement areas below.";
  } else {
    feedback = "Needs improvement. Review the suggestions carefully.";
  }

  // Save quality score
  const qualityScore = await prisma.callQualityScore.upsert({
    where: { callLogId },
    update: {
      overallScore,
      talkListenScore,
      sentimentScore,
      questionScore,
      outcomeScore,
      feedback,
      strengths,
      improvements,
    },
    create: {
      callLogId,
      overallScore,
      talkListenScore,
      sentimentScore,
      questionScore,
      outcomeScore,
      feedback,
      strengths,
      improvements,
    },
  });

  return NextResponse.json(qualityScore);
}

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId") || session.user.id;

  // Get recent call quality scores
  const callLogs = await prisma.callLog.findMany({
    where: { userId },
    orderBy: { timestamp: "desc" },
    take: 20,
    select: { id: true },
  });

  const callLogIds = callLogs.map((c) => c.id);

  const scores = await prisma.callQualityScore.findMany({
    where: {
      callLogId: { in: callLogIds },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(scores);
}
