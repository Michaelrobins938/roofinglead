import { NextRequest, NextResponse } from 'next/server';
import { CalComService } from '@/lib/cal-com';

export async function POST(request: NextRequest) {
  try {
    const signature = request.headers.get('cal-signature-256') || '';
    const body = await request.text();
    
    const calCom = new CalComService();
    
    // Verify webhook signature
    if (!calCom.verifyWebhookSignature(body, signature)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const data = JSON.parse(body);
    const eventType = data.type || data.eventType;

    // Handle the webhook event
    await calCom.handleWebhook(eventType, data);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Cal.com webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return NextResponse.json({ status: 'Cal.com webhook endpoint active' });
}

