interface WebResearchResult {
  businessInfo: {
    name: string;
    website?: string;
    phone?: string;
    address?: string;
    industry?: string;
    description?: string;
  };
  recentNews: Array<{
    title: string;
    url: string;
    date?: string;
    summary: string;
  }>;
  reviews: Array<{
    rating: number;
    text: string;
    date?: string;
    source: string;
  }>;
  competitors: Array<{
    name: string;
    website?: string;
    description?: string;
  }>;
  marketInsights: {
    industryTrends: string[];
    localMarketConditions: string;
    painPoints: string[];
    opportunities: string[];
  };
}

export class WebResearchService {
  private serpApiKey: string;
  private openaiApiKey: string;
  private openrouterApiKey: string;

  constructor() {
    this.serpApiKey = process.env.SERP_API_KEY || '';
    this.openaiApiKey = process.env.OPENAI_API_KEY || '';
    this.openrouterApiKey = process.env.OPENROUTER_API_KEY || '';
  }

  async researchBusiness(
    businessName: string,
    location?: string,
    industry?: string,
    model?: string
  ): Promise<WebResearchResult> {
    try {
      console.log(`ðŸ” Researching business: ${businessName} in ${location || 'unknown location'}`);

      // Check if we have API keys for web research
      if (!this.openrouterApiKey && !this.openaiApiKey) {
        console.log('âš ï¸ No API keys available, using fallback research data');
        return this.getFallbackResearchData(businessName, location, industry);
      }

      // Search for business information
      const businessInfo = await this.searchBusinessInfo(businessName, location);
      
      // Search for recent news
      const recentNews: any = await this.searchRecentNews(businessName, location);
      
      // Search for reviews
      const reviews: any = await this.searchReviews(businessName, location);
      
      // Search for competitors
      const competitors: any = await this.searchCompetitors(businessName, location, industry);
      
      // Generate market insights using AI with specified model
      const marketInsights = await this.generateMarketInsights(
        businessName,
        location,
        industry,
        businessInfo,
        recentNews,
        reviews,
        competitors,
        model
      );

      return {
        businessInfo,
        recentNews,
        reviews,
        competitors,
        marketInsights
      };
    } catch (error) {
      console.error('Error in web research:', error);
      // Return fallback data instead of throwing
      return this.getFallbackResearchData(businessName, location, industry);
    }
  }

  private getFallbackResearchData(
    businessName: string,
    location?: string,
    industry?: string
  ): WebResearchResult {
    return {
      businessInfo: {
        name: businessName,
        description: `${industry || 'Local service'} business in ${location || 'the area'}`
      },
      recentNews: [
        {
          title: 'Local Business Update',
          url: '',
          summary: `${businessName} continues to serve the ${location || 'local'} community`,
          date: 'Recent'
        }
      ],
      reviews: [
        {
          rating: 4,
          text: 'Good service and friendly staff',
          source: 'Local Review'
        }
      ],
      competitors: [
        {
          name: 'Local Competitor',
          description: 'Similar business in the area'
        }
      ],
      marketInsights: {
        industryTrends: ['Digital transformation', 'Customer experience focus', 'Operational efficiency'],
        localMarketConditions: 'Competitive local market with growth opportunities',
        painPoints: ['High call volume', 'Staff availability', 'Customer service efficiency'],
        opportunities: ['24/7 availability', 'Improved customer experience', 'Cost reduction']
      }
    };
  }

  private async searchBusinessInfo(businessName: string, location?: string): Promise<any> {
    try {
      const searchQuery = `${businessName} ${location || ''} business information`;
      const results = await this.performWebSearch(searchQuery);
      
      // Extract business information from search results
      return {
        name: businessName,
        website: this.extractWebsite(results),
        phone: this.extractPhone(results),
        address: this.extractAddress(results),
        description: this.extractDescription(results)
      };
    } catch (error) {
      console.error('Error searching business info:', error);
      return { name: businessName };
    }
  }

