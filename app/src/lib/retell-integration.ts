import { PrismaClient } from '@prisma/client';

// Retell AI API configuration
const RETELL_API_KEY = process.env.RETELL_API_KEY;
const RETELL_BASE_URL = process.env.RETELL_BASE_URL || 'https://api.retellai.com';

export interface RetellAgent {
  id: string;
  name: string;
  voice: string;
  language: string;
  model: string;
  systemPrompt: string;
  greetingMessage: string;
  transferPhoneNumbers: string[];
  metadata?: Record<string, any>;
}

export interface RetellCall {
  id: string;
  agentId: string;
  status: 'queued' | 'ringing' | 'in_progress' | 'ended' | 'failed';
  startTime?: string;
  endTime?: string;
  duration?: number;
  recordingUrl?: string;
  transcript?: string;
  metadata?: Record<string, any>;
}

export interface CreateCallRequest {
  agentId: string;
  customerPhoneNumber: string;
  customerName?: string;
  metadata?: Record<string, any>;
}

export class RetellIntegrationService {
  private apiKey: string;
  private baseUrl: string;
  private prisma: PrismaClient;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || RETELL_API_KEY || '';
    this.baseUrl = RETELL_BASE_URL;
    this.prisma = new PrismaClient();
  }

  /**
   * Make authenticated request to Retell AI API
   */
  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`Retell AI API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get all Retell agents
   */
  async getAgents(): Promise<RetellAgent[]> {
    const data = await this.makeRequest('/list-agents');
    return data.agents || [];
  }

  /**
   * Get specific agent by ID
   */
  async getAgent(agentId: string): Promise<RetellAgent> {
    const data = await this.makeRequest(`/get-agent/${agentId}`);
    return data.agent;
  }

  /**
   * Create a new Retell agent
   */
  async createAgent(agentData: Partial<RetellAgent>): Promise<RetellAgent> {
    const data = await this.makeRequest('/create-agent', {
      method: 'POST',
      body: JSON.stringify(agentData),
    });

    return data.agent;
  }

  /**
   * Update an existing Retell agent
   */
  async updateAgent(agentId: string, agentData: Partial<RetellAgent>): Promise<RetellAgent> {
    const data = await this.makeRequest(`/update-agent/${agentId}`, {
      method: 'PATCH',
      body: JSON.stringify(agentData),
    });

    return data.agent;
  }

  /**
   * Create a new call with Retell AI
   */
  async createCall(callData: CreateCallRequest): Promise<RetellCall> {
    const data = await this.makeRequest('/create-call', {
      method: 'POST',
      body: JSON.stringify(callData),
    });

    return data.call;
  }

  /**
   * Get call details
   */
  async getCall(callId: string): Promise<RetellCall> {
    const data = await this.makeRequest(`/get-call/${callId}`);
    return data.call;
  }

  /**
   * Get call recordings
   */
  async getCallRecordings(callId: string): Promise<Array<{ url: string; type: string }>> {
    const data = await this.makeRequest(`/get-call-recordings/${callId}`);
    return data.recordings || [];
  }

  /**
   * Get call transcript
   */
  async getCallTranscript(callId: string): Promise<string> {
    const data = await this.makeRequest(`/get-call-transcript/${callId}`);
    return data.transcript || '';
  }

  /**
   * Create a demo call for an account
   */
  async createDemoCall(
    accountId: string,
    customerPhoneNumber: string,
    customerName?: string,
    agentId?: string
  ): Promise<RetellCall> {
    // Get the account details
    const account = await this.prisma.account.findUnique({
      where: { id: accountId },
      include: { retellConfig: true },
    });

    if (!account) {
      throw new Error('Account not found');
    }

    // Use provided agent ID or get from account's retell config
    let retellAgentId = agentId;
    // If account has a preferred agent mapping elsewhere, it can be applied here.

    // If no agent ID, use default agent
    if (!retellAgentId) {
      const agents = await this.getAgents();
      const defaultAgent = agents.find(agent => agent.name === 'Default Demo Agent');
      retellAgentId = defaultAgent?.id || agents[0]?.id;
    }

    if (!retellAgentId) {
      throw new Error('No Retell agent available');
    }

    const callData: CreateCallRequest = {
      agentId: retellAgentId,
      customerPhoneNumber,
      customerName: customerName || account.name,
      metadata: {
        accountId,
        accountName: account.name,
        vertical: account.vertical,
        callType: 'demo',
        platform: 'forsythe',
      },
    };

    const call = await this.createCall(callData);

    // Log the call in our database
    await this.prisma.activity.create({
      data: {
        accountId,
        type: 'RETELL_CALL_INITIATED',
        meta: { customerPhoneNumber },
      },
    });

    return call;
  }

  /**
   * Handle Retell webhook events
   */
  async handleWebhook(eventType: string, data: any): Promise<void> {
    console.log(`Retell webhook received: ${eventType}`, data);

    switch (eventType) {
      case 'call_started':
        await this.handleCallStarted(data);
        break;
      case 'call_ended':
        await this.handleCallEnded(data);
        break;
      case 'call_analyzed':
        await this.handleCallAnalyzed(data);
        break;
      default:
        console.log(`Unhandled Retell webhook event: ${eventType}`);
    }
  }

  private async handleCallStarted(data: any): Promise<void> {
    const { call } = data;
    
    await this.prisma.activity.create({
      data: {
        accountId: call.metadata?.accountId,
        type: 'RETELL_CALL_STARTED',
        meta: { callId: call.id },
      },
    });
  }

  private async handleCallEnded(data: any): Promise<void> {
    const { call } = data;
    
    await this.prisma.activity.create({
      data: {
        accountId: call.metadata?.accountId,
        type: 'RETELL_CALL_ENDED',
        meta: { callId: call.id, duration: call.duration },
      },
    });
  }

  private async handleCallAnalyzed(data: any): Promise<void> {
    const { call, analysis } = data;
    
    await this.prisma.activity.create({
      data: {
        accountId: call.metadata?.accountId,
        type: 'RETELL_CALL_ANALYZED',
        meta: { callId: call.id, sentiment: analysis.sentiment },
      },
    });
  }

  /**
   * Sync Retell agents with our database
   */
  async syncAgentsWithDatabase(): Promise<void> {
    try {
      const retellAgents = await this.getAgents();
      
      for (const retellAgent of retellAgents) {
        await this.prisma.retellAgent.upsert({
          where: { retellId: retellAgent.id },
          update: {
            name: retellAgent.name,
            agentType: 'retell',
            voice: retellAgent.voice,
            phone: retellAgent.transferPhoneNumbers[0],
            editedAt: new Date(),
          },
          create: {
            name: retellAgent.name,
            retellId: retellAgent.id,
            agentType: 'retell',
            voice: retellAgent.voice,
            phone: retellAgent.transferPhoneNumbers[0],
            editedAt: new Date(),
          },
        });
      }
      
      console.log(`Synced ${retellAgents.length} Retell agents with database`);
    } catch (error) {
      console.error('Error syncing Retell agents:', error);
      throw error;
    }
  }
}

export default RetellIntegrationService;

