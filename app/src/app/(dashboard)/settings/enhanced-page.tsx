"use client";

import { useState, useEffect } from 'react';
import { 
  Settings, 
  Users, 
  DollarSign, 
  Link, 
  Save, 
  Plus, 
  Trash2,
  Bot,
  Phone,
  MessageSquare,
  Calendar,
  Brain,
  Zap,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Eye,
  EyeOff,
  Key,
  Globe,
  Database,
  Mail,
  Shield,
  Bell,
  Palette,
  Download,
  Upload,
  Archive,
  Search,
  Filter,
  Star,
  Clock,
  TrendingUp
} from 'lucide-react';
import { 
  EnhancedCard, 
  EnhancedCardContent, 
  EnhancedCardHeader, 
  EnhancedCardTitle,
  EnhancedButton 
} from '@/components/ui';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface CommissionPlan {
  demoBooked: number;
  demoAttended: number;
  starterPlan: number;
  proPlan: number;
  elitePlan: number;
}

interface QuickLink {
  id: string;
  name: string;
  url: string;
  category: string;
}

interface Integration {
  id: string;
  name: string;
  description: string;
  status: 'connected' | 'disconnected' | 'error';
  icon: React.ReactNode;
  category: 'ai' | 'communication' | 'scheduling' | 'analytics' | 'storage';
  configUrl?: string;
  lastSync?: string;
}

const integrations: Integration[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'AI-powered call scripts and insights',
    status: 'connected',
    icon: <Brain className="h-5 w-5" />,
    category: 'ai',
    lastSync: '2 minutes ago'
  },
  {
    id: 'retell',
    name: 'Retell AI',
    description: 'AI phone agents for automated calls',
    status: 'connected',
    icon: <Bot className="h-5 w-5" />,
    category: 'ai',
    configUrl: '/settings/retell',
    lastSync: '5 minutes ago'
  },
  {
    id: 'twilio',
    name: 'Twilio',
    description: 'SMS and voice communication',
    status: 'connected',
    icon: <MessageSquare className="h-5 w-5" />,
    category: 'communication',
    lastSync: '1 minute ago'
  },
  {
    id: 'calcom',
    name: 'Cal.com',
    description: 'Advanced scheduling platform',
    status: 'connected',
    icon: <Calendar className="h-5 w-5" />,
    category: 'scheduling',
    lastSync: '10 minutes ago'
  },
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    description: 'Calendar sync and event management',
    status: 'disconnected',
    icon: <Calendar className="h-5 w-5" />,
    category: 'scheduling'
  },
  {
    id: 'google-analytics',
    name: 'Google Analytics',
    description: 'Website and app analytics',
    status: 'error',
    icon: <TrendingUp className="h-5 w-5" />,
    category: 'analytics'
  }
];

