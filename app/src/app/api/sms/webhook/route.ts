import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const MessageSid = (form.get("MessageSid") || form.get("SmsSid") || "").toString();
    const MessageStatus = (form.get("MessageStatus") || form.get("SmsStatus") || "").toString();
    const ErrorCode = (form.get("ErrorCode") || "").toString();
    const ErrorMessage = (form.get("ErrorMessage") || "").toString();

    if (!MessageSid) return NextResponse.json({ ok: true });

    await prisma.smsLog.updateMany({
      where: { messageSid: MessageSid },
      data: { status: MessageStatus || undefined, errorCode: ErrorCode || undefined, errorMessage: ErrorMessage || undefined },
    });

    return new NextResponse("", { status: 204 });
  } catch (e) {
    return new NextResponse("", { status: 204 });
  }
}

