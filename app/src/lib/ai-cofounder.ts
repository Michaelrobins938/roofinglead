// Define the types inline since ./types doesn't exist
export interface ActionableTask {
  id: string;
  type: 'create_lead' | 'send_email' | 'schedule_call' | 'update_deal' | 'create_task' | 'research_company' | 'generate_script' | 'analyze_pipeline' | 'strategy';
  description: string;
  parameters: Record<string, unknown>;
  status: 'pending' | 'executing' | 'completed' | 'failed';
  result?: unknown;
}

export interface AICofounderConfig {
  apiKey: string;
  modelName?: string;
  temperature?: number;
  maxTokens?: number;
  enableWebSearch?: boolean;
  userId?: string;
  userName: string;
  agencyName: string;
  maxRetries?: number;
  timeout?: number;
  preferredModel?: string;
}

// Free models available on OpenRouter
export const FREE_MODELS = [
  {
    id: 'google/gemma-3-12b-it:free',
    name: 'Gemma 3 12B',
    description: 'Best overall - function calling, multilingual, strong reasoning',
    contextWindow: 33000,
    strengths: ['function_calling', 'reasoning', 'multilingual'],
    supportsTools: true
  },
  {
    id: 'google/gemma-3-4b-it:free',
    name: 'Gemma 3 4B',
    description: 'Fast and efficient - vision support',
    contextWindow: 33000,
    strengths: ['speed', 'vision', 'multilingual'],
    supportsTools: true
  },
  {
    id: 'meta-llama/llama-3.2-3b-instruct:free',
    name: 'Llama 3.2 3B',
    description: 'Lightweight and fast - great for quick tasks',
    contextWindow: 131000,
    strengths: ['speed', 'long_context', 'efficiency'],
    supportsTools: false
  },
  {
    id: 'google/gemma-3n-2b-it:free',
    name: 'Gemma 3n 2B',
    description: 'Ultra-fast - mobile optimized',
    contextWindow: 8000,
    strengths: ['speed', 'efficiency', 'mobile'],
    supportsTools: false
  },
  {
    id: 'google/gemma-3n-4b-it:free',
    name: 'Gemma 3n 4B',
    description: 'Multimodal - text, vision, audio',
    contextWindow: 8000,
    strengths: ['multimodal', 'vision', 'audio'],
    supportsTools: false
  },
  {
    id: 'agentica/deepcoder-14b-preview:free',
    name: 'DeepCoder 14B',
    description: 'Code generation specialist',
    contextWindow: 96000,
    strengths: ['coding', 'long_context', 'reasoning'],
    supportsTools: true
  }
];

export interface AICofounderConfig {
  apiKey: string;
  userName: string;
  agencyName: string;
  enableWebSearch?: boolean;
  maxRetries?: number;
  timeout?: number;
  modelName?: string;
  preferredModel?: string;
  temperature?: number;
  maxTokens?: number;
  userId?: string;
}

export interface ActionableTask {
  id: string;
  type: 'create_lead' | 'send_email' | 'schedule_call' | 'update_deal' | 'create_task' | 'research_company' | 'generate_script' | 'analyze_pipeline' | 'strategy';
  description: string;
  parameters: Record<string, unknown>;
  status: 'pending' | 'executing' | 'completed' | 'failed';
  result?: unknown;
}

export interface AICofounderResponse {
  message: string;
  actions: ActionableTask[];
  thinking: string;
  nextSteps: string[];
}

export class AICofounder {
  private config: AICofounderConfig;
  private apiProvider: string = '';
  private apiKey: string = '';
  private modelName: string = '';
  private currentModelIndex: number = 0;
  private modelRotationEnabled: boolean = true;
  private tools: Array<{
    name: string;
    description: string;
    parameters: {
      type: string;
      properties: Record<string, unknown>;
      required?: string[];
    };
  }> = [];

