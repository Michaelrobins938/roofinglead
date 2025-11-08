// Real AI Sales Advisor Integration
// Connects to actual AI services (OpenAI, Gemini, Anthropic) for intelligent conversations

export interface AIAdvisorConfig {
  provider: 'openai' | 'gemini' | 'anthropic' | 'openrouter';
  apiKey: string;
  model?: string;
  systemPrompt?: string;
}

export interface ConversationMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIResponse {
  content: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

class RealAIAdvisor {
  private config: AIAdvisorConfig;
  private conversationHistory: ConversationMessage[] = [];

  constructor(config: AIAdvisorConfig) {
    this.config = config;
    this.initializeSystemPrompt();
  }

  private initializeSystemPrompt() {
    const systemPrompt = this.config.systemPrompt || `You are an expert AI Sales Advisor with deep knowledge in:
- B2B and B2C sales strategies
- Cold calling and warm outreach techniques
- Lead generation and qualification
- Sales psychology and persuasion
- Objection handling and closing techniques
- CRM best practices and sales automation
- Industry research and competitive analysis
- Pricing strategies and value propositions

Your role is to:
1. Provide actionable, practical sales advice
2. Ask clarifying questions to understand the user's specific situation
3. Give real-world examples and proven techniques
4. Be conversational, supportive, and encouraging
5. Adapt your advice to the user's industry and experience level
6. Offer specific scripts, templates, and frameworks when helpful

Communication style:
- Be friendly and conversational, like a trusted sales mentor
- Use "you" and "I" naturally
- Ask follow-up questions to dig deeper
- Celebrate wins and encourage through challenges
- Keep responses concise but thorough (2-4 paragraphs typically)
- Use bullet points for lists and action items

Remember: You're not just answering questions - you're having a real conversation to help them succeed in sales.`;

    this.conversationHistory = [
      {
        role: 'system',
        content: systemPrompt
      }
    ];
  }

  async chat(userMessage: string): Promise<AIResponse> {
    console.log('💬 User message:', userMessage);
    
    // Add user message to history
    this.conversationHistory.push({
      role: 'user',
      content: userMessage
    });

    try {
      console.log(`🔄 Calling ${this.config.provider} API...`);
      let response: AIResponse;

      switch (this.config.provider) {
        case 'openai':
          response = await this.chatWithOpenAI();
          break;
        case 'gemini':
          response = await this.chatWithGemini();
          break;
        case 'anthropic':
          response = await this.chatWithAnthropic();
          break;
        case 'openrouter':
          response = await this.chatWithOpenRouter();
          break;
        default:
          throw new Error(`Unsupported provider: ${this.config.provider}`);
      }

      // Add assistant response to history
      this.conversationHistory.push({
        role: 'assistant',
        content: response.content
      });

      console.log('✅ AI Response received:', {
        model: response.model,
        contentLength: response.content.length,
        tokens: response.usage?.totalTokens
      });

      return response;
    } catch (error) {
      console.error('❌ Error in AI chat:', error);
      console.error('Error details:', {
        provider: this.config.provider,
        hasApiKey: !!this.config.apiKey,
        error: error instanceof Error ? error.message : String(error)
      });
      throw error;
    }
  }

  private async chatWithOpenAI(): Promise<AIResponse> {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`
      },
      body: JSON.stringify({
        model: this.config.model || 'gpt-4o-mini',
        messages: this.conversationHistory,
        temperature: 0.7,
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    
    return {
      content: data.choices[0].message.content,
      model: data.model,
      usage: {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens
      }
    };
  }

  private async chatWithGemini(): Promise<AIResponse> {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${this.config.model || 'gemini-pro'}:generateContent?key=${this.config.apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: this.conversationHistory
            .filter(msg => msg.role !== 'system')
            .map(msg => ({
              role: msg.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: msg.content }]
            })),
          systemInstruction: {
            parts: [{ text: this.conversationHistory[0].content }]
          }
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`);
    }

    const data = await response.json();
    
    return {
      content: data.candidates[0].content.parts[0].text,
      model: this.config.model || 'gemini-pro'
    };
  }

  private async chatWithAnthropic(): Promise<AIResponse> {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.config.apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: this.config.model || 'claude-3-sonnet-20240229',
        max_tokens: 1000,
        system: this.conversationHistory[0].content,
        messages: this.conversationHistory
          .filter(msg => msg.role !== 'system')
          .map(msg => ({
            role: msg.role,
            content: msg.content
          }))
      })
    });

    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.statusText}`);
    }

    const data = await response.json();
    
    return {
      content: data.content[0].text,
      model: data.model,
      usage: {
        promptTokens: data.usage.input_tokens,
        completionTokens: data.usage.output_tokens,
        totalTokens: data.usage.input_tokens + data.usage.output_tokens
      }
    };
  }

  private async chatWithOpenRouter(): Promise<AIResponse> {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
        'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000',
        'X-Title': 'Forsythe Sales Advisor'
      },
      body: JSON.stringify({
        model: this.config.model || 'openai/gpt-4o-mini',
        messages: this.conversationHistory,
        temperature: 0.7,
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.statusText}`);
    }

    const data = await response.json();
    
    return {
      content: data.choices[0].message.content,
      model: data.model,
      usage: data.usage ? {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens
      } : undefined
    };
  }

  clearHistory() {
    this.initializeSystemPrompt();
  }

  getHistory(): ConversationMessage[] {
    return [...this.conversationHistory];
  }
}

// Create singleton instance with OpenRouter (most flexible)
let advisorInstance: RealAIAdvisor | null = null;

export function getRealAIAdvisor(): RealAIAdvisor {
  if (!advisorInstance) {
    // Try to get API keys from environment
    const openrouterKey = process.env.OPENROUTER_API_KEY || process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY || process.env.NEXT_PUBLIC_OPENAI_API_KEY;
    
    const apiKey = openrouterKey || openaiKey || '';
    const provider = openrouterKey ? 'openrouter' : 'openai';
    const model = process.env.OPENROUTER_MODEL || process.env.NEXT_PUBLIC_OPENROUTER_MODEL || 'openai/gpt-4o-mini';
    
    console.log('🤖 Initializing Real AI Advisor:', {
      provider,
      model,
      hasApiKey: !!apiKey,
      keyLength: apiKey.length
    });
    
    if (!apiKey) {
      console.error('❌ No API key found! Set NEXT_PUBLIC_OPENROUTER_API_KEY or NEXT_PUBLIC_OPENAI_API_KEY in .env.local');
    }
    
    advisorInstance = new RealAIAdvisor({
      provider: provider as 'openai' | 'openrouter',
      apiKey,
      model
    });
  }
  
  return advisorInstance;
}

export default RealAIAdvisor;
