import { NextRequest, NextResponse } from 'next/server';

/**
 * Proxy endpoint for LangGraph ReAct Agent
 * Forwards requests to the Python LangGraph agent service
 */

const LANGGRAPH_AGENT_URL = process.env.LANGGRAPH_AGENT_URL || 'http://localhost:8000';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Forward request to LangGraph agent service
    const response = await fetch(`${LANGGRAPH_AGENT_URL}/agent/run`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.json();
      return NextResponse.json(
        { success: false, error: error.detail || 'Agent service error' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('LangGraph agent proxy error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to connect to agent service' },
      { status: 503 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // Health check
    const response = await fetch(`${LANGGRAPH_AGENT_URL}/health`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      return NextResponse.json(
        { success: false, available: false },
        { status: 503 }
      );
    }

    const data = await response.json();
    return NextResponse.json({
      success: true,
      available: data.status === 'healthy',
      ...data
    });
  } catch (error) {
    return NextResponse.json({
      success: true,
      available: false,
      error: 'Agent service not reachable'
    });
  }
}

