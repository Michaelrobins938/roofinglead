// DeepChat Integration Service for Forsythe
// This service handles communication between your web app and DeepChat

export interface WebSearchOptions {
  search_recency_filter?: 'day' | 'week' | 'month' | 'year';
  search_domain_filter?: string[];
  max_search_results?: number;
  return_images?: boolean;
  return_related_questions?: boolean;
}

export interface GoogleMapsGroundingOptions {
  enabled?: boolean;
  enableWidget?: boolean;
  location?: {
    latitude: number;
    longitude: number;
  };
}

export interface DeepChatConfig {
  apiKey?: string;
  modelProvider?: string;
  modelName?: 'sonar' | 'sonar-pro' | 'sonar-reasoning' | 'llama-3.1-sonar-large-128k-online' | 'gemini-2.5-flash' | 'gemini-2.5-pro' | 'gemini-2.5-flash-lite' | 'gemini-2.0-flash' | string;
  temperature?: number;
  maxTokens?: number;
  top_p?: number;
  presence_penalty?: number;
  frequency_penalty?: number;
  language?: 'en' | 'es' | 'fr' | 'de' | 'it' | 'pt' | 'ja' | 'ko' | 'zh';
  webSearchOptions?: WebSearchOptions;
  googleMapsGrounding?: GoogleMapsGroundingOptions;
  stream?: boolean;
}

export interface DeepChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: Date;
  metadata?: {
    accountId?: string;
    conversationType?: 'sales-advisor' | 'general' | 'script-generation' | 'objection-handling';
    context?: any;
    confidence?: number;
    suggestedActions?: string[];
  };
}

export interface GoogleMapsGroundingMetadata {
  groundingChunks?: Array<{
    maps?: {
      uri: string;
      title: string;
      placeId: string;
    };
  }>;
  groundingSupports?: Array<{
    segment: {
      startIndex: number;
      endIndex: number;
      text: string;
    };
    groundingChunkIndices: number[];
  }>;
  googleMapsWidgetContextToken?: string;
}

export interface DeepChatResponse {
  message: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  model?: string;
  googleMapsGrounding?: GoogleMapsGroundingMetadata;
  predictions?: {
    successProbability: number;
    confidence: number;
    factors: Array<{
      factor: string;
      impact: 'positive' | 'negative' | 'neutral';
      weight: number;
      description: string;
    }>;
    recommendations: string[];
    riskFactors: string[];
  };
}

export class DeepChatIntegration {
  private apiKey: string;
  private modelProvider: string;

  constructor(apiKey?: string, modelProvider: string = 'openai') {
    this.apiKey = apiKey || process.env.OPENAI_API_KEY || '';
    this.modelProvider = modelProvider;
  }

  /**
   * Check if API keys are configured
   */
  async isAvailable(): Promise<boolean> {
    try {
      const response = await fetch('/api/deepchat', {
        credentials: 'include',
      });
      const data = await response.json();
      return data.available === true;
    } catch (error) {
      console.error('Error checking AI availability:', error);
      return false;
    }
  }

  /**
   * Send a message to AI API and get response
   * @param images - Array of image URLs (HTTPS) or base64 data URIs for Perplexity image analysis
   * @param location - Optional location coordinates for Google Maps Grounding
   */
  async sendMessage(
    message: string, 
    config?: DeepChatConfig,
    context?: {
      accountId?: string;
      accountName?: string;
      conversationHistory?: DeepChatMessage[];
      location?: { latitude: number; longitude: number };
    },
    images?: string[] | Array<{ url: string }>
  ): Promise<DeepChatResponse> {
    try {
      const response = await fetch('/api/deepchat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          message,
          config: {
            ...config,
            // Merge location from context into googleMapsGrounding
            googleMapsGrounding: context?.location ? {
              ...config?.googleMapsGrounding,
              location: context.location,
              enabled: config?.googleMapsGrounding?.enabled !== false
            } : config?.googleMapsGrounding
          },
          context,
          images, // Include images for Perplexity multi-modal support
          location: context?.location, // Also pass location separately for API route
        }),
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to get AI response');
      }

