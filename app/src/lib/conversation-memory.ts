// Conversation Memory Service for Enhanced AI Advisor
// Provides intelligent context awareness and conversation persistence

export interface ConversationContext {
  userId?: string;
  accountId?: string;
  sessionId: string;
  startTime: Date;
  lastActivity: Date;
  messageCount: number;
  topics: string[];
  entities: ExtractedEntity[];
  sentiment: ConversationSentiment;
  preferences: UserPreferences;
  goals: ConversationGoal[];
}

export interface ExtractedEntity {
  type: 'company' | 'person' | 'industry' | 'location' | 'product' | 'competitor' | 'metric';
  value: string;
  confidence: number;
  context: string;
  mentions: number;
}

export interface ConversationSentiment {
  overall: 'positive' | 'neutral' | 'negative';
  confidence: number;
  emotions: {
    frustration?: number;
    satisfaction?: number;
    confusion?: number;
    excitement?: number;
  };
}

export interface UserPreferences {
  preferredModel: string;
  communicationStyle: 'formal' | 'casual' | 'technical' | 'friendly';
  responseLength: 'concise' | 'detailed' | 'comprehensive';
  voiceEnabled: boolean;
  language: string;
  topicsOfInterest: string[];
  avoidTopics: string[];
}

export interface ConversationGoal {
  id: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  status: 'active' | 'completed' | 'paused';
  progress: number;
  createdAt: Date;
}

export interface MemorySearchResult {
  context: ConversationContext;
  relevanceScore: number;
  matchingMessages: Array<{
    content: string;
    timestamp: Date;
    type: 'user' | 'assistant';
  }>;
}

export interface ConversationInsight {
  type: 'pattern' | 'preference' | 'goal' | 'recommendation';
  title: string;
  description: string;
  confidence: number;
  actionable: boolean;
  suggestion?: string;
}

class ConversationMemoryService {
  private contexts: Map<string, ConversationContext> = new Map();
  private messageHistory: Map<string, Array<{
    content: string;
    timestamp: Date;
    type: 'user' | 'assistant';
    model?: string;
    metadata?: Record<string, unknown>;
  }>> = new Map();
  private insights: Map<string, ConversationInsight[]> = new Map();

  constructor() {
    this.initializeFromStorage();
  }

  // Initialize or get conversation context
  getOrCreateContext(sessionId: string, userId?: string, accountId?: string): ConversationContext {
    let context = this.contexts.get(sessionId);
    
    if (!context) {
      context = {
        userId,
        accountId,
        sessionId,
        startTime: new Date(),
        lastActivity: new Date(),
        messageCount: 0,
        topics: [],
        entities: [],
        sentiment: {
          overall: 'neutral',
          confidence: 0.5,
          emotions: {}
        },
        preferences: this.getDefaultPreferences(),
        goals: []
      };
      
      this.contexts.set(sessionId, context);
      this.messageHistory.set(sessionId, []);
    }
    
    return context;
  }

  // Add message to conversation and update context
  addMessage(
    sessionId: string, 
    message: {
      content: string;
      type: 'user' | 'assistant';
      model?: string;
      metadata?: Record<string, unknown>;
    }
  ): void {
    const context = this.getOrCreateContext(sessionId);
    const history = this.messageHistory.get(sessionId) || [];
    
    // Add message to history
    history.push({
      content: message.content,
      timestamp: new Date(),
      type: message.type,
      model: message.model,
      metadata: message.metadata
    });
    
    this.messageHistory.set(sessionId, history);
    
    // Update context
    context.lastActivity = new Date();
    context.messageCount++;
    
    // Extract entities and topics
    if (message.type === 'user') {
      const entities = this.extractEntities(message.content);
      this.updateEntities(context, entities);
      
      const topics = this.extractTopics(message.content);
      this.updateTopics(context, topics);
      
      // Update sentiment
      const sentiment = this.analyzeSentiment(message.content);
      this.updateSentiment(context, sentiment);
      
      // Update preferences based on interaction
      this.updatePreferences(context, message);
      
      // Generate insights
      this.generateInsights(sessionId, context, history);
    }
    
    // Save to storage
    this.saveToStorage();
  }

