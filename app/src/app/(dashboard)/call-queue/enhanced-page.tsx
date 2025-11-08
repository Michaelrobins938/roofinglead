"use client";

import { useEffect, useState } from 'react';
import { 
  Phone, 
  PhoneCall, 
  MessageSquare, 
  Calendar, 
  Bot, 
  Brain,
  Zap,
  Filter,
  Search,
  Clock,
  Target,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Settings
} from 'lucide-react';
import { 
  EnhancedCard, 
  EnhancedCardContent, 
  EnhancedCardHeader, 
  EnhancedCardTitle,
  EnhancedButton 
} from '@/components/ui';
import { 
  CallViaMyPhone, 
  CalComScheduler, 
  RetellDemoCall, 
  DeepChatAssistant 
} from '@/components/features';
import { SmsComposer } from '@/components/forms';

interface Account {
  id: string;
  name: string;
  city: string;
  phone: string;
  website?: string;
  vertical?: string;
  priorityTier: string;
  score?: number;
  status: string;
  lastContacted?: string;
  bestCallTime?: string;
}

interface RetellAgent {
  id: string;
  name: string;
  phone?: string;
  phoneDisplay?: string;
}

interface QuickStats {
  totalAccounts: number;
  todayCalls: number;
  conversionRate: number;
  avgResponseTime: string;
}

