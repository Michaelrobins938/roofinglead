import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  // Find accounts to call based on priority scoring
  const accounts = await prisma.account.findMany({
    where: {
      status: "ACTIVE",
    },
    include: {
      callLogs: {
        where: { userId },
        orderBy: { timestamp: "desc" },
        take: 1,
      },
      deals: {
        where: { ownerId: userId },
        orderBy: { updatedAt: "desc" },
        take: 1,
      },
    },
  });

  // Score each account
  const scored = accounts.map((account) => {
    let score = 0;
    let reason = "";
    let suggestedAction = "";

    // Priority tier boost
    if (account.priorityTier === "A+") score += 100;
    else if (account.priorityTier === "A") score += 75;
    else if (account.priorityTier === "B+") score += 50;
    else if (account.priorityTier === "B") score += 25;

    // Time since last contact
    const lastCall = account.callLogs[0];
    if (lastCall) {
      const daysSince = Math.floor(
        (Date.now() - lastCall.timestamp.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (daysSince > 7) {
        score += 50;
        reason = `${daysSince} days since last contact`;
      } else if (daysSince > 3) {
        score += 30;
        reason = `${daysSince} days since last contact`;
      }
    } else {
      score += 60;
      reason = "Never contacted";
    }

    // Deal stage urgency
    const latestDeal = account.deals[0];
    if (latestDeal) {
      if (latestDeal.stage === "INTERESTED") {
        score += 40;
        suggestedAction = "Follow up to book demo";
      } else if (latestDeal.stage === "DEMO_BOOKED") {
        score += 35;
        suggestedAction = "Confirm demo time";
      } else if (latestDeal.stage === "DEMO_COMPLETED") {
        score += 45;
        suggestedAction = "Close the deal";
      }
    } else {
      suggestedAction = "Initial outreach";
    }

    // Last outcome
    if (lastCall?.outcome === "VOICEMAIL") {
      score += 25;
      suggestedAction = "Follow up after voicemail";
    } else if (lastCall?.outcome === "NO_ANSWER") {
      score += 20;
      suggestedAction = "Try again - no answer last time";
    }

    return {
      account,
      score,
      reason,
      suggestedAction,
      lastCall,
      latestDeal,
    };
  });

  // Sort by score descending
  scored.sort((a, b) => b.score - a.score);

  // Return top 5
  return NextResponse.json(scored.slice(0, 5));
}