  // Extract entities from message content
  private extractEntities(content: string): ExtractedEntity[] {
    const entities: ExtractedEntity[] = [];
    
    // Company names (simple pattern matching)
    const companyPatterns = [
      /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+(?:Inc|Corp|LLC|Ltd|Company)\b/g,
      /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\b/g
    ];
    
    // Industries
    const industryKeywords = [
      'healthcare', 'construction', 'roofing', 'plumbing', 'hvac', 
      'electric', 'home services', 'automotive', 'medical', 'dental',
      'legal', 'finance', 'insurance', 'real estate', 'technology'
    ];
    
    // Locations
    const locationPattern = /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*),\s+[A-Z]{2}\b/g;
    
    // Metrics
    const metricPattern = /\$(\d+(?:,\d{3})*(?:\.\d+)?[kmb]?)|\b(\d+(?:,\d{3})*(?:\.\d+)?%)\b/gi;
    
    // Extract companies
    companyPatterns.forEach(pattern => {
      const matches = content.match(pattern);
      if (matches) {
        matches.forEach(match => {
          entities.push({
            type: 'company',
            value: match.trim(),
            confidence: 0.7,
            context: content.substring(Math.max(0, content.indexOf(match) - 50), content.indexOf(match) + match.length + 50),
            mentions: 1
          });
        });
      }
    });
    
    // Extract industries
    industryKeywords.forEach(industry => {
      if (content.toLowerCase().includes(industry)) {
        entities.push({
          type: 'industry',
          value: industry,
          confidence: 0.8,
          context: content,
          mentions: 1
        });
      }
    });
    
    // Extract locations
    const locationMatches = content.match(locationPattern);
    if (locationMatches) {
      locationMatches.forEach(match => {
        entities.push({
          type: 'location',
          value: match.trim(),
          confidence: 0.9,
          context: content,
          mentions: 1
        });
      });
    }
    
    // Extract metrics
    const metricMatches = content.match(metricPattern);
    if (metricMatches) {
      metricMatches.forEach(match => {
        entities.push({
          type: 'metric',
          value: match.trim(),
          confidence: 0.8,
          context: content,
          mentions: 1
        });
      });
    }
    
