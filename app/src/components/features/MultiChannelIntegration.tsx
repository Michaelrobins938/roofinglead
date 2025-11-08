'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Smartphone,
  Globe,
  Users,
  MessageSquare,
  Bot,
  Zap,
  Settings,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Link,
  Send,
  SmartphoneIcon
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface Integration {
  id: string;
  name: string;
  provider: 'whatsapp' | 'linkedin' | 'slack' | 'stripe' | 'tiktok' | 'other';
  status: 'connected' | 'disconnected' | 'pending';
  lastSync: string | null;
  apiKey: string;
  config: Record<string, any>;
  createdAt: string;
}

interface OutboundMessage {
  id: string;
  platform: 'whatsapp' | 'linkedin' | 'sms';
  recipient: string;
  content: string;
  scheduledTime: string;
  status: 'sent' | 'scheduled' | 'failed' | 'delivered';
  sentAt?: string;
  leadId?: string;
}

const MultiChannelIntegration = () => {
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: 'wa-1',
      name: 'WhatsApp Business',
      provider: 'whatsapp',
      status: 'connected',
      lastSync: '2024-10-15T10:30:00Z',
      apiKey: '••••••••••••••••',
      config: { 
        businessId: '123456789', 
        phoneNumberId: '987654321',
        webhookUrl: 'https://api.forsythe.com/whatsapp/webhook'
      },
      createdAt: '2024-09-20T08:00:00Z'
    },
    {
      id: 'ln-1',
      name: 'LinkedIn Sales Navigator',
      provider: 'linkedin',
      status: 'connected',
      lastSync: '2024-10-15T14:20:00Z',
      apiKey: '••••••••••••••••',
      config: { 
        accountId: 'linkedin-account-123',
        permissions: ['r_liteprofile', 'w_member_social', 'r_emailaddress']
      },
      createdAt: '2024-09-25T09:15:00Z'
    },
    {
      id: 'sl-1',
      name: 'Slack Notifications',
      provider: 'slack',
      status: 'disconnected',
      lastSync: null,
      apiKey: '',
      config: {},
      createdAt: '2024-10-01T11:30:00Z'
    }
  ]);
  
  const [outboundMessages, setOutboundMessages] = useState<OutboundMessage[]>([
    {
      id: 'msg-1',
      platform: 'whatsapp',
      recipient: '+15551234567',
      content: 'Hi there! Just wanted to follow up on our conversation about AI solutions.',
      scheduledTime: '2024-10-15T11:00:00Z',
      status: 'sent',
      sentAt: '2024-10-15T11:02:00Z'
    },
    {
      id: 'msg-2',
      platform: 'linkedin',
      recipient: 'john-smith',
      content: 'Hi John, I came across your post about sales automation. I have some insights that might interest you.',
      scheduledTime: '2024-10-15T14:00:00Z',
      status: 'scheduled'
    },
    {
      id: 'msg-3',
      platform: 'whatsapp',
      recipient: '+15559876543',
      content: 'Hello! Following up on our demo request. Are you still interested in a product walkthrough?',
      scheduledTime: '2024-10-15T15:30:00Z',
      status: 'scheduled'
    }
  ]);
  
  const [newIntegration, setNewIntegration] = useState({
    provider: 'whatsapp' as 'whatsapp' | 'linkedin' | 'slack' | 'stripe' | 'tiktok' | 'other',
    name: '',
    apiKey: ''
  });
  
  const [messageQueue, setMessageQueue] = useState({
    platform: 'whatsapp' as 'whatsapp' | 'linkedin' | 'sms',
    recipient: '',
    content: ''
  });
  
  const [loading, setLoading] = useState(true);

  // Mock data initialization
  useEffect(() => {
    // Simulate API call to load integrations
    setTimeout(() => {
      setLoading(false);
    }, 600);
  }, []);

  const handleConnectIntegration = () => {
    if (!newIntegration.name || !newIntegration.apiKey) return;
    
    const newIntegrationObj: Integration = {
      id: `${newIntegration.provider.substring(0,2)}-${Date.now()}`,
      name: newIntegration.name,
      provider: newIntegration.provider,
      status: 'pending',
      lastSync: null,
      apiKey: '••••••••••••••••',
      config: {},
      createdAt: new Date().toISOString()
    };
    
    setIntegrations([...integrations, newIntegrationObj]);
    setNewIntegration({ provider: 'whatsapp', name: '', apiKey: '' });
  };

  const handleSendMessage = () => {
    if (!messageQueue.content || !messageQueue.recipient) return;
    
    const newMessage: OutboundMessage = {
      id: `msg-${Date.now()}`,
      platform: messageQueue.platform,
      recipient: messageQueue.recipient,
      content: messageQueue.content,
      scheduledTime: new Date().toISOString(),
      status: 'scheduled'
    };
    
    setOutboundMessages([newMessage, ...outboundMessages]);
    setMessageQueue({
      platform: 'whatsapp',
      recipient: '',
      content: ''
    });
  };

  const toggleIntegration = (integrationId: string) => {
    setIntegrations(integrations.map(int => 
      int.id === integrationId 
        ? { 
            ...int, 
            status: int.status === 'connected' ? 'disconnected' : 'connected',
            lastSync: int.status === 'connected' ? null : new Date().toISOString()
          } 
        : int
    ));
  };

  const getProviderIcon = (provider: string) => {
    switch (provider) {
      case 'whatsapp': return <Smartphone className="h-5 w-5 text-green-500" />;
      case 'linkedin': return <Users className="h-5 w-5 text-blue-500" />;
      case 'slack': return <MessageSquare className="h-5 w-5 text-purple-500" />;
      case 'stripe': return <Zap className="h-5 w-5 text-indigo-500" />;
      case 'tiktok': return <Globe className="h-5 w-5 text-pink-500" />;
      default: return <Settings className="h-5 w-5 text-gray-500" />;
    }
  };

  const getProviderColor = (provider: string) => {
    switch (provider) {
      case 'whatsapp': return 'bg-green-100 text-green-800';
      case 'linkedin': return 'bg-blue-100 text-blue-800';
      case 'slack': return 'bg-purple-100 text-purple-800';
      case 'stripe': return 'bg-indigo-100 text-indigo-800';
      case 'tiktok': return 'bg-pink-100 text-pink-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-green-100 text-green-800';
      case 'disconnected': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTime = (dateString: string | null) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Multi-Channel API Integrations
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
                <Globe className="h-5 w-5" />
                Multi-Channel API Integrations
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Native WhatsApp, LinkedIn, and other API integrations
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Integration Management */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-medium flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Connected Services
              </h3>
              
              <div className="space-y-4">
                {integrations.map(integration => (
                  <div key={integration.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        {getProviderIcon(integration.provider)}
                        <div>
                          <h3 className="font-medium">{integration.name}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={getProviderColor(integration.provider)}>
                              {integration.provider}
                            </Badge>
                            <Badge className={getStatusColor(integration.status)}>
                              {integration.status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end gap-2">
                        <Button 
                          size="sm" 
                          variant={integration.status === 'connected' ? 'outline' : 'default'}
                          onClick={() => toggleIntegration(integration.id)}
                        >
                          {integration.status === 'connected' ? 'Disconnect' : 'Connect'}
                        </Button>
                        
                        <div className="text-xs text-muted-foreground">
                          Last sync: {formatTime(integration.lastSync)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-3 pt-3 border-t text-sm">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground">Connected</p>
                          <p className="font-medium">{new Date(integration.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">API Key</p>
                          <p className="font-mono text-xs">{integration.apiKey}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Add New Integration */}
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="text-lg">Connect New Service</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Service Provider</label>
                      <select
                        value={newIntegration.provider}
                        onChange={(e) => setNewIntegration({...newIntegration, provider: e.target.value as any})}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      >
                        <option value="whatsapp">WhatsApp Business</option>
                        <option value="linkedin">LinkedIn Sales Navigator</option>
                        <option value="slack">Slack</option>
                        <option value="stripe">Stripe</option>
                        <option value="tiktok">TikTok</option>
                        <option value="other">Other API</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-1 block">Integration Name</label>
                      <Input
                        value={newIntegration.name}
                        onChange={(e) => setNewIntegration({...newIntegration, name: e.target.value})}
                        placeholder="e.g. WhatsApp Business Account"
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-1 block">API Key / Credentials</label>
                      <Input
                        type="password"
                        value={newIntegration.apiKey}
                        onChange={(e) => setNewIntegration({...newIntegration, apiKey: e.target.value})}
                        placeholder="Enter API key or credentials"
                      />
                    </div>
                    
                    <Button onClick={handleConnectIntegration} className="w-full">
                      <Link className="h-4 w-4 mr-2" />
                      Connect Service
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Outbound Messaging */}
            <div className="space-y-4">
              <h3 className="font-medium flex items-center gap-2">
                <Send className="h-4 w-4" />
                Outbound Messaging
              </h3>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Send Message</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Platform</label>
                      <select
                        value={messageQueue.platform}
                        onChange={(e) => setMessageQueue({...messageQueue, platform: e.target.value as any})}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      >
                        <option value="whatsapp">WhatsApp</option>
                        <option value="linkedin">LinkedIn</option>
                        <option value="sms">SMS</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-1 block">Recipient</label>
                      <Input
                        value={messageQueue.recipient}
                        onChange={(e) => setMessageQueue({...messageQueue, recipient: e.target.value})}
                        placeholder="Phone number or handle"
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-1 block">Message</label>
                      <Textarea
                        value={messageQueue.content}
                        onChange={(e) => setMessageQueue({...messageQueue, content: e.target.value})}
                        placeholder="Type your message..."
                        rows={3}
                      />
                    </div>
                    
                    <Button onClick={handleSendMessage} className="w-full">
                      <Send className="h-4 w-4 mr-2" />
                      Send Message
                    </Button>
                  </div>
                </CardContent>
              </Card>
              
              {/* Message Queue */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Recent Messages</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {outboundMessages.map(message => (
                      <div key={message.id} className="border rounded p-3">
                        <div className="flex justify-between items-start mb-1">
                          <Badge className={getProviderColor(message.platform)}>
                            {message.platform}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {message.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate mb-1">
                          To: {message.recipient}
                        </p>
                        <p className="text-sm line-clamp-2">{message.content}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(message.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Channel Optimization */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            Channel Optimization
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            AI chooses optimal outreach channel based on lead history
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Smartphone className="h-5 w-5 text-green-500" />
                <h3 className="font-medium">WhatsApp</h3>
              </div>
              <p className="text-2xl font-bold text-green-600">78%</p>
              <p className="text-xs text-muted-foreground">Response Rate</p>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between text-xs">
                  <span>Best for:</span>
                  <span>Quick responses</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Timing:</span>
                  <span>10AM-1PM</span>
                </div>
              </div>
            </div>
            
            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-5 w-5 text-blue-500" />
                <h3 className="font-medium">LinkedIn</h3>
              </div>
              <p className="text-2xl font-bold text-blue-600">45%</p>
              <p className="text-xs text-muted-foreground">Engagement Rate</p>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between text-xs">
                  <span>Best for:</span>
                  <span>Professional leads</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Timing:</span>
                  <span>2PM-5PM</span>
                </div>
              </div>
            </div>
            
            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="h-5 w-5 text-indigo-500" />
                <h3 className="font-medium">Email</h3>
              </div>
              <p className="text-2xl font-bold text-indigo-600">22%</p>
              <p className="text-xs text-muted-foreground">Open Rate</p>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between text-xs">
                  <span>Best for:</span>
                  <span>Detailed info</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Timing:</span>
                  <span>9AM-11AM</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Automation Rules */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Channel Automation Rules
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Automated channel selection based on lead behavior and profile
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">WhatsApp Automation</h3>
              <ul className="text-sm space-y-1">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Send WhatsApp for leads in Mobile industry</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>After 24h if no email response</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Optimal time: 10AM-1PM (local timezone)</span>
                </li>
              </ul>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">LinkedIn Automation</h3>
              <ul className="text-sm space-y-1">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Send LinkedIn for C-level executives</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>During business hours (9AM-5PM)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Personalize with company details</span>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { MultiChannelIntegration };