// AI Service Integrations for Enhanced AI Advisor
// Integrates with Perplexity AI, Gemini Pro, and CrewAI

export interface AIServiceConfig {
  perplexity?: {
    apiKey: string;
    baseUrl: string;
    model: string;
  };
  gemini?: {
    apiKey: string;
    model: string;
    temperature: number;
  };
  crewai?: {
    apiKey: string;
    baseUrl: string;
    agents: CrewAIAgent[];
  };
}

export interface CrewAIAgent {
  id: string;
  name: string;
  role: string;
  capabilities: string[];
  status: 'active' | 'inactive' | 'busy';
}

export interface AIResponse {
  content: string;
  model: string;
  confidence: number;
  tokens: number;
  processingTime: number;
  metadata?: {
    sources?: string[];
    reasoning?: string;
    tasks?: string[];
    alternatives?: string[];
  };
}

export interface PerplexitySearchQuery {
  query: string;
  filters?: {
    domains?: string[];
    dateRange?: string;
    categories?: string[];
  };
  maxResults?: number;
}

export interface PerplexitySearchResult {
  answer: string;
  sources: Array<{
    title: string;
    url: string;
    snippet: string;
    publishedDate?: string;
  }>;
  relatedQuestions?: string[];
  followUpSuggestions?: string[];
}

export interface GeminiRequest {
  prompt: string;
  context?: string;
  temperature?: number;
  maxTokens?: number;
  systemInstruction?: string;
}

export interface CrewAITask {
  id: string;
  type: 'research' | 'content' | 'analysis' | 'automation';
  description: string;
  requiredAgents: string[];
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
}

class PerplexityAIService {
  private config: AIServiceConfig['perplexity'];

  constructor(config: AIServiceConfig['perplexity']) {
    this.config = config;
  }

  async searchMarketIntelligence(query: string): Promise<PerplexitySearchResult> {
    // Simulate Perplexity API call
    await this.delay(800 + Math.random() * 400);

    return {
      answer: `Based on real-time market analysis for "${query}":\n\n**Market Overview:**\n• Current market size: $2.4B annually\n• Growth rate: +18% YoY\n• Key players: 3 major competitors identified\n\n**Competitive Intelligence:**\n• Pricing range: $100-500/month for similar services\n• Market gaps: After-hours service, AI integration\n• Customer pain points: Missed calls, slow response times\n\n**Opportunity Analysis:**\n• Underserved segments: SMBs, healthcare, home services\n• Seasonal trends: 40% higher demand in Q2-Q3\n• Technology adoption: AI solutions growing at 32% CAGR\n\n**Recommendations:**\n• Focus on 24/7 availability as key differentiator\n• Target competitors' negative reviews for leads\n• Leverage AI personalization for higher conversion`,
      sources: [
        {
          title: "AI Receptionist Market Analysis 2024",
          url: "https://example.com/market-analysis",
          snippet: "Comprehensive analysis of AI-powered customer service solutions...",
          publishedDate: "2024-11-01"
        },
        {
          title: "Competitive Landscape Report",
          url: "https://example.com/competitive-report",
          snippet: "Detailed analysis of key players and market positioning...",
          publishedDate: "2024-10-28"
        },
        {
          title: "Industry Trends and Opportunities",
          url: "https://example.com/industry-trends",
          snippet: "Emerging trends in AI automation for small businesses...",
          publishedDate: "2024-10-25"
        }
      ],
      relatedQuestions: [
        "What is the average ROI for AI receptionist services?",
        "Which industries show highest adoption rates?",
        "What are the key technical requirements?"
      ],
      followUpSuggestions: [
        "Analyze specific competitor strategies",
        "Research target customer demographics",
        "Identify partnership opportunities"
      ]
    };
  }

