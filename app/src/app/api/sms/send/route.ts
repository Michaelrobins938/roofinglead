import { NextRequest, NextResponse } from "next/server";
import twilio from "twilio";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { to, text, accountId, contactId, userId } = body || {};
    if (!to || !text) {
      return NextResponse.json({ error: "Missing to or text" }, { status: 400 });
    }

    const sid = process.env.TWILIO_ACCOUNT_SID || process.env.TWILIO_SID;
    const token = process.env.TWILIO_AUTH_TOKEN || process.env.TWILIO_TOKEN;
    const from = process.env.TWILIO_SMS_FROM || process.env.PERSONAL_CALLER_ID || process.env.MY_IPHONE;
    if (!sid || !token || !from) {
      return NextResponse.json({ error: "Twilio is not configured" }, { status: 500 });
    }

    const client = twilio(sid, token);

    const sms = await prisma.smsLog.create({
      data: {
        to,
        from,
        body: text,
        status: "queued",
        accountId: accountId || null,
        contactId: contactId || null,
        userId: userId || null,
      },
    });

    const tw = await client.messages.create({
      to,
      from,
      body: text,
      statusCallback: `${process.env.APP_BASE_URL || process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/sms/webhook`,
    });

    await prisma.smsLog.update({ where: { id: sms.id }, data: { messageSid: tw.sid, status: (tw.status as string) || "sent" } });

    return NextResponse.json({ success: true, data: { id: sms.id, sid: tw.sid, status: tw.status } });
  } catch (e: any) {
    console.error("sms/send error", e);
    return NextResponse.json({ error: "Failed to send SMS" }, { status: 500 });
  }
}

