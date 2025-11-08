"use client";

import { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  Phone, 
  Mail, 
  Calendar, 
  Clock, 
  Users, 
  Target, 
  Zap, 
  CheckCircle, 
  AlertCircle,
  Play,
  Pause,
  Settings,
  Plus,
  Edit,
  Trash2,
  Send,
  Eye,
  EyeOff,
  BarChart3,
  TrendingUp,
  RefreshCw
} from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

interface FollowUpSequence {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  trigger: 'immediate' | '1day' | '3days' | '1week' | 'custom';
  steps: FollowUpStep[];
  conversionRate: number;
  totalSent: number;
  totalResponses: number;
  industry: string;
  priority: 'high' | 'medium' | 'low';
}

interface FollowUpStep {
  id: string;
  type: 'email' | 'sms' | 'call' | 'linkedin';
  delay: number; // in hours
  subject?: string;
  content: string;
  isActive: boolean;
  responseRate: number;
}

interface Campaign {
  id: string;
  name: string;
  sequence: FollowUpSequence;
  accounts: string[];
  status: 'draft' | 'active' | 'paused' | 'completed';
  startDate: string;
  endDate?: string;
  results: {
    totalSent: number;
    totalResponses: number;
    totalConversions: number;
    conversionRate: number;
  };
}