    return entities;
  }

  // Extract topics from message content
  private extractTopics(content: string): string[] {
    const topicKeywords = {
      'research': ['research', 'analyze', 'investigate', 'find', 'look up', 'search'],
      'strategy': ['strategy', 'plan', 'approach', 'method', 'tactic'],
      'pricing': ['price', 'cost', 'pricing', 'budget', 'investment', 'roi'],
      'automation': ['automate', 'automation', 'workflow', 'process', 'system'],
      'leads': ['leads', 'prospects', 'customers', 'clients', 'sales'],
      'competition': ['competitor', 'competition', 'market', 'industry'],
      'objections': ['objection', 'concern', 'hesitation', 'resistance'],
      'scripts': ['script', 'template', 'message', 'copy', 'words'],
      'followup': ['follow up', 'follow-up', 'nurture', 'sequence'],
      'conversion': ['convert', 'conversion', 'close', 'deal', 'sale']
    };
    
    const topics: string[] = [];
    const lowerContent = content.toLowerCase();
    
    Object.entries(topicKeywords).forEach(([topic, keywords]) => {
      if (keywords.some(keyword => lowerContent.includes(keyword))) {
        topics.push(topic);
      }
    });
    
    return topics;
  }

  // Analyze sentiment of message content
  private analyzeSentiment(content: string): ConversationSentiment {
    const positiveWords = ['great', 'excellent', 'amazing', 'perfect', 'love', 'fantastic', 'good', 'helpful', 'thanks'];
    const negativeWords = ['bad', 'terrible', 'awful', 'hate', 'frustrated', 'confused', 'difficult', 'problem', 'issue'];
    const excitementWords = ['excited', 'amazing', 'wow', 'incredible', 'fantastic'];
    const confusionWords = ['confused', 'unclear', 'difficult', 'complicated', 'hard'];
    
    const lowerContent = content.toLowerCase();
    
    let positiveScore = 0;
    let negativeScore = 0;
    let excitementScore = 0;
    let confusionScore = 0;
    
    positiveWords.forEach(word => {
      if (lowerContent.includes(word)) positiveScore++;
    });
    
    negativeWords.forEach(word => {
      if (lowerContent.includes(word)) negativeScore++;
    });
    
    excitementWords.forEach(word => {
      if (lowerContent.includes(word)) excitementScore++;
    });
    
    confusionWords.forEach(word => {
      if (lowerContent.includes(word)) confusionScore++;
    });
    
    const totalWords = content.split(/\s+/).length;
    const normalizedPositive = positiveScore / Math.max(totalWords, 1);
    const normalizedNegative = negativeScore / Math.max(totalWords, 1);
    
    let overall: 'positive' | 'neutral' | 'negative' = 'neutral';
    let confidence = 0.5;
    
    if (normalizedPositive > normalizedNegative + 0.05) {
      overall = 'positive';
      confidence = Math.min(0.9, 0.5 + normalizedPositive * 2);
    } else if (normalizedNegative > normalizedPositive + 0.05) {
      overall = 'negative';
      confidence = Math.min(0.9, 0.5 + normalizedNegative * 2);
    }
    
    return {
      overall,
      confidence,
      emotions: {
        excitement: excitementScore > 0 ? Math.min(0.9, 0.3 + excitementScore * 0.2) : undefined,
        confusion: confusionScore > 0 ? Math.min(0.9, 0.3 + confusionScore * 0.2) : undefined
      }
    };
  }

  // Update entities in context
  private updateEntities(context: ConversationContext, newEntities: ExtractedEntity[]): void {
    newEntities.forEach(newEntity => {
      const existingEntity = context.entities.find(e => 
        e.type === newEntity.type && 
        e.value.toLowerCase() === newEntity.value.toLowerCase()
      );
      
      if (existingEntity) {
        existingEntity.mentions++;
        existingEntity.confidence = Math.max(existingEntity.confidence, newEntity.confidence);
      } else {
        context.entities.push(newEntity);
      }
    });
    
    // Keep only most relevant entities (limit by mentions and confidence)
    context.entities = context.entities
      .filter(e => e.mentions >= 1 || e.confidence >= 0.7)
      .sort((a, b) => b.mentions - a.mentions)
      .slice(0, 20);
  }

  // Update topics in context
  private updateTopics(context: ConversationContext, newTopics: string[]): void {
    newTopics.forEach(topic => {
      if (!context.topics.includes(topic)) {
        context.topics.push(topic);
      }
    });
    
    // Keep topics recent and relevant
    if (context.topics.length > 10) {
      context.topics = context.topics.slice(-10);
    }
  }

  // Update sentiment in context
  private updateSentiment(context: ConversationContext, newSentiment: ConversationSentiment): void {
    // Weighted average of existing and new sentiment
    const weight = 0.3; // Weight for new sentiment
    context.sentiment.confidence = 
      context.sentiment.confidence * (1 - weight) + newSentiment.confidence * weight;
    
    // Update emotions
    Object.entries(newSentiment.emotions).forEach(([emotion, value]) => {
      if (value) {
        context.sentiment.emotions[emotion as keyof typeof context.sentiment.emotions] = value;
      }
    });
    
    // Update overall sentiment if confidence is high
    if (newSentiment.confidence > 0.7) {
      context.sentiment.overall = newSentiment.overall;
    }
  }

  // Update user preferences based on interaction
  private updatePreferences(context: ConversationContext, message: {
    content: string;
    type: 'user' | 'assistant';
    model?: string;
    metadata?: Record<string, unknown>;
  }): void {
    // Detect preferred model from responses
    if (message.model) {
      context.preferences.preferredModel = message.model;
    }
    
    // Detect communication style from message length and formality
    const words = message.content.split(/\s+/).length;
    if (words < 50) {
      context.preferences.responseLength = 'concise';
    } else if (words > 150) {
      context.preferences.responseLength = 'detailed';
    }
    
    // Detect interest in specific topics
    context.topics.forEach(topic => {
      if (!context.preferences.topicsOfInterest.includes(topic)) {
        context.preferences.topicsOfInterest.push(topic);
      }
    });
  }

  // Generate conversation insights
  private generateInsights(sessionId: string, context: ConversationContext, _history: Array<{
    content: string;
    timestamp: Date;
    type: 'user' | 'assistant';
    model?: string;
    metadata?: Record<string, unknown>;
  }>): void {
    const insights: ConversationInsight[] = [];
    
    // Pattern detection
    if (context.topics.includes('research') && context.topics.includes('strategy')) {
      insights.push({
        type: 'pattern',
        title: 'Strategic Research Pattern',
        description: 'User frequently requests research followed by strategy development',
        confidence: 0.8,
        actionable: true,
        suggestion: 'Proactively offer strategy templates after research requests'
      });
    }
    
    // Preference detection
    if (context.preferences.responseLength === 'detailed') {
      insights.push({
        type: 'preference',
        title: 'Prefers Detailed Responses',
        description: 'User consistently engages better with comprehensive answers',
        confidence: 0.7,
        actionable: true,
        suggestion: 'Provide in-depth analysis with multiple perspectives'
      });
    }
    
    // Goal detection
    if (context.entities.filter(e => e.type === 'company').length > 3) {
      insights.push({
        type: 'goal',
        title: 'Competitive Analysis Focus',
        description: 'User is researching multiple companies, likely for competitive analysis',
        confidence: 0.8,
        actionable: true,
        suggestion: 'Offer comparative analysis tools and templates'
      });
    }
    
    // Recommendation
    if (context.sentiment.emotions.confusion && context.sentiment.emotions.confusion > 0.6) {
      insights.push({
        type: 'recommendation',
        title: 'Simplify Communication',
        description: 'User shows signs of confusion, may need clearer explanations',
        confidence: 0.7,
        actionable: true,
        suggestion: 'Use simpler language and provide step-by-step guidance'
      });
    }
    
    this.insights.set(sessionId, insights);
  }

  // Search conversation memory
  searchMemory(query: string, userId?: string, accountId?: string): MemorySearchResult[] {
    const results: MemorySearchResult[] = [];
    const queryLower = query.toLowerCase();
    
    this.contexts.forEach((context, sessionId) => {
      // Filter by user/account if specified
      if (userId && context.userId !== userId) return;
      if (accountId && context.accountId !== accountId) return;
      
      const history = this.messageHistory.get(sessionId) || [];
      const matchingMessages: Array<{
    content: string;
    timestamp: Date;
    type: 'user' | 'assistant';
  }> = [];
      
      // Search messages
      history.forEach(message => {
        if (message.content.toLowerCase().includes(queryLower)) {
          matchingMessages.push(message);
        }
      });
      
      // Search entities
      const entityMatches = context.entities.filter(entity =>
        entity.value.toLowerCase().includes(queryLower)
      );
      
      // Search topics
      const topicMatches = context.topics.filter(topic =>
        topic.includes(queryLower)
      );
      
      if (matchingMessages.length > 0 || entityMatches.length > 0 || topicMatches.length > 0) {
        // Calculate relevance score
        let relevanceScore = 0;
        relevanceScore += matchingMessages.length * 0.3;
        relevanceScore += entityMatches.length * 0.4;
        relevanceScore += topicMatches.length * 0.3;
        
        // Boost score for recent activity
        const daysSinceActivity = (Date.now() - context.lastActivity.getTime()) / (1000 * 60 * 60 * 24);
        relevanceScore *= Math.max(0.1, 1 - (daysSinceActivity / 30));
        
        results.push({
          context,
          relevanceScore,
          matchingMessages
        });
      }
    });
    
    return results.sort((a, b) => b.relevanceScore - a.relevanceScore);
  }

  // Get conversation insights
  getInsights(sessionId: string): ConversationInsight[] {
    return this.insights.get(sessionId) || [];
  }

  // Get relevant context for AI responses
  getContextForAI(sessionId: string): {
    recentTopics: string[];
    keyEntities: ExtractedEntity[];
    userPreferences: UserPreferences;
    conversationGoals: ConversationGoal[];
    sentiment: ConversationSentiment;
    recentMessages: Array<{
      content: string;
      type: 'user' | 'assistant';
      timestamp: Date;
    }>;
  } {
    const context = this.contexts.get(sessionId);
    const history = this.messageHistory.get(sessionId) || [];
    
    if (!context) {
      return {
        recentTopics: [],
        keyEntities: [],
        userPreferences: this.getDefaultPreferences(),
        conversationGoals: [],
        sentiment: {
          overall: 'neutral',
          confidence: 0.5,
          emotions: {}
        },
        recentMessages: []
      };
    }
    
    return {
      recentTopics: context.topics.slice(-5),
      keyEntities: context.entities.slice(0, 10),
      userPreferences: context.preferences,
      conversationGoals: context.goals.filter(g => g.status === 'active'),
      sentiment: context.sentiment,
      recentMessages: history.slice(-5).map(m => ({
        content: m.content,
        type: m.type,
        timestamp: m.timestamp
      }))
    };
  }

  // Get default preferences
  private getDefaultPreferences(): UserPreferences {
    return {
      preferredModel: 'hybrid',
      communicationStyle: 'friendly',
      responseLength: 'detailed',
      voiceEnabled: true,
      language: 'en-US',
      topicsOfInterest: [],
      avoidTopics: []
    };
  }

  // Storage methods
  private saveToStorage(): void {
    if (typeof window === 'undefined') return;
    
    try {
      const data = {
        contexts: Array.from(this.contexts.entries()),
        messageHistory: Array.from(this.messageHistory.entries()),
        insights: Array.from(this.insights.entries())
      };
      
      localStorage.setItem('conversation-memory', JSON.stringify(data));
    } catch (error) {
      console.error('Error saving conversation memory:', error);
    }
  }

  private initializeFromStorage(): void {
    if (typeof window === 'undefined') return;
    
    try {
      const stored = localStorage.getItem('conversation-memory');
      if (stored) {
        const data = JSON.parse(stored);
        
        this.contexts = new Map(data.contexts || []);
        this.messageHistory = new Map(data.messageHistory || []);
        this.insights = new Map(data.insights || []);
        
        // Convert date strings back to Date objects
        this.contexts.forEach((context, _sessionId) => {
          context.startTime = new Date(context.startTime);
          context.lastActivity = new Date(context.lastActivity);
          context.goals.forEach(goal => {
            goal.createdAt = new Date(goal.createdAt);
          });
        });
        
        this.messageHistory.forEach((_history, _sessionId) => {
          _history.forEach(message => {
            message.timestamp = new Date(message.timestamp);
          });
        });
      }
    } catch (error) {
      console.error('Error loading conversation memory:', error);
    }
  }

  // Cleanup old conversations
  cleanup(maxAge: number = 30 * 24 * 60 * 60 * 1000): void { // 30 days default
    const cutoff = Date.now() - maxAge;
    
    this.contexts.forEach((context, sessionId) => {
      if (context.lastActivity.getTime() < cutoff) {
        this.contexts.delete(sessionId);
        this.messageHistory.delete(sessionId);
        this.insights.delete(sessionId);
      }
    });
    
    this.saveToStorage();
  }

  // Export conversation data
  exportSession(_sessionId: string): Record<string, unknown> | null {
    const context = this.contexts.get(_sessionId);
    const history = this.messageHistory.get(_sessionId);
    const insights = this.insights.get(_sessionId);
    
    if (!context) return null;
    
    return {
      context,
      history: history || [],
      insights: insights || [],
      exportedAt: new Date()
    };
  }

  // Get statistics
  getStatistics(): {
    totalSessions: number;
    totalMessages: number;
    averageMessagesPerSession: number;
    topTopics: Array<{ topic: string; count: number }>;
    topEntities: Array<{ entity: string; type: string; mentions: number }>;
  } {
    const totalSessions = this.contexts.size;
    let totalMessages = 0;
    const topicCounts: Record<string, number> = {};
    const entityCounts: Record<string, { type: string; mentions: number }> = {};
    
    this.contexts.forEach(context => {
      totalMessages += context.messageCount;
      
      context.topics.forEach(topic => {
        topicCounts[topic] = (topicCounts[topic] || 0) + 1;
      });
      
      context.entities.forEach(entity => {
        const key = entity.value.toLowerCase();
        if (!entityCounts[key] || entityCounts[key].mentions < entity.mentions) {
          entityCounts[key] = {
            type: entity.type,
            mentions: entity.mentions
          };
        }
      });
    });
    
    const topTopics = Object.entries(topicCounts)
      .map(([topic, count]) => ({ topic, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    
    const topEntities = Object.entries(entityCounts)
      .map(([entity, data]) => ({ entity, ...data }))
      .sort((a, b) => b.mentions - a.mentions)
      .slice(0, 10);
    
    return {
      totalSessions,
      totalMessages,
      averageMessagesPerSession: totalSessions > 0 ? totalMessages / totalSessions : 0,
      topTopics,
      topEntities
    };
  }
}

// Singleton instance
export const conversationMemory = new ConversationMemoryService();

// Utility functions
export const generateSessionId = (): string => {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const formatConversationInsight = (insight: ConversationInsight): string => {
  let formatted = `**${insight.title}**\n${insight.description}`;
  
  if (insight.suggestion) {
    formatted += `\n\n💡 **Suggestion:** ${insight.suggestion}`;
  }
  
  return formatted;
};

export default ConversationMemoryService;
