import { ResearchEngine } from './research-engine';
import { detectQueryType } from './query-detector';
import { EnhancedResponse, BusinessResearch } from '../types/research';

export class EnhancedAIHandler {
  private researchEngine: ResearchEngine;
  
  constructor() {
    this.researchEngine = new ResearchEngine();
  }

  async handleQuery(
    query: string, 
    conversationHistory: Array<{role: string, content: string}>,
    selectedModel: string = 'multi-model'
  ): Promise<EnhancedResponse> {
    
    const detectionResult = detectQueryType(query);
    console.log('🧠 Query detected as:', detectionResult);

    switch (detectionResult.type) {
      case 'business-research':
        return await this.handleBusinessResearch(
          query, 
          conversationHistory, 
          selectedModel, 
          detectionResult.businessName,
          detectionResult.location
        );
      
      case 'hybrid':
        return await this.handleHybridQuery(
          query,
          conversationHistory,
          selectedModel,
          detectionResult.businessName,
          detectionResult.location
        );
      
      case 'general':
        return await this.handleGeneralQuery(query, conversationHistory, selectedModel);
      
      default:
        return await this.handleGeneralQuery(query, conversationHistory, selectedModel);
    }
  }

  private async handleBusinessResearch(
    query: string, 
    conversationHistory: Array<{role: string, content: string}>,
    selectedModel: string,
    businessName?: string,
    location?: string
  ): Promise<EnhancedResponse> {
    
    // Step 1: Research the business first if we have a business name
    let businessResearch: BusinessResearch | null = null;
    
    if (businessName) {
      businessResearch = await this.researchEngine.researchBusiness(`${businessName} ${location || ''}`.trim());
    } else {
      // If no specific business name detected, try to extract from query
      businessResearch = await this.researchEngine.researchBusiness(query);
    }
    
    if (!businessResearch) {
      // Fallback to general response if research fails but still mention the attempt
      const aiPrompt = this.buildGeneralPrompt(query, conversationHistory);
      const aiResponse = await this.callAI(aiPrompt, { conversationHistory }, selectedModel);

      return {
        content: `I tried to research this business for you but couldn't find specific information. However, I can still help with general sales advice:\n\n${aiResponse}`,
        researchContext: null,
        queryType: 'business-research',
        confidence: 0.5,
        sources: [],
        model: selectedModel,
        timestamp: new Date()
      };
    }

    console.log('✅ Business research completed:', businessResearch);

    // Step 2: Build enhanced context for AI
    const enhancedContext = {
      businessResearch,
      strategicInsights: this.generateStrategicInsights(businessResearch),
      conversationHistory
    };

    // Step 3: Call AI with research context
    const aiPrompt = this.buildResearchPrompt(query, businessResearch);
    
    const aiResponse = await this.callAI(aiPrompt, enhancedContext, selectedModel);

    return {
      content: aiResponse,
      researchContext: businessResearch,
      queryType: 'business-research',
      confidence: businessResearch.confidence,
      sources: businessResearch.sources,
      model: selectedModel,
      timestamp: new Date()
    };
  }

  private async handleHybridQuery(
    query: string,
    conversationHistory: Array<{role: string, content: string}>,
    selectedModel: string,
    businessName?: string,
    location?: string
  ): Promise<EnhancedResponse> {
    // Same as business research but for hybrid queries that ask for strategy and business info
    let businessResearch: BusinessResearch | null = null;
    
    if (businessName) {
      businessResearch = await this.researchEngine.researchBusiness(`${businessName} ${location || ''}`.trim());
    } else {
      businessResearch = await this.researchEngine.researchBusiness(query);
    }

    // Build context with both research and query
    const enhancedContext = {
      businessResearch,
      query,
      strategicInsights: this.generateStrategicInsights(businessResearch || undefined),
      conversationHistory
    };

    const aiPrompt = this.buildHybridPrompt(query, businessResearch);
    const aiResponse = await this.callAI(aiPrompt, enhancedContext, selectedModel);

    return {
      content: aiResponse,
      researchContext: businessResearch || undefined,
      queryType: 'hybrid',
      confidence: businessResearch?.confidence || 0.6,
      sources: businessResearch?.sources || [],
      model: selectedModel,
      timestamp: new Date()
    };
  }

