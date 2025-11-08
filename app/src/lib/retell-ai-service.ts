/**
 * Retell AI Voice Agent Service
 * Handles AI voice calls, agent management, and call automation
 */

import { PrismaClient } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();

export interface RetellCallRequest {
  phoneNumber: string;
  agentId: string;
  metadata?: Record<string, any>;
  webhookUrl?: string;
}

export interface RetellCallResponse {
  callId: string;
  status: string;
  recordingUrl?: string;
  transcript?: string;
}

export interface RetellAgent {
  id: string;
  name: string;
  voice: string;
  phone: string;
  systemPrompt: string;
  transferNumber?: string;
}

export class RetellAIService {
  private apiKey: string;
  private baseUrl: string = 'https://api.retellai.com/v2';

  constructor() {
    this.apiKey = process.env.RETELL_API_KEY || '';
    if (!this.apiKey) {
      throw new Error('RETELL_API_KEY environment variable is required');
    }
  }

  /**
   * Create a new AI voice call
   */
  async createCall(request: RetellCallRequest): Promise<RetellCallResponse> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/create-phone-call`,
        {
          from_number: process.env.RETELL_PHONE_NUMBER,
          to_number: request.phoneNumber,
          agent_id: request.agentId,
          metadata: request.metadata,
          webhook_url: request.webhookUrl || `${process.env.NEXT_PUBLIC_APP_URL}/api/retell/webhook`,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        callId: response.data.call_id,
        status: response.data.status,
        recordingUrl: response.data.recording_url,
        transcript: response.data.transcript,
      };
    } catch (error) {
      console.error('Error creating Retell call:', error);
      throw new Error(`Failed to create call: ${error}`);
    }
  }

  /**
   * Get call details and status
   */
  async getCallStatus(callId: string): Promise<any> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/get-call/${callId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error('Error getting call status:', error);
      throw new Error(`Failed to get call status: ${error}`);
    }
  }

  /**
   * List all available agents
   */
  async listAgents(): Promise<RetellAgent[]> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/list-agents`,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
          },
        }
      );

      return response.data.agents || [];
    } catch (error) {
      console.error('Error listing agents:', error);
      throw new Error(`Failed to list agents: ${error}`);
    }
  }

  /**
   * Create or update a Retell agent
   */
  async createAgent(agent: Partial<RetellAgent>): Promise<RetellAgent> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/create-agent`,
        {
          name: agent.name,
          voice: agent.voice,
          phone: agent.phone,
          system_prompt: agent.systemPrompt,
          transfer_number: agent.transferNumber,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error('Error creating agent:', error);
      throw new Error(`Failed to create agent: ${error}`);
    }
  }

  /**
   * Sync Retell agents with local database
   */
  async syncAgents(): Promise<void> {
    try {
      const retellAgents = await this.listAgents();
      
      for (const agent of retellAgents) {
        await prisma.retellAgent.upsert({
          where: { retellId: agent.id },
          update: {
            name: agent.name,
            voice: agent.voice,
            phone: agent.phone,
            agentType: this.determineAgentType(agent.name),
            isDefaultOutbound: agent.name.includes('Forsythe Outbound'),
          },
          create: {
            retellId: agent.id,
            name: agent.name,
            voice: agent.voice,
            phone: agent.phone,
            agentType: this.determineAgentType(agent.name),
            isDefaultOutbound: agent.name.includes('Forsythe Outbound'),
          },
        });
      }

      console.log(`Synced ${retellAgents.length} Retell agents`);
    } catch (error) {
      console.error('Error syncing agents:', error);
      throw error;
    }
  }

  /**
   * Determine agent type based on name
   */
  private determineAgentType(name: string): string {
    if (name.includes('Forsythe Outbound')) return 'FORSYTHE_OUTBOUND';
    if (name.includes('Forsythe Follow-Up')) return 'FORSYTHE_FOLLOWUP';
    return 'CUSTOM';
  }

  /**
   * Create Forsythe Outbound agent
   */
  async createForsytheOutboundAgent(): Promise<RetellAgent> {
    const systemPrompt = `You are Ethan, a professional AI voice agent for Forsythe AI Agency. Your role is to make initial contact with potential clients and qualify them for a 15-minute demo.

Key responsibilities:
1. Introduce yourself as Ethan from Forsythe AI Agency
2. Explain that you're calling about AI solutions for their business
3. Qualify the lead by asking about their current challenges
4. If interested, book a 15-minute Zoom demo
5. Be professional, friendly, and concise

Script outline:
- "Hi, this is Ethan from Forsythe AI Agency. I'm calling about AI solutions that could help [company name] save time and increase revenue."
- Ask about current challenges with lead management or customer service
- If interested: "Great! I'd love to show you a quick 15-minute demo of our AI solutions. When would be a good time this week?"
- Book the demo and confirm details

Keep calls under 3 minutes. If they're not interested, thank them and end the call professionally.`;

    return await this.createAgent({
      name: 'Forsythe Outbound - Ethan',
      voice: 'ethan',
      phone: process.env.RETELL_PHONE_NUMBER,
      systemPrompt,
    });
  }

  /**
   * Create Forsythe Follow-Up agent
   */
  async createForsytheFollowUpAgent(): Promise<RetellAgent> {
    const systemPrompt = `You are Julia, a professional AI voice agent for Forsythe AI Agency. Your role is to follow up with leads who didn't respond to initial outreach and re-engage them.

Key responsibilities:
1. Introduce yourself as Julia from Forsythe AI Agency
2. Reference previous contact attempts
3. Offer a different angle or value proposition
4. Try to book a 15-minute demo
5. Be persistent but respectful

Script outline:
- "Hi, this is Julia from Forsythe AI Agency. I'm following up on our previous outreach about AI solutions for [company name]."
- "I wanted to reach out because we've helped similar businesses in [their industry] save significant time and increase revenue."
- "Would you be open to a quick 15-minute demo to see how this could work for your business?"
- If interested, book the demo
- If not interested, ask if there's a better time to call

Keep calls under 3 minutes. Be persistent but never pushy.`;

    return await this.createAgent({
      name: 'Forsythe Follow-Up - Julia',
      voice: 'julia',
      phone: process.env.RETELL_PHONE_NUMBER,
      systemPrompt,
    });
  }

  /**
   * Initialize default Forsythe agents
   */
  async initializeForsytheAgents(): Promise<void> {
    try {
      // Check if agents already exist
      const existingAgents = await prisma.retellAgent.findMany({
        where: {
          OR: [
            { name: { contains: 'Forsythe Outbound' } },
            { name: { contains: 'Forsythe Follow-Up' } },
          ],
        },
      });

      if (existingAgents.length === 0) {
        console.log('Creating default Forsythe agents...');
        await this.createForsytheOutboundAgent();
        await this.createForsytheFollowUpAgent();
        console.log('Default agents created successfully');
      } else {
        console.log('Default agents already exist');
      }
    } catch (error) {
      console.error('Error initializing agents:', error);
      throw error;
    }
  }
}

export const retellAIService = new RetellAIService();

