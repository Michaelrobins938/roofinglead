import { NextRequest, NextResponse } from 'next/server';

/**
 * Proxy endpoint for CrewAI Crews
 * Forwards requests to the Python CrewAI service
 */

const CREWAI_AGENT_URL = process.env.CREWAI_AGENT_URL || 'http://localhost:8001';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Forward request to CrewAI service
    const response = await fetch(`${CREWAI_AGENT_URL}/crews/run`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.json();
      return NextResponse.json(
        { success: false, error: error.detail || 'Crew service error' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('CrewAI proxy error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to connect to crew service' },
      { status: 503 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // List crews
    const url = new URL(request.url);
    const crewId = url.searchParams.get('crew_id');

    if (crewId) {
      // Get specific crew info
      const response = await fetch(`${CREWAI_AGENT_URL}/crews/${crewId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        return NextResponse.json(
          { success: false, error: 'Crew not found' },
          { status: 404 }
        );
      }

      const data = await response.json();
      return NextResponse.json({ success: true, data });
    } else {
      // List all crews
      const response = await fetch(`${CREWAI_AGENT_URL}/crews`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        return NextResponse.json(
          { success: false, error: 'Failed to list crews' },
          { status: 503 }
        );
      }

      const data = await response.json();
      return NextResponse.json({ success: true, data });
    }
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: 'Crew service not reachable'
    }, { status: 503 });
  }
}