  private async handleGeneralQuery(
    query: string,
    conversationHistory: Array<{role: string, content: string}>,
    selectedModel: string
  ): Promise<EnhancedResponse> {
    
    const aiPrompt = this.buildGeneralPrompt(query, conversationHistory);
    const aiResponse = await this.callAI(aiPrompt, { conversationHistory }, selectedModel);

    return {
      content: aiResponse,
      queryType: 'general',
      confidence: 0.95,
      sources: [],
      model: selectedModel,
      timestamp: new Date()
    };
  }

  private buildResearchPrompt(query: string, research: BusinessResearch): string {
    return `You are a sales advisor with REAL business intelligence about a specific company.

**BUSINESS RESEARCH DATA:**
- Company: ${research.name}
- Phone: ${research.phone || 'Not found'}
- Address: ${research.address || 'Not found'}
- Website: ${research.website || 'Not found'}
- Industry: ${research.industry || 'Not specified'}
- Reviews: ${research.reviews?.length || 0} reviews (if any)
- Social Media: ${research.socialMedia?.hasSocialPresence ? 'Active presence' : 'No major presence detected'}
- Data Sources: ${research.sources.join(', ')}

${research.website ? `**WEBSITE ANALYSIS:**
- Has Online Booking: ${research.website.includes('book') || research.website.includes('schedule') ? 'Yes' : 'No (Potential opportunity)'}
- Has Clear Contact Info: ${research.phone ? 'Yes' : 'No'}
- Has Pricing Information: ${research.website.includes('price') || research.website.includes('cost') || research.website.includes('pricing') ? 'Yes' : 'No (Opportunity for consultative approach)'}` : ''}

**USER QUESTION:**
${query}

**INSTRUCTIONS:**
1. First, acknowledge that you've researched this specific business
2. Reference the real data you found: company name, phone, address, website analysis, etc.
3. Provide strategic sales advice based on this actual information
4. Be specific about how this business could benefit from Forsythe's services based on the research data
5. Include source attribution for credibility: "Based on Google Business (verified today)" or "According to their website analysis..."
6. If the research data suggests they already have certain solutions, acknowledge that as a potential challenge and explain how Forsythe could add value

Respond naturally and conversationally, as if you're a knowledgeable sales advisor who just looked up this business and is sharing insights.

**IMPORTANT:**
- If they appear to have certain systems already (like online booking), acknowledge this as a positive sign of tech adoption but explain how Forsythe could enhance or complement those systems
- If they lack certain features (like no online booking or after-hours support), highlight these as opportunities Forsythe could address
- Always tie back to Forsythe's specific services: AI Voice Agent (Inbound/Outbound), Smart Website CRO, Database Reactivation, Review Management`;
  }

  private buildHybridPrompt(query: string, research: BusinessResearch | null): string {
    let researchInfo = "No specific business data found.";
    
    if (research) {
      researchInfo = `- Company: ${research.name}
- Phone: ${research.phone || 'Not found'}
- Address: ${research.address || 'Not found'}
- Website: ${research.website || 'Not found'}
- Reviews: ${research.reviews?.length || 0} reviews
- Data Sources: ${research.sources.join(', ')}`;
    }

    return `You are a sales advisor with BUSINESS INTELLIGENCE capabilities.

**BUSINESS RESEARCH DATA (if available):**
${researchInfo}

**USER QUESTION:**
${query}

**INSTRUCTIONS:**
1. Acknowledge the business data if found
2. Provide strategic sales advice based on the specific question AND business information
3. Answer both the strategic question AND address the specific business
4. If specific business data was found, tie your strategic advice directly to their situation
5. If no specific business data was found, provide strategic advice with general examples

Respond in a helpful, conversational tone that addresses both the strategy question and any specific business information found.`;
  }

