'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Users, 
  Settings,
  Palette,
  Globe,
  Building2,
  User,
  Mail,
  Phone,
  Calendar,
  Target,
  DollarSign,
  BarChart3,
  Bot
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface SubAccount {
  id: string;
  name: string;
  domain: string;
  status: 'active' | 'inactive' | 'pending';
  createdDate: string;
  primaryContact: string;
  primaryEmail: string;
  primaryPhone: string;
  branding: {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    logoUrl?: string;
    faviconUrl?: string;
    theme: string;
  };
}

interface BrandingSetting {
  name: string;
  value: string;
  type: 'color' | 'text' | 'image' | 'boolean';
}

const AgencyWhiteLabel = () => {
  const [subAccounts, setSubAccounts] = useState<SubAccount[]>([
    {
      id: 'sub-1',
      name: 'Client A Marketing',
      domain: 'clienta.forsythe-dashboard.com',
      status: 'active',
      createdDate: '2024-09-15',
      primaryContact: 'John Smith',
      primaryEmail: 'john@clienta.com',
      primaryPhone: '(555) 123-4567',
      branding: {
        primaryColor: '#3b82f6',
        secondaryColor: '#64748b',
        accentColor: '#10b981',
        logoUrl: 'https://example.com/logo.png',
        faviconUrl: 'https://example.com/favicon.ico',
        theme: 'default'
      }
    },
    {
      id: 'sub-2',
      name: 'XYZ Corporation',
      domain: 'xyz.forsythe-dashboard.com',
      status: 'active',
      createdDate: '2024-10-01',
      primaryContact: 'Sarah Johnson',
      primaryEmail: 'sarah@xyz.com',
      primaryPhone: '(555) 987-6543',
      branding: {
        primaryColor: '#8b5cf6',
        secondaryColor: '#a855f7',
        accentColor: '#ec4899',
        logoUrl: 'https://example.com/xyz-logo.png',
        theme: 'modern'
      }
    },
    {
      id: 'sub-3',
      name: 'ABC Services',
      domain: 'abc.forsythe-dashboard.com',
      status: 'pending',
      createdDate: '2024-10-10',
      primaryContact: 'Mike Davis',
      primaryEmail: 'mike@abc.com',
      primaryPhone: '(555) 456-7890',
      branding: {
        primaryColor: '#ef4444',
        secondaryColor: '#f87171',
        accentColor: '#fbbf24',
        theme: 'classic'
      }
    }
  ]);
  
  const [selectedSubAccount, setSelectedSubAccount] = useState<SubAccount | null>(null);
  const [brandingSettings, setBrandingSettings] = useState<BrandingSetting[]>([
    { name: 'Primary Color', value: '#3b82f6', type: 'color' },
    { name: 'Secondary Color', value: '#64748b', type: 'color' },
    { name: 'Accent Color', value: '#10b981', type: 'color' },
    { name: 'Brand Name', value: 'Forsythe Dashboard', type: 'text' },
    { name: 'Logo URL', value: 'https://example.com/logo.png', type: 'text' },
    { name: 'Favicon URL', value: 'https://example.com/favicon.ico', type: 'text' },
    { name: 'Theme', value: 'default', type: 'text' },
    { name: 'Custom Footer', value: '© 2024 Forsythe. All rights reserved.', type: 'text' },
    { name: 'Hide Branding', value: 'false', type: 'boolean' }
  ]);
  
  const [addOnboarding, setAddOnboarding] = useState(false);
  const [newSubAccount, setNewSubAccount] = useState({
    name: '',
    domain: '',
    primaryContact: '',
    primaryEmail: '',
    primaryPhone: ''
  });
  
  const [loading, setLoading] = useState(true);

  // Mock initialization
  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setLoading(false);
    }, 600);
  }, []);

  const handleCreateSubAccount = () => {
    if (!newSubAccount.name || !newSubAccount.domain) return;
    
    const newAccount: SubAccount = {
      id: `sub-${Date.now()}`,
      name: newSubAccount.name,
      domain: newSubAccount.domain,
      status: 'pending',
      createdDate: new Date().toISOString().split('T')[0],
      primaryContact: newSubAccount.primaryContact,
      primaryEmail: newSubAccount.primaryEmail,
      primaryPhone: newSubAccount.primaryPhone,
      branding: {
        primaryColor: '#3b82f6',
        secondaryColor: '#64748b',
        accentColor: '#10b981',
        theme: 'default'
      }
    };
    
    setSubAccounts([...subAccounts, newAccount]);
    setNewSubAccount({
      name: '',
      domain: '',
      primaryContact: '',
      primaryEmail: '',
      primaryPhone: ''
    });
    setAddOnboarding(false);
  };

  const handleUpdateBranding = (settingName: string, value: string) => {
    setBrandingSettings(prev => 
      prev.map(setting => 
        setting.name === settingName ? { ...setting, value } : setting
      )
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Agency & White-Label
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
                <Building2 className="h-5 w-5" />
                Agency & White-Label Management
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Sub-account management with custom branding and SaaS architecture
              </p>
            </div>
            <Button onClick={() => setAddOnboarding(true)}>
              <Users className="h-4 w-4 mr-2" />
              Add Sub-Account
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Sub-Account List */}
          <div className="space-y-4">
            {subAccounts.map(account => (
              <div 
                key={account.id} 
                className="border rounded-lg p-4 hover:bg-muted/30 transition-colors cursor-pointer"
                onClick={() => setSelectedSubAccount(account)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium">{account.name}</h3>
                      <Badge className={getStatusColor(account.status)}>
                        {account.status}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                      <div className="flex items-center gap-1">
                        <Globe className="h-4 w-4" />
                        <span>{account.domain}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        <span>{account.primaryContact}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Mail className="h-4 w-4" />
                        <span>{account.primaryEmail}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Phone className="h-4 w-4" />
                        <span>{account.primaryPhone}</span>
                      </div>
                      <div className="text-xs">
                        Created: {new Date(account.createdDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSubAccount(account);
                      }}
                    >
                      <Settings className="h-4 w-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Simulate access to sub-account dashboard
                        window.open(`https://${account.domain}`, '_blank');
                      }}
                    >
                      <Globe className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                {/* Branding Preview */}
                <div className="mt-3 flex items-center gap-2">
                  <div className="flex items-center">
                    <div 
                      className="w-4 h-4 rounded mr-1" 
                      style={{ backgroundColor: account.branding.primaryColor }}
                    ></div>
                    <span className="text-xs">Primary</span>
                  </div>
                  <div className="flex items-center">
                    <div 
                      className="w-4 h-4 rounded mr-1" 
                      style={{ backgroundColor: account.branding.secondaryColor }}
                    ></div>
                    <span className="text-xs">Secondary</span>
                  </div>
                  <div className="flex items-center">
                    <div 
                      className="w-4 h-4 rounded mr-1" 
                      style={{ backgroundColor: account.branding.accentColor }}
                    ></div>
                    <span className="text-xs">Accent</span>
                  </div>
                  <span className="text-xs text-muted-foreground ml-2">Theme: {account.branding.theme}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Sub-Account Onboarding */}
      {addOnboarding && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              New Sub-Account Setup
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Configure a new sub-account with initial settings
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Account Name</label>
                <Input
                  value={newSubAccount.name}
                  onChange={(e) => setNewSubAccount({...newSubAccount, name: e.target.value})}
                  placeholder="Client Company Name"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Subdomain</label>
                <Input
                  value={newSubAccount.domain}
                  onChange={(e) => setNewSubAccount({...newSubAccount, domain: e.target.value})}
                  placeholder="your-client"
                  suffix=".forsythe-dashboard.com"
                />
                <p className="text-xs text-muted-foreground mt-1">Will be accessible at https://[subdomain].forsythe-dashboard.com</p>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Primary Contact</label>
                <Input
                  value={newSubAccount.primaryContact}
                  onChange={(e) => setNewSubAccount({...newSubAccount, primaryContact: e.target.value})}
                  placeholder="Contact Name"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Contact Email</label>
                <Input
                  type="email"
                  value={newSubAccount.primaryEmail}
                  onChange={(e) => setNewSubAccount({...newSubAccount, primaryEmail: e.target.value})}
                  placeholder="contact@client.com"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Contact Phone</label>
                <Input
                  value={newSubAccount.primaryPhone}
                  onChange={(e) => setNewSubAccount({...newSubAccount, primaryPhone: e.target.value})}
                  placeholder="(555) 123-4567"
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="text-sm font-medium mb-1 block">Initial Features</label>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline">CRM</Badge>
                  <Badge variant="outline">Call Queue</Badge>
                  <Badge variant="outline">Pipeline</Badge>
                  <Badge variant="outline">Reporting</Badge>
                  <Badge variant="outline">AI Tools</Badge>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setAddOnboarding(false)}>Cancel</Button>
              <Button onClick={handleCreateSubAccount}>Create Sub-Account</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Branding Customization */}
      {selectedSubAccount && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  {selectedSubAccount.name} - Branding
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Customize the appearance and feel for this sub-account
                </p>
              </div>
              <Button variant="outline" onClick={() => setSelectedSubAccount(null)}>
                Close
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Branding Settings */}
              <div className="space-y-4">
                <h3 className="font-medium flex items-center gap-2">
                  <Palette className="h-4 w-4" />
                  Branding Settings
                </h3>
                
                {brandingSettings.map(setting => (
                  <div key={setting.name} className="flex items-center justify-between p-3 border rounded">
                    <div>
                      <label className="text-sm font-medium">{setting.name}</label>
                      {setting.type === 'color' && (
                        <div className="flex items-center gap-2 mt-1">
                          <div 
                            className="w-6 h-6 rounded border" 
                            style={{ backgroundColor: setting.value }}
                          ></div>
                          <span className="text-xs">{setting.value}</span>
                        </div>
                      )}
                    </div>
                    
                    {setting.type === 'color' ? (
                      <Input
                        type="color"
                        value={setting.value}
                        onChange={(e) => handleUpdateBranding(setting.name, e.target.value)}
                        className="w-16 h-10 p-1"
                      />
                    ) : setting.type === 'boolean' ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs">No</span>
                        <div 
                          className="w-10 h-5 bg-gray-200 rounded-full relative cursor-pointer"
                          onClick={() => handleUpdateBranding(setting.name, setting.value === 'true' ? 'false' : 'true')}
                        >
                          <div 
                            className={`absolute top-0.5 w-4 h-4 rounded-full transition-transform ${
                              setting.value === 'true' ? 'bg-blue-500 left-5' : 'bg-gray-500 left-0.5'
                            }`}
                          ></div>
                        </div>
                        <span className="text-xs">Yes</span>
                      </div>
                    ) : (
                      <Input
                        value={setting.value}
                        onChange={(e) => handleUpdateBranding(setting.name, e.target.value)}
                        className="w-40 text-sm"
                      />
                    )}
                  </div>
                ))}
              </div>
              
              {/* Preview */}
              <div>
                <h3 className="font-medium mb-4 flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  Preview
                </h3>
                <div 
                  className="border rounded-lg p-6 h-64 flex flex-col items-center justify-center"
                  style={{ 
                    backgroundColor: brandingSettings.find(s => s.name === 'Primary Color')?.value + '10' || '#3b82f610',
                    border: '1px solid ' + (brandingSettings.find(s => s.name === 'Primary Color')?.value || '#3b82f6')
                  }}
                >
                  <div 
                    className="text-2xl font-bold mb-4"
                    style={{ color: brandingSettings.find(s => s.name === 'Primary Color')?.value || '#3b82f6' }}
                  >
                    {brandingSettings.find(s => s.name === 'Brand Name')?.value || 'Forsythe Dashboard'}
                  </div>
                  <div className="text-center">
                    <p className="mb-2">Custom Dashboard Preview</p>
                    <div className="flex gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: brandingSettings.find(s => s.name === 'Primary Color')?.value || '#3b82f6' }}
                      ></div>
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: brandingSettings.find(s => s.name === 'Secondary Color')?.value || '#64748b' }}
                      ></div>
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: brandingSettings.find(s => s.name === 'Accent Color')?.value || '#10b981' }}
                      ></div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4">
                  <h3 className="font-medium mb-2">Domain</h3>
                  <div className="flex items-center gap-2 p-3 border rounded bg-muted">
                    <Globe className="h-4 w-4" />
                    <span>https://{selectedSubAccount.domain}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setSelectedSubAccount(null)}>Cancel</Button>
              <Button>Save Branding</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* SaaS Architecture Features */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            SaaS Architecture
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Multi-tenant architecture with isolated data and billing systems
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-3">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-medium text-center mb-2">Multi-Tenant Isolation</h3>
              <p className="text-sm text-muted-foreground text-center">
                Complete data isolation between sub-accounts with shared infrastructure
              </p>
            </div>
            
            <div className="border rounded-lg p-4">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-medium text-center mb-2">Billing Management</h3>
              <p className="text-sm text-muted-foreground text-center">
                Automated billing per sub-account with usage tracking
              </p>
            </div>
            
            <div className="border rounded-lg p-4">
              <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center mx-auto mb-3">
                <Bot className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="font-medium text-center mb-2">Self-Service Portal</h3>
              <p className="text-sm text-muted-foreground text-center">
                Sub-account management with user self-service capabilities
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Onboarding Automation */}
      {isFeatureEnabled('SUB_ACCOUNT_ONBOARDING') && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Sub-Account Onboarding Automation
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Automated setup and configuration for new sub-accounts
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-3">Onboarding Workflow</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 p-2 bg-green-50 border rounded">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Account Creation</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-blue-50 border rounded">
                    <Settings className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">Initial Configuration</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-yellow-50 border rounded">
                    <Palette className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm">Branding Application</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-purple-50 border rounded">
                    <Mail className="h-4 w-4 text-purple-500" />
                    <span className="text-sm">Welcome Email</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-muted border rounded">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">User Setup</span>
                  </div>
                </div>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-3">Automation Settings</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Send welcome email</span>
                    <ToggleSwitch enabled={true} onToggle={() => {}} />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Apply default branding</span>
                    <ToggleSwitch enabled={true} onToggle={() => {}} />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Create default dashboard</span>
                    <ToggleSwitch enabled={true} onToggle={() => {}} />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Setup initial workflows</span>
                    <ToggleSwitch enabled={false} onToggle={() => {}} />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Enable AI features</span>
                    <ToggleSwitch enabled={true} onToggle={() => {}} />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Simple toggle component for the onboarding section
const ToggleSwitch = ({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) => (
  <button
    className={`w-10 h-5 flex items-center rounded-full p-1 transition-colors ${enabled ? 'bg-blue-500' : 'bg-gray-300'}`}
    onClick={onToggle}
  >
    <div
      className={`bg-white w-3 h-3 rounded-full shadow-md transform transition-transform ${enabled ? 'translate-x-5' : ''}`}
    />
  </button>
);

// Need to import CheckCircle for the onboarding workflow
import { CheckCircle } from 'lucide-react';

export { AgencyWhiteLabel };