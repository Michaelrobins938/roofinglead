"use client";

import { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  MessageSquare, 
  Bot, 
  User, 
  Send, 
  Loader2,
  Building2,
  MapPin,
  Briefcase,
  Star,
  ArrowRight,
  Sparkles,
  Brain,
  Zap
} from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface Account {
  id: string;
  name: string;
  city?: string;
  vertical?: string;
  priorityTier?: string;
  phone?: string;
  website?: string;
}

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  accounts?: Account[];
}

interface AccountSearchChatProps {
  onAccountSelect: (account: Account) => void;
  onStartChat?: () => void;
}

export function AccountSearchChat({ onAccountSelect, onStartChat }: AccountSearchChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'assistant',
      content: `Hi! I'm your AI Sales Assistant. I can help you find accounts and provide personalized call strategies.

**🔍 Search for Accounts:**
• High priority accounts — Top prospects (Tier A)
• Tech companies — Technology businesses
• Healthcare — Medical and dental practices
• Legal firms — Law offices and attorneys
• Restaurants — Food service businesses
• By city — e.g., "companies in New York"

**💡 Ask Strategic Questions:**
• "Where are blindspots for AI automation sales?"
• "What are untapped market opportunities?"
• "How to sell AI automation effectively?"
• "Best practices for targeting prospects?"

What would you like to explore today?`,
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<Account[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const searchAccounts = async (query: string): Promise<Account[]> => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

      // Try the main API first
      let response;
      try {
        response = await fetch(
          `/api/accounts?q=${encodeURIComponent(query)}&limit=10`, 
          { 
            cache: 'no-store',
            signal: controller.signal,
            headers: {
              'Content-Type': 'application/json',
            }
          }
        );
      } catch (mainError) {
        console.warn('Main API failed, trying mock endpoint:', mainError);
        // Fallback to mock endpoint
        response = await fetch(
          `/api/accounts/mock?q=${encodeURIComponent(query)}&limit=10`, 
          { 
            cache: 'no-store',
            signal: controller.signal,
            headers: {
              'Content-Type': 'application/json',
            }
          }
        );
      }
      
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      return data?.data || [];
    } catch (error) {
      console.error('Search error:', error);
      
      // Return mock data if all APIs fail
      if (query.toLowerCase().includes('high priority') || query.toLowerCase().includes('priority a') || query.toLowerCase().includes('tier a')) {
        return [
          { id: '1', name: 'TechCorp Solutions', city: 'San Francisco', vertical: 'Technology', priorityTier: 'A' },
          { id: '5', name: 'HealthFirst Medical', city: 'Boston', vertical: 'Healthcare', priorityTier: 'A' },
          { id: '7', name: 'Premier Law Firm', city: 'New York', vertical: 'Legal', priorityTier: 'A' },
          { id: '8', name: 'Elite Dental Group', city: 'Los Angeles', vertical: 'Dental', priorityTier: 'A' }
        ];
      } else if (query.toLowerCase().includes('tech')) {
        return [
          { id: '1', name: 'TechCorp Solutions', city: 'San Francisco', vertical: 'Technology', priorityTier: 'A' },
          { id: '2', name: 'Digital Innovations Inc', city: 'New York', vertical: 'Technology', priorityTier: 'B' }
        ];
      } else if (query.toLowerCase().includes('restaurant')) {
        return [
          { id: '3', name: 'Bella Vista Restaurant', city: 'Chicago', vertical: 'Restaurant', priorityTier: 'B' },
          { id: '4', name: 'Golden Dragon Chinese', city: 'Los Angeles', vertical: 'Restaurant', priorityTier: 'C' }
        ];
      } else if (query.toLowerCase().includes('health')) {
        return [
          { id: '5', name: 'HealthFirst Medical', city: 'Boston', vertical: 'Healthcare', priorityTier: 'A' },
          { id: '6', name: 'Premier Dental Care', city: 'Seattle', vertical: 'Healthcare', priorityTier: 'B' }
        ];
      } else if (query.toLowerCase().includes('legal') || query.toLowerCase().includes('law')) {
        return [
          { id: '7', name: 'Premier Law Firm', city: 'New York', vertical: 'Legal', priorityTier: 'A' },
          { id: '9', name: 'Smith & Associates', city: 'Chicago', vertical: 'Legal', priorityTier: 'B' }
        ];
      } else if (query.toLowerCase().includes('dental')) {
        return [
          { id: '8', name: 'Elite Dental Group', city: 'Los Angeles', vertical: 'Dental', priorityTier: 'A' },
          { id: '6', name: 'Premier Dental Care', city: 'Seattle', vertical: 'Healthcare', priorityTier: 'B' }
        ];
      }
      
      return [];
    }
  };

  const generateAIResponse = (userMessage: string, accounts: Account[]): string => {
    if (accounts.length === 0) {
      const lowerQuery = userMessage.toLowerCase();
      
      // Handle strategic business questions about blindspots and opportunities
      if (lowerQuery.includes('blindspot') || lowerQuery.includes('blind spot') || 
          lowerQuery.includes('opportunity') || lowerQuery.includes('market') ||
          lowerQuery.includes('where to sell') || lowerQuery.includes('untapped') ||
          lowerQuery.includes('missing') || lowerQuery.includes('gaps')) {
        return `🎯 **High-Potential Blindspots for AI Automation Sales:**

**🏢 Underserved Industries:**
• **Real Estate Agencies** - High call volume, appointment scheduling needs
• **Insurance Companies** - Claims processing, customer service automation  
• **Financial Services** - Loan processing, compliance monitoring
• **Manufacturing** - Quality control, predictive maintenance
• **Retail Chains** - Inventory management, customer support
• **Property Management** - Tenant communication, maintenance requests

**📊 Company Size Sweet Spots:**
• **Mid-Market (50-500 employees)** - Often overlooked by enterprise solutions
• **Growing Startups** - Need automation to scale efficiently
• **Family-Owned Businesses** - Traditional operations ready for modernization
• **Franchise Operations** - Standardized processes perfect for automation

**📍 Geographic Opportunities:**
• **Secondary Cities** - Less competition, higher conversion rates
• **Rural Areas** - Limited local tech support, value remote solutions
• **Industrial Zones** - Manufacturing and logistics companies
• **Business Parks** - Concentrated business communities

**💡 Process Automation Gaps:**
• **Document Processing** - Legal, accounting, HR departments
• **Customer Onboarding** - Any service-based business
• **Inventory Management** - Retail, restaurants, medical practices
• **Lead Qualification** - Sales teams spending too much time on unqualified leads

Would you like me to search for specific companies in any of these categories?`;
      }
      
      // Handle other strategic questions
      if (lowerQuery.includes('strategy') || lowerQuery.includes('approach') || 
          lowerQuery.includes('best practices') || lowerQuery.includes('tips') ||
          lowerQuery.includes('how to sell') || lowerQuery.includes('sales strategy')) {
        return `💡 **Proven AI Automation Sales Strategies:**

**🎯 Targeting Strategy:**
• Focus on companies with 20+ employees (sweet spot for AI automation)
• Look for businesses with high call volumes or repetitive tasks
• Target industries with compliance requirements (healthcare, legal, finance)
• Find companies experiencing rapid growth (scaling challenges)

**💬 Sales Approach:**
• Lead with ROI - "Save 10 hours/week on admin tasks"
• Use case studies from similar businesses
• Offer free automation audit to identify opportunities
• Demonstrate quick wins with simple automations first

**📊 Qualification Questions:**
• "How much time does your team spend on repetitive tasks?"
• "What's your biggest operational challenge right now?"
• "How do you currently handle after-hours inquiries?"
• "What would you do with 5 extra hours per week?"

**🚀 High-Converting Industries:**
• Healthcare practices (HIPAA compliance needs)
• Legal firms (document processing, client intake)
• Real estate agencies (lead management, scheduling)
• Insurance companies (claims processing, customer service)

Would you like me to search for companies that fit these criteria?`;
      }
      
      if (lowerQuery.includes('priority') || lowerQuery.includes('tier')) {
        return `I couldn't find any accounts matching "${userMessage}". Try searching with:
â€¢ "high priority accounts" or "tier A accounts" for top prospects
â€¢ "medium priority" or "tier B accounts" for good prospects  
â€¢ "low priority" or "tier C accounts" for standard prospects
â€¢ Or search by industry: "tech companies", "restaurants", "healthcare", "legal", "dental"`;
      }
      return `I couldn't find any accounts matching "${userMessage}". Try searching with different keywords like company name, city, or industry. For example: "tech companies in New York" or "restaurants in Chicago".`;
    }

    if (accounts.length === 1) {
      const account = accounts[0];
      const priorityText = account.priorityTier === 'A' ? 'high priority (Tier A)' : 
                          account.priorityTier === 'B' ? 'medium priority (Tier B)' : 
                          account.priorityTier === 'C' ? 'low priority (Tier C)' : 'standard priority';
      return `Perfect! I found ${account.name} in ${account.city || 'your area'}. They're in the ${account.vertical || 'business'} industry with ${priorityText}. Click on them to get personalized AI guidance and call strategies!`;
    }

    const highPriorityCount = accounts.filter(acc => acc.priorityTier === 'A').length;
    const mediumPriorityCount = accounts.filter(acc => acc.priorityTier === 'B').length;
    const lowPriorityCount = accounts.filter(acc => acc.priorityTier === 'C').length;

    let priorityInfo = '';
    if (highPriorityCount > 0) priorityInfo += `${highPriorityCount} high priority (Tier A)`;
    if (mediumPriorityCount > 0) priorityInfo += `${priorityInfo ? ', ' : ''}${mediumPriorityCount} medium priority (Tier B)`;
    if (lowPriorityCount > 0) priorityInfo += `${priorityInfo ? ', ' : ''}${lowPriorityCount} low priority (Tier C)`;

    return `I found ${accounts.length} accounts matching "${userMessage}". ${priorityInfo ? `Priority breakdown: ${priorityInfo}. ` : ''}Click on any account to get personalized call strategies and scripts.`;
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputValue.trim();
    setInputValue('');
    setIsLoading(true);

    try {
      // Search for accounts
      const accounts = await searchAccounts(currentInput);
      setSearchResults(accounts);

      // Generate AI response
      const aiResponse = generateAIResponse(currentInput, accounts);

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: aiResponse,
        timestamp: new Date(),
        accounts: accounts
      };

      // Add a small delay to make it feel more natural
      setTimeout(() => {
        setMessages(prev => [...prev, assistantMessage]);
        setIsLoading(false);
      }, 800);

    } catch (error) {
      console.error('Error in handleSendMessage:', error);
      
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: "I'm having trouble connecting to the search system right now. Please try again in a moment, or try searching with different keywords.",
        timestamp: new Date()
      };
      
      setTimeout(() => {
        setMessages(prev => [...prev, errorMessage]);
        setIsLoading(false);
      }, 500);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getPriorityIcon = (tier?: string) => {
    switch (tier) {
      case 'A': return 'â­';
      case 'B': return 'ðŸ”¥';
      case 'C': return 'ðŸ“‹';
      default: return 'ðŸ“Š';
    }
  };

  const getPriorityColor = (tier?: string) => {
    switch (tier) {
      case 'A': return 'bg-red-100 text-red-800';
      case 'B': return 'bg-yellow-100 text-yellow-800';
      case 'C': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <EnhancedCard variant="feature" className="gradient-primary text-primary-foreground mb-4">
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center">
            <Brain className="h-5 w-5 mr-2" />
            AI Account Search Assistant
          </EnhancedCardTitle>
          <p className="text-primary-foreground/80">
            Chat with AI to find accounts and get personalized guidance
          </p>
        </EnhancedCardHeader>
      </EnhancedCard>

      {/* Chat Messages */}
      <EnhancedCard variant="feature" className="flex-1 flex flex-col">
        <EnhancedCardContent className="flex-1 flex flex-col p-0">
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex gap-3",
                  message.type === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {message.type === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-gold flex items-center justify-center flex-shrink-0">
                    <Bot className="h-4 w-4 text-gold-foreground" />
                  </div>
                )}
                
                <div className={cn(
                  "max-w-[80%] rounded-lg p-4",
                  message.type === 'user' 
                    ? "bg-gold text-gold-foreground" 
                    : "bg-surface border border-border"
                )}>
                  <p className="text-sm">{message.content}</p>
                  
                  {/* Display account results */}
                  {message.accounts && message.accounts.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {message.accounts.map((account) => (
                        <div
                          key={account.id}
                          onClick={() => onAccountSelect(account)}
                          className="p-3 rounded-lg bg-card border border-border cursor-pointer hover:bg-surface-2 transition-colors group"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <span className="text-xl">{getPriorityIcon(account.priorityTier)}</span>
                              <div>
                                <h4 className="font-semibold text-sm group-hover:text-gold transition-colors">
                                  {account.name}
                                </h4>
                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                  {account.city && (
                                    <div className="flex items-center gap-1">
                                      <MapPin className="h-3 w-3" />
                                      {account.city}
                                    </div>
                                  )}
                                  {account.vertical && (
                                    <div className="flex items-center gap-1">
                                      <Briefcase className="h-3 w-3" />
                                      {account.vertical}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className={`px-2 py-1 rounded-full text-xs font-bold ${getPriorityColor(account.priorityTier)}`}>
                                {account.priorityTier}
                              </div>
                              <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-gold transition-colors" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {message.type === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                    <User className="h-4 w-4 text-primary-foreground" />
                  </div>
                )}
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 rounded-full bg-gold flex items-center justify-center flex-shrink-0">
                  <Bot className="h-4 w-4 text-gold-foreground" />
                </div>
                <div className="bg-surface border border-border rounded-lg p-4">
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm text-muted-foreground">Searching accounts...</span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t border-border p-4">
            <div className="flex gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about accounts... e.g., 'tech companies in New York'"
                className="flex-1"
                disabled={isLoading}
              />
              <EnhancedButton
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isLoading}
                variant="gold"
                size="sm"
                className="px-4"
              >
                <Send className="h-4 w-4" />
              </EnhancedButton>
            </div>
            
            {/* Quick Suggestions */}
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="text-xs text-muted-foreground">Try:</span>
              {[
                "blindspots for AI automation",
                "tech companies",
                "high priority accounts",
                "sales strategy tips"
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => setInputValue(suggestion)}
                  className="text-xs bg-surface border border-border rounded-full px-3 py-1 hover:bg-surface-2 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </EnhancedCardContent>
      </EnhancedCard>
    </div>
  );
}
