import { NextRequest, NextResponse } from 'next/server';
import { mcpManager } from '@/lib/mcp-integration';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const timeframe = searchParams.get('timeframe') || '30d';
    const includeAI = searchParams.get('includeAI') === 'true';
    const includeExternal = searchParams.get('includeExternal') === 'true';

    // Get MCP connections status
    const connections = mcpManager.getConnections();
    const healthStatus = await mcpManager.healthCheck();

    // Fetch data from multiple MCP sources
    const dataPromises = [
      mcpManager.fetchData('database', { type: 'accounts', limit: 100 }),
      mcpManager.fetchData('analytics', { type: 'performance-metrics', timeframe }),
      mcpManager.fetchData('crm', { type: 'pipeline-data', includeActivities: true })
    ];

    if (includeAI) {
      dataPromises.push(
        mcpManager.fetchData('ai', { 
          type: 'profit-optimization', 
          context: 'revenue-analysis',
          timeframe 
        })
      );
    }

    if (includeExternal) {
      dataPromises.push(
        mcpManager.fetchData('external-apis', { 
          type: 'market-intelligence', 
          industries: ['technology', 'healthcare', 'restaurant'] 
        })
      );
    }

    const results = await Promise.allSettled(dataPromises);

    // Process results
    const processedData = {
      connections: {
        status: healthStatus,
        details: connections
      },
      data: {
        database: results[0].status === 'fulfilled' ? (results[0] as any).value[0] : null,
        analytics: results[1].status === 'fulfilled' ? (results[1] as any).value[0] : null,
        crm: results[2].status === 'fulfilled' ? (results[2] as any).value[0] : null,
        ai: includeAI && results[3]?.status === 'fulfilled' ? (results[3] as any).value[0] : null,
        external: includeExternal && results[results.length - 1]?.status === 'fulfilled' ? (results[results.length - 1] as any).value[0] : null
      },
      metadata: {
        timestamp: new Date().toISOString(),
        timeframe,
        sources: dataPromises.length,
        successful: results.filter(r => r.status === 'fulfilled').length
      }
    };

    return NextResponse.json({
      success: true,
      data: processedData
    });

  } catch (error) {
    console.error('MCP Profit Optimizer API error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch MCP data',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, source, query, options } = body;

    let result;

    switch (action) {
      case 'fetch':
        result = await mcpManager.fetchData(source, query);
        break;
      
      case 'health-check':
        result = await mcpManager.healthCheck();
        break;
      
      case 'clear-cache':
        mcpManager.clearCache(source);
        result = { message: 'Cache cleared successfully' };
        break;
      
      case 'get-connections':
        result = mcpManager.getConnections();
        break;
      
      case 'get-cached-data':
        const maxAge = options?.maxAge || 300000; // 5 minutes default
        result = mcpManager.getCachedData(source, maxAge);
        break;
      
      default:
        throw new Error(`Unknown action: ${action}`);
    }

    return NextResponse.json({
      success: true,
      data: result,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('MCP Profit Optimizer POST error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to process MCP request',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

