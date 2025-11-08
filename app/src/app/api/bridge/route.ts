import { NextRequest, NextResponse } from "next/server";
import Twilio from "twilio";

export async function GET(req: NextRequest) {
  const to = new URL(req.url).searchParams.get("to");
  if (!to) return new NextResponse("Missing 'to'", { status: 400 });

  // Build TwiML: call the customer; their caller ID is my personal number.
  const vr = new Twilio.twiml.VoiceResponse();
  const dial = vr.dial({ callerId: process.env.PERSONAL_CALLER_ID! });
  dial.number({}, to);

  return new NextResponse(vr.toString(), { headers: { "Content-Type": "text/xml" } });
}