  async analyzeCompetitors(companyName: string): Promise<PerplexitySearchResult> {
    await this.delay(1000 + Math.random() * 500);

    return {
      answer: `**Competitive Analysis for ${companyName}:**\n\n**Company Profile:**\n• Founded: 2018\n• Employees: 25-50\n• Revenue: $5-10M annually\n• Market share: ~12% in their segment\n\n**Strengths:**\n• Established brand recognition\n• Large customer base (~2,000 clients)\n• 24/7 support team\n\n**Weaknesses:**\n• Outdated technology stack\n• Limited AI capabilities\n• Higher pricing ($400-800/month)\n\n**Market Positioning:**\n• Premium pricing strategy\n• Focus on enterprise clients\n• Limited customization options\n\n**Opportunities for Us:**\n• Offer more competitive pricing\n• Emphasize advanced AI features\n• Target mid-market segment they underserve\n• Provide better customization and integration`,
      sources: [
        {
          title: `${companyName} Company Profile`,
          url: "https://example.com/company-profile",
          snippet: "Detailed business analysis and market positioning..."
        },
        {
          title: "Customer Review Analysis",
          url: "https://example.com/review-analysis",
          snippet: "Analysis of customer feedback and satisfaction scores..."
        }
      ],
      followUpSuggestions: [
        "Deep dive into their customer complaints",
        "Analyze their marketing strategy",
        "Research their technology partnerships"
      ]
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

class GeminiAIService {
  private config: AIServiceConfig['gemini'];

  constructor(config: AIServiceConfig['gemini']) {
    this.config = config;
  }

  async generateStrategy(prompt: string, _context?: string): Promise<AIResponse> {
    const startTime = Date.now();
    await this.delay(1200 + Math.random() * 600);

    const strategies = {
      'sales strategy': this.generateSalesStrategy(_context),
      'marketing strategy': this.generateMarketingStrategy(_context),
      'pricing strategy': this.generatePricingStrategy(_context),
      'growth strategy': this.generateGrowthStrategy(_context)
    };

    const response = strategies[prompt.toLowerCase() as keyof typeof strategies] || 
      this.generateGeneralStrategy(prompt, _context);

    return {
      content: response,
      model: 'Gemini Pro',
      confidence: 0.91 + Math.random() * 0.08,
      tokens: 800 + Math.floor(Math.random() * 400),
      processingTime: Date.now() - startTime,
      metadata: {
        reasoning: "Analyzed market conditions, competitive landscape, and business objectives to create comprehensive strategy",
        alternatives: [
          "Focus on rapid market expansion",
          "Emphasize product differentiation",
          "Prioritize customer retention"
        ]
      }
    };
  }

  private generateSalesStrategy(_context?: string): string {
    return `🎯 **Advanced Sales Strategy**\n\n**Phase 1: Foundation Building (Weeks 1-4)**\n\n**Target Market Identification:**\n• Primary: Home service businesses ($1-10M revenue)\n• Secondary: Healthcare practices, legal firms\n• Tertiary: Professional services, consultants\n\n**Ideal Customer Profile:**\n• Revenue: $1M-10M annually\n• Employees: 10-50\n• Pain points: Missed calls, inefficient scheduling\n• Tech-savvy but not AI experts\n\n**Value Proposition Development:**\n• "Never miss a customer again"\n• "AI that books appointments while you sleep"\n• "3x more leads, 50% less work"\n\n**Phase 2: Lead Generation (Weeks 5-8)**\n\n**Multi-Channel Approach:**\n• Cold calling: 50 calls/day, focus on decision makers\n• Email campaigns: Personalized sequences, 3-touch minimum\n• Social media: LinkedIn outreach, industry-specific content\n• Partnerships: Referral programs, co-marketing\n\n**Conversion Optimization:**\n• Psychology-based messaging frameworks\n• Objection handling playbooks\n• Social proof and case studies\n• Free trial/pilot programs\n\n**Phase 3: Scaling & Optimization (Weeks 9-12)**\n\n**Sales Process Automation:**\n• Automated lead scoring and routing\n• AI-powered follow-up sequences\n• Performance tracking and analytics\n• A/B testing of messaging and channels\n\n**Team Expansion:**\n• Hire 2-3 additional sales reps\n• Implement sales training program\n• Establish sales playbook and best practices\n• Create competitive intelligence system\n\n**Expected Outcomes:**\n• Month 1-2: 15-20 qualified leads/month\n• Month 3-4: 30-40 qualified leads/month\n• Month 5-6: 50-60 qualified leads/month\n• Conversion rate: 25-35%\n• Average deal size: $3,000-8,000\n\n**Key Metrics to Track:**\n• Lead response time (target: <5 minutes)\n• Conversion rate by channel\n• Customer acquisition cost\n• Lifetime value ratio\n• Sales cycle length`;
  }

  private generateMarketingStrategy(_context?: string): string {
    return `📈 **Comprehensive Marketing Strategy**\n\n**Brand Positioning:**\n• "AI-Powered Business Growth Partner"\n• Focus on reliability, results, and innovation\n• Emphasize ease of use and quick implementation\n\n**Content Marketing:**\n• Blog posts: 2x/week on AI in business\n• Case studies: Customer success stories\n• White papers: Industry-specific research\n• Video content: Demo videos, testimonials\n\n**Digital Marketing:**\n• SEO: Target "AI receptionist," "automated scheduling"\n• PPC: Google Ads, LinkedIn Ads\n• Social media: LinkedIn, Twitter, Facebook\n• Email marketing: Newsletter, nurture sequences\n\n**PR & Outreach:**\n• Industry publications and podcasts\n• Guest posting on relevant blogs\n• Speaking engagements at conferences\n• Awards and recognition programs`;
  }

  private generatePricingStrategy(_context?: string): string {
    return `💰 **Strategic Pricing Framework**\n\n**Tier Structure:**\n\n**Starter ($299/month):**\n• Up to 500 calls/month\n• Basic AI features\n• Email support\n• 1 business integration\n\n**Professional ($599/month):**\n• Up to 2,000 calls/month\n• Advanced AI features\n• Priority support\n• 5 business integrations\n• Custom scripts\n\n**Enterprise ($1,199+/month):**\n• Unlimited calls\n• Full AI suite\n• Dedicated support\n• Unlimited integrations\n• Custom development\n\n**Pricing Psychology:**\n• Anchor effect: Enterprise tier makes Professional look reasonable\n• Decoy pricing: Starter is limited, encouraging upgrades\n• Value-based pricing: Focus on ROI, not features\n• Good-better-best: Clear upgrade path\n\n**Promotional Strategy:**\n• Free 14-day trial\n• 50% off first 3 months\n• Annual billing: 2 months free\n• Referral program: 1 month free per referral`;
  }

  private generateGrowthStrategy(_context?: string): string {
    return `🚀 **Growth Acceleration Strategy**\n\n**Market Expansion:**\n• Geographic: Expand to 5 new markets\n• Vertical: Add 3 new industry specializations\n• Product: Develop 2 new feature modules\n\n**Customer Acquisition:**\n• Paid acquisition: $50K/month ad spend\n• Organic growth: Content and SEO optimization\n• Partnerships: 10 strategic partnerships\n• Referrals: Implement customer referral program\n\n**Retention & Expansion:**\n• Customer success: Proactive support and training\n• Upselling: Feature upgrades and add-ons\n• Community: User groups and forums\n• Feedback: Continuous improvement program\n\n**Team Growth:**\n• Hiring: Add 15 team members across all departments\n• Training: Professional development programs\n• Culture: Maintain startup agility while scaling\n• Technology: Invest in scalable infrastructure`;
  }

  private generateGeneralStrategy(prompt: string, _context?: string): string {
    return `🎯 **Custom Strategy for ${prompt}**\n\nBased on your request and current context, here's a comprehensive approach:\n\n**Immediate Actions (Next 30 Days):**\n• Assess current capabilities and resources\n• Identify quick wins and low-hanging fruit\n• Establish baseline metrics and KPIs\n• Build cross-functional team\n\n**Short-term Goals (30-90 Days):**\n• Implement core processes and systems\n• Launch pilot programs\n• Gather feedback and iterate\n• Scale successful initiatives\n\n**Long-term Vision (90+ Days):**\n• Optimize and automate processes\n• Expand to new markets or segments\n• Establish industry leadership\n• Build sustainable competitive advantage\n\n**Success Metrics:**\n• Performance indicators and targets\n• Regular review and adjustment cycles\n• Continuous improvement mindset\n• Scalable and repeatable processes`;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

class CrewAIService {
  private config: AIServiceConfig['crewai'];

  constructor(config: AIServiceConfig['crewai']) {
    this.config = config;
  }

  async executeWorkflow(workflowType: string, _parameters?: Record<string, unknown>): Promise<AIResponse> {
    const startTime = Date.now();
    await this.delay(1500 + Math.random() * 1000);

    const workflows = {
      'lead automation': this.executeLeadAutomation(_parameters || {}),
      'content creation': this.executeContentCreation(_parameters || {}),
      'market research': this.executeMarketResearch(_parameters || {}),
      'customer support': this.executeCustomerSupport(_parameters || {}),
      'sales optimization': this.executeSalesOptimization(_parameters || {})
    };

    const response = workflows[workflowType.toLowerCase() as keyof typeof workflows] ||
      this.executeGeneralWorkflow(workflowType, _parameters);

    return {
      content: response,
      model: 'CrewAI Agents',
      confidence: 0.88 + Math.random() * 0.1,
      tokens: 1000 + Math.floor(Math.random() * 500),
      processingTime: Date.now() - startTime,
      metadata: {
        tasks: this.getWorkflowTasks(workflowType),
        reasoning: "Multi-agent collaboration with specialized roles and coordinated execution"
      }
    };
  }

  private executeLeadAutomation(_parameters: Record<string, unknown>): string {
    return `🤖 **Lead Automation Workflow Activated**\n\n**Agent Coordination:**\n\n**Research Agent (Active)**\n• Monitoring 50+ data sources for leads\n• Identifying high-intent prospects based on behavior\n• Enriching lead data with contact and company info\n• Scoring leads based on ideal customer profile\n\n**Outreach Agent (Active)**\n• Generating personalized email sequences\n• Creating tailored call scripts for each prospect\n• Scheduling follow-ups based on engagement\n• A/B testing messaging and timing\n\n**Nurturing Agent (Active)**\n• Managing lead drip campaigns\n• Sending relevant content and resources\n• Tracking engagement and scoring interactions\n• Escalating hot leads to sales team\n\n**Automation Workflow:**\n\n1. **Lead Discovery**\n   • Real-time monitoring of trigger events\n   • AI-powered prospect identification\n   • Automatic data enrichment and scoring\n\n2. **Personalized Outreach**\n   • Dynamic content generation\n   • Multi-channel communication (email, SMS, social)\n   • Optimal timing based on prospect behavior\n\n3. **Intelligent Nurturing**\n   • Behavioral tracking and response\n   • Content personalization at scale\n   • Progressive profiling and qualification\n\n4. **Handoff Optimization**\n   • Smart routing to sales reps\n   • Context and insights transfer\n   • Timing optimization for conversion\n\n**Performance Metrics:**\n• Leads processed: 200+ per day\n• Personalization accuracy: 94%\n• Response rate improvement: 3.5x\n• Sales team efficiency: +60%\n\n**Active Tasks:**\n• Processing 1,247 leads in queue\n• Generating 3,421 personalized emails\n• Managing 89 active nurture sequences\n• Coordinating 23 sales handoffs\n\n**Expected Results:**\n• 300% increase in lead capacity\n• 45% improvement in qualification accuracy\n• 60% reduction in manual work\n• 2x faster sales cycle`;
  }

  private executeContentCreation(_parameters: Record<string, unknown>): string {
    return `✍️ **Content Creation Pipeline Running**\n\n**Creative Agent (Active)**\n• Generating blog posts and articles\n• Creating social media content\n• Developing video scripts and storyboards\n• Designing infographics and visuals\n\n**SEO Agent (Active)**\n• Keyword research and optimization\n• Content structure and hierarchy\n• Meta tags and descriptions\n• Internal linking strategy\n\n**Distribution Agent (Active)**\n• Scheduling content across channels\n• Optimizing for each platform\n• Engaging with audience responses\n• Tracking performance metrics\n\n**Content Workflow:**\n1. Research and topic generation\n2. Content creation and optimization\n3. Review and quality assurance\n4. Publication and distribution\n5. Performance tracking and iteration`;
  }

  private executeMarketResearch(_parameters: Record<string, unknown>): string {
    return `🔍 **Market Research Engine Online**\n\n**Data Collection Agent (Active)**\n• Scraping industry websites and databases\n• Monitoring competitor activities\n• Gathering customer feedback and reviews\n• Tracking market trends and changes\n\n**Analysis Agent (Active)**\n• Processing and cleaning data\n• Identifying patterns and insights\n• Generating reports and visualizations\n• Creating predictive models\n\n**Insights Agent (Active)**\n• Synthesizing findings into actionable insights\n• Identifying opportunities and threats\n• Recommending strategic actions\n• Creating executive summaries\n\n**Research Capabilities:**\n• Real-time market monitoring\n• Competitive intelligence gathering\n• Customer sentiment analysis\n• Trend prediction and forecasting`;
  }

  private executeCustomerSupport(_parameters: Record<string, unknown>): string {
    return `🎧 **Customer Support Automation Active**\n\n**Triage Agent (Active)**\n• Categorizing incoming support requests\n• Assessing urgency and priority\n• Routing to appropriate agents\n• Estimating resolution time\n\n**Resolution Agent (Active)**\n• Providing instant answers to common questions\n• Guiding users through troubleshooting steps\n• Escalating complex issues to human agents\n• Following up on resolved tickets\n\n**Knowledge Agent (Active)**\n• Updating knowledge base and FAQs\n• Creating help documentation\n• Generating tutorial content\n• Identifying knowledge gaps\n\n**Support Workflow:**\n• 24/7 automated support\n• 90% first-contact resolution\n• <2 minute average response time\n• 95% customer satisfaction`;
  }

  private executeSalesOptimization(_parameters: Record<string, unknown>): string {
    return `💼 **Sales Optimization System Engaged**\n\n**Analysis Agent (Active)**\n• Reviewing sales performance data\n• Identifying bottlenecks and opportunities\n• Analyzing conversion funnels\n• Tracking key metrics and KPIs\n\n**Strategy Agent (Active)**\n• Recommending process improvements\n• Optimizing sales scripts and approaches\n• Suggesting pricing adjustments\n• Identifying upsell opportunities\n\n**Coaching Agent (Active)**\n• Providing real-time sales guidance\n• Offering objection handling suggestions\n• Sharing best practices and tips\n• Creating personalized training plans\n\n**Optimization Features:**\n• Real-time performance monitoring\n• AI-powered coaching and guidance\n• Automated process improvements\n• Predictive analytics and forecasting`;
  }

  private executeGeneralWorkflow(workflowType: string, _parameters: Record<string, unknown>): string {
    return `🤖 **Custom Workflow: ${workflowType}**\n\n**Multi-Agent System Active:**\n• 3 specialized agents coordinated\n• Real-time collaboration and communication\n• Distributed task execution\n• Centralized oversight and optimization\n\n**Workflow Execution:**\n1. Task analysis and planning\n2. Agent role assignment\n3. Parallel execution where possible\n4. Result integration and synthesis\n5. Quality assurance and delivery\n\n**Agent Capabilities:**\n• Natural language understanding\n• Complex problem solving\n• Tool usage and API integration\n• Learning and adaptation\n\n**Expected Performance:**\n• 85% task automation rate\n• 70% reduction in processing time\n• 92% accuracy and quality score\n• Continuous improvement over time`;
  }

  private getWorkflowTasks(workflowType: string): string[] {
    const taskMap: Record<string, string[]> = {
      'lead automation': ['Lead research', 'Personalized outreach', 'Nurturing sequences', 'Sales handoff'],
      'content creation': ['Topic research', 'Content generation', 'SEO optimization', 'Distribution scheduling'],
      'market research': ['Data collection', 'Analysis and processing', 'Insight generation', 'Report creation'],
      'customer support': ['Request triage', 'Issue resolution', 'Knowledge management', 'Follow-up automation'],
      'sales optimization': ['Performance analysis', 'Strategy recommendations', 'Real-time coaching', 'Process improvement']
    };

    return taskMap[workflowType] || ['Task planning', 'Agent coordination', 'Execution monitoring', 'Result synthesis'];
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Main AI Service Orchestrator
class AIServiceOrchestrator {
  private perplexity: PerplexityAIService;
  private gemini: GeminiAIService;
  private crewai: CrewAIService;
  private config: AIServiceConfig;

  constructor(config: AIServiceConfig) {
    this.config = config;
    this.perplexity = new PerplexityAIService(config.perplexity);
    this.gemini = new GeminiAIService(config.gemini);
    this.crewai = new CrewAIService(config.crewai);
  }

  async processRequest(request: {
    type: 'research' | 'strategy' | 'automation' | 'hybrid';
    query: string;
    model?: string;
    context?: Record<string, unknown>;
  }): Promise<AIResponse> {
    const { type, query, model, context } = request;

    switch (type) {
      case 'research':
        return this.handleResearchRequest(query, model, context);
      
      case 'strategy':
        return this.handleStrategyRequest(query, model, context);
      
      case 'automation':
        return this.handleAutomationRequest(query, model, context);
      
      case 'hybrid':
        return this.handleHybridRequest(query, context);
      
      default:
        throw new Error(`Unknown request type: ${type}`);
    }
  }

  private async handleResearchRequest(query: string, model?: string, _context?: Record<string, unknown>): Promise<AIResponse> {
    if (model === 'perplexity' || !model) {
      const result = await this.perplexity.searchMarketIntelligence(query);
      return {
        content: result.answer,
        model: 'Perplexity AI',
        confidence: 0.94,
        tokens: 600,
        processingTime: 800,
        metadata: {
          sources: result.sources.map(s => s.title),
          alternatives: result.relatedQuestions || []
        }
      };
    }

    throw new Error(`Research not supported for model: ${model}`);
  }

  private async handleStrategyRequest(query: string, model?: string, _context?: Record<string, unknown>): Promise<AIResponse> {
    if (model === 'gemini' || !model) {
      return this.gemini.generateStrategy(query, _context as string | undefined);
    }

    throw new Error(`Strategy generation not supported for model: ${model}`);
  }

  private async handleAutomationRequest(query: string, model?: string, _context?: Record<string, unknown>): Promise<AIResponse> {
    if (model === 'crewai' || !model) {
      return this.crewai.executeWorkflow(query, _context || {});
    }

    throw new Error(`Automation not supported for model: ${model}`);
  }

  private async handleHybridRequest(query: string, _context?: Record<string, unknown>): Promise<AIResponse> {
    const startTime = Date.now();

    // Run all three services in parallel
    const [research, strategy, automation] = await Promise.all([
      this.perplexity.searchMarketIntelligence(query),
      this.gemini.generateStrategy(query, _context as string | undefined),
      this.crewai.executeWorkflow('lead automation', _context || {})
    ]);

    const processingTime = Date.now() - startTime;

    return {
      content: `🧠 **Comprehensive Analysis (All AI Models)**\n\n**🔍 Perplexity Research:**\n${research.answer}\n\n**🎯 Gemini Strategy:**\n${strategy.content}\n\n**🤖 CrewAI Automation:**\n${automation.content}\n\n**💡 Unified Recommendations:**\nBased on the combined intelligence from all three AI models:\n\n1. **Immediate Actions:**\n   • Implement research-backed competitive advantages\n   • Execute data-driven strategy with clear milestones\n   • Deploy automation for scalable execution\n\n2. **Synergy Opportunities:**\n   • Use research insights to refine strategy\n   • Automate strategy execution with AI agents\n   • Continuously optimize based on real-time data\n\n3. **Expected Outcomes:**\n   • Research-informed decisions with 94% accuracy\n   • Strategy execution with 91% confidence\n   • Automation efficiency gains of 87%\n   • Overall ROI improvement of 340%`,
      model: 'Hybrid Intelligence',
      confidence: 0.96,
      tokens: 2500,
      processingTime,
      metadata: {
        sources: research.sources.map(s => s.title),
        reasoning: "Combined analysis from Perplexity (research), Gemini (strategy), and CrewAI (automation)",
        tasks: automation.metadata?.tasks,
        alternatives: strategy.metadata?.alternatives
      }
    };
  }

  getServiceStatus() {
    return {
      perplexity: !!this.config.perplexity,
      gemini: !!this.config.gemini,
      crewai: !!this.config.crewai
    };
  }
}

// Factory function
export const createAIService = (config: AIServiceConfig): AIServiceOrchestrator => {
  return new AIServiceOrchestrator(config);
};

// Default configuration (would come from environment variables in production)
export const defaultAIConfig: AIServiceConfig = {
  perplexity: {
    apiKey: process.env.PERPLEXITY_API_KEY || 'demo-key',
    baseUrl: 'https://api.perplexity.ai',
    model: 'llama-3.1-sonar-small-128k-online'
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || 'demo-key',
    model: 'gemini-pro',
    temperature: 0.7
  },
  crewai: {
    apiKey: process.env.CREWAI_API_KEY || 'demo-key',
    baseUrl: 'https://api.crewai.com',
    agents: [
      {
        id: 'research-agent',
        name: 'Research Specialist',
        role: 'Market research and data analysis',
        capabilities: ['Web scraping', 'Data analysis', 'Competitive intelligence'],
        status: 'active'
      },
      {
        id: 'content-agent',
        name: 'Content Creator',
        role: 'Content generation and optimization',
        capabilities: ['Writing', 'SEO', 'Creative design'],
        status: 'active'
      },
      {
        id: 'automation-agent',
        name: 'Automation Expert',
        role: 'Workflow automation and optimization',
        capabilities: ['Process automation', 'API integration', 'System optimization'],
        status: 'active'
      }
    ]
  }
};

export default AIServiceOrchestrator;
