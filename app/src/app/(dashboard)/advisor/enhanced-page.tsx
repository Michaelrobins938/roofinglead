"use client";

import { useEffect, useMemo, useState } from "react";
import { 
  Search, 
  Brain, 
  Clock, 
  Users, 
  Target, 
  TrendingUp,
  Phone,
  MessageSquare,
  Calendar,
  Bot,
  Copy,
  RefreshCw,
  Sparkles,
  Zap,
  Award,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  Star
} from "lucide-react";
import { 
  EnhancedCard, 
  EnhancedCardContent, 
  EnhancedCardHeader, 
  EnhancedCardTitle,
  EnhancedButton 
} from '@/components/ui';
import { Input } from '@/components/ui/input';
import { DeepChatAssistant } from '@/components/features';

interface Account { 
  id: string; 
  name: string; 
  city?: string; 
  vertical?: string; 
  priorityTier?: string;
  phone?: string;
  website?: string;
}

interface AdvisorData {
  account: {
    id: string;
    name: string;
    city: string;
    vertical: string;
    priorityTier: string;
    website: string;
  };
  whoToSpeakTo: Array<{ name?: string; role?: string; }>;
  suggestedApproach: string;
  script: string;
  hints: string[];
  pitfalls: string[];
}

interface BestTimesData {
  suggestions: Array<{
    label: string;
    successRate?: number;
    day: string;
    hour: number;
  }>;
  sample: number;
}

