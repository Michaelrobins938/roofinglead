/**
 * CrewAI Client
 * Connects to the Python CrewAI service
 */

export interface CrewRunRequest {
  crew_type: string;
  inputs: Record<string, any>;
}

export interface CrewRunResponse {
  success: boolean;
  result?: string;
  error?: string;
}

export interface CrewInfo {
  id: string;
  name: string;
  description: string;
  inputs: string[];
}

export class CrewAIClient {
  private baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || process.env.NEXT_PUBLIC_CREWAI_AGENT_URL || 'http://localhost:8001';
  }

  /**
   * Check if the CrewAI service is available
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
      console.error('CrewAI service not available:', error);
      return false;
    }
  }

  /**
   * List all available crews
   */
  async listCrews(): Promise<CrewInfo[]> {
    try {
      const response = await fetch(`${this.baseUrl}/crews`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      return data.crews || [];
    } catch (error) {
      console.error('Error listing crews:', error);
      return [];
    }
  }

  /**
   * Get information about a specific crew
   */
  async getCrewInfo(crewId: string): Promise<CrewInfo | null> {
    try {
      const response = await fetch(`${this.baseUrl}/crews/${crewId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting crew info:', error);
      return null;
    }
  }

  /**
   * Run a crew with the specified inputs
   */
  async runCrew(request: CrewRunRequest): Promise<CrewRunResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/crews/run`, {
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
      console.error('Error running crew:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const crewAIClient = new CrewAIClient();

