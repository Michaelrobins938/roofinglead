import { NextRequest, NextResponse } from "next/server";
import Twilio from "twilio";
import { requireRole } from "@/lib/authz"; // already in repo
import { prisma } from "@/lib/prisma";

// (Optional) ultra-simple rate limit in-memory
const last = new Map<string, number>();
function throttle(key: string, ms: number) {
  const now = Date.now();
  const prev = last.get(key) ?? 0;
  if (now - prev < ms) return false;
  last.set(key, now);
  return true;
}

export async function POST(req: NextRequest) {
  await requireRole(["ADMIN","SETTER"]); // only staff can place calls

  const { to, myPhone, accountId } = await req.json();
  if (!to) return NextResponse.json({ ok:false, error:"Missing 'to'" }, { status:400 });

  const userKey = (accountId || "global");
  if (!throttle(userKey, 1200)) {
    return NextResponse.json({ ok:false, error:"Slow down"}, { status:429 });
  }

  const sid = process.env.TWILIO_ACCOUNT_SID!;
  const token = process.env.TWILIO_AUTH_TOKEN!;
  const from = process.env.PERSONAL_CALLER_ID!;
  const base = process.env.APP_BASE_URL || "http://localhost:3000";
  const me = myPhone || process.env.MY_IPHONE!;

  if (!sid || !token || !from || !me) {
    return NextResponse.json({ ok:false, error:"Missing env config" }, { status:500 });
  }

  const client = Twilio(sid, token);

  try {
    // Leg A: ring my iPhone. When answered, Twilio fetches our /bridge which dials the customer.
    const call = await client.calls.create({
      to: me,
      from,
      url: `${base}/api/bridge?to=${encodeURIComponent(to)}`,
    });

    // Log the call attempt
    await prisma.callEvent.create({
      data: {
        callId: call.sid,
        type: "CALL_INITIATED",
        meta: {
          to: to,
          from: from,
          accountId: accountId,
          bridgeUrl: `${base}/api/bridge?to=${encodeURIComponent(to)}`
        }
      }
    });

    return NextResponse.json({ ok:true, sid: call.sid });
  } catch (error) {
    console.error("Twilio call failed:", error);
    return NextResponse.json({ ok:false, error:"Failed to initiate call" }, { status:500 });
  }
}
