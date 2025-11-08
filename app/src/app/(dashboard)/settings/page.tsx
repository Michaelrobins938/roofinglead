// src/app/(dashboard)/settings/page.tsx

'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Settings, 
  Activity, 
  DollarSign, 
  Users, 
  Mail, 
  Phone, 
  Calendar, 
  Target,
  Zap,
  Bot,
  MessageSquare,
  TrendingUp,
  Brain,
  Building2,
  Globe,
  MapPin,
  Clock,
  Check,
  X,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Copy,
  Download,
  Upload,
  Filter,
  Search,
  BarChart3,
  ExternalLink,
  Save,
  Bell,
  Key,
  User
} from 'lucide-react';
import { useToast } from '@/components/ui/toast-system';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface Integration {
  id: string;
  name: string;
  icon: React.ReactNode;
  status: 'connected' | 'disconnected' | 'error';
  lastSync?: string;
  enabled: boolean;
}

interface ApiKeyConfig {
  openai: string;
  twilio: string;
  calcom: string;
}

interface CommissionSplit {
  setter: number;
  closer: number;
  accountManager: number;
  referral: number;
}

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('integrations');
  const [apiKeys, setApiKeys] = useState<ApiKeyConfig>({
    openai: 'sk-...XXXX',
    twilio: 'AC...YYYY',
    calcom: 'cal_...ZZZZ'
  });
  const [showApiKeys, setShowApiKeys] = useState<Record<string, boolean>>({
    openai: false,
    twilio: false,
    calcom: false
  });
  const [commissionSplits, setCommissionSplits] = useState<CommissionSplit>({
    setter: 25,
    closer: 35,
    accountManager: 10,
    referral: 5
  });
  const [quickLinks, setQuickLinks] = useState([
    { id: '1', name: 'Google Sheets', url: 'https://sheets.google.com', enabled: true },
    { id: '2', name: 'Calendly', url: 'https://calendly.com', enabled: true },
    { id: '3', name: 'Zoom', url: 'https://zoom.us', enabled: false },
  ]);
  const [loading, setLoading] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const { success, error } = useToast();

  // Sample integrations
  const [integrations, setIntegrations] = useState<Integration[]>([
    { id: 'gcal', name: 'Google Calendar', icon: <Calendar />, status: 'connected', lastSync: '2024-10-15T10:30:00Z', enabled: true },
    { id: 'twilio', name: 'Twilio', icon: <Phone />, status: 'connected', lastSync: '2024-10-15T11:15:00Z', enabled: true },
    { id: 'calcom', name: 'Cal.com', icon: <Calendar />, status: 'connected', lastSync: '2024-10-15T09:45:00Z', enabled: true },
    { id: 'gmb', name: 'Google My Business', icon: <MapPin />, status: 'error', lastSync: '2024-10-14T16:20:00Z', enabled: false },
  ]);

  const handleSaveSettings = async () => {
    setLoading(true);
    
    try {
      // In a real implementation, this would save settings to the database
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      success('Settings saved successfully');
      setSettingsSaved(true);
      
      // Reset saved status after 3 seconds
      setTimeout(() => setSettingsSaved(false), 3000);
    } catch (err) {
      error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const toggleApiKeyVisibility = (key: string) => {
    setShowApiKeys(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const copyApiKey = async (key: string) => {
    try {
      await navigator.clipboard.writeText(apiKeys[key]);
      success('API key copied to clipboard');
    } catch (err) {
      error('Failed to copy API key');
    }
  };

  const updateApiKey = (key: string, value: string) => {
    setApiKeys(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Handle commission split changes
  const handleCommissionChange = (role: keyof CommissionSplit, value: string) => {
    const numValue = parseInt(value) || 0;
    
    // Ensure total does not exceed 100%
    const currentTotal = Object.values(commissionSplits).reduce((sum, val, idx, arr) => {
      const keys = Object.keys(commissionSplits) as Array<keyof CommissionSplit>;
      if (keys[idx] === role) return sum + numValue;
      return sum + val;
    }, 0);
    
    if (currentTotal <= 100) {
      setCommissionSplits(prev => ({
        ...prev,
        [role]: numValue
      }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
            <Badge variant="outline" className="text-xs">ADMIN</Badge>
          </div>
          <p className="text-muted-foreground">
            Configure your account settings and preferences
          </p>
        </div>
        <Button onClick={handleSaveSettings} disabled={loading}>
          {loading ? (
            <>
              <Save className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : settingsSaved ? (
            <>
              <Check className="h-4 w-4 mr-2" />
              Saved!
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
          <TabsTrigger value="integrations" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Integrations
          </TabsTrigger>
          <TabsTrigger value="commissions" className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Commissions
          </TabsTrigger>
          <TabsTrigger value="quick-links" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            Quick Links
          </TabsTrigger>
          <TabsTrigger value="api-keys" className="flex items-center gap-2">
            <Key className="h-4 w-4" />
            API Keys
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Profile
          </TabsTrigger>
        </TabsList>

        <TabsContent value="integrations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Third-party Integrations
              </CardTitle>
              <CardDescription>
                Connect with services you use every day
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {integrations.map((integration) => (
                  <div 
                    key={integration.id} 
                    className={`flex items-center justify-between p-4 border rounded-lg ${
                      integration.status === 'connected' ? 'bg-green-50 border-green-200' : 
                      integration.status === 'error' ? 'bg-red-50 border-red-200' : 
                      'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-muted">
                        {integration.icon}
                      </div>
                      <div>
                        <h3 className="font-medium">{integration.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {integration.status}
                          </Badge>
                          {integration.lastSync && (
                            <span className="text-xs text-muted-foreground">
                              Last sync: {new Date(integration.lastSync).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant={integration.enabled ? "outline" : "default"}
                        onClick={() => setIntegrations(integrations.map(i => 
                          i.id === integration.id ? { ...i, enabled: !i.enabled } : i
                        ))}
                      >
                        {integration.enabled ? 'Disable' : 'Enable'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="commissions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Commission Splits
              </CardTitle>
              <CardDescription>
                Configure commission distribution percentages
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-w-md">
                <div className="flex items-center justify-between">
                  <Label htmlFor="setter" className="text-sm">Demo Setter</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="setter"
                      type="number"
                      min="0"
                      max="100"
                      value={commissionSplits.setter}
                      onChange={(e) => handleCommissionChange('setter', e.target.value)}
                      className="w-20 text-right"
                    />
                    <span className="text-muted-foreground">%</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <Label htmlFor="closer" className="text-sm">Demo Closer</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="closer"
                      type="number"
                      min="0"
                      max="100"
                      value={commissionSplits.closer}
                      onChange={(e) => handleCommissionChange('closer', e.target.value)}
                      className="w-20 text-right"
                    />
                    <span className="text-muted-foreground">%</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <Label htmlFor="accountManager" className="text-sm">Account Manager</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="accountManager"
                      type="number"
                      min="0"
                      max="100"
                      value={commissionSplits.accountManager}
                      onChange={(e) => handleCommissionChange('accountManager', e.target.value)}
                      className="w-20 text-right"
                    />
                    <span className="text-muted-foreground">%</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <Label htmlFor="referral" className="text-sm">Referral Bonus</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="referral"
                      type="number"
                      min="0"
                      max="100"
                      value={commissionSplits.referral}
                      onChange={(e) => handleCommissionChange('referral', e.target.value)}
                      className="w-20 text-right"
                    />
                    <span className="text-muted-foreground">%</span>
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">Total</span>
                    <span className="font-medium">
                      {Object.values(commissionSplits).reduce((sum, val) => sum + val, 0)}%
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Total commission split should equal 100%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quick-links" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Quick Links
              </CardTitle>
              <CardDescription>
                Commonly used tools and resources
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {quickLinks.map(link => (
                  <div key={link.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <h3 className="font-medium">{link.name}</h3>
                      <p className="text-sm text-muted-foreground">{link.url}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Open
                      </Button>
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-muted-foreground">Enabled:</span>
                        <div 
                          className={`w-10 h-5 flex items-center rounded-full p-1 cursor-pointer ${link.enabled ? 'bg-primary' : 'bg-muted'}`}
                          onClick={() => setQuickLinks(quickLinks.map(l => 
                            l.id === link.id ? { ...l, enabled: !l.enabled } : l
                          ))}
                        >
                          <div className={`bg-white w-3 h-3 rounded-full transform transition-transform ${link.enabled ? 'translate-x-5' : ''}`}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                <Button variant="outline" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add New Link
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api-keys" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                API Keys
              </CardTitle>
              <CardDescription>
                Manage your application keys and integrations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">OpenAI API Key</h3>
                    <p className="text-sm text-muted-foreground">Required for AI features</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type={showApiKeys.openai ? "text" : "password"}
                      value={apiKeys.openai}
                      onChange={(e) => updateApiKey('openai', e.target.value)}
                      className="max-w-xs"
                      placeholder="Enter API key..."
                    />
                    <Button 
                      size="sm"
                      variant="outline"
                      onClick={() => toggleApiKeyVisibility('openai')}
                    >
                      {showApiKeys.openai ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => copyApiKey('openai')}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">Twilio API Key</h3>
                    <p className="text-sm text-muted-foreground">For phone and SMS integration</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type={showApiKeys.twilio ? "text" : "password"}
                      value={apiKeys.twilio}
                      onChange={(e) => updateApiKey('twilio', e.target.value)}
                      className="max-w-xs"
                      placeholder="Enter API key..."
                    />
                    <Button 
                      size="sm"
                      variant="outline"
                      onClick={() => toggleApiKeyVisibility('twilio')}
                    >
                      {showApiKeys.twilio ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => copyApiKey('twilio')}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">Cal.com API Key</h3>
                    <p className="text-sm text-muted-foreground">For calendar integration</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type={showApiKeys.calcom ? "text" : "password"}
                      value={apiKeys.calcom}
                      onChange={(e) => updateApiKey('calcom', e.target.value)}
                      className="max-w-xs"
                      placeholder="Enter API key..."
                    />
                    <Button 
                      size="sm"
                      variant="outline"
                      onClick={() => toggleApiKeyVisibility('calcom')}
                    >
                      {showApiKeys.calcom ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => copyApiKey('calcom')}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
              <CardDescription>
                Configure how and when you receive notifications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { id: 'email', label: 'Email Notifications', description: 'Receive updates via email' },
                  { id: 'sms', label: 'SMS Alerts', description: 'Get critical alerts via SMS' },
                  { id: 'push', label: 'Push Notifications', description: 'In-app notifications' },
                  { id: 'slack', label: 'Slack Integration', description: 'Send notifications to Slack' },
                ].map(notification => (
                  <div key={notification.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <h3 className="font-medium">{notification.label}</h3>
                      <p className="text-sm text-muted-foreground">{notification.description}</p>
                    </div>
                    <div className="flex items-center">
                      <div 
                        className={`w-10 h-5 flex items-center rounded-full p-1 cursor-pointer ${true ? 'bg-primary' : 'bg-muted'}`}
                      >
                        <div className={`bg-white w-3 h-3 rounded-full transform transition-transform ${true ? 'translate-x-5' : ''}`}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Profile Settings
              </CardTitle>
              <CardDescription>
                Update your personal information and preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="max-w-md space-y-4">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" placeholder="Enter your full name" defaultValue="Demo Setter" />
                </div>
                
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" type="email" placeholder="Enter your email" defaultValue="demo@forsythe.ai" />
                </div>
                
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" placeholder="Enter your phone number" defaultValue="+1 (555) 123-4567" />
                </div>
                
                <div>
                  <Label htmlFor="timezone">Timezone</Label>
                  <select id="timezone" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="America/New_York">America/New_York</option>
                    <option value="America/Chicago">America/Chicago</option>
                    <option value="America/Denver">America/Denver</option>
                    <option value="America/Los_Angeles">America/Los_Angeles</option>
                  </select>
                </div>
                
                <Button className="w-full">
                  <Save className="h-4 w-4 mr-2" />
                  Update Profile
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SettingsPage;