export default function EnhancedSettingsPage() {
  const [activeTab, setActiveTab] = useState('integrations');
  const [commissionPlan, setCommissionPlan] = useState<CommissionPlan>({
    demoBooked: 35,
    demoAttended: 25,
    starterPlan: 150,
    proPlan: 200,
    elitePlan: 250
  });
  const [quickLinks, setQuickLinks] = useState<QuickLink[]>([
    { id: '1', name: 'Retell Dashboard', url: 'https://retellai.com/dashboard', category: 'AI' },
    { id: '2', name: 'Google Drive', url: 'https://drive.google.com', category: 'Storage' },
    { id: '3', name: 'Calendly', url: 'https://calendly.com', category: 'Scheduling' },
    { id: '4', name: 'GoHighLevel', url: 'https://gohighlevel.com', category: 'CRM' }
  ]);
  const [showApiKeys, setShowApiKeys] = useState<Record<string, boolean>>({});
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({
    openai: 'sk-***...***',
    twilio: '***...***',
    calcom: '***...***'
  });

  const tabs = [
    { id: 'integrations', name: 'Integrations', icon: Zap, count: integrations.length },
    { id: 'users', name: 'Users', icon: Users, count: 3 },
    { id: 'commission', name: 'Commission', icon: DollarSign },
    { id: 'links', name: 'Quick Links', icon: Link, count: quickLinks.length },
    { id: 'security', name: 'Security', icon: Shield },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'appearance', name: 'Appearance', icon: Palette },
    { id: 'data', name: 'Data & Backup', icon: Database }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'text-green-600 bg-green-100';
      case 'disconnected': return 'text-gray-600 bg-gray-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircle className="h-4 w-4" />;
      case 'disconnected': return <XCircle className="h-4 w-4" />;
      case 'error': return <AlertTriangle className="h-4 w-4" />;
      default: return <XCircle className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'ai': return 'from-purple-500 to-indigo-500';
      case 'communication': return 'from-blue-500 to-cyan-500';
      case 'scheduling': return 'from-green-500 to-emerald-500';
      case 'analytics': return 'from-orange-500 to-red-500';
      case 'storage': return 'from-gray-500 to-slate-500';
      default: return 'from-gray-500 to-slate-500';
    }
  };

  const handleCommissionSave = () => {
    console.log('Saving commission plan:', commissionPlan);
    // Add toast notification here
  };

  const addQuickLink = () => {
    const newLink: QuickLink = {
      id: Date.now().toString(),
      name: 'New Link',
      url: 'https://example.com',
      category: 'General'
    };
    setQuickLinks([...quickLinks, newLink]);
  };

  const removeQuickLink = (id: string) => {
    setQuickLinks(quickLinks.filter(link => link.id !== id));
  };

  const updateQuickLink = (id: string, field: keyof QuickLink, value: string) => {
    setQuickLinks(quickLinks.map(link => 
      link.id === id ? { ...link, [field]: value } : link
    ));
  };

  const toggleApiKeyVisibility = (key: string) => {
    setShowApiKeys(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleRetellAgentsClick = () => {
    window.location.href = '/settings/retell';
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">
            Configure your account, integrations, and preferences
          </p>
        </div>
        <div className="flex gap-3">
          <EnhancedButton variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Settings
          </EnhancedButton>
          <EnhancedButton variant="gold" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Import Settings
          </EnhancedButton>
        </div>
      </div>

      {/* Enhanced Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => tab.id === 'retell-agents' ? handleRetellAgentsClick() : setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-primary text-primary-foreground shadow-md'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            <span>{tab.name}</span>
            {tab.count !== undefined && (
              <span className="px-2 py-1 rounded-full text-xs bg-white/20">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'integrations' && (
        <div className="space-y-6">
          {/* Integration Status Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <EnhancedCard variant="stats" className="border-l-4 border-l-green-500">
              <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <EnhancedCardTitle className="text-sm font-medium">Connected</EnhancedCardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </EnhancedCardHeader>
              <EnhancedCardContent>
                <div className="text-2xl font-bold">
                  {integrations.filter(i => i.status === 'connected').length}
                </div>
                <p className="text-xs text-muted-foreground">
                  Active integrations
                </p>
              </EnhancedCardContent>
            </EnhancedCard>

            <EnhancedCard variant="stats" className="border-l-4 border-l-red-500">
              <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <EnhancedCardTitle className="text-sm font-medium">Issues</EnhancedCardTitle>
                <AlertTriangle className="h-4 w-4 text-red-600" />
              </EnhancedCardHeader>
              <EnhancedCardContent>
                <div className="text-2xl font-bold">
                  {integrations.filter(i => i.status === 'error').length}
                </div>
                <p className="text-xs text-muted-foreground">
                  Need attention
                </p>
              </EnhancedCardContent>
            </EnhancedCard>

            <EnhancedCard variant="stats" className="border-l-4 border-l-gray-500">
              <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <EnhancedCardTitle className="text-sm font-medium">Disconnected</EnhancedCardTitle>
                <XCircle className="h-4 w-4 text-gray-600" />
              </EnhancedCardHeader>
              <EnhancedCardContent>
                <div className="text-2xl font-bold">
                  {integrations.filter(i => i.status === 'disconnected').length}
                </div>
                <p className="text-xs text-muted-foreground">
                  Available to connect
                </p>
              </EnhancedCardContent>
            </EnhancedCard>

            <EnhancedCard variant="stats" className="border-l-4 border-l-blue-500">
              <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <EnhancedCardTitle className="text-sm font-medium">Total</EnhancedCardTitle>
                <Settings className="h-4 w-4 text-blue-600" />
              </EnhancedCardHeader>
              <EnhancedCardContent>
                <div className="text-2xl font-bold">{integrations.length}</div>
                <p className="text-xs text-muted-foreground">
                  All integrations
                </p>
              </EnhancedCardContent>
            </EnhancedCard>
          </div>

          {/* Integrations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {integrations.map((integration) => (
              <EnhancedCard 
                key={integration.id} 
                variant="feature" 
                className="group hover:scale-105 transition-all duration-300"
              >
                <EnhancedCardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className={`p-3 rounded-lg bg-gradient-to-r ${getCategoryColor(integration.category)} text-white`}>
                      {integration.icon}
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(integration.status)}`}>
                      {getStatusIcon(integration.status)}
                      <span className="capitalize">{integration.status}</span>
                    </div>
                  </div>
                  <EnhancedCardTitle className="text-lg">{integration.name}</EnhancedCardTitle>
                  <p className="text-sm text-muted-foreground">
                    {integration.description}
                  </p>
                  {integration.lastSync && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Last sync: {integration.lastSync}
                    </p>
                  )}
                </EnhancedCardHeader>
                
                <EnhancedCardContent className="pt-0">
                  <div className="flex gap-2">
                    <EnhancedButton
                      variant={integration.status === 'connected' ? 'outline' : 'default'}
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        if (integration.configUrl) {
                          window.location.href = integration.configUrl;
                        } else {
                          console.log('Configure:', integration.id);
                        }
                      }}
                    >
                      {integration.status === 'connected' ? 'Configure' : 'Connect'}
                    </EnhancedButton>
                    {integration.status === 'connected' && (
                      <EnhancedButton
                        variant="outline"
                        size="sm"
                        onClick={() => console.log('Test:', integration.id)}
                      >
                        Test
                      </EnhancedButton>
                    )}
                  </div>
                </EnhancedCardContent>
              </EnhancedCard>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-6">
          <EnhancedCard variant="feature">
            <EnhancedCardHeader>
              <EnhancedCardTitle>User Management</EnhancedCardTitle>
              <p className="text-sm text-muted-foreground">
                Manage team members and their access levels
              </p>
            </EnhancedCardHeader>
            <EnhancedCardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-blue-100">
                      <Users className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-medium">Admin User</h4>
                      <p className="text-sm text-muted-foreground">admin@forsythe.com</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">ADMIN</Badge>
                    <EnhancedButton variant="outline" size="sm">
                      <Eye className="h-4 w-4" />
                    </EnhancedButton>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-green-100">
                      <Users className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-medium">Demo Setter</h4>
                      <p className="text-sm text-muted-foreground">setter@forsythe.com</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">SETTER</Badge>
                    <EnhancedButton variant="outline" size="sm">
                      <Eye className="h-4 w-4" />
                    </EnhancedButton>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-purple-100">
                      <Users className="h-4 w-4 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-medium">Demo Closer</h4>
                      <p className="text-sm text-muted-foreground">closer@forsythe.com</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">CLOSER</Badge>
                    <EnhancedButton variant="outline" size="sm">
                      <Eye className="h-4 w-4" />
                    </EnhancedButton>
                  </div>
                </div>
              </div>
              
              <EnhancedButton className="mt-4">
                <Plus className="h-4 w-4 mr-2" />
                Add User
              </EnhancedButton>
            </EnhancedCardContent>
          </EnhancedCard>
        </div>
      )}

      {activeTab === 'commission' && (
        <div className="space-y-6">
          <EnhancedCard variant="feature">
            <EnhancedCardHeader>
              <EnhancedCardTitle>Commission Plan</EnhancedCardTitle>
              <p className="text-sm text-muted-foreground">
                Configure commission rates for different achievements
              </p>
            </EnhancedCardHeader>
            <EnhancedCardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Demo Booked Commission</label>
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">$</span>
                      <Input
                        type="number"
                        value={commissionPlan.demoBooked}
                        onChange={(e) => setCommissionPlan({
                          ...commissionPlan,
                          demoBooked: parseInt(e.target.value) || 0
                        })}
                        className="text-lg font-medium"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Demo Attended Commission</label>
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">$</span>
                      <Input
                        type="number"
                        value={commissionPlan.demoAttended}
                        onChange={(e) => setCommissionPlan({
                          ...commissionPlan,
                          demoAttended: parseInt(e.target.value) || 0
                        })}
                        className="text-lg font-medium"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Starter Plan Commission</label>
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">$</span>
                      <Input
                        type="number"
                        value={commissionPlan.starterPlan}
                        onChange={(e) => setCommissionPlan({
                          ...commissionPlan,
                          starterPlan: parseInt(e.target.value) || 0
                        })}
                        className="text-lg font-medium"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Pro Plan Commission</label>
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">$</span>
                      <Input
                        type="number"
                        value={commissionPlan.proPlan}
                        onChange={(e) => setCommissionPlan({
                          ...commissionPlan,
                          proPlan: parseInt(e.target.value) || 0
                        })}
                        className="text-lg font-medium"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Elite Plan Commission</label>
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">$</span>
                      <Input
                        type="number"
                        value={commissionPlan.elitePlan}
                        onChange={(e) => setCommissionPlan({
                          ...commissionPlan,
                          elitePlan: parseInt(e.target.value) || 0
                        })}
                        className="text-lg font-medium"
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              <EnhancedButton onClick={handleCommissionSave} className="mt-6">
                <Save className="h-4 w-4 mr-2" />
                Save Commission Plan
              </EnhancedButton>
            </EnhancedCardContent>
          </EnhancedCard>
        </div>
      )}

      {activeTab === 'links' && (
        <div className="space-y-6">
          <EnhancedCard variant="feature">
            <EnhancedCardHeader>
              <EnhancedCardTitle>Quick Links</EnhancedCardTitle>
              <p className="text-sm text-muted-foreground">
                Manage your frequently accessed external resources
              </p>
            </EnhancedCardHeader>
            <EnhancedCardContent>
              <div className="space-y-4">
                {quickLinks.map((link) => (
                  <div key={link.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                    <div className="flex-1 space-y-2">
                      <Input
                        value={link.name}
                        onChange={(e) => updateQuickLink(link.id, 'name', e.target.value)}
                        placeholder="Link Name"
                      />
                      <Input
                        value={link.url}
                        onChange={(e) => updateQuickLink(link.id, 'url', e.target.value)}
                        placeholder="URL"
                      />
                      <Input
                        value={link.category}
                        onChange={(e) => updateQuickLink(link.id, 'category', e.target.value)}
                        placeholder="Category"
                      />
                    </div>
                    <EnhancedButton
                      variant="outline"
                      size="sm"
                      onClick={() => removeQuickLink(link.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </EnhancedButton>
                  </div>
                ))}
                
                <EnhancedButton onClick={addQuickLink} variant="outline" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Quick Link
                </EnhancedButton>
              </div>
            </EnhancedCardContent>
          </EnhancedCard>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="space-y-6">
          <EnhancedCard variant="feature">
            <EnhancedCardHeader>
              <EnhancedCardTitle>API Keys & Security</EnhancedCardTitle>
              <p className="text-sm text-muted-foreground">
                Manage your API keys and security settings
              </p>
            </EnhancedCardHeader>
            <EnhancedCardContent>
              <div className="space-y-4">
                {Object.entries(apiKeys).map(([key, value]) => (
                  <div key={key} className="flex items-center space-x-4 p-4 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium capitalize">{key} API Key</h4>
                      <div className="flex items-center space-x-2 mt-1">
                        <Input
                          type={showApiKeys[key] ? 'text' : 'password'}
                          value={value}
                          readOnly
                          className="font-mono"
                        />
                        <EnhancedButton
                          variant="outline"
                          size="sm"
                          onClick={() => toggleApiKeyVisibility(key)}
                        >
                          {showApiKeys[key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </EnhancedButton>
                      </div>
                    </div>
                    <EnhancedButton variant="outline" size="sm">
                      <Key className="h-4 w-4 mr-2" />
                      Update
                    </EnhancedButton>
                  </div>
                ))}
              </div>
            </EnhancedCardContent>
          </EnhancedCard>
        </div>
      )}
    </div>
  );
}