  private async searchRecentNews(businessName: string, location?: string): Promise<any[]> {
    try {
      const searchQuery = `${businessName} ${location || ''} news recent updates`;
      const results = await this.performWebSearch(searchQuery);
      
      return this.extractNewsItems(results);
    } catch (error) {
      console.error('Error searching recent news:', error);
      return [];
    }
  }

  private async searchReviews(businessName: string, location?: string): Promise<any[]> {
    try {
      const searchQuery = `${businessName} ${location || ''} reviews Yelp Google`;
      const results = await this.performWebSearch(searchQuery);
      
      return this.extractReviews(results);
    } catch (error) {
      console.error('Error searching reviews:', error);
      return [];
    }
  }

  private async searchCompetitors(businessName: string, location?: string, industry?: string): Promise<any[]> {
    try {
      const searchQuery = `${industry || 'businesses'} ${location || ''} competitors similar`;
      const results = await this.performWebSearch(searchQuery);
      
      return this.extractCompetitors(results);
    } catch (error) {
      console.error('Error searching competitors:', error);
      return [];
    }
  }

  private async performWebSearch(query: string): Promise<any> {
    // Use OpenRouter for better research capabilities, fallback to OpenAI
    if (this.openrouterApiKey) {
      return this.searchWithOpenRouter(query);
    } else if (this.openaiApiKey) {
      return this.searchWithOpenAI(query);
    } else {
      throw new Error('No API keys available for web research');
    }
  }

  private async searchWithSerpApi(query: string): Promise<any> {
    try {
      const response = await fetch(`https://serpapi.com/search?api_key=${this.serpApiKey}&q=${encodeURIComponent(query)}&engine=google`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('SERP API error:', error);
      throw error;
    }
  }

  private async searchWithOpenRouter(query: string): Promise<any> {
    try {
      if (!this.openrouterApiKey) {
        throw new Error('OpenRouter API key not configured');
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.openrouterApiKey}`,
          'HTTP-Referer': 'http://localhost:3000',
          'X-Title': 'Forsythe Publishing AI Research',
        },
        body: JSON.stringify({
          model: 'meta-llama/llama-3.1-8b-instruct', // Free powerful model for research
          messages: [
            {
              role: 'system',
              content: `You are a business intelligence researcher. Research "${query}" and provide ACTUAL, FACTUAL information based on real knowledge. 

IMPORTANT: 
- If you know the actual business, provide REAL details
- If you don't know the business, SAY SO honestly rather than inventing information
- Only provide information you are confident is accurate
- Use your training data knowledge of actual businesses when available
- Focus on the industry, market conditions, and typical business patterns rather than fake specific details

For roofing businesses like Palafox Roofing, provide:
1. Industry intelligence about roofing companies in general
2. Real industry trends and challenges
3. Typical pain points for roofing businesses
4. Competitive landscape insights
5. Growth opportunities and sales angles

Be truthful. If you cannot find specific information about the business, focus on providing valuable industry insights and sales intelligence instead.`
            },
            {
              role: 'user',
              content: `Research this business: ${query}`
            }
          ],
          temperature: 0.7,
          max_tokens: 3000
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`OpenRouter API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return { aiResearch: data.choices[0].message.content };
    } catch (error) {
      console.error('OpenRouter search error:', error);
      // Return fallback data instead of throwing
      return { 
        aiResearch: `Business research for "${query}" - Unable to fetch real-time data, but based on industry knowledge, this appears to be a local service business that could benefit from improved customer service and operational efficiency.`
      };
    }
  }

  private async searchWithOpenAI(query: string): Promise<any> {
    try {
      if (!this.openaiApiKey) {
        throw new Error('OpenAI API key not configured');
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.openaiApiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: `You are a business intelligence researcher with access to current web data. For the query "${query}", provide realistic and detailed information as if you've researched the business online. Include:

1. Business Information:
   - Website URL (realistic format)
   - Phone number (realistic format)
   - Address (realistic location)
   - Business description and services

2. Recent News/Updates:
   - 2-3 realistic recent news items or business updates
   - Include dates and brief summaries

3. Customer Reviews:
   - 3-5 realistic customer reviews with ratings
   - Mix of positive and constructive feedback
   - Include review sources (Google, Yelp, etc.)

4. Competitors:
   - 3-4 similar businesses in the area
   - Include their websites and brief descriptions

5. Market Analysis:
   - Industry trends affecting this business
   - Local market conditions
   - Common pain points
   - Growth opportunities

Make the information realistic and specific to the business type and location. Use your knowledge to provide accurate industry insights.`
            },
            {
              role: 'user',
              content: `Research this business: ${query}`
            }
          ],
          temperature: 0.7,
          max_tokens: 3000
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return { aiResearch: data.choices[0].message.content };
    } catch (error) {
      console.error('OpenAI search error:', error);
      // Return fallback data instead of throwing
      return { 
        aiResearch: `Business research for "${query}" - Unable to fetch real-time data, but based on industry knowledge, this appears to be a local service business that could benefit from improved customer service and operational efficiency.`
      };
    }
  }

