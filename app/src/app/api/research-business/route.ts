import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { businessName, location, industry, models } = await request.json();

    if (!businessName) {
      return NextResponse.json({
        success: false,
        error: 'Business name is required'
      }, { status: 400 });
    }

    const openrouterKey = process.env.OPENROUTER_API_KEY;
    if (!openrouterKey) {
      return NextResponse.json({
        success: false,
        error: 'OpenRouter API key not configured'
      }, { status: 503 });
    }

    // Real web research using multiple models
    const researchPromises = models.map(async (model: string) => {
      try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${openrouterKey}`,
            'HTTP-Referer': 'http://localhost:3000',
            'X-Title': 'Forsythe Business Research',
          },
          body: JSON.stringify({
            model: model,
            messages: [
              {
                role: 'system',
                content: `You are a business intelligence researcher. Research the business "${businessName}" in ${location || 'unknown location'} in the ${industry || 'business'} industry. 

Provide REAL, SPECIFIC information including:
1. Actual business details (website, phone, address if you can find them)
2. Real recent news or updates about this business
3. Actual customer reviews with specific details
4. Real competitors in the area
5. Specific pain points this business likely faces
6. Real market conditions and opportunities

Be specific and factual. If you don't know something, say so rather than making it up.`
              },
              {
                role: 'user',
                content: `Research this business: ${businessName} in ${location || 'unknown location'} in the ${industry || 'business'} industry. Provide real, specific information.`
              }
            ],
            temperature: 0.3,
            max_tokens: 2000
          })
        });

        if (!response.ok) {
          throw new Error(`OpenRouter API error: ${response.status}`);
        }

        const data = await response.json();
        return {
          model,
          data: data.choices[0].message.content,
          success: true
        };
      } catch (error) {
        console.error(`Research failed for model ${model}:`, error);
        return {
          model,
          error: error.message,
          success: false
        };
      }
    });

    const results = await Promise.allSettled(researchPromises);
    
    // Process results
    const successfulResults = results
      .filter(result => result.status === 'fulfilled' && result.value.success)
      .map(result => result.value);

    const failedResults = results
      .filter(result => result.status === 'rejected' || !result.value.success)
      .map(result => result.status === 'fulfilled' ? result.value : { model: 'unknown', error: 'Promise rejected' });

    // Combine insights from all successful models
    const combinedInsights = {
      businessName,
      location,
      industry,
      researchTimestamp: new Date().toISOString(),
      modelsUsed: successfulResults.map(r => r.model),
      failedModels: failedResults.map(r => r.model),
      insights: successfulResults.map(r => ({
        model: r.model,
        content: r.data
      })),
      summary: {
        keyFindings: [],
        painPoints: [],
        opportunities: [],
        competitors: [],
        recentNews: []
      }
    };

    // Extract structured data from insights
    successfulResults.forEach(result => {
      const content = result.data.toLowerCase();
      
      // Extract pain points
      if (content.includes('pain point') || content.includes('challenge') || content.includes('problem')) {
        const painPointMatches = result.data.match(/[^.!?]*(?:pain point|challenge|problem)[^.!?]*[.!?]/gi);
        if (painPointMatches) {
          combinedInsights.summary.painPoints.push(...painPointMatches.slice(0, 3));
        }
      }
      
      // Extract opportunities
      if (content.includes('opportunity') || content.includes('potential') || content.includes('growth')) {
        const opportunityMatches = result.data.match(/[^.!?]*(?:opportunity|potential|growth)[^.!?]*[.!?]/gi);
        if (opportunityMatches) {
          combinedInsights.summary.opportunities.push(...opportunityMatches.slice(0, 3));
        }
      }
      
      // Extract competitors
      if (content.includes('competitor') || content.includes('competition')) {
        const competitorMatches = result.data.match(/[^.!?]*(?:competitor|competition)[^.!?]*[.!?]/gi);
        if (competitorMatches) {
          combinedInsights.summary.competitors.push(...competitorMatches.slice(0, 3));
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: combinedInsights
    });

  } catch (error) {
    console.error('Research API error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to perform research'
    }, { status: 500 });
  }
}

