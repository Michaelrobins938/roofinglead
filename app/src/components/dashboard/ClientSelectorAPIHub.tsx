'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Users,
  Globe,
  Settings,
  Database,
  Key,
  Link,
  Copy,
  Check,
  AlertCircle,
  Bot,
  Building2,
  Target,
  BarChart3,
  Mail,
  MessageSquare,
  Phone,
  Calendar,
  Zap,
  Download,
  Upload
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface Client {
  id: string;
  name: string;
  domain: string;
  status: 'active' | 'inactive' | 'trial' | 'suspended';
  tier: 'basic' | 'pro' | 'enterprise';
  apiTokens: number;
  lastAccess: string;
  subAccounts: number;
  primaryContact: string;
  primaryEmail: string;
  settings: {
    branding: {
      primaryColor: string;
      secondaryColor: string;
      logoUrl?: string;
      faviconUrl?: string;
    };
    enableWhiteLabel: boolean;
    customDomain?: string;
    features: string[];
  };
  integrations: {
    service: string;
    status: 'connected' | 'disconnected' | 'error';
    lastSync?: string;
    enabledFeatures: string[];
  }[];
}

interface APIToken {
  id: string;
  name: string;
  token: string;
  permissions: string[];
  createdAt: string;
  expiresAt?: string;
  lastUsed?: string;
  isActive: boolean;
}

