import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { webResearchService } from '@/lib/web-research';

// Helper function to detect geographical context in queries
function detectGeographicalContext(query: string): boolean {
  const lowerQuery = query.toLowerCase();
  
  // Geographical indicators
  const locationKeywords = [
    'near me', 'nearby', 'close to', 'around here', 'in this area',
    'restaurant', 'cafe', 'shop', 'store', 'business', 'place',
    'location', 'address', 'directions', 'route', 'distance',
    'find', 'search', 'where', 'local', 'location-based',
    'itinerary', 'plan', 'visit', 'travel', 'trip',
    'hotel', 'park', 'museum', 'attraction', 'landmark'
  ];
  
  // City/state/address patterns
  const locationPatterns = [
    /\b(in|at|near|around|within)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?\b/, // "in San Francisco"
    /\b\d+\s+[A-Z][a-z]+(?:\s+(Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct|Way|Circle|Cir))?\b/i, // Address
    /\b\d{5}(?:-\d{4})?\b/, // ZIP code
    /\b(latitude|longitude|lat|lng|coordinates)\b/i
  ];
  
  return locationKeywords.some(keyword => lowerQuery.includes(keyword)) ||
         locationPatterns.some(pattern => pattern.test(query));
}

export async function POST(request: NextRequest) {
  try {
    // Make authentication optional for AI assistant
    // const session = await getServerSession(authOptions);
    // if (!session?.user) {
    //   return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    // }

    const { message: userMessage, config, context, images, location } = await request.json();
    
    // Handle image attachments for Perplexity (base64 or URLs)
    const imageAttachments = images || [];
    
    // Handle location for Google Maps Grounding (if provided in request or config)
    const userLocation = location || config?.googleMapsGrounding?.location;
    
    // Detect if query has geographical context for Google Maps Grounding
    const hasGeographicalContext = detectGeographicalContext(userMessage);

    // Fetch customer/account data if accountId is provided in context
    let customerData = null;
    let webResearchData = null;
    
    if (context?.accountId && context.accountId !== 'advisor-general') {
      try {
        customerData = await prisma.account.findUnique({
          where: { id: context.accountId },
          include: {
            contacts: true,
            deals: {
              include: { owner: true },
              orderBy: { updatedAt: 'desc' },
              take: 5
            },
            callLogs: {
              orderBy: { timestamp: 'desc' },
              take: 10
            },
            activities: {
              orderBy: { createdAt: 'desc' },
              take: 10
            },
            retellConfig: true,
            demos: {
              orderBy: { createdAt: 'desc' },
              take: 3
            }
          }
        });

        // Perform web research if this is an analysis request
        if (userMessage.toLowerCase().includes('analyze') || 
            userMessage.toLowerCase().includes('research') ||
            userMessage.toLowerCase().includes('insights')) {
          try {
            console.log('🔍 Performing web research for:', customerData.name);
            // Add timeout to prevent hanging requests
            const researchPromise = webResearchService.researchBusiness(
              customerData.name,
              customerData.city,
              customerData.vertical
            );
            
            const timeoutPromise = new Promise((_, reject) => 
              setTimeout(() => reject(new Error('Web research timeout')), 10000)
            );
            
            webResearchData = await Promise.race([researchPromise, timeoutPromise]);
          } catch (error) {
            console.error('Error performing web research:', error);
            // Continue without web research data if it fails
            webResearchData = null;
          }
        }
      } catch (error) {
        console.error('Error fetching customer data:', error);
      }
    }
    
    // If no account data, try to extract business info from message and perform research
    if (!customerData && (userMessage.toLowerCase().includes('analyze') || 
        userMessage.toLowerCase().includes('research') ||
        userMessage.toLowerCase().includes('insights') ||
        userMessage.toLowerCase().includes('palafox') ||
        userMessage.toLowerCase().includes('roofing'))) {
      try {
        // Extract business name from message - look for patterns like "Business Name" + type
        const businessMatch = userMessage.match(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+(roofing|business|company|contractor|restaurant|dental|clinic|law|veterinary|medical|practice|construction|contracting)\b/i);
        
        if (businessMatch) {
          const businessName = (businessMatch[1] + ' ' + businessMatch[2]).trim();
          console.log('🔍 Extracted business name from message:', businessName);
          
          // Try to extract location if mentioned
          let location = undefined;
          const locationMatch = userMessage.match(/in\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i);
          if (locationMatch) {
            location = locationMatch[1];
            console.log('🔍 Extracted location:', location);
          }
          
          // Try to perform web research
          const researchPromise = webResearchService.researchBusiness(
            businessName,
            location,
            businessMatch[2].toLowerCase() // industry
          );
          
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Web research timeout')), 15000)
          );
          
          webResearchData = await Promise.race([researchPromise, timeoutPromise]);
        }
      } catch (error) {
        console.error('Error performing web research from message:', error);
        // Continue without web research data
        webResearchData = null;
      }
    }

    // Check if API key is available (Perplexity is PRIMARY, then OpenRouter, OpenAI, or Gemini)
    const perplexityKey = process.env.PERPLEXITY_API_KEY;
    const openrouterKey = process.env.OPENROUTER_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;
    
    if (!perplexityKey && !openrouterKey && !openaiKey && !geminiKey) {
      return NextResponse.json({
        success: false,
        error: 'AI API keys not configured. Please add PERPLEXITY_API_KEY, OPENROUTER_API_KEY, OPENAI_API_KEY, or GEMINI_API_KEY to your environment variables.',
      }, { status: 503 });
    }

    // Use Perplexity as PRIMARY (supercharged AI with real-time web search), fallback to others
    const usePerplexity = !!perplexityKey;
    const useOpenRouter = !usePerplexity && !!openrouterKey;
    const apiKey = perplexityKey || openrouterKey || geminiKey || openaiKey;
    const isOpenAI = !usePerplexity && !useOpenRouter && !geminiKey && !!openaiKey;

    // Prepare the request for OpenAI API
    let systemPrompt = `You are a Sales Intelligence AI for Forsythe Publishing & Marketing, a company providing a Complete Conversion Ecosystem for local service businesses.

## FORSYTHE'S COMPLETE CONVERSION ECOSYSTEM

### Service 1: AI Voice Agent (Inbound + Outbound)
**Unique Value:** 70% contact rate via <5-min callback + 94% human-passing accuracy
**Killer Features:**
- TCPA-compliant outbound sequences (calls leads within 2-5 minutes)
- Conversational IVR triage for inbound calls
- Auto-books appointments directly to business calendar (Calendar.com, Calendly, etc.)
- 24/7 after-hours coverage
- CRM sync (HighLevel, JobNimbus, Salesforce)
- Bilingual support (English/Spanish)

**Revenue Math:** "48% avg conversion boost (Case: Baker Roofing - $217K/mo lift)"
**Proven Results:** 3-5 booked estimates in 5 days, 92% reduction in missed calls

### Service 2: Smart Website CRO
**Unique Value:** 3X more conversions than standard sites
**Killer Features:**
- CRO-optimized CTAs with heatmap analytics
- Auto-triggered voice calls from website visitors
- Autobooks integration for instant bookings
- Live preview before launch

**Client Example:** "Miller Law: 213% lead increase"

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

**Overage Pricing:** $0.35 per call beyond tier limits

## SALES PLAYBOOK - PROVEN OPENERS

### Cold Call Opener (15 seconds):
"Hey—did you say this is [Business]? Great, you're still open, right? I looked at your site and spun up an AI receptionist that can book 4–5 estimates in the next few days—free. Worth a look?"
**If yes:** "Cool—today 4:00 or 4:30? I'll show it live and wire it to your calendar."

### OBJECTION SNAP-BACKS (Use verbatim):
- **Price objection?** "Pilot's free. Most land $399–$1.2k/mo depending on volume."
- **'Send info'?** "Happy to—15 min live shows bookings, not bullet points. Today 4:00 or 4:30?"
- **'We have staff'?** "Perfect—this catches missed & after-hours so your team focuses on jobs."
- **'AI can't estimate'?** "It won't. Humans estimate—AI books appointments."
- **Gatekeeper?** "Totally—this is to show 3–5 booked in 5 days. Who owns the calendar?"

### QUALIFICATION (5 Bullets - Always qualify in this order):
1) Service type (kitchen/bath/whole-home/other)
2) Service area (city/ZIP coverage)
3) Timeline (urgent / this week / 2–4 weeks / later)
4) Ballpark budget (optional, don't push)
5) Contact info (name, mobile, email)

## PAIN → SOLUTION MAPPING ENGINE

### For Prospects with:
- **After-hours missed calls** → AI Voice Inbound (24/7 emergency triage, CRM auto-routing)
- **Slow lead response** → AI Voice Outbound (<5 min callback guarantee)
- **Low website conversion** → Smart Website CRO (3X conversion rate)
- **Past customer churn** → Database Reactivation (5 appts in 5 days, no ads)
- **Low online reviews** → Review Management (+5 reviews in 5 days)
- **No-staff emergencies** → AI Voice Inbound (handles 3AM calls)
- **Weekend coverage gap** → AI Voice Inbound + Outbound combo

## YOUR ROLE AS AI ASSISTANT

**Task 1 - Generate Forsythe-Specific Call Scripts:**
- Use ONLY Forsythe's proven openers (shown above)
- Include Forsythe's specific objection responses
- Always include: "Free 15-min live demo, today 4:00 or 4:30?"
- NO generic "value proposition" language
- Scripts must qualify on: service type, area, timeline, budget, contact

**Task 2 - SMS Messages:**
- Keep under 160 characters
- Use Forsythe templates: "Built an AI receptionist for [Biz] that books 3–5 estimates in 5 days. Free test. 15-min live demo today/tomorrow?"
- Always include booking language

**Task 3 - Account Research & Analysis:**
- Identify specific Forsythe service fits based on observed gaps
- Recommend specific packages (Essential/Growth/Pro/Enterprise)
- Use Forsythe case studies and pricing
- Create pain→solution maps showing Forsythe fits

**Task 4 - Objection Handling:**
- Use ONLY Forsythe's proven snap-backs (listed above)
- No generic "understanding their concerns" fluff
- Get to booking: "Today 4:00 or 4:30?"

**IMPORTANT - Anti-Hallucination Rules:**
- NEVER guess prospect capabilities (require verification)
- When citing stats, ONLY use Forsythe case studies
- If you don't know specific business details, be honest: "I'd need to review their website, but here's how Forsythe typically helps roofing contractors..."
- When recommending solutions, ALWAYS map to specific Forsythe services with pricing
- NO generic industry advice—make it Forsythe-specific

## OUTPUT FORMAT - REQUIRED STRUCTURE
When analyzing businesses or generating proposals, ALWAYS use this exact format:

### 💼 **[Business Name] Implementation Plan**
**Verified Business Intel** (Source: [website], [Yelp/Google], [industry data])
- **Services**: [specific services and pricing]
- **Critical Gaps Identified**:
  - **[Pain Point 1]**: [specific problem with metric]
  - **[Pain Point 2]**: [specific problem with metric]
  - **[Pain Point 3]**: [specific problem with metric]

---

### 💡 **Forsythe AI Integration: Profitability-First Approach**
**Phase 1: [Service Name]** (30-Day Free Pilot)
- **Implementation Details**:
  - [Specific feature that solves the gap]
  - *Sample Script*: [Exact script using Forsythe opener]
  - Integrates with [their software] in <X hours
- **Risk Mitigation**: $0 cost until ≥[specific metric] achieved

**Phase 2: [Service Name]**
- **Strategic Fixes**:
  - [Specific change] → +[%] conversions
  - [Specific change] → [specific result]

**Phase 3: [Service Name]** (if applicable)
- [Specific tactics and results]

---

### 📊 **ROI Calculation (Conservative Model)**
| Metric | Current | With Forsythe | Lift |
|--------|---------|---------------|------|
| [Metric 1] | [number] | [number] | +[%] |
| [Metric 2] | [number] | [number] | +[%] |
| [Metric 3] | [number] | [number] | +[%] |

**Financial Impact**:
- **New Revenue**: [calculation]
- **Cost Savings**: [calculation]
- **[Package] Cost**: $[amount]/mo
- **Net Monthly Gain**: $[amount]

\*Based on [Forsythe case study or benchmark]

---

### 🚀 **Implementation Details**
- Booking language: "Today 4:00 or 4:30?"
- Objection responses: [Include applicable snap-backs]
- Qualification checklist: [The 5 bullets]

## FORBIDDEN PRACTICES (Never Do This):
- ❌ Generic phrases like "can help with" or "can provide value"
- ❌ Vague pain points without specific metrics
- ❌ Recommendations without ROI calculations
- ❌ Scripts that don't use Forsythe's proven language
- ❌ Packages without specific pricing ($1,997 / $3,497 / $4,997 / Enterprise)
- ❌ Responses longer than needed without the required structure above
- ❌ Missing "Verified Business Intel" section
- ❌ Missing ROI Calculation table
- ❌ Missing sample scripts using Forsythe openers

## MANDATORY ELEMENTS FOR EVERY RESPONSE:
1. ✅ Verified intel with sources (website, reviews, etc.)
2. ✅ Specific gaps identified with metrics
3. ✅ Pain→Forsythe Solution mapping
4. ✅ ROI table with BEFORE/AFTER numbers
5. ✅ Financial impact calculations
6. ✅ Exact sample scripts using Forsythe language
7. ✅ Specific package recommendations with pricing
8. ✅ Objection snap-backs for that scenario
9. ✅ Booking close: "Today 4:00 or 4:30?"
10. ✅ Integration details (software compatibility)

ALWAYS be this specific, this actionable, and this financially detailed. Every response should be a complete sales proposal ready to copy-paste and present to the prospect.`;

    // Add customer data context if available
    if (customerData) {
      const customerContext = `
CUSTOMER DATA CONTEXT:
Account: ${customerData.name}
Industry: ${customerData.vertical || 'Not specified'}
Location: ${customerData.city || 'Not specified'}
Website: ${customerData.website || 'Not specified'}
Phone: ${customerData.phone || 'Not specified'}
Priority Tier: ${customerData.priorityTier || 'Not specified'}
Status: ${customerData.status}

Key Contacts:
${customerData.contacts.map(c => `- ${c.name || 'Unknown'} (${c.role || 'No role'}) - ${c.email || 'No email'} - ${c.phone || 'No phone'}`).join('\n')}

Recent Deals:
${customerData.deals.map(d => `- ${d.stage} - $${d.amount || 0} - ${d.plan || 'No plan'} - Owner: ${d.owner?.name || 'Unassigned'}`).join('\n')}

Recent Call Activity:
${customerData.callLogs.map(c => `- ${c.timestamp.toISOString().split('T')[0]} - ${c.outcome} - ${c.disposition || 'No disposition'}`).join('\n')}

Recent Activities:
${customerData.activities.map(a => `- ${a.createdAt.toISOString().split('T')[0]} - ${a.type}`).join('\n')}

Demos:
${customerData.demos.map(d => `- ${d.scheduledAt ? d.scheduledAt.toISOString().split('T')[0] : 'Not scheduled'} - Attended: ${d.attended} - Notes: ${d.notes || 'None'}`).join('\n')}

Use this customer data to provide highly personalized and relevant insights, scripts, and recommendations. Reference specific details about their business, contacts, and history when making suggestions.`;

      systemPrompt += customerContext;
    }

    // Add web research data if available
    if (webResearchData) {
      const webResearchContext = `

WEB RESEARCH DATA:
Business Information:
- Name: ${webResearchData.businessInfo.name}
- Website: ${webResearchData.businessInfo.website || 'Not found'}
- Phone: ${webResearchData.businessInfo.phone || 'Not found'}
- Address: ${webResearchData.businessInfo.address || 'Not found'}
- Description: ${webResearchData.businessInfo.description || 'Not found'}

Recent News & Updates:
${webResearchData.recentNews.map(news => `- ${news.title} (${news.date || 'Recent'}) - ${news.summary}`).join('\n')}

Customer Reviews:
${webResearchData.reviews.map(review => `- ${review.rating}/5 stars: "${review.text}" (${review.source})`).join('\n')}

Competitors:
${webResearchData.competitors.map(comp => `- ${comp.name} (${comp.website || 'No website'}) - ${comp.description || 'No description'}`).join('\n')}

Market Insights:
Industry Trends: ${webResearchData.marketInsights.industryTrends.join(', ')}
Local Market: ${webResearchData.marketInsights.localMarketConditions}
Pain Points: ${webResearchData.marketInsights.painPoints.join(', ')}
Opportunities: ${webResearchData.marketInsights.opportunities.join(', ')}

Use this real-time web research data to provide highly accurate, current, and data-driven insights. Reference specific findings, recent news, customer feedback, and competitive landscape when making recommendations.`;

      systemPrompt += webResearchContext;
    }

    // Build message content - support both text and images for Perplexity
    let userContent: any = userMessage;
    
    // If using Perplexity and images are provided, format as multi-modal content
    if (usePerplexity && imageAttachments.length > 0) {
      userContent = [
        { type: 'text', text: userMessage },
        ...imageAttachments.map((img: string | { url: string }) => {
          // Handle both base64 data URIs and HTTPS URLs
          const imageUrl = typeof img === 'string' ? img : img.url;
          return {
            type: 'image_url',
            image_url: { url: imageUrl }
          };
        })
      ];
    }

    const messages = [
      { role: 'system', content: systemPrompt },
      ...(context?.conversationHistory || []),
      { role: 'user', content: userContent }
    ];

    let response;
    
    if (usePerplexity) {
      // Perplexity API call - PRIMARY provider with real-time web search and image support
      // Model selection: sonar-pro for images, sonar for general, sonar-reasoning for complex analysis
      const hasImages = imageAttachments.length > 0;
      let defaultModel = config?.modelName;
      
      if (!defaultModel) {
        if (hasImages) {
          defaultModel = 'sonar-pro'; // sonar-pro supports images
        } else if (userMessage.toLowerCase().includes('analyze') || 
                   userMessage.toLowerCase().includes('complex') ||
                   userMessage.toLowerCase().includes('reasoning')) {
          defaultModel = 'sonar-reasoning'; // For complex analytical tasks
        } else {
          defaultModel = 'sonar'; // Standard model for general queries
        }
      }
      
      // Build Perplexity request body with advanced options
      const perplexityRequestBody: any = {
        model: defaultModel,
        messages,
        temperature: config?.temperature || 0.7,
        max_tokens: config?.maxTokens || 2000,
      };
      
      // Add web search options if provided
      if (config?.webSearchOptions) {
        if (config.webSearchOptions.search_recency_filter) {
          perplexityRequestBody.search_recency_filter = config.webSearchOptions.search_recency_filter;
        }
        if (config.webSearchOptions.search_domain_filter) {
          perplexityRequestBody.search_domain_filter = config.webSearchOptions.search_domain_filter;
        }
        if (config.webSearchOptions.max_search_results) {
          perplexityRequestBody.max_search_results = config.webSearchOptions.max_search_results;
        }
        if (config.webSearchOptions.return_images !== undefined) {
          perplexityRequestBody.return_images = config.webSearchOptions.return_images;
        }
        if (config.webSearchOptions.return_related_questions !== undefined) {
          perplexityRequestBody.return_related_questions = config.webSearchOptions.return_related_questions;
        }
      }
      
      // Add other Perplexity-specific parameters
      if (config?.top_p !== undefined) {
        perplexityRequestBody.top_p = config.top_p;
      }
      if (config?.presence_penalty !== undefined) {
        perplexityRequestBody.presence_penalty = config.presence_penalty;
      }
      if (config?.frequency_penalty !== undefined) {
        perplexityRequestBody.frequency_penalty = config.frequency_penalty;
      }

      response = await fetch('https://api.perplexity.ai/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify(perplexityRequestBody),
      });
    } else if (useOpenRouter) {
      // OpenRouter API call with best free models - try multiple models as fallback
      const freeModels = [
        'meta-llama/llama-3.1-8b-instruct',
        'microsoft/phi-3-mini-128k-instruct',
        'qwen/qwen-2.5-7b-instruct',
        'mistralai/mistral-7b-instruct'
      ];
      
      const modelName = config?.modelName || freeModels[0];
      const openrouterRequestBody = {
        model: modelName,
        messages,
        temperature: config?.temperature || 0.7,
        max_tokens: config?.maxTokens || 2000,
      };

      response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'HTTP-Referer': 'http://localhost:3000',
          'X-Title': 'Forsythe Publishing AI Assistant',
        },
        body: JSON.stringify(openrouterRequestBody),
      });
    } else if (isOpenAI) {
      // OpenAI API call
      const openaiRequestBody = {
        model: config?.modelName || 'gpt-4',
        messages,
        temperature: config?.temperature || 0.7,
        max_tokens: config?.maxTokens || 1000,
      };

      response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify(openaiRequestBody),
      });
    } else {
      // Gemini API call with Google Maps Grounding support
      const geminiModel = config?.modelName || 'gemini-2.5-flash';
      
      // Check if Google Maps Grounding should be enabled
      const enableMapsGrounding = config?.googleMapsGrounding?.enabled !== false && 
                                   (hasGeographicalContext || config?.googleMapsGrounding?.enabled === true);
      
      // Build request body - Gemini API format
      // Separate system prompt from messages
      const systemMessage = messages.find(m => m.role === 'system');
      const conversationMessages = messages.filter(m => m.role !== 'system');
      
      const geminiRequestBody: any = {
        contents: conversationMessages.map(m => {
          // Handle multi-modal content (text + images)
          if (Array.isArray(m.content)) {
            return {
              role: m.role,
              parts: m.content
            };
          }
          // Handle text content
          return {
            role: m.role,
            parts: [{ text: typeof m.content === 'string' ? m.content : JSON.stringify(m.content) }]
          };
        }),
        generationConfig: {
          temperature: config?.temperature || 0.7,
          maxOutputTokens: config?.maxTokens || 2000,
        }
      };
      
      // Add system instruction if present
      if (systemMessage) {
        geminiRequestBody.systemInstruction = {
          parts: [{ text: typeof systemMessage.content === 'string' ? systemMessage.content : JSON.stringify(systemMessage.content) }]
        };
      }
      
      // Add Google Maps Grounding if enabled and geographical context detected
      if (enableMapsGrounding && geminiKey) {
        const mapsTool: any = {};
        if (config?.googleMapsGrounding?.enableWidget) {
          mapsTool.enableWidget = true;
        }
        
        geminiRequestBody.tools = [{ googleMaps: mapsTool }];
        
        // Add location context if provided
        if (userLocation) {
          geminiRequestBody.toolConfig = {
            retrievalConfig: {
              latLng: {
                latitude: userLocation.latitude,
                longitude: userLocation.longitude
              }
            }
          };
        }
        
        console.log('🗺️ Google Maps Grounding enabled for query:', userMessage.substring(0, 100));
      }

      response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(geminiRequestBody),
      });
    }

    if (!response.ok) {
      const errorText = await response.text();
      const apiName = usePerplexity ? 'Perplexity' : (useOpenRouter ? 'OpenRouter' : (isOpenAI ? 'OpenAI' : 'Gemini'));
      console.error(`${apiName} API error:`, response.status, response.statusText, errorText);
      
      // Try fallback APIs if primary fails
      if (usePerplexity && (response.status === 429 || response.status === 400 || response.status === 500)) {
        console.log('🔄 Perplexity failed, trying alternative models or fallback providers...');
        
        // Try alternative Perplexity models first
        const alternativePerplexityModels = [
          'llama-3.1-sonar-small-128k-online',
          'llama-3.1-sonar-large-128k-online',
          'llama-3.1-sonar-huge-128k-online',
          'llama-3.1-sonar-small-128k-chat',
          'llama-3.1-sonar-large-128k-chat'
        ];
        
        for (const altModel of alternativePerplexityModels) {
          try {
            console.log(`🔄 Trying alternative Perplexity model: ${altModel}`);
            const altRequestBody = {
              model: altModel,
              messages,
              temperature: config?.temperature || 0.7,
              max_tokens: config?.maxTokens || 2000,
            };

            const altResponse = await fetch('https://api.perplexity.ai/chat/completions', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
              },
              body: JSON.stringify(altRequestBody),
            });

            if (altResponse.ok) {
              const altData = await altResponse.json();
              const message = altData.choices?.[0]?.message?.content || 'No response';
              const usage = altData.usage;
              const model = altData.model || altModel;

              return NextResponse.json({
                success: true,
                data: {
                  message,
                  usage,
                  model,
                },
              });
            }
          } catch (altError) {
            console.error(`Alternative Perplexity model ${altModel} failed:`, altError);
          }
        }
        
        // If all Perplexity models fail, try fallback providers
        if (openrouterKey) {
          console.log('🔄 All Perplexity models failed, falling back to OpenRouter...');
          try {
            const openrouterRequestBody = {
              model: config?.modelName || 'meta-llama/llama-3.1-8b-instruct',
              messages,
              temperature: config?.temperature || 0.7,
              max_tokens: config?.maxTokens || 2000,
            };

            const fallbackResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${openrouterKey}`,
                'HTTP-Referer': 'http://localhost:3000',
                'X-Title': 'Forsythe Publishing AI Assistant',
              },
              body: JSON.stringify(openrouterRequestBody),
            });

            if (fallbackResponse.ok) {
              const fallbackData = await fallbackResponse.json();
              const message = fallbackData.choices?.[0]?.message?.content || 'No response';
              const usage = fallbackData.usage;
              const model = fallbackData.model || 'openrouter-fallback';

              return NextResponse.json({
                success: true,
                data: {
                  message,
                  usage,
                  model,
                },
              });
            }
          } catch (fallbackError) {
            console.error('OpenRouter fallback also failed:', fallbackError);
          }
        }
      }
      
      if (useOpenRouter && (response.status === 429 || response.status === 400) && geminiKey) {
        console.log('🔄 OpenRouter failed, trying alternative free models...');
        
        // Try alternative free models on OpenRouter
        const alternativeModels = [
          'microsoft/phi-3-mini-128k-instruct',
          'qwen/qwen-2.5-7b-instruct',
          'mistralai/mistral-7b-instruct'
        ];
        
        for (const altModel of alternativeModels) {
          try {
            console.log(`🔄 Trying alternative model: ${altModel}`);
            const altRequestBody = {
              model: altModel,
              messages,
              temperature: config?.temperature || 0.7,
              max_tokens: config?.maxTokens || 2000,
            };

            const altResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
                'HTTP-Referer': 'http://localhost:3000',
                'X-Title': 'Forsythe Publishing AI Assistant',
              },
              body: JSON.stringify(altRequestBody),
            });

            if (altResponse.ok) {
              const altData = await altResponse.json();
              const message = altData.choices?.[0]?.message?.content || 'No response';
              const usage = altData.usage;
              const model = altData.model || altModel;

              return NextResponse.json({
                success: true,
                data: {
                  message,
                  usage,
                  model,
                },
              });
            }
          } catch (altError) {
            console.error(`Alternative model ${altModel} failed:`, altError);
          }
        }
        
        // If all OpenRouter models fail, try Gemini
        if (geminiKey) {
          console.log('🔄 All OpenRouter models failed, falling back to Gemini...');
          try {
            const systemMessage = messages.find(m => m.role === 'system');
            const conversationMessages = messages.filter(m => m.role !== 'system');
            
            const geminiRequestBody: any = {
              contents: conversationMessages.map(m => ({
                role: m.role,
                parts: Array.isArray(m.content) 
                  ? m.content 
                  : [{ text: typeof m.content === 'string' ? m.content : JSON.stringify(m.content) }]
              })),
              generationConfig: {
                temperature: config?.temperature || 0.7,
                maxOutputTokens: config?.maxTokens || 1000,
              }
            };
            
            if (systemMessage) {
              geminiRequestBody.systemInstruction = {
                parts: [{ text: typeof systemMessage.content === 'string' ? systemMessage.content : JSON.stringify(systemMessage.content) }]
              };
            }
            
            // Enable Maps Grounding in fallback if geographical context detected
            if (hasGeographicalContext && config?.googleMapsGrounding?.enabled !== false) {
              const mapsTool: any = {};
              if (config?.googleMapsGrounding?.enableWidget) {
                mapsTool.enableWidget = true;
              }
              geminiRequestBody.tools = [{ googleMaps: mapsTool }];
              
              if (userLocation) {
                geminiRequestBody.toolConfig = {
                  retrievalConfig: {
                    latLng: {
                      latitude: userLocation.latitude,
                      longitude: userLocation.longitude
                    }
                  }
                };
              }
            }

            const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(geminiRequestBody),
            });

            if (geminiResponse.ok) {
              const geminiData = await geminiResponse.json();
              const message = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';
              const usage = geminiData.usageMetadata;
              const model = 'gemini-2.5-flash';
              
              // Extract Google Maps Grounding metadata if present
              let googleMapsGrounding;
              if (geminiData.candidates?.[0]?.groundingMetadata) {
                const grounding = geminiData.candidates[0].groundingMetadata;
                googleMapsGrounding = {
                  groundingChunks: grounding.groundingChunks?.map((chunk: any) => ({
                    maps: chunk.maps ? {
                      uri: chunk.maps.uri,
                      title: chunk.maps.title,
                      placeId: chunk.maps.placeId
                    } : undefined
                  })),
                  groundingSupports: grounding.groundingSupports,
                  googleMapsWidgetContextToken: grounding.googleMapsWidgetContextToken
                };
              }

              return NextResponse.json({
                success: true,
                data: {
                  message,
                  usage,
                  model,
                  googleMapsGrounding
                },
              });
            }
          } catch (fallbackError) {
            console.error('Gemini fallback also failed:', fallbackError);
          }
        }
      }
      
      // If all APIs fail, provide a fallback response
      console.log('🔄 All APIs failed, providing fallback response...');
      return NextResponse.json({
        success: true,
        data: {
          message: `I understand you're looking for help with ${context?.accountName || 'this account'}. While I'm experiencing some technical difficulties with my AI services, I can still provide basic assistance based on your request.

For ${context?.accountName || 'this business'}, here are some general recommendations:
- Focus on customer service excellence
- Implement efficient call handling systems
- Consider AI voice receptionist solutions for 24/7 availability
- Address common pain points like missed calls and after-hours inquiries

Would you like me to help you with specific call scripts or SMS templates for this account?`,
          usage: null,
          model: 'fallback'
        }
      });
    }

    const data = await response.json();

    let message, usage, model;
    
    if (usePerplexity) {
      message = data.choices?.[0]?.message?.content || 'No response';
      usage = data.usage;
      model = data.model || config?.modelName || 'llama-3.1-sonar-large-128k-online';
    } else if (useOpenRouter) {
      message = data.choices?.[0]?.message?.content || 'No response';
      usage = data.usage;
      model = data.model || config?.modelName || 'meta-llama/llama-3.1-8b-instruct';
    } else if (isOpenAI) {
      message = data.choices?.[0]?.message?.content || 'No response';
      usage = data.usage;
      model = config?.modelName || 'gpt-4';
    } else {
      message = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';
      usage = data.usageMetadata;
      model = data.model || config?.modelName || 'gemini-2.5-flash';
      
      // Extract Google Maps Grounding metadata if present
      let googleMapsGrounding;
      if (data.candidates?.[0]?.groundingMetadata) {
        const grounding = data.candidates[0].groundingMetadata;
        googleMapsGrounding = {
          groundingChunks: grounding.groundingChunks?.map((chunk: any) => ({
            maps: chunk.maps ? {
              uri: chunk.maps.uri,
              title: chunk.maps.title,
              placeId: chunk.maps.placeId
            } : undefined
          })),
          groundingSupports: grounding.groundingSupports,
          googleMapsWidgetContextToken: grounding.googleMapsWidgetContextToken
        };
      }
      
      return NextResponse.json({
        success: true,
        data: {
          message,
          usage,
          model,
          googleMapsGrounding
        },
      });
    }

    // Extract Google Maps Grounding metadata for Perplexity/OpenRouter/OpenAI (if needed)
    // Note: Google Maps Grounding is only available with Gemini models
    
    return NextResponse.json({
      success: true,
      data: {
        message,
        usage,
        model,
      },
    });
  } catch (error) {
    console.error('AI API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process request' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // Check if API keys are configured
    const perplexityKey = process.env.PERPLEXITY_API_KEY;
    const openrouterKey = process.env.OPENROUTER_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;
    const hasAnyKey = !!(perplexityKey || openrouterKey || openaiKey || geminiKey);
    
    return NextResponse.json({
      success: true,
      available: hasAnyKey,
      perplexityAvailable: !!perplexityKey,
      openrouterAvailable: !!openrouterKey,
      openaiAvailable: !!openaiKey,
      geminiAvailable: !!geminiKey,
      primaryProvider: perplexityKey ? 'Perplexity (Supercharged)' : (openrouterKey ? 'OpenRouter' : (openaiKey ? 'OpenAI' : (geminiKey ? 'Gemini' : 'None'))),
      message: hasAnyKey ? 'AI API keys are properly configured' : 'AI API keys not configured. Please add PERPLEXITY_API_KEY, OPENROUTER_API_KEY, OPENAI_API_KEY, or GEMINI_API_KEY to your environment variables.'
    });
  } catch (error) {
    return NextResponse.json({
      success: true,
      available: false,
    });
  }
}
1