export function AutomatedFollowUp() {
  const [sequences, setSequences] = useState<FollowUpSequence[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedSequence, setSelectedSequence] = useState<FollowUpSequence | null>(null);
  const [showCreateSequence, setShowCreateSequence] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      // Mock data - in production, this would fetch from API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSequences([
        {
          id: '1',
          name: 'High Priority Tech Companies',
          description: 'Automated follow-up for high-value tech prospects',
          isActive: true,
          trigger: 'immediate',
          industry: 'Technology',
          priority: 'high',
          conversionRate: 28.5,
          totalSent: 156,
          totalResponses: 44,
          steps: [
            {
              id: '1-1',
              type: 'email',
              delay: 0,
              subject: 'Quick follow-up on AI voice receptionist demo',
              content: 'Hi [Name], Thanks for your interest in our AI voice receptionist solution. I wanted to follow up on our conversation and see if you\'d like to schedule a personalized demo. Our system has helped tech companies like yours reduce missed calls by 85% and improve customer satisfaction. Would you be available for a 15-minute call this week?',
              isActive: true,
              responseRate: 32.1
            },
            {
              id: '1-2',
              type: 'sms',
              delay: 24,
              content: 'Hi [Name], just following up on the AI voice receptionist demo. Quick question - what\'s your biggest challenge with call handling right now?',
              isActive: true,
              responseRate: 18.7
            },
            {
              id: '1-3',
              type: 'email',
              delay: 72,
              subject: 'Case study: How TechCorp reduced call costs by 60%',
              content: 'Hi [Name], I thought you might find this case study interesting. TechCorp, a similar tech company, reduced their call handling costs by 60% using our AI voice receptionist. They now handle 3x more calls with the same staff. Would you like to see how this could work for [Company]?',
              isActive: true,
              responseRate: 24.3
            }
          ]
        },
        {
          id: '2',
          name: 'Healthcare Practices',
          description: 'Specialized follow-up for medical and dental practices',
          isActive: true,
          trigger: '1day',
          industry: 'Healthcare',
          priority: 'high',
          conversionRate: 22.1,
          totalSent: 89,
          totalResponses: 20,
          steps: [
            {
              id: '2-1',
              type: 'email',
              delay: 24,
              subject: 'HIPAA-compliant AI receptionist for healthcare',
              content: 'Hi [Name], I wanted to follow up on our discussion about AI voice receptionists for healthcare practices. Our solution is fully HIPAA-compliant and has helped medical practices improve patient communication while maintaining privacy standards. Would you like to see a demo?',
              isActive: true,
              responseRate: 28.9
            },
            {
              id: '2-2',
              type: 'call',
              delay: 48,
              content: 'Follow-up call to discuss HIPAA compliance and patient communication improvements',
              isActive: true,
              responseRate: 15.2
            }
          ]
        }
      ]);

      setCampaigns([
        {
          id: '1',
          name: 'Q4 Tech Outreach',
          sequence: {
            id: '1',
            name: 'High Priority Tech Companies',
            description: 'Automated follow-up for high-value tech prospects',
            isActive: true,
            trigger: 'immediate',
            steps: [],
            conversionRate: 28.5,
            totalSent: 156,
            totalResponses: 44,
            industry: 'Technology',
            priority: 'high'
          },
          accounts: ['1', '2', '3'],
          status: 'active',
          startDate: '2024-10-01',
          results: {
            totalSent: 156,
            totalResponses: 44,
            totalConversions: 12,
            conversionRate: 7.7
          }
        }
      ]);

    } catch (error) {
      console.error('Error loading follow-up data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-500 bg-green-100';
      case 'paused': return 'text-yellow-500 bg-yellow-100';
      case 'completed': return 'text-blue-500 bg-blue-100';
      case 'draft': return 'text-gray-500 bg-gray-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'email': return <Mail className="h-4 w-4" />;
      case 'sms': return <MessageSquare className="h-4 w-4" />;
      case 'call': return <Phone className="h-4 w-4" />;
      case 'linkedin': return <Users className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const formatDelay = (hours: number) => {
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    return `${days}d`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="luxury-card">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="flex items-center text-xl font-semibold heading-luxury mb-2">
                <Zap className="h-6 w-6 mr-2 text-gold" />
                Automated Follow-Up System
              </h2>
              <p className="text-muted-foreground font-elegant">
                Increase conversion rates with AI-powered follow-up sequences
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowCreateSequence(true)}
                className="btn-luxury text-sm px-4 py-2"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Sequence
              </button>
              <button
                onClick={loadData}
                disabled={isLoading}
                className="btn-elegant text-sm px-3 py-1"
              >
                <RefreshCw className={cn("h-4 w-4 mr-1", isLoading && "animate-spin")} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">Active Sequences</p>
                <p className="text-2xl font-bold heading-luxury">{sequences.filter(s => s.isActive).length}</p>
              </div>
              <Play className="h-8 w-8 text-green-500" />
            </div>
          </div>
        </div>

        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">Avg Conversion Rate</p>
                <p className="text-2xl font-bold heading-luxury">
                  {sequences.length > 0 ? (sequences.reduce((acc, s) => acc + s.conversionRate, 0) / sequences.length).toFixed(1) : 0}%
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-gold" />
            </div>
          </div>
        </div>

        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">Total Messages Sent</p>
                <p className="text-2xl font-bold heading-luxury">
                  {sequences.reduce((acc, s) => acc + s.totalSent, 0)}
                </p>
              </div>
              <Send className="h-8 w-8 text-blue-500" />
            </div>
          </div>
        </div>

        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">Total Responses</p>
                <p className="text-2xl font-bold heading-luxury">
                  {sequences.reduce((acc, s) => acc + s.totalResponses, 0)}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Follow-Up Sequences */}
        <div className="luxury-card">
          <div className="p-6">
            <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
              <Target className="h-5 w-5 mr-2 text-gold" />
              Follow-Up Sequences
            </h3>
            <div className="space-y-4">
              {sequences.map((sequence) => (
                <div
                  key={sequence.id}
                  className="p-4 border border-gold/20 rounded-lg hover:border-gold/40 transition-colors cursor-pointer"
                  onClick={() => setSelectedSequence(sequence)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-semibold text-text">{sequence.name}</h4>
                      <p className="text-sm text-muted-foreground">{sequence.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn("px-2 py-1 rounded-full text-xs font-medium", 
                        sequence.isActive ? "text-green-500 bg-green-100" : "text-gray-500 bg-gray-100"
                      )}>
                        {sequence.isActive ? 'Active' : 'Inactive'}
                      </span>
                      <span className={cn("px-2 py-1 rounded-full text-xs font-medium", 
                        sequence.priority === 'high' ? "text-red-500 bg-red-100" :
                        sequence.priority === 'medium' ? "text-yellow-500 bg-yellow-100" :
                        "text-blue-500 bg-blue-100"
                      )}>
                        {sequence.priority} priority
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Industry</p>
                      <p className="font-semibold">{sequence.industry}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Conversion Rate</p>
                      <p className="font-semibold text-green-500">{sequence.conversionRate}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Steps</p>
                      <p className="font-semibold">{sequence.steps.length}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Active Campaigns */}
        <div className="luxury-card">
          <div className="p-6">
            <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
              <BarChart3 className="h-5 w-5 mr-2 text-gold" />
              Active Campaigns
            </h3>
            <div className="space-y-4">
              {campaigns.map((campaign) => (
                <div
                  key={campaign.id}
                  className="p-4 border border-gold/20 rounded-lg hover:border-gold/40 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-semibold text-text">{campaign.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {campaign.sequence?.name || 'No sequence'} • {campaign.accounts?.length || 0} accounts
                      </p>
                    </div>
                    <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getStatusColor(campaign.status))}>
                      {campaign.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Messages Sent</p>
                      <p className="font-semibold">{campaign.results?.totalSent || 0}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Responses</p>
                      <p className="font-semibold text-green-500">{campaign.results?.totalResponses || 0}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Conversions</p>
                      <p className="font-semibold text-gold">{campaign.results?.totalConversions || 0}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Conversion Rate</p>
                      <p className="font-semibold text-green-500">{campaign.results?.conversionRate || 0}%</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Sequence Details */}
      {selectedSequence && (
        <div className="luxury-card">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="flex items-center text-lg font-semibold heading-luxury">
                <Settings className="h-5 w-5 mr-2 text-gold" />
                {selectedSequence.name} - Steps
              </h3>
              <button
                onClick={() => setSelectedSequence(null)}
                className="btn-elegant text-sm px-3 py-1"
              >
                Close
              </button>
            </div>
            <div className="space-y-4">
              {selectedSequence.steps.map((step, index) => (
                <div
                  key={step.id}
                  className="p-4 border border-gold/20 rounded-lg"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-sm font-semibold">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-semibold text-text flex items-center gap-2">
                          {getTypeIcon(step.type)}
                          {step.type.toUpperCase()} - {formatDelay(step.delay)} delay
                        </h4>
                        {step.subject && (
                          <p className="text-sm text-muted-foreground">Subject: {step.subject}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {step.responseRate}% response rate
                      </span>
                      <Switch
                        checked={step.isActive}
                        onCheckedChange={(checked) => {
                          // Handle step toggle
                        }}
                      />
                    </div>
                  </div>
                  <div className="ml-11">
                    <p className="text-sm text-text bg-surface/50 p-3 rounded border">
                      {step.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
