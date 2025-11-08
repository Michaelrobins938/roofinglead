import { NextRequest, NextResponse } from 'next/server';
import { RetellIntegrationService } from '@/lib/retell-integration';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const {
      accountId,
      customerPhoneNumber,
      customerName,
      agentId,
    } = await request.json();

    if (!customerPhoneNumber) {
      return NextResponse.json({
        success: false,
        error: 'Customer phone number is required',
      }, { status: 400 });
    }

    const retellService = new RetellIntegrationService();
    const call = await retellService.createDemoCall(
      accountId,
      customerPhoneNumber,
      customerName,
      agentId
    );

    return NextResponse.json({
      success: true,
      data: call,
    });
  } catch (error) {
    console.error('Retell demo call error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to initiate demo call' },
      { status: 500 }
    );
  }
}