export default function EnhancedCallQueue() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [agents, setAgents] = useState<RetellAgent[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<string>('');
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<Account | null>(null);
  const [showSmsComposer, setShowSmsComposer] = useState(false);
  const [showCalComScheduler, setShowCalComScheduler] = useState(false);
  const [showRetellDemo, setShowRetellDemo] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [quickStats, setQuickStats] = useState<QuickStats>({
    totalAccounts: 0,
    todayCalls: 0,
    conversionRate: 0,
    avgResponseTime: '0m'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [accRes, agentRes] = await Promise.all([
        fetch('/api/accounts?limit=200', { cache: 'no-store' }),
        fetch('/api/retell-agents', { cache: 'no-store' }),
      ]);
      
      const accJson = await accRes.json();
      const agentJson = agentRes.ok ? await agentRes.json() : null;
      
      if (accJson?.data) {
        setAccounts(accJson.data);
        setQuickStats(prev => ({
          ...prev,
          totalAccounts: accJson.data.length
        }));
      }
      
      if (agentJson?.data) {
        setAgents(agentJson.data);
        if (agentJson.data[0]?.id) setSelectedAgent(agentJson.data[0].id);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredAccounts = accounts.filter(account => {
    const matchesFilter = filter === 'all' || account.priorityTier === filter;
    const matchesSearch = searchTerm === '' || 
      account.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.vertical?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const getPriorityColor = (tier: string) => {
    switch (tier) {
      case 'A+': return 'bg-gradient-to-r from-red-500 to-red-600 text-white';
      case 'A': return 'bg-gradient-to-r from-orange-500 to-orange-600 text-white';
      case 'B+': return 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white';
      case 'B': return 'bg-gradient-to-r from-blue-500 to-blue-600 text-white';
      default: return 'bg-gradient-to-r from-gray-500 to-gray-600 text-white';
    }
  };

  const getPriorityIcon = (tier: string) => {
    switch (tier) {
      case 'A+': return '🔥';
      case 'A': return '⭐';
      case 'B+': return '⚡';
      case 'B': return '📍';
      default: return '📋';
    }
  };

  const handleQuickAction = (account: Account, action: string) => {
    setSelected(account);
    switch (action) {
      case 'call':
        // Handle call logic
        break;
      case 'sms':
        setShowSmsComposer(true);
        break;
      case 'schedule':
        setShowCalComScheduler(true);
        break;
      case 'demo':
        setShowRetellDemo(true);
        break;
      case 'ai':
        setShowAIAssistant(true);
        break;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Call Queue</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-muted rounded-lg animate-pulse" />
          ))}
        </div>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading accounts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Call Queue</h1>
          <p className="text-muted-foreground">
            Manage your prioritized call list with AI-powered assistance
          </p>
        </div>
        <div className="flex gap-3">
          <EnhancedButton variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Configure
          </EnhancedButton>
          <EnhancedButton variant="gold" size="sm">
            <Zap className="h-4 w-4 mr-2" />
            Quick Start
          </EnhancedButton>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <EnhancedCard variant="stats" className="border-l-4 border-l-blue-500">
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Total Accounts</EnhancedCardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div className="text-2xl font-bold">{quickStats.totalAccounts}</div>
            <p className="text-xs text-muted-foreground">
              {filteredAccounts.length} visible
            </p>
          </EnhancedCardContent>
        </EnhancedCard>

        <EnhancedCard variant="stats" className="border-l-4 border-l-green-500">
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Today's Calls</EnhancedCardTitle>
            <Phone className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div className="text-2xl font-bold">{quickStats.todayCalls}</div>
            <p className="text-xs text-muted-foreground">
              +12% from yesterday
            </p>
          </EnhancedCardContent>
        </EnhancedCard>

        <EnhancedCard variant="stats" className="border-l-4 border-l-purple-500">
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Conversion Rate</EnhancedCardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div className="text-2xl font-bold">{quickStats.conversionRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Above average
            </p>
          </EnhancedCardContent>
        </EnhancedCard>

        <EnhancedCard variant="stats" className="border-l-4 border-l-gold">
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Avg Response</EnhancedCardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div className="text-2xl font-bold">{quickStats.avgResponseTime}</div>
            <p className="text-xs text-muted-foreground">
              Response time
            </p>
          </EnhancedCardContent>
        </EnhancedCard>
      </div>

      {/* Filters and Search */}
      <EnhancedCard variant="feature">
        <EnhancedCardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search accounts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex gap-2">
              {['all', 'A+', 'A', 'B+', 'B'].map((tier) => (
                <button
                  key={tier}
                  onClick={() => setFilter(tier)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    filter === tier
                      ? 'bg-primary text-primary-foreground shadow-md'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {tier === 'all' ? 'All' : `${tier} Tier`}
                </button>
              ))}
            </div>
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      {/* Accounts List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Accounts Grid */}
        <div className="lg:col-span-2 space-y-4">
          {filteredAccounts.length === 0 ? (
            <EnhancedCard variant="feature">
              <EnhancedCardContent className="text-center py-12">
                <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No accounts found</h3>
                <p className="text-muted-foreground">
                  {searchTerm ? 'Try adjusting your search terms' : 'No accounts match the current filter'}
                </p>
              </EnhancedCardContent>
            </EnhancedCard>
          ) : (
            filteredAccounts.map((account) => (
              <EnhancedCard 
                key={account.id} 
                variant="feature" 
                className="group hover:scale-[1.02] transition-all duration-300"
              >
                <EnhancedCardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">{getPriorityIcon(account.priorityTier)}</span>
                        <div>
                          <h3 className="text-lg font-semibold">{account.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {account.city} • {account.vertical}
                          </p>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-xs font-bold ${getPriorityColor(account.priorityTier)}`}>
                          {account.priorityTier}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                        <span className="flex items-center gap-1">
                          <Phone className="h-4 w-4" />
                          {account.phone}
                        </span>
                        {account.website && (
                          <span className="flex items-center gap-1">
                            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                            Website
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                    <EnhancedButton
                      variant="default"
                      size="sm"
                      onClick={() => handleQuickAction(account, 'call')}
                      className="group-hover:shadow-lg transition-all duration-300"
                    >
                      <Phone className="h-4 w-4 mr-1" />
                      Call
                    </EnhancedButton>
                    
                    <EnhancedButton
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickAction(account, 'sms')}
                    >
                      <MessageSquare className="h-4 w-4 mr-1" />
                      SMS
                    </EnhancedButton>
                    
                    <EnhancedButton
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickAction(account, 'schedule')}
                    >
                      <Calendar className="h-4 w-4 mr-1" />
                      Schedule
                    </EnhancedButton>
                    
                    <EnhancedButton
                      variant="gold"
                      size="sm"
                      onClick={() => handleQuickAction(account, 'demo')}
                    >
                      <Bot className="h-4 w-4 mr-1" />
                      AI Demo
                    </EnhancedButton>
                    
                    <EnhancedButton
                      variant="purple"
                      size="sm"
                      onClick={() => handleQuickAction(account, 'ai')}
                    >
                      <Brain className="h-4 w-4 mr-1" />
                      AI Help
                    </EnhancedButton>
                  </div>
                </EnhancedCardContent>
              </EnhancedCard>
            ))
          )}
        </div>

        {/* AI Assistant Sidebar */}
        <div className="space-y-6">
          <EnhancedCard variant="feature" className="gradient-primary text-primary-foreground">
            <EnhancedCardHeader>
              <EnhancedCardTitle className="flex items-center">
                <Sparkles className="h-5 w-5 mr-2" />
                AI Assistant
              </EnhancedCardTitle>
              <p className="text-primary-foreground/80">
                Get personalized guidance for your calls
              </p>
            </EnhancedCardHeader>
            <EnhancedCardContent>
              <EnhancedButton 
                variant="glass" 
                className="w-full text-primary-foreground hover:bg-white/20"
                onClick={() => setShowAIAssistant(true)}
              >
                <Brain className="h-4 w-4 mr-2" />
                Open AI Assistant
              </EnhancedButton>
            </EnhancedCardContent>
          </EnhancedCard>

          {/* Quick Tips */}
          <EnhancedCard variant="feature">
            <EnhancedCardHeader>
              <EnhancedCardTitle>Quick Tips</EnhancedCardTitle>
            </EnhancedCardHeader>
            <EnhancedCardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium">Best Call Times</p>
                  <p className="text-xs text-muted-foreground">9-11 AM and 2-4 PM typically have higher connect rates</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-purple-100 text-purple-600">
                  <Brain className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium">AI Scripts</p>
                  <p className="text-xs text-muted-foreground">Use AI Assistant to generate personalized call scripts</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-green-100 text-green-600">
                  <Zap className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium">Quick Actions</p>
                  <p className="text-xs text-muted-foreground">Use the action buttons to streamline your workflow</p>
                </div>
              </div>
            </EnhancedCardContent>
          </EnhancedCard>
        </div>
      </div>

      {/* Modals */}
      {selected && (
        <>
          {/* SMS Composer */}
          {showSmsComposer && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">Send SMS to {selected.name}</h2>
                    <EnhancedButton
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setShowSmsComposer(false);
                        setSelected(null);
                      }}
                    >
                      ×
                    </EnhancedButton>
                  </div>
                  <SmsComposer 
                    accountId={selected.id}
                    to={selected.phone}
                    onSent={() => {
                      setShowSmsComposer(false);
                      setSelected(null);
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Cal.com Scheduler */}
          {showCalComScheduler && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">Schedule with {selected.name}</h2>
                    <EnhancedButton
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setShowCalComScheduler(false);
                        setSelected(null);
                      }}
                    >
                      ×
                    </EnhancedButton>
                  </div>
                  <CalComScheduler 
                    accountId={selected.id}
                    accountName={selected.name}
                    onBookingCreated={(bookingId) => {
                      console.log('Booking created:', bookingId);
                      setShowCalComScheduler(false);
                      setSelected(null);
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Retell Demo Call */}
          {showRetellDemo && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">AI Demo Call for {selected.name}</h2>
                    <EnhancedButton
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setShowRetellDemo(false);
                        setSelected(null);
                      }}
                    >
                      ×
                    </EnhancedButton>
                  </div>
                  <RetellDemoCall 
                    accountId={selected.id}
                    accountName={selected.name}
                    defaultPhoneNumber={selected.phone}
                    onCallInitiated={(callId) => {
                      console.log('Demo call initiated:', callId);
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* AI Assistant */}
          {showAIAssistant && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">AI Research Assistant for {selected.name}</h2>
                    <EnhancedButton
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setShowAIAssistant(false);
                        setSelected(null);
                      }}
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
        </>
      )}
    </div>
  );
}