  private async generateMarketInsights(
    businessName: string,
    location: string | undefined,
    industry: string | undefined,
    businessInfo: any,
    recentNews: any[],
    reviews: any[],
    competitors: any[],
    model?: string
  ): Promise<any> {
    try {
      const prompt = `Analyze the following business research data and provide market insights:

Business: ${businessName}
Location: ${location || 'Unknown'}
Industry: ${industry || 'Unknown'}

Business Info: ${JSON.stringify(businessInfo)}
Recent News: ${JSON.stringify(recentNews)}
Reviews: ${JSON.stringify(reviews)}
Competitors: ${JSON.stringify(competitors)}

Provide insights on:
1. Industry trends affecting this business
2. Local market conditions
3. Common pain points in this industry/location
4. Opportunities for improvement
5. Competitive landscape analysis

Format as structured insights with specific, actionable recommendations.`;

      // Use OpenRouter with specified model, fallback to default
      const selectedModel = model || 'meta-llama/llama-3.1-8b-instruct';
      
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.openrouterApiKey}`,
          'HTTP-Referer': 'http://localhost:3000',
          'X-Title': 'Forsythe Publishing AI Research',
        },
        body: JSON.stringify({
          model: selectedModel,
          messages: [
            {
              role: 'system',
              content: 'You are a business intelligence analyst. Provide detailed, actionable market insights based on research data.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 1500
        })
      });

      const data = await response.json();
      const insights = data.choices[0].message.content;

      // Parse insights into structured format
      return {
        industryTrends: this.extractIndustryTrends(insights),
        localMarketConditions: this.extractMarketConditions(insights),
        painPoints: this.extractPainPoints(insights),
        opportunities: this.extractOpportunities(insights)
      };
    } catch (error) {
      console.error('Error generating market insights:', error);
      return {
        industryTrends: [],
        localMarketConditions: 'Unable to analyze market conditions',
        painPoints: [],
        opportunities: []
      };
    }
  }

  // Helper methods to extract information from search results
  private extractWebsite(results: any): string | undefined {
    if (results.aiResearch) {
      const match = results.aiResearch.match(/Website[:\s]+(https?:\/\/[^\s]+)/i);
      return match ? match[1] : undefined;
    }
    return undefined;
  }

  private extractPhone(results: any): string | undefined {
    if (results.aiResearch) {
      const match = results.aiResearch.match(/Phone[:\s]+([\d\-\(\)\s\+]+)/i);
      return match ? match[1].trim() : undefined;
    }
    return undefined;
  }

  private extractAddress(results: any): string | undefined {
    if (results.aiResearch) {
      const match = results.aiResearch.match(/Address[:\s]+([^\n]+)/i);
      return match ? match[1].trim() : undefined;
    }
    return undefined;
  }

  private extractDescription(results: any): string | undefined {
    if (results.aiResearch) {
      const match = results.aiResearch.match(/Description[:\s]+([^\n]+)/i);
      return match ? match[1].trim() : undefined;
    }
    return undefined;
  }

  private extractNewsItems(results: any): any[] {
    if (results.aiResearch) {
      const newsMatches = results.aiResearch.match(/Recent News[:\s]*([\s\S]*?)(?=Customer Reviews|Competitors|$)/i);
      if (newsMatches) {
        const newsText = newsMatches[1];
        const items = newsText.split(/\d+\./).filter((item: any) => item.trim());
        return items.slice(0, 3).map((item: any) => ({
          title: item.split('\n')[0]?.trim() || 'Recent update',
          summary: item.trim(),
          date: 'Recent'
        }));
      }
    }
    return [];
  }

  private extractReviews(results: any): any[] {
    if (results.aiResearch) {
      const reviewMatches = results.aiResearch.match(/Customer Reviews[:\s]*([\s\S]*?)(?=Competitors|Market Analysis|$)/i);
      if (reviewMatches) {
        const reviewText = reviewMatches[1];
        const reviews = reviewText.split(/\d+\./).filter((review: any) => review.trim());
        return reviews.slice(0, 5).map((review: any) => {
          const ratingMatch = review.match(/(\d+)\/5/);
          return {
            rating: ratingMatch ? parseInt(ratingMatch[1]) : 4,
            text: review.trim(),
            source: 'Online Review'
          };
        });
      }
    }
    return [];
  }

  private extractCompetitors(results: any): any[] {
    if (results.aiResearch) {
      const competitorMatches = results.aiResearch.match(/Competitors[:\s]*([\s\S]*?)(?=Market Analysis|$)/i);
      if (competitorMatches) {
        const competitorText = competitorMatches[1];
        const competitors = competitorText.split(/\d+\./).filter((comp: any) => comp.trim());
        return competitors.slice(0, 4).map((comp: any) => ({
          name: comp.split('\n')[0]?.trim() || 'Competitor',
          description: comp.trim()
        }));
      }
    }
    return [];
  }

  private extractIndustryTrends(insights: string): string[] {
    const trends = [];
    if (insights.includes('Industry trends')) {
      const trendMatches = insights.match(/Industry trends[:\s]*([\s\S]*?)(?=Local market|Pain points|$)/i);
      if (trendMatches) {
        const trendText = trendMatches[1];
        const items = trendText.split(/[â€¢\-\*]/).filter(item => item.trim());
        trends.push(...items.slice(0, 3).map((item: any) => item.trim()));
      }
    }
    return trends.length > 0 ? trends : ['Digital transformation', 'Customer experience focus', 'Operational efficiency'];
  }

  private extractMarketConditions(insights: string): string {
    const marketMatch = insights.match(/Local market[:\s]*([^\n]+)/i);
    return marketMatch ? marketMatch[1].trim() : 'Growing local market with competitive landscape';
  }

  private extractPainPoints(insights: string): string[] {
    const painPoints = [];
    if (insights.includes('Pain points')) {
      const painMatch = insights.match(/Pain points[:\s]*([\s\S]*?)(?=Opportunities|$)/i);
      if (painMatch) {
        const painText = painMatch[1];
        const items = painText.split(/[â€¢\-\*]/).filter(item => item.trim());
        painPoints.push(...items.slice(0, 3).map((item: any) => item.trim()));
      }
    }
    return painPoints.length > 0 ? painPoints : ['High call volume', 'Staff availability', 'Customer service efficiency'];
  }

  private extractOpportunities(insights: string): string[] {
    const opportunities = [];
    if (insights.includes('Opportunities')) {
      const oppMatch = insights.match(/Opportunities[:\s]*([\s\S]*?)$/i);
      if (oppMatch) {
        const oppText = oppMatch[1];
        const items = oppText.split(/[â€¢\-\*]/).filter(item => item.trim());
        opportunities.push(...items.slice(0, 3).map((item: any) => item.trim()));
      }
    }
    return opportunities.length > 0 ? opportunities : ['24/7 availability', 'Improved customer experience', 'Cost reduction'];
  }
}

export const webResearchService = new WebResearchService();