export default function EnhancedAdvisorPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selected, setSelected] = useState<Account | null>(null);
  const [advisor, setAdvisor] = useState<AdvisorData | null>(null);
  const [bestTimes, setBestTimes] = useState<BestTimesData | null>(null);
  const [loading, setLoading] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    
    async function searchAccounts() {
      if (!searchTerm || searchTerm.length < 2) { 
        setAccounts([]); 
        return; 
      }
      
      try {
        const response = await fetch(
          `/api/accounts?q=${encodeURIComponent(searchTerm)}&limit=20`, 
          { cache: 'no-store', signal: controller.signal }
        );
        const data = await response.json();
        setAccounts(data?.data || []);
      } catch (error) {
        console.error('Search error:', error);
      }
    }
    
    const timeoutId = setTimeout(searchAccounts, 250);
    return () => { 
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [searchTerm]);

  const header = useMemo(() => 
    selected ? `${selected.name} — ${selected.city || ''}` : 'AI Sales Advisor', 
    [selected]
  );

  const loadAdvisor = async (account: Account) => {
    setLoading(true);
    setSelected(account);
    
    try {
      const [advisorRes, bestTimesRes] = await Promise.all([
        fetch(`/api/accounts/${account.id}/advisor`, { cache: 'no-store' }),
        fetch(`/api/accounts/${account.id}/best-times`, { cache: 'no-store' }),
      ]);
      
      const advisorData = await advisorRes.json();
      const bestTimesData = await bestTimesRes.json();
      
      setAdvisor(advisorData?.data || null);
      setBestTimes(bestTimesData?.data || null);
    } catch (error) {
      console.error('Failed to load advisor data:', error);
      setAdvisor(null);
      setBestTimes(null);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      // You could add a toast notification here
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const getPriorityColor = (tier?: string) => {
    switch (tier) {
      case 'A+': return 'bg-gradient-to-r from-red-500 to-red-600 text-white';
      case 'A': return 'bg-gradient-to-r from-orange-500 to-orange-600 text-white';
      case 'B+': return 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white';
      case 'B': return 'bg-gradient-to-r from-blue-500 to-blue-600 text-white';
      default: return 'bg-gradient-to-r from-gray-500 to-gray-600 text-white';
    }
  };

  const getPriorityIcon = (tier?: string) => {
    switch (tier) {
      case 'A+': return '🔥';
      case 'A': return '⭐';
      case 'B+': return '⚡';
      case 'B': return '📍';
      default: return '📋';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{header}</h1>
          <p className="text-muted-foreground">
            {selected 
              ? `AI-powered sales guidance for ${selected.name}` 
              : 'Get personalized call strategies and scripts for any account'
            }
          </p>
        </div>
        {selected && (
          <div className="flex gap-3">
            <EnhancedButton 
              variant="purple" 
              size="sm"
              onClick={() => setShowAIAssistant(true)}
            >
              <Brain className="h-4 w-4 mr-2" />
              AI Assistant
            </EnhancedButton>
            <EnhancedButton 
              variant="outline" 
              size="sm"
              onClick={() => {
                setSelected(null);
                setAdvisor(null);
                setBestTimes(null);
                setSearchTerm('');
              }}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              New Search
            </EnhancedButton>
          </div>
        )}
      </div>

      {/* Search Section */}
      {!selected && (
        <EnhancedCard variant="feature" className="gradient-primary text-primary-foreground">
          <EnhancedCardHeader>
            <EnhancedCardTitle className="flex items-center">
              <Search className="h-5 w-5 mr-2" />
              Find Your Account
            </EnhancedCardTitle>
            <p className="text-primary-foreground/80">
              Search for any account to get personalized AI guidance
            </p>
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary-foreground/60 h-4 w-4" />
              <input
                type="text"
                placeholder="Search accounts by name, city, or industry..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 text-primary-foreground placeholder:text-primary-foreground/60 focus:ring-2 focus:ring-white/30 focus:border-transparent"
              />
            </div>
            <p className="text-sm text-primary-foreground/60 mt-2">
              Type 2+ characters to search
            </p>
          </EnhancedCardContent>
        </EnhancedCard>
      )}

      {/* Search Results */}
      {accounts.length > 0 && !selected && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {accounts.map(account => (
            <EnhancedCard 
              key={account.id} 
              variant="feature" 
              className="cursor-pointer hover:scale-105 transition-all duration-300"
              onClick={() => loadAdvisor(account)}
            >
              <EnhancedCardContent className="pt-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{getPriorityIcon(account.priorityTier)}</span>
                    <div>
                      <h3 className="font-semibold text-lg">{account.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {account.city} • {account.vertical}
                      </p>
                    </div>
                  </div>
                  <div className={`px-2 py-1 rounded-full text-xs font-bold ${getPriorityColor(account.priorityTier)}`}>
                    {account.priorityTier}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <ArrowRight className="h-4 w-4" />
                  <span>Get AI guidance</span>
                </div>
              </EnhancedCardContent>
            </EnhancedCard>
          ))}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <EnhancedCard variant="feature">
          <EnhancedCardContent className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <h3 className="text-lg font-semibold mb-2">Loading AI Guidance</h3>
            <p className="text-muted-foreground">
              Analyzing account data and generating personalized strategies...
            </p>
          </EnhancedCardContent>
        </EnhancedCard>
      )}

      {/* Advisor Content */}
      {advisor && selected && (
        <div className="space-y-6">
          {/* Account Overview */}
          <EnhancedCard variant="feature" className="gradient-primary text-primary-foreground">
            <EnhancedCardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-white/10">
                    <Brain className="h-8 w-8" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{selected.name}</h2>
                    <p className="text-primary-foreground/80">
                      {selected.city} • {selected.vertical} • {selected.priorityTier} Priority
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <EnhancedButton variant="glass" size="sm">
                    <Phone className="h-4 w-4 mr-2" />
                    Call Now
                  </EnhancedButton>
                  <EnhancedButton variant="glass" size="sm">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Send SMS
                  </EnhancedButton>
                </div>
              </div>
            </EnhancedCardContent>
          </EnhancedCard>

          {/* Main Guidance Grid */}
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Who to Speak To */}
            <EnhancedCard variant="feature">
              <EnhancedCardHeader>
                <EnhancedCardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2 text-blue-500" />
                  Who to Speak To
                </EnhancedCardTitle>
              </EnhancedCardHeader>
              <EnhancedCardContent>
                <div className="space-y-3">
                  {(advisor.whoToSpeakTo || []).map((contact, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20">
                      <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/40">
                        <Users className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">{contact.name || contact.role}</p>
                        {contact.role && contact.name && (
                          <p className="text-sm text-muted-foreground">{contact.role}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </EnhancedCardContent>
            </EnhancedCard>

            {/* Best Times to Call */}
            <EnhancedCard variant="feature">
              <EnhancedCardHeader>
                <EnhancedCardTitle className="flex items-center">
                  <Clock className="h-5 w-5 mr-2 text-green-500" />
                  Best Times to Call
                </EnhancedCardTitle>
              </EnhancedCardHeader>
              <EnhancedCardContent>
                <div className="space-y-3">
                  {(bestTimes?.suggestions || []).slice(0, 3).map((time, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-950/20">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-full bg-green-100 dark:bg-green-900/40">
                          <Clock className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">{time.label}</p>
                          {time.successRate && (
                            <p className="text-sm text-muted-foreground">
                              {time.successRate}% success rate
                            </p>
                          )}
                        </div>
                      </div>
                      {index === 0 && <Star className="h-4 w-4 text-yellow-500" />}
                    </div>
                  ))}
                  {(!bestTimes || (bestTimes?.suggestions || []).length === 0) && (
                    <div className="p-3 rounded-lg bg-muted text-muted-foreground text-sm">
                      <AlertTriangle className="h-4 w-4 inline mr-2" />
                      Insufficient data — using generic suggestions
                    </div>
                  )}
                </div>
              </EnhancedCardContent>
            </EnhancedCard>

            {/* Quick Actions */}
            <EnhancedCard variant="feature">
              <EnhancedCardHeader>
                <EnhancedCardTitle className="flex items-center">
                  <Zap className="h-5 w-5 mr-2 text-purple-500" />
                  Quick Actions
                </EnhancedCardTitle>
              </EnhancedCardHeader>
              <EnhancedCardContent>
                <div className="space-y-2">
                  <EnhancedButton 
                    variant="default" 
                    size="sm" 
                    className="w-full justify-start"
                    onClick={() => copyToClipboard(advisor.script)}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy Script
                  </EnhancedButton>
                  <EnhancedButton 
                    variant="outline" 
                    size="sm" 
                    className="w-full justify-start"
                    onClick={() => setShowAIAssistant(true)}
                  >
                    <Brain className="h-4 w-4 mr-2" />
                    AI Assistant
                  </EnhancedButton>
                  <EnhancedButton 
                    variant="outline" 
                    size="sm" 
                    className="w-full justify-start"
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Schedule Demo
                  </EnhancedButton>
                  <EnhancedButton 
                    variant="outline" 
                    size="sm" 
                    className="w-full justify-start"
                  >
                    <Bot className="h-4 w-4 mr-2" />
                    AI Demo Call
                  </EnhancedButton>
                </div>
              </EnhancedCardContent>
            </EnhancedCard>
          </div>

          {/* Strategy and Script */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Suggested Approach */}
            <EnhancedCard variant="feature">
              <EnhancedCardHeader>
                <EnhancedCardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2 text-orange-500" />
                  Suggested Approach
                </EnhancedCardTitle>
              </EnhancedCardHeader>
              <EnhancedCardContent>
                <div className="prose prose-sm max-w-none">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {advisor.suggestedApproach}
                  </p>
                </div>
                <EnhancedButton 
                  variant="outline" 
                  size="sm" 
                  className="mt-4"
                  onClick={() => copyToClipboard(advisor.suggestedApproach)}
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Approach
                </EnhancedButton>
              </EnhancedCardContent>
            </EnhancedCard>

            {/* Call Script */}
            <EnhancedCard variant="feature">
              <EnhancedCardHeader>
                <EnhancedCardTitle className="flex items-center">
                  <Phone className="h-5 w-5 mr-2 text-green-500" />
                  Call Script
                </EnhancedCardTitle>
              </EnhancedCardHeader>
              <EnhancedCardContent>
                <div className="bg-muted p-4 rounded-lg">
                  <pre className="text-sm leading-relaxed whitespace-pre-wrap font-mono">
                    {advisor.script}
                  </pre>
                </div>
                <EnhancedButton 
                  variant="default" 
                  size="sm" 
                  className="mt-4"
                  onClick={() => copyToClipboard(advisor.script)}
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Script
                </EnhancedButton>
              </EnhancedCardContent>
            </EnhancedCard>
          </div>

          {/* Tips and Pitfalls */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Hints & Tips */}
            <EnhancedCard variant="feature">
              <EnhancedCardHeader>
                <EnhancedCardTitle className="flex items-center">
                  <CheckCircle className="h-5 w-5 mr-2 text-green-500" />
                  Hints & Tips
                </EnhancedCardTitle>
              </EnhancedCardHeader>
              <EnhancedCardContent>
                <div className="space-y-3">
                  {(advisor.hints || []).map((hint, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-950/20">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm">{hint}</p>
                    </div>
                  ))}
                </div>
              </EnhancedCardContent>
            </EnhancedCard>

            {/* Pitfalls */}
            <EnhancedCard variant="feature">
              <EnhancedCardHeader>
                <EnhancedCardTitle className="flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2 text-red-500" />
                  Pitfalls to Avoid
                </EnhancedCardTitle>
              </EnhancedCardHeader>
              <EnhancedCardContent>
                <div className="space-y-3">
                  {(advisor.pitfalls || []).map((pitfall, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-red-50 dark:bg-red-950/20">
                      <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm">{pitfall}</p>
                    </div>
                  ))}
                </div>
              </EnhancedCardContent>
            </EnhancedCard>
          </div>
        </div>
      )}

      {/* AI Assistant Modal */}
      {showAIAssistant && selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">AI Research Assistant for {selected.name}</h2>
                <EnhancedButton
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAIAssistant(false)}
                >
                  ×
                </EnhancedButton>
              </div>
              <DeepChatAssistant 
                accountId={selected.id}
                accountName={selected.name}
                vertical={selected.vertical}
                onScriptGenerated={(script) => {
                  console.log('Generated script:', script);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