const ClientSelectorAPIHub = () => {
  const [clients, setClients] = useState<Client[]>([
    {
      id: 'client-1',
      name: 'Tech Solutions Inc.',
      domain: 'techsolutions.forsythe-dashboard.com',
      status: 'active',
      tier: 'enterprise',
      apiTokens: 3,
      lastAccess: '2024-10-15T10:30:00Z',
      subAccounts: 12,
      primaryContact: 'John Smith',
      primaryEmail: 'john@techsolutions.com',
      settings: {
        branding: {
          primaryColor: '#3b82f6',
          secondaryColor: '#60a5fa',
          logoUrl: 'https://example.com/logo.png'
        },
        enableWhiteLabel: true,
        customDomain: 'dashboard.techsolutions.com',
        features: ['ai-automation', 'analytics', 'crm', 'calendar']
      },
      integrations: [
        {
          service: 'Salesforce',
          status: 'connected',
          lastSync: '2024-10-15T09:45:00Z',
          enabledFeatures: ['sync-deals', 'sync-contacts']
        },
        {
          service: 'HubSpot',
          status: 'connected',
          lastSync: '2024-10-15T08:30:00Z',
          enabledFeatures: ['lead-sync', 'activity-tracking']
        },
        {
          service: 'Slack',
          status: 'disconnected',
          enabledFeatures: ['notifications', 'alerts']
        }
      ]
    },
    {
      id: 'client-2',
      name: 'Marketing Pros LLC',
      domain: 'marketingpros.forsythe-dashboard.com',
      status: 'active',
      tier: 'pro',
      apiTokens: 2,
      lastAccess: '2024-10-14T16:20:00Z',
      subAccounts: 7,
      primaryContact: 'Sarah Johnson',
      primaryEmail: 'sarah@marketingpros.com',
      settings: {
        branding: {
          primaryColor: '#10b981',
          secondaryColor: '#34d399',
          logoUrl: 'https://example.com/marketing-logo.png'
        },
        enableWhiteLabel: true,
        customDomain: 'portal.marketingpros.com',
        features: ['email-automation', 'social-media', 'analytics']
      },
      integrations: [
        {
          service: 'Mailchimp',
          status: 'connected',
          lastSync: '2024-10-14T15:45:00Z',
          enabledFeatures: ['email-sync', 'campaign-data']
        },
        {
          service: 'Facebook',
          status: 'error',
          lastSync: '2024-10-13T14:30:00Z',
          enabledFeatures: ['ad-performance', 'audience-insights']
        }
      ]
    },
    {
      id: 'client-3',
      name: 'Retail Dynamics',
      domain: 'retaildynamics.forsythe-dashboard.com',
      status: 'trial',
      tier: 'basic',
      apiTokens: 1,
      lastAccess: '2024-10-10T09:15:00Z',
      subAccounts: 3,
      primaryContact: 'Michael Brown',
      primaryEmail: 'michael@retaildynamics.com',
      settings: {
        branding: {
          primaryColor: '#8b5cf6',
          secondaryColor: '#a78bfa',
          logoUrl: 'https://example.com/retail-logo.png'
        },
        enableWhiteLabel: false,
        features: ['basic-analytics', 'lead-capture']
      },
      integrations: [
        {
          service: 'Shopify',
          status: 'connected',
          lastSync: '2024-10-10T08:45:00Z',
          enabledFeatures: ['order-sync', 'customer-data']
        }
      ]
    }
  ]);
  
  const [apiTokens, setApiTokens] = useState<APIToken[]>([
    {
      id: 'token-1',
      name: 'Production API',
      token: 'live_sk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
      permissions: ['read', 'write', 'execute'],
      createdAt: '2024-09-01T12:00:00Z',
      lastUsed: '2024-10-15T10:25:00Z',
      isActive: true
    },
    {
      id: 'token-2',
      name: 'Development API',
      token: 'dev_sk_yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy',
      permissions: ['read'],
      createdAt: '2024-09-15T14:30:00Z',
      lastUsed: '2024-10-14T16:45:00Z',
      isActive: true
    },
    {
      id: 'token-3',
      name: 'Integration Token',
      token: 'int_zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz',
      permissions: ['read', 'write', 'sync'],
      createdAt: '2024-10-01T09:15:00Z',
      lastUsed: '2024-10-15T08:30:00Z',
      isActive: true
    }
  ]);
  
  const [selectedClient, setSelectedClient] = useState<string>('client-1');
  const [newToken, setNewToken] = useState({
    name: '',
    permissions: ['read', 'write'] as string[]
  });
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [copiedClientId, setCopiedClientId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'clients' | 'api' | 'integrations'>('clients');
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleCreateToken = () => {
    if (!newToken.name.trim()) return;
    
    setLoading(true);
    
    // Simulate API call to create token
    setTimeout(() => {
      const newTokenObj: APIToken = {
        id: `token-${Date.now()}`,
        name: newToken.name,
        token: `api_${Math.random().toString(36).substring(2, 34)}`,
        permissions: newToken.permissions,
        createdAt: new Date().toISOString(),
        isActive: true
      };
      
      setApiTokens([...apiTokens, newTokenObj]);
      setNewToken({ name: '', permissions: ['read', 'write'] });
      setShowTokenModal(false);
      setLoading(false);
    }, 1000);
  };

  const handleToggleTokenStatus = (tokenId: string) => {
    setApiTokens(apiTokens.map(token => 
      token.id === tokenId ? { ...token, isActive: !token.isActive } : token
    ));
  };

  const handleCopyToken = (token: string, tokenId: string) => {
    navigator.clipboard.writeText(token);
    setCopiedToken(tokenId);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  const handleCopyClientId = (clientId: string) => {
    navigator.clipboard.writeText(clientId);
    setCopiedClientId(clientId);
    setTimeout(() => setCopiedClientId(null), 2000);
  };

  const getClientStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'trial': return 'bg-blue-100 text-blue-800';
      case 'suspended': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getClientTierColor = (tier: string) => {
    switch (tier) {
      case 'basic': return 'bg-gray-100 text-gray-800';
      case 'pro': return 'bg-blue-100 text-blue-800';
      case 'enterprise': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getIntegrationStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-green-100 text-green-800';
      case 'disconnected': return 'bg-yellow-100 text-yellow-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPermissionColor = (permission: string) => {
    switch (permission) {
      case 'read': return 'bg-blue-100 text-blue-800';
      case 'write': return 'bg-green-100 text-green-800';
      case 'execute': return 'bg-purple-100 text-purple-800';
      case 'sync': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const selectedClientData = clients.find(client => client.id === selectedClient) || clients[0];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Client Selector & API Hub
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Multi-client management with comprehensive API integration suite
              </p>
            </div>
            <div className="flex gap-2">
              <select
                value={selectedClient}
                onChange={(e) => setSelectedClient(e.target.value)}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {clients.map(client => (
                  <option key={client.id} value={client.id}>
                    {client.name} ({client.status})
                  </option>
                ))}
              </select>
              <Button variant="outline" size="sm" onClick={() => handleCopyClientId(selectedClient)}>
                {copiedClientId === selectedClient ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Tab Navigation */}
          <div className="border-b mb-6">
            <nav className="flex">
              <Button
                variant={activeTab === 'clients' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('clients')}
              >
                <Users className="h-4 w-4 mr-2" />
                Clients
              </Button>
              <Button
                variant={activeTab === 'api' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('api')}
              >
                <Key className="h-4 w-4 mr-2" />
                API Tokens
              </Button>
              <Button
                variant={activeTab === 'integrations' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('integrations')}
              >
                <Globe className="h-4 w-4 mr-2" />
                Integrations
              </Button>
            </nav>
          </div>

          {/* Tab Content */}
          {activeTab === 'clients' && (
            <div className="space-y-6">
              {/* Selected Client Summary */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium flex items-center gap-2 mb-2">
                    <Building2 className="h-4 w-4" />
                    {selectedClientData.name}
                  </h3>
                  <div className="space-y-1 text-sm">
                    <p className="flex justify-between">
                      <span className="text-muted-foreground">Domain:</span>
                      <span>{selectedClientData.domain}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-muted-foreground">Tier:</span>
                      <Badge className={getClientTierColor(selectedClientData.tier)}>
                        {selectedClientData.tier}
                      </Badge>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge className={getClientStatusColor(selectedClientData.status)}>
                        {selectedClientData.status}
                      </Badge>
                    </p>
                  </div>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-2">Account Stats</h3>
                  <div className="space-y-1 text-sm">
                    <p className="flex justify-between">
                      <span className="text-muted-foreground">API Tokens:</span>
                      <span>{selectedClientData.apiTokens}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-muted-foreground">Sub-Accounts:</span>
                      <span>{selectedClientData.subAccounts}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-muted-foreground">Last Access:</span>
                      <span>{new Date(selectedClientData.lastAccess).toLocaleDateString()}</span>
                    </p>
                  </div>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-2">Primary Contact</h3>
                  <div className="space-y-1 text-sm">
                    <p>{selectedClientData.primaryContact}</p>
                    <p className="text-muted-foreground">{selectedClientData.primaryEmail}</p>
                  </div>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-2">Enabled Features</h3>
                  <div className="flex flex-wrap gap-1">
                    {selectedClientData.settings.features.slice(0, 3).map((feature, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {feature.replace('-', ' ')}
                      </Badge>
                    ))}
                    {selectedClientData.settings.features.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{selectedClientData.settings.features.length - 3}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              
              {/* All Clients List */}
              <div>
                <h3 className="font-medium mb-4">All Clients</h3>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-3">Client</th>
                        <th className="text-left p-3">Status</th>
                        <th className="text-left p-3">Tier</th>
                        <th className="text-left p-3">API Tokens</th>
                        <th className="text-left p-3">Sub-Accounts</th>
                        <th className="text-left p-3">Last Access</th>
                        <th className="text-left p-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {clients.map(client => (
                        <tr key={client.id} className={`border-t ${selectedClient === client.id ? 'bg-muted/30' : 'hover:bg-muted/20'}`}>
                          <td className="p-3">
                            <div className="font-medium">{client.name}</div>
                            <div className="text-sm text-muted-foreground">{client.domain}</div>
                          </td>
                          <td className="p-3">
                            <Badge className={getClientStatusColor(client.status)}>
                              {client.status}
                            </Badge>
                          </td>
                          <td className="p-3">
                            <Badge className={getClientTierColor(client.tier)}>
                              {client.tier}
                            </Badge>
                          </td>
                          <td className="p-3">{client.apiTokens}</td>
                          <td className="p-3">{client.subAccounts}</td>
                          <td className="p-3 text-sm">{new Date(client.lastAccess).toLocaleDateString()}</td>
                          <td className="p-3">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => setSelectedClient(client.id)}
                            >
                              Select
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'api' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="font-medium">API Tokens</h3>
                <Button onClick={() => setShowTokenModal(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Token
                </Button>
              </div>
              
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-3">Name</th>
                      <th className="text-left p-3">Token</th>
                      <th className="text-left p-3">Permissions</th>
                      <th className="text-left p-3">Created</th>
                      <th className="text-left p-3">Last Used</th>
                      <th className="text-left p-3">Status</th>
                      <th className="text-left p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {apiTokens.map(token => (
                      <tr key={token.id} className="border-t">
                        <td className="p-3">
                          <div className="font-medium">{token.name}</div>
                          <div className="text-sm text-muted-foreground">{token.id}</div>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <code className="text-xs bg-muted px-2 py-1 rounded">{token.token.substring(0, 12)}...</code>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleCopyToken(token.token, token.id)}
                            >
                              {copiedToken === token.id ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                            </Button>
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1">
                            {token.permissions.map(perm => (
                              <Badge key={perm} className={getPermissionColor(perm)}>
                                {perm}
                              </Badge>
                            ))}
                          </div>
                        </td>
                        <td className="p-3 text-sm">{new Date(token.createdAt).toLocaleDateString()}</td>
                        <td className="p-3 text-sm">{token.lastUsed ? new Date(token.lastUsed).toLocaleDateString() : 'Never'}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <Badge variant={token.isActive ? 'default' : 'outline'}>
                              {token.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleToggleTokenStatus(token.id)}
                            >
                              {token.isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                            </Button>
                            <Button size="sm" variant="outline">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-3">API Documentation</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="border rounded-lg p-4">
                    <h5 className="font-medium mb-2 flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Voice API
                    </h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Make and receive calls, manage call recordings
                    </p>
                    <Button size="sm" variant="outline" className="w-full">
                      View Docs
                    </Button>
                  </div>
                  
                  <div className="border rounded-lg p-4">
                    <h5 className="font-medium mb-2 flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email API
                    </h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Send and track emails, manage templates
                    </p>
                    <Button size="sm" variant="outline" className="w-full">
                      View Docs
                    </Button>
                  </div>
                  
                  <div className="border rounded-lg p-4">
                    <h5 className="font-medium mb-2 flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" />
                      SMS API
                    </h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Send and receive SMS messages
                    </p>
                    <Button size="sm" variant="outline" className="w-full">
                      View Docs
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'integrations' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-medium mb-4">Connected Integrations</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {selectedClientData.integrations.map((integration, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-medium flex items-center gap-2">
                            <Globe className="h-4 w-4" />
                            {integration.service}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={getIntegrationStatusColor(integration.status)}>
                              {integration.status}
                            </Badge>
                            {integration.lastSync && (
                              <span className="text-xs text-muted-foreground">
                                Updated: {new Date(integration.lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            <Settings className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline">
                            {integration.status === 'connected' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>
                      
                      <div className="mt-3">
                        <p className="text-sm font-medium mb-2">Enabled Features:</p>
                        <div className="flex flex-wrap gap-1">
                          {integration.enabledFeatures.map((feature, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {feature.replace('-', ' ')}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h3 className="font-medium mb-4">Available Integrations</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { name: 'Salesforce', category: 'CRM', icon: <Database className="h-5 w-5" /> },
                    { name: 'HubSpot', category: 'CRM', icon: <Target className="h-5 w-5" /> },
                    { name: 'Marketplace', category: 'Marketing', icon: <Users className="h-5 w-5" /> },
                    { name: 'Slack', category: 'Communication', icon: <MessageSquare className="h-5 w-5" /> },
                    { name: 'Zoom', category: 'Video', icon: <Calendar className="h-5 w-5" /> },
                    { name: 'Gmail', category: 'Email', icon: <Mail className="h-5 w-5" /> },
                    { name: 'Twilio', category: 'Telephony', icon: <Phone className="h-5 w-5" /> },
                    { name: 'Webhooks', category: 'Custom', icon: <Zap className="h-5 w-5" /> }
                  ].map((integration, index) => (
                    <div key={index} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-full bg-muted">
                          {integration.icon}
                        </div>
                        <div>
                          <h4 className="font-medium">{integration.name}</h4>
                          <p className="text-xs text-muted-foreground">{integration.category}</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="w-full">
                        Connect
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Token Modal */}
      {showTokenModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Create New API Token</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Token Name</label>
                <Input
                  value={newToken.name}
                  onChange={(e) => setNewToken({...newToken, name: e.target.value})}
                  placeholder="e.g. Production API, Development API..."
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Permissions</label>
                <div className="flex flex-wrap gap-2">
                  {['read', 'write', 'execute', 'sync'].map(permission => (
                    <Button
                      key={permission}
                      size="sm"
                      variant={newToken.permissions.includes(permission) ? 'default' : 'outline'}
                      onClick={() => {
                        if (newToken.permissions.includes(permission)) {
                          setNewToken({
                            ...newToken,
                            permissions: newToken.permissions.filter(p => p !== permission)
                          });
                        } else {
                          setNewToken({
                            ...newToken,
                            permissions: [...newToken.permissions, permission]
                          });
                        }
                      }}
                    >
                      {permission.toUpperCase()}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setShowTokenModal(false)}>Cancel</Button>
              <Button onClick={handleCreateToken} disabled={loading || !newToken.name.trim()}>
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 mr-2" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Token
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* AI Integration Insights */}
      {isFeatureEnabled('AI_INTEGRATION_INSIGHTS') && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              AI Integration Insights
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              AI-suggested integrations and optimization opportunities
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-yellow-500" />
                  Missing Integration
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Connect Shopify to track e-commerce metrics in your dashboard
                </p>
                <Button size="sm" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Connect
                </Button>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  Optimization
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Sync Salesforce twice daily instead of hourly to reduce API usage
                </p>
                <Button size="sm" variant="outline" className="w-full">
                  Apply Optimization
                </Button>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-purple-500" />
                  Automation Suggestion
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Create automated workflow between email responses and calendar bookings
                </p>
                <Button size="sm" variant="outline" className="w-full">
                  Create Workflow
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export { ClientSelectorAPIHub };