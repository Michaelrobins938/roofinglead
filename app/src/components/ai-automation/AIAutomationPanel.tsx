'use client';

import { useState, useEffect } from 'react';
import { Bot, Zap, MessageSquare, Phone, Target, Users, Activity, TrendingUp } from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { useToast } from '@/components/ui/toast-system';

interface AutomationStats {
  aiCallsCompleted: number;
  aiMessagesSent: number;
  leadsQualified: number;
  timeSaved: number; // in minutes
}

interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  action: string;
  active: boolean;
}

export const AIAutomationPanel = () => {
  const [stats, setStats] = useState<AutomationStats>({
    aiCallsCompleted: 0,
    aiMessagesSent: 0,
    leadsQualified: 0,
    timeSaved: 0
  });
  
  const [rules, setRules] = useState<AutomationRule[]>([
    {
      id: '1',
      name: 'Follow-up Messages',
      trigger: 'Lead engagement',
      action: 'Send personalized message',
      active: true
    },
    {
      id: '2',
      name: 'Lead Scoring',
      trigger: 'New lead',
      action: 'Apply A/B scoring',
      active: true
    },
    {
      id: '3',
      name: 'Appointment Scheduling',
      trigger: 'Demo interest',
      action: 'Schedule meeting',
      active: false
    }
  ]);
  
  const [loading, setLoading] = useState(true);
  const { success } = useToast();

  useEffect(() => {
    // Simulate fetching automation stats
    const fetchStats = async () => {
      setLoading(true);
      // Simulate API call
      setTimeout(() => {
        setStats({
          aiCallsCompleted: 142,
          aiMessagesSent: 287,
          leadsQualified: 32,
          timeSaved: 156
        });
        setLoading(false);
      }, 800);
    };

    fetchStats();
  }, []);

  const toggleRule = (id: string) => {
    setRules(rules.map(rule => 
      rule.id === id ? { ...rule, active: !rule.active } : rule
    ));
    
    const rule = rules.find(r => r.id === id);
    if (rule) {
      success(
        `Automation Rule ${rule.name}`, 
        `Rule ${rule.active ? 'deactivated' : 'activated'} successfully`
      );
    }
  };

  const handleRunAutomation = () => {
    success('AI Automation', 'Running automation sequence...');
    // Simulate running automation
    setStats(prev => ({
      ...prev,
      aiCallsCompleted: prev.aiCallsCompleted + 10,
      aiMessagesSent: prev.aiMessagesSent + 25,
      timeSaved: prev.timeSaved + 45
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
            <Bot className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold heading-luxury">AI Automation Hub</h3>
            <p className="text-sm text-muted-foreground font-elegant">
              Scale your width while focusing on depth
            </p>
          </div>
        </div>
        <EnhancedButton onClick={handleRunAutomation} className="btn-luxury">
          <Zap className="h-4 w-4 mr-2" />
          Run Automation
        </EnhancedButton>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full mb-2 bg-blue-500/10">
              <Phone className="h-5 w-5 text-blue-400" />
            </div>
            <p className="text-sm text-muted-foreground">AI Calls</p>
            <p className="text-xl font-bold heading-luxury">{stats.aiCallsCompleted}</p>
          </div>
        </EnhancedCard>

        <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full mb-2 bg-green-500/10">
              <MessageSquare className="h-5 w-5 text-green-400" />
            </div>
            <p className="text-sm text-muted-foreground">Messages Sent</p>
            <p className="text-xl font-bold heading-luxury">{stats.aiMessagesSent}</p>
          </div>
        </EnhancedCard>

        <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full mb-2 bg-purple-500/10">
              <Target className="h-5 w-5 text-purple-400" />
            </div>
            <p className="text-sm text-muted-foreground">Leads Qualified</p>
            <p className="text-xl font-bold heading-luxury">{stats.leadsQualified}</p>
          </div>
        </EnhancedCard>

        <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full mb-2 bg-orange-500/10">
              <Activity className="h-5 w-5 text-orange-400" />
            </div>
            <p className="text-sm text-muted-foreground">Time Saved</p>
            <p className="text-xl font-bold heading-luxury">{stats.timeSaved}m</p>
          </div>
        </EnhancedCard>
      </div>

      {/* Automation Rules */}
      <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
        <EnhancedCardHeader>
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            <EnhancedCardTitle>Automation Rules</EnhancedCardTitle>
          </div>
          <p className="text-sm text-muted-foreground font-elegant">
            Define what AI handles at scale
          </p>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="space-y-4">
            {rules.map((rule) => (
              <div key={rule.id} className="flex items-center justify-between p-4 border border-[rgb(30,35,40)] rounded-lg bg-[rgb(23,26,30)]">
                <div>
                  <h4 className="font-medium text-foreground">{rule.name}</h4>
                  <p className="text-sm text-muted-foreground">
                    When {rule.trigger}, {rule.action.toLowerCase()}
                  </p>
                </div>
                <EnhancedButton
                  onClick={() => toggleRule(rule.id)}
                  className={`px-4 ${rule.active ? 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'}`}
                >
                  {rule.active ? 'Active' : 'Inactive'}
                </EnhancedButton>
              </div>
            ))}
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      {/* Value Proposition */}
      <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-gold" />
            Scale Width, Own Depth
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <p className="font-elegant text-muted-foreground">
            "Let AI win me the minute; I'll spend it making you remember me."
            Leverage AI to handle repetitive tasks and volume, then invest the reclaimed time 
            in meaningful human connections that build lasting relationships.
          </p>
        </EnhancedCardContent>
      </EnhancedCard>
    </div>
  );
};