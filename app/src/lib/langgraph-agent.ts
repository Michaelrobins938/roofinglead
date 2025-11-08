/**
 * LangGraph ReAct Agent Client
 * Connects to the Python LangGraph agent service
 */

export interface LangGraphAgentRequest {
  query: string;
  model_name?: string;
  temperature?: number;
  max_steps?: number;
  conversation_history?: Array<{ role: string; content: string }>;
}

export interface LangGraphAgentResponse {
  success: boolean;
  response: string;
  messages?: Array<{ role: string; content: string }>;
  steps_taken?: number;
  error?: string;
}

export interface AgentTool {
  name: string;
  description: string;
  args_schema: Record<string, any>;
}

export class LangGraphAgentClient {
  private baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || process.env.NEXT_PUBLIC_LANGGRAPH_AGENT_URL || 'http://localhost:8000';
  }

  /**
   * Check if the agent service is available
   */
  async isAvailable(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();
      return data.status === 'healthy';
    } catch (error) {
      console.error('LangGraph agent service not available:', error);
      return false;
    }
  }

  /**
   * Run the ReAct agent with a query
   */
  async runAgent(request: LangGraphAgentRequest): Promise<LangGraphAgentResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/agent/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || `HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error running LangGraph agent:', error);
      throw error;
    }
  }

  /**
   * List all available tools
   */
  async listTools(): Promise<AgentTool[]> {
    try {
      const response = await fetch(`${this.baseUrl}/agent/tools`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      return data.tools || [];
    } catch (error) {
      console.error('Error listing tools:', error);
      return [];
    }
  }

  /**
   * Get graph visualization (Mermaid diagram)
   */
  async getGraphVisualization(): Promise<string | null> {
    try {
      const response = await fetch(`${this.baseUrl}/agent/graph`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      return data.mermaid || null;
    } catch (error) {
      console.error('Error getting graph visualization:', error);
      return null;
    }
  }
}

// Export singleton instance
export const langGraphAgentClient = new LangGraphAgentClient();

