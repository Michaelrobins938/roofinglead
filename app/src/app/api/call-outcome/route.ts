import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/authz";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  await requireRole(["ADMIN","SETTER"]);

  const { callId, outcome, notes, accountId, userId } = await req.json();

  if (!callId || !outcome) {
    return NextResponse.json({ ok: false, error: "Missing callId or outcome" }, { status: 400 });
  }

  try {
    // Log the call outcome in CallEvent
    await prisma.callEvent.create({
      data: {
        callId: callId,
        type: "CALL_COMPLETED",
        meta: {
          outcome: outcome,
          notes: notes,
          accountId: accountId,
          userId: userId
        }
      }
    });

    // Also log an Activity if we have account/user info
    if (accountId || userId) {
      await prisma.activity.create({
        data: {
          userId: userId || undefined,
          accountId: accountId || undefined,
          type: 'CALL_COMPLETED',
          meta: { outcome, notes },
        }
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to log call outcome:", error);
    return NextResponse.json({ ok: false, error: "Failed to log outcome" }, { status: 500 });
  }
}

