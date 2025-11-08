'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  MessageSquare, 
  Mail, 
  Phone, 
  Globe,
  Smartphone,
  Bot,
  TrendingUp,
  Target,
  Zap,
  Send,
  Settings,
  User,
  Check,
  Clock
} from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface ChannelOptimization {
  id: string;
  accountId: string;
  accountName: string;
  preferredChannel: string;
  effectivenessScore: number; // 0-100
  lastUsedAt?: string;
  totalEngagements: number;
  successRate?: number;
  createdAt: string;
}

interface AIGeneratedContent {
  id: string;
  userId?: string;
  accountId?: string;
  channel: string;
  content: string;
  originalPrompt?: string;
  personalization?: any;
  isUsed: boolean;
  usedAt?: string;
  engagementRate?: number;
  createdAt: string;
}

interface Contact {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  socialHandles?: {
    linkedin?: string;
    whatsapp?: string;
    messenger?: string;
  };
}

const ChannelOptimization = () => {
  const [channelData, setChannelData] = useState<ChannelOptimization[]>([]);
  const [aiContent, setAiContent] = useState<AIGeneratedContent[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<string>('');
  const [selectedChannel, setSelectedChannel] = useState<string>('SMS');
  const [messageContent, setMessageContent] = useState('');
  const [loading, setLoading] = useState(true);

  // Mock data initialization
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      const mockChannelData: ChannelOptimization[] = [
        {
          id: '1',
          accountId: 'acc-1',
          accountName: 'Tech Solutions Inc.',
          preferredChannel: 'CALL',
          effectivenessScore: 87,
          lastUsedAt: '2024-10-15T09:30:00Z',
          totalEngagements: 12,
          successRate: 0.75,
          createdAt: '2024-10-10T14:20:00Z'
        },
        {
          id: '2',
          accountId: 'acc-2',
          accountName: 'Marketing Pros LLC',
          preferredChannel: 'EMAIL',
          effectivenessScore: 92,
          lastUsedAt: '2024-10-15T11:15:00Z',
          totalEngagements: 8,
          successRate: 0.82,
          createdAt: '2024-10-12T10:45:00Z'
        },
        {
          id: '3',
          accountId: 'acc-3',
          accountName: 'Retail Dynamics',
          preferredChannel: 'SMS',
          effectivenessScore: 76,
          lastUsedAt: '2024-10-14T16:20:00Z',
          totalEngagements: 15,
          successRate: 0.68,
          createdAt: '2024-10-11T08:30:00Z'
        }
      ];

      const mockAiContent: AIGeneratedContent[] = [
        {
          id: '1',
          accountId: 'acc-1',
          channel: 'SMS',
          content: 'Hi [Name], following up on our conversation about AI solutions. Are you available for a quick demo this week?',
          originalPrompt: 'Create follow-up SMS for AI demo',
          personalization: { name: 'John' },
          isUsed: true,
          usedAt: '2024-10-15T09:30:00Z',
          engagementRate: 0.78,
          createdAt: '2024-10-15T09:00:00Z'
        },
        {
          id: '2',
          accountId: 'acc-2',
          channel: 'EMAIL',
          content: 'Dear [Name],\n\nThank you for your interest in our AI voice agent solution. Based on our discussion, I\'ve prepared a tailored demo that showcases exactly how we can help [Company] improve lead conversion by 45%.\n\nWould you be available for a 15-minute demo this Thursday or Friday?',
          originalPrompt: 'Create personalized email for demo follow-up',
          personalization: { name: 'Sarah', company: 'Marketing Pros' },
          isUsed: false,
          engagementRate: 0.85,
          createdAt: '2024-10-15T10:15:00Z'
        }
      ];

      const mockContacts: Contact[] = [
        { 
          id: 'cont-1', 
          name: 'John Smith', 
          email: 'john@techsolutions.com', 
          phone: '(555) 123-4567',
          socialHandles: {
            linkedin: 'john-smith',
            whatsapp: '+15551234567'
          }
        },
        { 
          id: 'cont-2', 
          name: 'Sarah Johnson', 
          email: 'sarah@marketingpros.com', 
          phone: '(555) 987-6543',
          socialHandles: {
            linkedin: 'sarah-johnson'
          }
        },
        { 
          id: 'cont-3', 
          name: 'Mike Davis', 
          email: 'mike@retaildynamics.com', 
          phone: '(555) 456-7890'
        }
      ];

      setChannelData(mockChannelData);
      setAiContent(mockAiContent);
      setContacts(mockContacts);
      setSelectedContact('cont-1');
      setMessageContent(mockAiContent[0].content);
      setLoading(false);
    }, 800);
  }, []);

  const handleSendMessage = () => {
    // Simulate sending message
    console.log('Sending message via', selectedChannel, 'to', selectedContact);
    setMessageContent('');
  };

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'SMS': return <MessageSquare className="h-4 w-4" />;
      case 'EMAIL': return <Mail className="h-4 w-4" />;
      case 'CALL': return <Phone className="h-4 w-4" />;
      case 'LINKEDIN': return <Globe className="h-4 w-4" />;
      case 'WHATSAPP': return <Smartphone className="h-4 w-4" />;
      case 'MESSENGER': return <MessageSquare className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const getChannelColor = (channel: string) => {
    switch (channel) {
      case 'SMS': return 'text-blue-600 bg-blue-100';
      case 'EMAIL': return 'text-green-600 bg-green-100';
      case 'CALL': return 'text-purple-600 bg-purple-100';
      case 'LINKEDIN': return 'text-blue-500 bg-blue-50';
      case 'WHATSAPP': return 'text-green-500 bg-green-50';
      case 'MESSENGER': return 'text-blue-700 bg-blue-50';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Channel Optimization
          </CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Multi-Channel Outreach Optimization
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                AI-prioritized channels with personalized message generation
              </p>
            </div>
            {isFeatureEnabled('AI_MULTICHANNEL_PERSONALIZATION') && (
              <Badge variant="outline">
                <Bot className="h-3 w-3 mr-1" />
                AI-Powered
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Channel Optimization Panel */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-medium flex items-center gap-2">
                <Target className="h-4 w-4" />
                Channel Effectiveness by Contact
              </h3>
              
              <div className="space-y-4">
                {channelData.map(data => (
                  <div key={data.id} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium">{data.accountName}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={getChannelColor(data.preferredChannel)}>
                            {getChannelIcon(data.preferredChannel)}
                            <span className="ml-1">{data.preferredChannel}</span>
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            Engagements: {data.totalEngagements}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">
                          Score: {data.effectivenessScore}/100
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Success: {data.successRate ? `${(data.successRate * 100).toFixed(1)}%` : 'N/A'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-muted-foreground">Effectiveness</span>
                        <span className="text-sm font-medium">{data.effectivenessScore}%</span>
                      </div>
                      <Progress value={data.effectivenessScore} className="h-2" />
                    </div>
                    
                    {data.lastUsedAt && (
                      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>Last used {new Date(data.lastUsedAt).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Messaging Panel */}
            <div className="space-y-4">
              <h3 className="font-medium flex items-center gap-2">
                <Send className="h-4 w-4" />
                Multi-Channel Outreach
              </h3>
              
              <div className="border rounded-lg p-4">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Select Contact</label>
                    <select
                      value={selectedContact}
                      onChange={(e) => setSelectedContact(e.target.value)}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      {contacts.map(contact => (
                        <option key={contact.id} value={contact.id}>
                          {contact.name} - {contact.email || contact.phone}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1 block">Channel</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['SMS', 'EMAIL', 'CALL'].map(channel => (
                        <Button
                          key={channel}
                          variant={selectedChannel === channel ? 'default' : 'outline'}
                          size="sm"
                          className="text-xs"
                          onClick={() => setSelectedChannel(channel)}
                        >
                          {getChannelIcon(channel)}
                          <span className="ml-1">{channel}</span>
                        </Button>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1 block">Message</label>
                    <Textarea
                      value={messageContent}
                      onChange={(e) => setMessageContent(e.target.value)}
                      placeholder="Type your message or use AI-generated content..."
                      rows={4}
                    />
                  </div>
                  
                  <Button className="w-full" onClick={handleSendMessage}>
                    <Send className="h-4 w-4 mr-2" />
                    Send via {selectedChannel}
                  </Button>
                  
                  {isFeatureEnabled('AI_MULTICHANNEL_PERSONALIZATION') && (
                    <div className="pt-2">
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-sm font-medium">AI Suggestions</label>
                        <Button variant="outline" size="sm">
                          <Bot className="h-3 w-3 mr-1" />
                          Generate
                        </Button>
                      </div>
                      
                      {aiContent.filter(c => !c.isUsed).slice(0, 2).map(content => (
                        <div 
                          key={content.id} 
                          className="border rounded p-2 mb-2 text-xs cursor-pointer hover:bg-muted"
                          onClick={() => setMessageContent(content.content)}
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-1 mb-1">
                              {getChannelIcon(content.channel)}
                              <span className="font-medium capitalize">{content.channel.toLowerCase()}</span>
                              <Badge variant="outline" className="text-xs ml-1">
                                {(content.engagementRate! * 100).toFixed(0)}% ER
                              </Badge>
                            </div>
                            <Badge variant="secondary" className="text-xs">
                              <Bot className="h-2 w-2 mr-1" />
                              AI
                            </Badge>
                          </div>
                          <p className="truncate">{content.content}</p>
                          <div className="text-xs text-muted-foreground mt-1">
                            {content.originalPrompt}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Content Generation */}
      {isFeatureEnabled('AI_MULTICHANNEL_PERSONALIZATION') && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              AI Content Suggestions
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              AI-generated, personalized content for each channel
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {aiContent.map(content => (
                <div key={content.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      {getChannelIcon(content.channel)}
                      <span className="font-medium capitalize">{content.channel.toLowerCase()}</span>
                      {content.isUsed && (
                        <Badge variant="outline" className="text-xs">
                          <Check className="h-3 w-3 mr-1" />
                          Used
                        </Badge>
                      )}
                    </div>
                    {content.engagementRate && (
                      <Badge variant="outline" className="text-xs">
                        {(content.engagementRate * 100).toFixed(0)}% ER
                      </Badge>
                    )}
                  </div>
                  
                  <div className="text-sm mb-2 line-clamp-2">
                    {content.content}
                  </div>
                  
                  {content.originalPrompt && (
                    <div className="text-xs text-muted-foreground mb-2">
                      <span className="font-medium">Prompt:</span> {content.originalPrompt}
                    </div>
                  )}
                  
                  <div className="flex justify-end">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => setMessageContent(content.content)}
                    >
                      Use This Content
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex justify-end mt-4">
              <Button variant="outline">
                <Bot className="h-4 w-4 mr-2" />
                Generate More Content
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Social Media Integration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Social Media Integration
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            LinkedIn, WhatsApp, and Messenger outreach capabilities
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4 text-center">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-3">
                <Globe className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-medium mb-1">LinkedIn</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Connect and message prospects on LinkedIn
              </p>
              <Button size="sm" variant="outline" className="w-full">
                Connect
              </Button>
            </div>
            
            <div className="border rounded-lg p-4 text-center">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
                <Smartphone className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-medium mb-1">WhatsApp</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Send personalized messages via WhatsApp
              </p>
              <Button size="sm" variant="outline" className="w-full">
                Enable
              </Button>
            </div>
            
            <div className="border rounded-lg p-4 text-center">
              <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-3">
                <MessageSquare className="h-6 w-6 text-blue-700" />
              </div>
              <h3 className="font-medium mb-1">Messenger</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Automated Facebook Messenger sequences
              </p>
              <Button size="sm" variant="outline" className="w-full">
                Setup
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { ChannelOptimization };