      return {
        message: data.data.message,
        usage: data.data.usage,
        model: data.data.model,
        googleMapsGrounding: data.data.googleMapsGrounding,
      };
    } catch (error) {
      console.error('Error sending message to AI:', error);
      throw error;
    }
  }

  /**
   * Generate AI-powered call scripts for accounts
   */
  async generateCallScript(
    accountName: string,
    vertical: string,
    accountContext: string
  ): Promise<string> {
    const prompt = `Generate a personalized call script for ${accountName}, a ${vertical} business. 
    Context: ${accountContext}
    
    Create a script that:
    1. **Opens with value**: Start with a specific benefit or insight about their industry
    2. **Addresses pain points**: Mention common challenges in ${vertical} (missed calls, after-hours inquiries, staff burnout)
    3. **Social proof**: Include relevant statistics or testimonials
    4. **Clear value prop**: Explain how AI voice receptionist saves time/money
    5. **Soft close**: Suggest a brief demo call, not a hard sell
    6. **Objection handling**: Address common concerns (cost, technology, reliability)
    
    Keep it conversational, under 2 minutes when spoken, and focus on helping their business succeed.`;

    const response = await this.sendMessage(prompt, {
      modelName: 'gpt-4',
      temperature: 0.8,
    }, {
      accountName,
    });

    return response.message;
  }

  /**
   * Analyze call outcomes and provide insights
   */
  async analyzeCallOutcome(
    callNotes: string,
    outcome: string,
    accountContext: any
  ): Promise<string> {
    const prompt = `Analyze this call outcome and provide insights:
    
    Call Notes: ${callNotes}
    Outcome: ${outcome}
    Account: ${accountContext.name} (${accountContext.vertical})
    
    Provide:
    1. Key insights from the call
    2. Follow-up recommendations
    3. Next best actions
    4. Potential objections to address`;

    const response = await this.sendMessage(prompt, {
      modelName: 'gpt-4',
      temperature: 0.7,
    });

    return response.message;
  }

  /**
   * Generate personalized SMS messages
   */
  async generateSMSMessage(
    accountName: string,
    vertical: string,
    messageType: 'follow-up' | 'demo-reminder' | 'thank-you'
  ): Promise<string> {
    const prompts = {
      'follow-up': `Generate a professional follow-up SMS for ${accountName}, a ${vertical} business. 
      - Keep under 160 characters
      - Include a clear call-to-action
      - Reference their industry pain points
      - Offer value (demo, resources, tips)
      - Be conversational but professional`,
      'demo-reminder': `Generate a demo reminder SMS for ${accountName}.
      - Be friendly and professional
      - Include time/date if available
      - Mention what they'll see in the demo
      - Keep under 160 characters
      - Add excitement about helping their business`,
      'thank-you': `Generate a thank you SMS after a demo with ${accountName}.
      - Be appreciative and professional
      - Reference specific benefits discussed
      - Include next steps or timeline
      - Keep under 160 characters
      - Show genuine interest in helping them`,
    };

    const response = await this.sendMessage(prompts[messageType], {
      modelName: 'gpt-4',
      temperature: 0.8,
      maxTokens: 200,
    });

    return response.message;
  }

  /**
   * Enhanced AI Sales Advisor with advanced conversation capabilities
   */
  async sendSalesAdvisorMessage(
    message: string,
    context: {
      accountId: string;
      accountName: string;
      vertical: string;
      priorityTier: string;
      conversationHistory?: DeepChatMessage[];
      conversationType?: 'general' | 'script-generation' | 'objection-handling' | 'strategy-planning' | 'performance-analysis';
      language?: 'en' | 'es' | 'fr' | 'de' | 'it' | 'pt' | 'ja' | 'ko' | 'zh';
    }
  ): Promise<DeepChatResponse> {
    const salesAdvisorPrompt = this.generateSalesAdvisorPrompt(context);

    const enhancedMessage = `${salesAdvisorPrompt}\n\nUser: ${message}`;

    return this.sendMessage(enhancedMessage, {
      modelName: 'gpt-4',
      temperature: 0.8,
      maxTokens: 1000,
      language: context.language,
    }, context);
  }

  /**
   * Generate advanced sales advisor prompt with context awareness and language support
   */
  private generateSalesAdvisorPrompt(context: {
    accountId: string;
    accountName: string;
    vertical: string;
    priorityTier: string;
    conversationHistory?: DeepChatMessage[];
    conversationType?: string;
    language?: string;
  }): string {
    const language = context.language || 'en';
    const translations = this.getLanguageTranslations(language);

    const basePrompt = `${translations.youAre} ${translations.eliteAISalesAdvisor}

**${translations.coreCompetencies}:**
- ${translations.salesPsychology}
- ${translations.advancedObjectionHandling}
- ${translations.personalizedCommunication}
- ${translations.dealQualification}
- ${translations.competitivePositioning}
- ${translations.salesProcessOptimization}

**${translations.accountContext}:**
- ${translations.account}: ${context.accountName}
- ${translations.industry}: ${context.vertical}
- ${translations.priorityTier}: ${context.priorityTier}
- ${translations.accountId}: ${context.accountId}

**${translations.communicationStyle}:**
- ${translations.professionalConversational}
- ${translations.confidentAuthoritative}
- ${translations.empatheticSolutionOriented}
- ${translations.dataDrivenRecommendations}
- ${translations.actionableSpecificAdvice}

**${translations.responseFormat}:**
1. ${translations.acknowledgeRequest}
2. ${translations.provideSpecificAdvice}
3. ${translations.includeExamples}
4. ${translations.suggestNextSteps}
5. ${translations.askClarifyingQuestions}`;

    if (context.conversationType === 'script-generation') {
      return `${basePrompt}

**SCRIPT GENERATION MODE:**
- Create personalized, industry-specific call scripts
- Focus on value proposition and pain points
- Include objection handling within the script
- Provide multiple script variations
- Include timing and pacing guidance`;
    }

    if (context.conversationType === 'objection-handling') {
      return `${basePrompt}

**OBJECTION HANDLING MODE:**
- Analyze common objections for ${context.vertical} businesses
- Provide psychology-based response strategies
- Include multiple response variations
- Suggest preventive measures for future calls
- Focus on turning objections into opportunities`;
    }

    if (context.conversationType === 'strategy-planning') {
      return `${basePrompt}

**STRATEGY PLANNING MODE:**
- Develop comprehensive sales strategies
- Analyze competitive landscape
- Create detailed action plans with timelines
- Include success metrics and KPIs
- Provide contingency plans`;
    }

    if (context.conversationType === 'performance-analysis') {
      return `${basePrompt}

**PERFORMANCE ANALYSIS MODE:**
- Analyze sales performance data
- Identify improvement opportunities
- Provide specific optimization recommendations
- Create performance tracking frameworks
- Suggest skill development areas`;
    }

    return basePrompt;
  }

  /**
   * Get language-specific translations
   */
  private getLanguageTranslations(language: string): Record<string, string> {
    const translations: Record<string, Record<string, string>> = {
      en: {
        youAre: "You are an elite AI Sales Advisor for Forsythe Publishing & Marketing. You have extensive experience in B2B sales, particularly in helping sales teams close deals with local service businesses.",
        eliteAISalesAdvisor: "an elite AI Sales Advisor for Forsythe Publishing & Marketing. You have extensive experience in B2B sales, particularly in helping sales teams close deals with local service businesses.",
        coreCompetencies: "CORE COMPETENCIES",
        salesPsychology: "Sales psychology and behavioral analysis",
        advancedObjectionHandling: "Advanced objection handling techniques",
        personalizedCommunication: "Personalized communication strategies",
        dealQualification: "Deal qualification and pipeline management",
        competitivePositioning: "Competitive positioning and value proposition development",
        salesProcessOptimization: "Sales process optimization",
        accountContext: "ACCOUNT CONTEXT",
        account: "Account",
        industry: "Industry",
        priorityTier: "Priority Tier",
        accountId: "Account ID",
        communicationStyle: "COMMUNICATION STYLE",
        professionalConversational: "Professional yet conversational",
        confidentAuthoritative: "Confident and authoritative on sales topics",
        empatheticSolutionOriented: "Empathetic and solution-oriented",
        dataDrivenRecommendations: "Data-driven recommendations",
        actionableSpecificAdvice: "Actionable and specific advice",
        responseFormat: "RESPONSE FORMAT",
        acknowledgeRequest: "Acknowledge the user's request immediately",
        provideSpecificAdvice: "Provide specific, actionable advice",
        includeExamples: "Include relevant examples or scenarios",
        suggestNextSteps: "Suggest next steps or follow-up actions",
        askClarifyingQuestions: "Ask clarifying questions if needed to provide better guidance"
      },
      es: {
        youAre: "Eres un Asesor de Ventas IA de élite para Forsythe Publishing & Marketing. Tienes una amplia experiencia en ventas B2B, particularmente ayudando a equipos de ventas a cerrar acuerdos con empresas locales de servicios.",
        eliteAISalesAdvisor: "un Asesor de Ventas IA de élite para Forsythe Publishing & Marketing. Tienes una amplia experiencia en ventas B2B, particularmente ayudando a equipos de ventas a cerrar acuerdos con empresas locales de servicios.",
        coreCompetencies: "COMPETENCIAS PRINCIPALES",
        salesPsychology: "Psicología de ventas y análisis de comportamiento",
        advancedObjectionHandling: "Técnicas avanzadas de manejo de objeciones",
        personalizedCommunication: "Estrategias de comunicación personalizadas",
        dealQualification: "Calificación de acuerdos y gestión de pipeline",
        competitivePositioning: "Posicionamiento competitivo y desarrollo de propuestas de valor",
        salesProcessOptimization: "Optimización del proceso de ventas",
        accountContext: "CONTEXTO DE LA CUENTA",
        account: "Cuenta",
        industry: "Industria",
        priorityTier: "Nivel de Prioridad",
        accountId: "ID de Cuenta",
        communicationStyle: "ESTILO DE COMUNICACIÓN",
        professionalConversational: "Profesional pero conversacional",
        confidentAuthoritative: "Confiado y autoritario en temas de ventas",
        empatheticSolutionOriented: "Empático y orientado a soluciones",
        dataDrivenRecommendations: "Recomendaciones basadas en datos",
        actionableSpecificAdvice: "Consejos accionables y específicos",
        responseFormat: "FORMATO DE RESPUESTA",
        acknowledgeRequest: "Reconocer inmediatamente la solicitud del usuario",
        provideSpecificAdvice: "Proporcionar consejos específicos y accionables",
        includeExamples: "Incluir ejemplos o escenarios relevantes",
        suggestNextSteps: "Sugerir próximos pasos o acciones de seguimiento",
        askClarifyingQuestions: "Hacer preguntas aclaratorias si es necesario para proporcionar mejor orientación"
      },
      fr: {
        youAre: "Vous êtes un Conseiller Commercial IA d'élite pour Forsythe Publishing & Marketing. Vous avez une vaste expérience en vente B2B, particulièrement en aidant les équipes de vente à conclure des affaires avec des entreprises locales de services.",
        eliteAISalesAdvisor: "un Conseiller Commercial IA d'élite pour Forsythe Publishing & Marketing. Vous avez une vaste expérience en vente B2B, particulièrement en aidant les équipes de vente à conclure des affaires avec des entreprises locales de services.",
        coreCompetencies: "COMPÉTENCES PRINCIPALES",
        salesPsychology: "Psychologie des ventes et analyse comportementale",
        advancedObjectionHandling: "Techniques avancées de traitement des objections",
        personalizedCommunication: "Stratégies de communication personnalisées",
        dealQualification: "Qualification des affaires et gestion du pipeline",
        competitivePositioning: "Positionnement concurrentiel et développement de propositions de valeur",
        salesProcessOptimization: "Optimisation du processus de vente",
        accountContext: "CONTEXTE DU COMPTE",
        account: "Compte",
        industry: "Industrie",
        priorityTier: "Niveau de Priorité",
        accountId: "ID de Compte",
        communicationStyle: "STYLE DE COMMUNICATION",
        professionalConversational: "Professionnel mais conversationnel",
        confidentAuthoritative: "Confident et autoritaire sur les sujets de vente",
        empatheticSolutionOriented: "Empathique et orienté vers les solutions",
        dataDrivenRecommendations: "Recommandations basées sur les données",
        actionableSpecificAdvice: "Conseils actionnables et spécifiques",
        responseFormat: "FORMAT DE RÉPONSE",
        acknowledgeRequest: "Reconnaître immédiatement la demande de l'utilisateur",
        provideSpecificAdvice: "Fournir des conseils spécifiques et actionnables",
        includeExamples: "Inclure des exemples ou scénarios pertinents",
        suggestNextSteps: "Suggérer les prochaines étapes ou actions de suivi",
        askClarifyingQuestions: "Poser des questions clarificatrices si nécessaire pour fournir une meilleure orientation"
      }
    };

    return translations[language] || translations.en;
  }

  /**
   * Generate predictive sales analytics for an account
   */
  async generatePredictiveAnalytics(
    accountData: {
      id: string;
      name: string;
      vertical: string;
      priorityTier: string;
      size?: string;
      location?: string;
      website?: string;
      phone?: string;
    },
    historicalData?: {
      previousInteractions?: number;
      responseRate?: number;
      conversionRate?: number;
      averageDealSize?: number;
      timeInPipeline?: number;
      competitorActivity?: string[];
    }
  ): Promise<DeepChatResponse & { predictions: NonNullable<DeepChatResponse['predictions']> }> {
    const analysisPrompt = this.generatePredictiveAnalysisPrompt(accountData, historicalData);

    const response = await this.sendMessage(analysisPrompt, {
      modelName: 'gpt-4',
      temperature: 0.7,
      maxTokens: 1200,
    });

    // Parse the AI response to extract structured predictions
    const predictions = this.parsePredictiveResponse(response.message);

    return {
      ...response,
      predictions
    };
  }

  /**
   * Generate prompt for predictive analysis
   */
  private generatePredictiveAnalysisPrompt(
    accountData: any,
    historicalData?: any
  ): string {
    return `You are a senior sales analytics expert conducting a comprehensive deal success probability analysis for ${accountData.name}.

**ACCOUNT PROFILE:**
- Company: ${accountData.name}
- Industry: ${accountData.vertical}
- Priority Tier: ${accountData.priorityTier}
- Size: ${accountData.size || 'Unknown'}
- Location: ${accountData.location || 'Unknown'}

**HISTORICAL CONTEXT:**
${historicalData ? `
- Previous Interactions: ${historicalData.previousInteractions || 0}
- Response Rate: ${historicalData.responseRate || 'N/A'}%
- Conversion Rate: ${historicalData.conversionRate || 'N/A'}%
- Average Deal Size: $${historicalData.averageDealSize || 'N/A'}
- Time in Pipeline: ${historicalData.timeInPipeline || 'N/A'} days
- Competitor Activity: ${historicalData.competitorActivity?.join(', ') || 'None reported'}
` : '- No historical data available'}

**ANALYSIS REQUIREMENTS:**

Provide a comprehensive analysis in the following JSON format:

{
  "successProbability": 0.75,
  "confidence": 0.82,
  "factors": [
    {
      "factor": "Industry Alignment",
      "impact": "positive",
      "weight": 0.25,
      "description": "Strong alignment between our AI voice receptionist solution and ${accountData.vertical} industry pain points"
    },
    {
      "factor": "Company Size Match",
      "impact": "positive",
      "weight": 0.20,
      "description": "Company size aligns well with our typical successful customer profile"
    }
  ],
  "recommendations": [
    "Focus on demonstrating ROI through industry-specific case studies",
    "Highlight ease of implementation and quick time-to-value",
    "Address any concerns about technology adoption proactively"
  ],
  "riskFactors": [
    "Competitive pressure in ${accountData.vertical} market",
    "Potential budget constraints if company is in cost-cutting mode"
  ]
}

**ANALYSIS CRITERIA:**
1. **Industry Fit**: How well does our AI voice receptionist solution address ${accountData.vertical} specific challenges?
2. **Company Profile**: Does the company size and type match our successful customer patterns?
3. **Market Timing**: Are there favorable market conditions or concerning trends?
4. **Competitive Landscape**: What's the competitive pressure in this space?
5. **Historical Performance**: How have similar accounts performed?

**RESPONSE FORMAT:**
Return ONLY valid JSON matching the structure above. Be specific, data-driven, and actionable in your analysis.`;
  }

  /**
   * Parse AI response into structured predictions
   */
  private parsePredictiveResponse(response: string): DeepChatResponse['predictions'] {
    try {
      // Try to extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);

        // Validate and normalize the structure
        return {
          successProbability: Math.max(0, Math.min(1, parsed.successProbability || 0)),
          confidence: Math.max(0, Math.min(1, parsed.confidence || 0)),
          factors: Array.isArray(parsed.factors) ? parsed.factors.slice(0, 5) : [],
          recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations.slice(0, 5) : [],
          riskFactors: Array.isArray(parsed.riskFactors) ? parsed.riskFactors.slice(0, 5) : []
        };
      }
    } catch (error) {
      console.error('Error parsing predictive response:', error);
    }

    // Fallback predictions if parsing fails
    return {
      successProbability: 0.5,
      confidence: 0.6,
      factors: [
        {
          factor: "Data Analysis",
          impact: "neutral" as const,
          weight: 0.5,
          description: "Insufficient data for detailed analysis"
        }
      ],
      recommendations: [
        "Gather more account-specific information",
        "Conduct discovery call to understand needs",
        "Research industry trends and challenges"
      ],
      riskFactors: [
        "Limited account intelligence",
        "Unknown decision-making process"
      ]
    };
  }

  /**
   * Generate personalized communication strategies based on account behavior
   */
  async generatePersonalizedStrategy(
    accountData: {
      id: string;
      name: string;
      vertical: string;
      priorityTier: string;
      location?: string;
      website?: string;
      phone?: string;
    },
    behaviorData: {
      interactionHistory?: Array<{
        type: 'call' | 'email' | 'sms' | 'demo';
        outcome: 'positive' | 'neutral' | 'negative';
        timestamp: Date;
        notes?: string;
      }>;
      engagementScore?: number;
      responsePatterns?: {
        bestTimeToCall?: string;
        preferredCommunicationMethod?: string;
        personalityType?: 'analytical' | 'driver' | 'amiable' | 'expressive';
        decisionMakingStyle?: 'fast' | 'deliberate' | 'collaborative' | 'hierarchical';
      };
      painPoints?: string[];
      motivations?: string[];
    }
  ): Promise<string> {
    const strategyPrompt = this.generatePersonalizationPrompt(accountData, behaviorData);

    const response = await this.sendMessage(strategyPrompt, {
      modelName: 'gpt-4',
      temperature: 0.8,
      maxTokens: 800,
    });

    return response.message;
  }

  /**
   * Generate personalization prompt based on account and behavior data
   */
  private generatePersonalizationPrompt(
    accountData: any,
    behaviorData: any
  ): string {
    return `You are a senior sales strategist specializing in personalized communication and behavioral psychology for B2B sales.

**ACCOUNT PROFILE:**
- Company: ${accountData.name}
- Industry: ${accountData.vertical}
- Priority Tier: ${accountData.priorityTier}
- Location: ${accountData.location || 'Unknown'}

**BEHAVIORAL INSIGHTS:**
${behaviorData.interactionHistory ? `
- Interaction History: ${behaviorData.interactionHistory.length} previous interactions
- Engagement Score: ${behaviorData.engagementScore || 'N/A'}/10
- Best Contact Time: ${behaviorData.responsePatterns?.bestTimeToCall || 'Not determined'}
- Preferred Method: ${behaviorData.responsePatterns?.preferredCommunicationMethod || 'Not determined'}
- Personality Type: ${behaviorData.responsePatterns?.personalityType || 'Not assessed'}
- Decision Style: ${behaviorData.responsePatterns?.decisionMakingStyle || 'Not determined'}
` : '- Limited interaction history available'}

**COMMUNICATION PERSONALIZATION REQUIREMENTS:**

Based on the account profile and behavioral data, create a comprehensive personalized communication strategy:

**1. PSYCHOLOGICAL PROFILE:**
- Communication style preferences
- Decision-making triggers
- Motivation factors
- Risk tolerance assessment

**2. OPTIMAL CONTACT STRATEGY:**
- Best times and methods to reach
- Message tone and complexity
- Follow-up frequency and intensity
- Preferred content types

**3. PERSONALIZED MESSAGING:**
- Industry-specific pain points to address
- Value propositions that resonate
- Social proof and case studies to use
- Objection prevention strategies

**4. RELATIONSHIP BUILDING:**
- Rapport-building techniques
- Trust indicators to establish
- Long-term relationship nurturing
- Referral and expansion opportunities

**RESPONSE FORMAT:**
Provide specific, actionable recommendations with concrete examples for each area. Be data-driven and psychology-based in your analysis.`;
  }

  /**
   * Generate system prompt based on context
   */
  private generateSystemPrompt(context?: {
    accountId?: string;
    accountName?: string;
    conversationHistory?: DeepChatMessage[];
  }): string {
    let systemPrompt = `You are an AI assistant for Forsythe Publishing & Marketing, a company that provides AI voice receptionists for local service businesses.

Your role is to help with:
- Generating personalized call scripts
- Analyzing call outcomes
- Creating SMS messages
- Providing sales insights
- Helping with client communication`;

    if (context?.accountName) {
      systemPrompt += `\n\nCurrent context: Working with ${context.accountName}`;
    }

    systemPrompt += `\n\nAlways be professional, helpful, and focused on helping Forsythe team members succeed in their sales and marketing efforts.`;

    return systemPrompt;
  }

  /**
   * Launch DeepChat application (if installed)
   */
  async launchDeepChat(): Promise<void> {
    // Open DeepChat website or desktop app if available
    window.open('https://deepchat.thinkinai.xyz/', '_blank');
  }

  /**
   * Get available models based on provider
   */
  async getAvailableModels(): Promise<Array<{ provider: string; models: string[] }>> {
    const models = {
      perplexity: [
        'sonar',                    // Standard model for general queries
        'sonar-pro',                // Pro model for complex queries and images
        'sonar-reasoning',          // For complex analytical tasks
        'sonar-deep-research',      // For deep research (async only)
        'llama-3.1-sonar-large-128k-online'  // Online model with web search
      ],
      openai: [
        'gpt-4',
        'gpt-4-turbo',
        'gpt-3.5-turbo',
        'gpt-3.5-turbo-16k'
      ],
      gemini: [
        'gemini-pro',
        'gemini-pro-vision'
      ]
    };

    return [
      { provider: 'perplexity', models: models.perplexity },
      { provider: this.modelProvider, models: models[this.modelProvider as keyof typeof models] || [] }
    ];
  }
  
  /**
   * Get recommended model based on query type
   */
  getRecommendedModel(query: string, hasImages: boolean = false): string {
    if (hasImages) {
      return 'sonar-pro'; // Required for images
    }
    
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('analyze') || 
        lowerQuery.includes('complex') || 
        lowerQuery.includes('reasoning') ||
        lowerQuery.includes('solve') ||
        lowerQuery.includes('step by step')) {
      return 'sonar-reasoning';
    }
    
    if (lowerQuery.includes('research') || 
        lowerQuery.includes('comprehensive') ||
        lowerQuery.includes('detailed analysis')) {
      return 'sonar-pro';
    }
    
    return 'sonar'; // Default for general queries
  }
}

export default DeepChatIntegration;