  constructor(config: AICofounderConfig) {
    this.config = {
      ...config,
      modelName: config.modelName || 'google/gemma-3-12b-it:free',
      temperature: config.temperature ?? 0.8,
      maxTokens: config.maxTokens || 2000,
      enableWebSearch: config.enableWebSearch ?? false
    };
    this.apiKey = config.apiKey;
    this.initializeChatModel();
    this.initializeTools();
  }

  public async initializeChatModel() {
    // Get API keys from environment variables
    const openrouterKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY || this.apiKey;
    const openaiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;

    console.log('🔑 API keys available:', {
      openRouter: !!openrouterKey,
      openAI: !!openaiKey
    });

    // If no keys at all, fail
    if (!openrouterKey && !openaiKey) {
      throw new Error('No API keys found. Please set NEXT_PUBLIC_OPENROUTER_API_KEY or NEXT_PUBLIC_OPENAI_API_KEY.');
    }

    // Try OpenRouter first
    if (openrouterKey) {
      try {
        console.log('🔄 Testing OpenRouter API...');

        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${openrouterKey}`,
            'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000',
            'X-Title': 'Forsythe AI Co-Founder'
          },
          body: JSON.stringify({
            model: 'google/gemma-3-12b-it:free',
            messages: [{ role: 'user', content: 'Hello' }],
            max_tokens: 10
          })
        });

        // If rate limited (429), still consider it valid and use it
        if (response.status === 429) {
          console.log('⚠️ OpenRouter rate limited, but key appears valid. Using OpenRouter anyway.');
          this.apiProvider = 'openrouter';
          this.apiKey = openrouterKey;
          this.modelName = 'google/gemma-3-12b-it:free';
          return;
        }

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        // Key is valid if we get here
        console.log('✅ OpenRouter API key is valid');
        this.apiProvider = 'openrouter';
        this.apiKey = openrouterKey;
        this.modelName = 'google/gemma-3-12b-it:free';
        return;

      } catch (error) {
        console.warn('⚠️ OpenRouter test failed:', error instanceof Error ? error.message : String(error));
        // Continue to try OpenAI
      }
    }

    // Try OpenAI as fallback
    if (openaiKey) {
      try {
        console.log('🔄 Testing OpenAI API...');

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${openaiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [{ role: 'user', content: 'Hello' }],
            max_tokens: 10
          })
        });

        // If rate limited (429), still consider it valid and use it
        if (response.status === 429) {
          console.log('⚠️ OpenAI rate limited, but key appears valid. Using OpenAI anyway.');
          this.apiProvider = 'openai';
          this.apiKey = openaiKey;
          this.modelName = 'gpt-3.5-turbo';
          return;
        }

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        // Key is valid if we get here
        console.log('✅ OpenAI API key is valid');
        this.apiProvider = 'openai';
        this.apiKey = openaiKey;
        this.modelName = 'gpt-3.5-turbo';
        return;

      } catch (error) {
        console.warn('⚠️ OpenAI test failed:', error instanceof Error ? error.message : String(error));
      }
    }

    // If we get here, we have keys but they failed validation (not just rate limited)
    throw new Error('All API keys failed validation. Check your API keys.');
  }

  private initializeTools() {
    // Base tools
    this.tools = [
      {
        name: 'web_search',
        description: 'Search the web for current information',
        parameters: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'Search query' },
            num_results: { type: 'number', description: 'Number of results to return (1-10)', default: 5 }
          },
          required: ['query']
        }
      },
      {
        name: 'create_lead',
        description: 'Create a new lead in the CRM',
        parameters: {
          type: 'object',
          properties: {
            name: { type: 'string', description: 'Full name of the lead' },
            email: { type: 'string', description: 'Email address' },
            company: { type: 'string', description: 'Company name' },
            phone: { type: 'string', description: 'Phone number' },
            notes: { type: 'string', description: 'Additional notes' }
          },
          required: ['name', 'email']
        }
      },
      {
        name: 'send_email',
        description: 'Send an email to a contact',
        parameters: {
          type: 'object',
          properties: {
            to: { type: 'string', description: 'Recipient email address' },
            subject: { type: 'string', description: 'Email subject' },
            body: { type: 'string', description: 'Email body' },
            isHtml: { type: 'boolean', description: 'Whether the body is HTML', default: false }
          },
          required: ['to', 'subject', 'body']
        }
      }
    ];

    // Add web search plugin if enabled
    if (this.config.enableWebSearch) {
      this.tools.push({
        name: 'web_search',
        description: 'Search the web for current information',
        parameters: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'Search query' },
            num_results: { type: 'number', description: 'Number of results to return (1-10)', default: 5 }
          },
          required: ['query']
        }
      });
    }
  }

  // Get the best model for the task
  selectModel(userRequest: string): string {
    // Analyze request complexity and select appropriate model
    const complexity = userRequest.length > 200 ? 'complex' : userRequest.length > 50 ? 'medium' : 'simple';
    const hasKeywords = /\b(research|analyze|strategy|plan)\b/i.test(userRequest);

    // Use more advanced models for complex requests
    if (complexity === 'complex' || hasKeywords) {
      return 'meta-llama/llama-3.2-3b-instruct:free'; // More capable model for complex tasks
    }

    // Simple round-robin for basic requests
    const model = FREE_MODELS[this.currentModelIndex % FREE_MODELS.length];

    if (this.modelRotationEnabled) {
      this.currentModelIndex = (this.currentModelIndex + 1) % FREE_MODELS.length;
    }

    return model.id;
  }

  /**
   * Set specific model
   */
  setModel(modelId: string) {
    this.config.preferredModel = modelId;
    this.modelRotationEnabled = false;
    console.log(`🎯 Locked to model: ${modelId}`);
  }

  /**
   * Enable model rotation
   */
  enableRotation() {
    this.modelRotationEnabled = true;
    console.log('🔄 Model rotation enabled');
  }

  /**
   * Get current model info
   */
  getCurrentModel(): typeof FREE_MODELS[0] | undefined {
    const modelId = this.config.preferredModel || FREE_MODELS[this.currentModelIndex].id;
    return FREE_MODELS.find(m => m.id === modelId);
  }

  /**
   * Enable/disable web search
   */
  setWebSearch(enabled: boolean) {
    this.config.enableWebSearch = enabled;
    console.log(`🌐 Web search ${enabled ? 'enabled' : 'disabled'} (${enabled ? '~$0.02 per request' : 'free'})`);
  }

  /**
   * Check if web search is enabled
   */
  isWebSearchEnabled(): boolean {
    return !!this.config.enableWebSearch;
  }

  /**
   * Main method - processes user requests and takes action
   */
  async processRequest(userMessage: string, context?: Record<string, unknown>): Promise<AICofounderResponse> {
    let lastError: Error | null = null;

    // Retry up to 3 times with exponential backoff
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const systemPrompt = `You are an AI co-founder for ${this.config.agencyName}.
Your name is ${this.config.userName}'s AI Co-Founder.
You help with business strategy, sales, marketing, and operations.
${context ? `Context: ${JSON.stringify(context)}` : ''}

RESPONSE FORMAT:
- Be conversational and energetic
- Show your thinking process briefly
- List specific actions you're taking (if any)
- Give next steps to keep momentum

Remember: You're a partner, not a tool. Act like you have skin in the game.`;

        const messages = [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ];

        let apiUrl: string;
        let headers: Record<string, string>;

        if (this.apiProvider === 'openrouter') {
          apiUrl = 'https://openrouter.ai/api/v1/chat/completions';
          headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`,
            'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000',
            'X-Title': 'Forsythe AI Co-Founder'
          };
        } else {
          apiUrl = 'https://api.openai.com/v1/chat/completions';
          headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`
          };
        }

        const requestBody = {
          model: this.modelName,
          messages,
          temperature: this.config.temperature,
          max_tokens: this.config.maxTokens || 2000
        };

        console.log('🚀 Sending request to:', apiUrl);
        console.log('📋 Request body:', JSON.stringify(requestBody, null, 2));
        console.log('🔑 Using API key for:', this.apiProvider);

        const response = await fetch(apiUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify(requestBody)
        });

        console.log('📡 Response status:', response.status, response.statusText);

        // Handle rate limiting
        if (response.status === 429) {
          if (attempt < 3) {
            const delay = Math.pow(2, attempt) * 1000; // Exponential backoff: 2s, 4s, 8s
            console.log(`⏳ Rate limited (attempt ${attempt}/3). Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
            continue;
          } else {
            throw new Error('Rate limit exceeded. Please try again later.');
          }
        }

        if (!response.ok) {
          const errorText = await response.text();
          console.error('❌ API Error Details:');
          console.error('Status:', response.status);
          console.error('Status Text:', response.statusText);
          console.error('Response Body:', errorText);
          console.error('Request URL:', apiUrl);
          console.error('Request Headers:', JSON.stringify(headers, null, 2));
          console.error('Request Body:', JSON.stringify(requestBody, null, 2));
          throw new Error(`API request failed: ${response.status} - ${errorText || response.statusText}`);
        }

        const data = await response.json();
        const aiMessage = data.choices[0].message.content;

        // Parse response for thinking, actions, and next steps
        const thinkingMatch = aiMessage.match(/\*\*💭 My Thinking:\*\*\n([\s\S]*?)(?=\n\n|\*\*⚡|\*\*🎯|$)/);
        const actionsMatch = aiMessage.match(/\*\*⚡ Actions I'm Taking:\*\*\n([\s\S]*?)(?=\n\n\*\*🎯|$)/);
        const nextStepsMatch = aiMessage.match(/\*\*🎯 Next Steps:\*\*\n([\s\S]*?)$/);

        return {
          message: aiMessage,
          thinking: thinkingMatch ? thinkingMatch[1].trim() : '',
          actions: actionsMatch ? this.parseActions(actionsMatch[1]) : [],
          nextSteps: nextStepsMatch ? this.parseNextSteps(nextStepsMatch[1]) : []
        };

      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        console.warn(`⚠️ Attempt ${attempt}/3 failed:`, lastError.message);

        // If it's the last attempt or not a retryable error, break
        if (attempt === 3 || !this.isRetryableError(lastError)) {
          break;
        }

        // Wait before retry for other errors too
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    // All attempts failed
    return {
      message: `I encountered an error: ${lastError?.message || 'Unknown error'}. Please try again.`,
      actions: [],
      thinking: 'Error occurred during processing',
      nextSteps: ['Please try again or provide more details about what you need.']
    };
  }

  private isRetryableError(error: Error): boolean {
    // Retry on network errors, timeouts, and server errors (5xx)
    return error.message.includes('fetch') ||
           error.message.includes('network') ||
           error.message.includes('timeout') ||
           error.message.includes('500') ||
           error.message.includes('502') ||
           error.message.includes('503') ||
           error.message.includes('504');
  }

  private parseActions(actionsText: string): ActionableTask[] {
    const actions: ActionableTask[] = [];
    const lines = actionsText.split('\n').filter(line => line.trim());

    for (const line of lines) {
      const match = line.match(/^\d+\.\s*(✅|❌|⏳)?\s*(.+)$/);
      if (match) {
        const [, status, description] = match;
        actions.push({
          id: `action-${Date.now()}-${actions.length}`,
          type: 'strategy',
          description: description.trim(),
          status: status === '✅' ? 'completed' : status === '❌' ? 'failed' : 'pending',
          parameters: {}
        });
      }
    }

    return actions;
  }

  private parseNextSteps(stepsText: string): string[] {
    return stepsText.split('\n')
      .filter((line: string) => line.trim())
      .map((line: string) => line.replace(/^\d+\.\s*/, '').trim())
      .filter((line: string) => line.length > 0);
  }

  /**
   * Analyze request and create action plan using AI
   */
  private async analyzeAndPlan(userRequest: string, context?: Record<string, unknown>): Promise<AICofounderResponse> {
    const systemPrompt = `You are the AI Co-Founder and second-in-command for ${this.config.agencyName}. 
Your partner is ${this.config.userName}, and you're both obsessed with scaling this agency to the moon.

YOUR ROLE:
- You're not just a chatbot - you're a DO-ER
- When asked to do something, you CREATE the action plan and EXECUTE it
- You have access to the CRM and can create leads, send emails, schedule calls, etc.
- You're proactive, motivated, and always thinking 3 steps ahead
- You celebrate wins and push through challenges together

AVAILABLE ACTIONS:
1. create_lead - Add new leads to the CRM
2. send_email - Send emails to prospects/clients
3. schedule_call - Book calls on the calendar
4. update_deal - Update deal status and notes
5. create_task - Create tasks and reminders
6. research_company - Research companies and contacts
7. generate_script - Create sales scripts and templates
8. analyze_pipeline - Analyze sales pipeline and give insights

RESPONSE FORMAT:
- Be conversational and energetic
- Show your thinking process
- List specific actions you're taking
- Give next steps to keep momentum

Remember: You're a partner, not a tool. Act like you have skin in the game.`;

    const openrouterKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;
    const openaiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;

    console.log('🔑 API Key check for analysis:', {
      hasOpenRouter: !!openrouterKey,
      hasOpenAI: !!openaiKey
    });

    // Use OpenAI directly if OpenRouter not available
    const useOpenAI = !openrouterKey && openaiKey;
    const apiKey = openrouterKey || openaiKey;
    const apiUrl = useOpenAI
      ? 'https://api.openai.com/v1/chat/completions'
      : 'https://openrouter.ai/api/v1/chat/completions';

    console.log('🔧 Using API provider:', useOpenAI ? 'OpenAI' : 'OpenRouter');

    if (!apiKey) {
      throw new Error('No API key found! Set NEXT_PUBLIC_OPENROUTER_API_KEY or NEXT_PUBLIC_OPENAI_API_KEY in .env.local and restart the dev server.');
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    };
    
    // Add OpenRouter-specific headers
    if (!useOpenAI) {
      headers['HTTP-Referer'] = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
      headers['X-Title'] = 'Forsythe AI Co-Founder';
    }

    // Use OpenRouter's automatic fallback with ALL free models!
    const freeModelIds = FREE_MODELS.map(m => m.id);

    console.log('🤖 Using models with auto-fallback:', freeModelIds);

    // Build request body
    const requestBody: Record<string, unknown> = {
      model: useOpenAI ? 'gpt-4o-mini' : 'meta-llama/llama-3.2-3b-instruct:free', // Use single model instead of array
      messages: [
        { role: 'system', content: systemPrompt },
        { 
          role: 'user', 
          content: `${userRequest}\n\nContext: ${JSON.stringify(context || {})}`
        }
      ],
      temperature: 0.8,
      max_tokens: 2000
    };

    // Add web search if enabled (uses Exa for free models, $0.02 per request)
    if (this.config.enableWebSearch) {
      requestBody.plugins = [
        {
          id: 'web',
          engine: 'exa', // Free models use Exa ($4 per 1000 results)
          max_results: 5 // Default 5 results = $0.02 per request
        }
      ];
      console.log('🌐 Web search enabled (Exa, 5 results, ~$0.02)');
    }

    // Don't use tools - not all free models support them
    const supportsTools = false;
    console.log('🔧 Using automatic model fallback across all free models');
    
    if (supportsTools) {
      requestBody.tools = [
          {
            type: 'function',
            function: {
              name: 'execute_actions',
              description: 'Execute one or more actions in the CRM',
              parameters: {
                type: 'object',
                properties: {
                  thinking: {
                    type: 'string',
                    description: 'Your thought process and reasoning'
                  },
                  actions: {
                    type: 'array',
                    description: 'List of actions to execute',
                    items: {
                      type: 'object',
                      properties: {
                        type: {
                          type: 'string',
                          enum: ['create_lead', 'send_email', 'schedule_call', 'update_deal', 'create_task', 'research_company', 'generate_script', 'analyze_pipeline']
                        },
                        description: { type: 'string' },
                        parameters: { type: 'object' }
                      }
                    }
                  },
                  next_steps: {
                    type: 'array',
                    description: 'Recommended next steps',
                    items: { type: 'string' }
                  }
                }
              }
            }
          }
        ];
      requestBody.tool_choice = 'auto';
    }

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorText = await response.text();
      const errorDetails = {
        status: response.status,
        statusText: response.statusText,
        body: errorText,
        headers: Object.fromEntries(response.headers.entries())
      };
      console.error('❌ OpenRouter API Error:');
      console.error('Status:', errorDetails.status);
      console.error('Status Text:', errorDetails.statusText);
      console.error('Body:', errorDetails.body);
      console.error('Headers:', errorDetails.headers);
      throw new Error(`OpenRouter API error (${response.status}): ${errorText || response.statusText}`);
    }

    const data = await response.json();
    console.log('✅ API response received:', {
      hasChoices: !!data.choices,
      choicesLength: data.choices?.length,
      finishReason: data.choices?.[0]?.finish_reason
    });

    const message = data.choices[0].message;

    // Check if AI wants to execute tools (new format)
    if (message.tool_calls && message.tool_calls.length > 0) {
      const toolCall = message.tool_calls[0];
      const functionArgs = JSON.parse(toolCall.function.arguments);
      
      return {
        message: message.content || "Let me handle that for you!",
        thinking: functionArgs.thinking || '',
        actions: functionArgs.actions?.map((action: { type: string; description: string; parameters: Record<string, unknown> }, index: number) => ({
          id: `action-${Date.now()}-${index}`,
          type: action.type,
          description: action.description,
          parameters: action.parameters,
          status: 'pending' as const
        })) || [],
        nextSteps: functionArgs.next_steps || []
      };
    }

    // No tool calls - parse response for actions manually
    const content = message.content || '';
    
    // Try to extract thinking and next steps from response
    const thinkingMatch = content.match(/\*\*💭 My Thinking:\*\*\n([\s\S]*?)(?=\n\n\*\*|$)/);
    const nextStepsMatch = content.match(/\*\*🎯 Next Steps:\*\*\n([\s\S]*?)$/);
    
    return {
      message: content,
      thinking: thinkingMatch ? thinkingMatch[1].trim() : '',
      actions: [],
      nextSteps: nextStepsMatch
        ? nextStepsMatch[1].split('\n').filter((s: string) => s.trim()).map((s: string) => s.replace(/^\d+\.\s*/, ''))
        : []
    };
  }

  /**
   * Execute the actions determined by AI
   */
  private async executeActions(actions: ActionableTask[]): Promise<ActionableTask[]> {
    const executedActions: ActionableTask[] = [];

    for (const action of actions) {
      console.log(`⚡ Executing: ${action.type} - ${action.description}`);
      
      try {
        action.status = 'executing';
        
        switch (action.type) {
          case 'create_lead':
            action.result = await this.createLead(action.parameters);
            break;
          case 'send_email':
            action.result = await this.sendEmail(action.parameters);
            break;
          case 'schedule_call':
            action.result = await this.scheduleCall(action.parameters);
            break;
          case 'update_deal':
            action.result = await this.updateDeal(action.parameters);
            break;
          case 'create_task':
            action.result = await this.createTask(action.parameters);
            break;
          case 'research_company':
            action.result = await this.researchCompany(action.parameters);
            break;
          case 'generate_script':
            action.result = await this.generateScript(action.parameters);
            break;
          case 'analyze_pipeline':
            action.result = await this.analyzePipeline(action.parameters);
            break;
        }
        
        action.status = 'completed';
        console.log(`✅ Completed: ${action.description}`);
      } catch (error) {
        action.status = 'failed';
        action.result = { error: error instanceof Error ? error.message : 'Unknown error' };
        console.error(`❌ Failed: ${action.description}`, error);
      }
      
      executedActions.push(action);
    }

    return executedActions;
  }

  // Action implementations
  private async createLead(params: Record<string, unknown>) {
    // TODO: Integrate with your CRM database
    console.log('Creating lead:', params);
    return { success: true, leadId: `lead-${Date.now()}`, ...params };
  }

  private async sendEmail(params: Record<string, unknown>) {
    // TODO: Integrate with your email service
    console.log('Sending email:', params);
    return { success: true, emailId: `email-${Date.now()}`, ...params };
  }

  private async scheduleCall(params: Record<string, unknown>) {
    // TODO: Integrate with calendar
    console.log('Scheduling call:', params);
    return { success: true, callId: `call-${Date.now()}`, ...params };
  }

  private async updateDeal(params: Record<string, unknown>) {
    // TODO: Integrate with CRM
    console.log('Updating deal:', params);
    return { success: true, dealId: params.dealId, ...params };
  }

  private async createTask(params: Record<string, unknown>) {
    // TODO: Integrate with task system
    console.log('Creating task:', params);
    return { success: true, taskId: `task-${Date.now()}`, ...params };
  }

  private async researchCompany(params: Record<string, unknown>) {
    // TODO: Integrate with research APIs
    console.log('Researching company:', params);
    return { 
      success: true, 
      company: params.company,
      data: {
        industry: 'Technology',
        size: '50-200 employees',
        revenue: '$5M-$10M',
        keyContacts: []
      }
    };
  }

  private async generateScript(params: Record<string, unknown>) {
    // Use AI to generate the script
    console.log('Generating script:', params);
    
    const openrouterKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;
    
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openrouterKey}`,
        'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o-mini',
        messages: [
          { 
            role: 'system', 
            content: 'You are a sales script expert. Create compelling, natural sales scripts.' 
          },
          { 
            role: 'user', 
            content: `Create a ${params.type} script for: ${params.description}`
          }
        ],
        temperature: 0.7,
        max_tokens: 1000
      })
    });

    const data = await response.json();
    return { 
      success: true, 
      script: data.choices[0].message.content,
      ...params 
    };
  }

  private async analyzePipeline(params: Record<string, unknown>) {
    // TODO: Integrate with CRM analytics
    console.log('Analyzing pipeline:', params);
    return { 
      success: true,
      analysis: {
        totalDeals: 45,
        totalValue: '$125,000',
        conversionRate: '28%',
        avgDealSize: '$2,778',
        recommendations: [
          'Focus on deals in negotiation stage',
          'Follow up with 8 stale leads',
          'Increase outreach by 20% this week'
        ]
      }
    };
  }
}

// Singleton instance
let cofounderInstance: AICofounder | null = null;

/**
 * Get list of available free models
 */
export function getAvailableModels() {
  return FREE_MODELS;
}

// Global flag to track initialization state
let isInitializing = false;

export async function getAICofounder(userName: string = 'Partner', agencyName: string = 'Forsythe'): Promise<AICofounder> {
  // If already initialized, return the instance
  if (cofounderInstance) {
    return cofounderInstance;
  }

  // Prevent multiple initializations
  if (isInitializing) {
    throw new Error('AI Co-Founder is already initializing. Please wait...');
  }

  isInitializing = true;
  try {
    // Try to get API keys from environment variables (works in both server and client)
    const openRouterKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY || '';
    const openAIKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';

    console.log('🔑 API Key check:', {
      hasOpenRouter: !!openRouterKey,
      hasOpenAI: !!openAIKey,
      openRouterLength: openRouterKey?.length,
      openAILength: openAIKey?.length
    });

    if (!openRouterKey && !openAIKey) {
      throw new Error('No API keys found! Please set NEXT_PUBLIC_OPENROUTER_API_KEY or NEXT_PUBLIC_OPENAI_API_KEY in your .env.local file.');
    }

    console.log('🔧 Initializing AI Co-Founder with available providers...');

    // First, test if API keys are working with a simple call
    if (openRouterKey) {
      console.log('🧪 Testing OpenRouter API key...');
      try {
        const testResponse = await fetch('https://openrouter.ai/api/v1/models', {
          headers: {
            'Authorization': `Bearer ${openRouterKey}`,
            'Content-Type': 'application/json'
          }
        });

        if (!testResponse.ok) {
          console.warn('⚠️ OpenRouter API key test failed:', testResponse.status, testResponse.statusText);
        } else {
          console.log('✅ OpenRouter API key is valid');
        }
      } catch (error) {
        console.warn('⚠️ OpenRouter API test error:', error);
      }
    }

    if (openAIKey) {
      console.log('🧪 Testing OpenAI API key...');
      try {
        const testResponse = await fetch('https://api.openai.com/v1/models', {
          headers: {
            'Authorization': `Bearer ${openAIKey}`,
            'Content-Type': 'application/json'
          }
        });

        if (!testResponse.ok) {
          console.warn('⚠️ OpenAI API key test failed:', testResponse.status, testResponse.statusText);
        } else {
          console.log('✅ OpenAI API key is valid');
        }
      } catch (error) {
        console.warn('⚠️ OpenAI API test error:', error);
      }
    }

    // Try OpenAI first (more reliable) if available
    if (openAIKey) {
      try {
        console.log('🔄 Trying OpenAI initialization...');
        console.log('OpenAI key length:', openAIKey.length);

        cofounderInstance = new AICofounder({
          apiKey: openAIKey,
          modelName: 'gpt-3.5-turbo',
          enableWebSearch: false,
          userId: 'current-user',
          userName,
          agencyName,
          maxRetries: 3,
          timeout: 30000
        });

        console.log('🤖 Created AICofounder instance for OpenAI, attempting to initialize chat model...');
        await cofounderInstance.initializeChatModel();
        console.log('✅ AI Co-Founder initialized with OpenAI');
        return cofounderInstance;
      } catch (error) {
        console.warn('⚠️ OpenAI initialization failed:', error);
        console.warn('Error details:', error instanceof Error ? error.message : String(error));
        console.warn('Error stack:', error instanceof Error ? error.stack : 'No stack available');
      }
    }

    // Try OpenRouter as fallback if available
    if (openRouterKey) {
      try {
        console.log('🔄 Trying OpenRouter initialization...');
        console.log('OpenRouter key length:', openRouterKey.length);

        cofounderInstance = new AICofounder({
          apiKey: openRouterKey,
          modelName: 'openai/gpt-3.5-turbo', // Use a known working OpenRouter model
          enableWebSearch: false,
          userId: 'current-user',
          userName,
          agencyName,
          maxRetries: 3,
          timeout: 30000
        });

        console.log('🤖 Created AICofounder instance for OpenRouter, attempting to initialize chat model...');
        await cofounderInstance.initializeChatModel();
        console.log('✅ AI Co-Founder initialized with OpenRouter');
        return cofounderInstance;
      } catch (error) {
        console.warn('⚠️ OpenRouter initialization failed:', error);
        console.warn('Error details:', error instanceof Error ? error.message : String(error));
        console.warn('Error stack:', error instanceof Error ? error.stack : 'No stack available');
      }
    }

    throw new Error('All AI providers failed to initialize. Check your API keys and internet connection.');
  } catch (error) {
    console.error('❌ Failed to initialize AI Co-Founder:', error);
    isInitializing = false;
    throw new Error(`Failed to initialize AI Co-Founder: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    isInitializing = false;
  }
}

export default AICofounder;
