import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs';

export async function POST(request: Request) {
  const { userId } = auth();
  if (!userId) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { message } = await request.json();
  
  try {
    // Replace with actual AI service call
    const aiResponse = `This is a simulated response to: ${message}`;
    
    return NextResponse.json({ 
      content: aiResponse,
      timestamp: new Date().toISOString() 
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'AI processing failed' },
      { status: 500 }
    );
  }
}