  private buildGeneralPrompt(query: string, conversationHistory: Array<{role: string, content: string}>): string {
    const historyText = conversationHistory
      .slice(-5) // Only use last 5 messages to keep context manageable
      .map(msg => `${msg.role}: ${msg.content}`)
      .join('\n');

    return `You are a helpful AI sales advisor for Forsythe. You have access to proven sales strategies, scripts, and techniques.

**CONVERSATION HISTORY:**
${historyText ? historyText : 'No recent conversation history.'}

**USER QUESTION:**
${query}

**FORSYTHE CONTEXT:**
You work for Forsythe Publishing & Marketing, a company providing a Complete Conversion Ecosystem for local service businesses.

### Service 1: AI Voice Agent (Inbound + Outbound)
**Unique Value:** 70% contact rate via <5-min callback + 94% human-passing accuracy
**Killer Features:**
- TCPA-compliant outbound sequences (calls leads within 2-5 minutes)
- Conversational IVR triage for inbound calls
- Auto-books appointments directly to business calendar (Calendar.com, Calendly, etc.)
- 24/7 after-hours coverage
- CRM sync (HighLevel, JobNimbus, Salesforce)
- Bilingual support (English/Spanish)

### Service 2: Smart Website CRO
**Unique Value:** 3X more conversions than standard sites
**Killer Features:**
- CRO-optimized CTAs with heatmap analytics
- Auto-triggered voice calls from website visitors
- Autobooks integration for instant bookings

### Service 3: Database Reactivation
**Unique Value:** 5 appointments reactivated in 5 days with no ads
**Killer Features:**
- Past-customer outreach sequences
- Automated follow-up cadences
- Booking integration

### Service 4: Review Management
**Unique Value:** +5 Google reviews in 5 days
**Killer Features:**
- Automated review request sequences
- Multi-platform management

### PRICING STRUCTURE
- **Essential AI Voice:** $1,997/mo (500 calls, outbound focus, basic features)
- **Growth AI + Marketing:** $3,497/mo (1,500 calls, inbound + outbound + website CRO + analytics)
- **Pro Complete:** $4,997/mo (3,000 calls, everything + custom integrations)
- **Enterprise:** Custom pricing (5,000+ calls, white-label, dedicated support)

**SALES PLAYBOOK - PROVEN OPENERS**

Cold Call Opener (15 seconds):
"Hey—did you say this is [Business]? Great, you're still open, right? I looked at your site and spun up an AI receptionist that can book 4–5 estimates in the next few days—free. Worth a look?"
If yes: "Cool—today 4:00 or 4:30? I'll show it live and wire it to your calendar."

OBJECTION SNAP-BACKS (Use verbatim):
- Price objection? "Pilot's free. Most land $399–$1.2k/mo depending on volume."
- 'Send info'? "Happy to—15 min live shows bookings, not bullet points. Today 4:00 or 4:30?"
- 'We have staff'? "Perfect—this catches missed & after-hours so your team focuses on jobs."
- 'AI can't estimate'? "It won't. Humans estimate—AI books appointments."
- Gatekeeper? "Totally—this is to show 3–5 booked in 5 days. Who owns the calendar?"

**INSTRUCTIONS:**
- Provide helpful, actionable sales advice
- Use Forsythe's proven methodologies when relevant
- Be conversational and specific
- Focus on practical sales tactics
- Reference specific Forsythe services, pricing, and scripts when appropriate

Respond naturally and helpfully.`;
  }

  private generateStrategicInsights(research: BusinessResearch | undefined): string[] {
    if (!research) return [];
    
    const insights = [];
    
    if (research.website) {
      insights.push('Has online presence');
      
      if (research.website.includes('book') || research.website.includes('schedule')) {
        insights.push('Has booking system (complementary opportunity)');
      } else {
        insights.push('Lacks online booking (potential opportunity)');
      }
    }
    
    if (research.reviews && research.reviews.length > 0) {
      insights.push('Active online reputation');
    }
    
    if (research.reviews && research.reviews.length === 0) {
      insights.push('Limited online reviews (review management opportunity)');
    }
    
    if (!research.phone) {
      insights.push('Contact information not clearly available (phone agent opportunity)');
    }
    
    if (research.socialMedia?.hasSocialPresence) {
      insights.push('Active on social media');
    }
    
    return insights;
  }

  private async callAI(
    prompt: string, 
    context: any, 
    selectedModel: string
  ): Promise<string> {
    
    // This calls the existing /api/deepchat endpoint
    const response = await fetch('/api/deepchat', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        // Include any authentication headers if needed
      },
      body: JSON.stringify({
        message: prompt,
        config: {
          modelName: selectedModel === 'multi-model' 
            ? 'meta-llama/llama-3.1-8b-instruct' 
            : selectedModel,
          temperature: 0.7,
          maxTokens: 2000
        },
        context: {
          ...context,
          from: 'enhanced-ai-handler',
          researchContext: context.businessResearch
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`AI API failed: ${response.status} - ${errorText}`);
      throw new Error(`AI API failed: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    return data.data?.message || data.message || 'I apologize, but I encountered an error.';
  }
}