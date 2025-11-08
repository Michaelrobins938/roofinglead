'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Globe,
  MessageSquare,
  Users,
  Settings,
  Zap,
  Database,
  Lock,
  Key,
  Link,
  Copy,
  Check,
  AlertTriangle,
  Bot,
  Phone,
  Mail,
  Calendar,
  Smartphone,
  Building2,
  Target,
  BarChart3,
  Upload,
  Download,
  RefreshCw
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface APIService {
  id: string;
  name: string;
  category: 'messaging' | 'social' | 'crm' | 'calendar' | 'analytics' | 'payment';
  logo: string;
  isConnected: boolean;
  lastSync: string;
  enabledFeatures: string[];
  settings: Record<string, any>;
  connectionParams: string[];
  documentationUrl: string;
  status: 'connected' | 'disconnected' | 'error' | 'pending';
}

interface IntegrationConnection {
  id: string;
  sourceService: string;
  targetService: string;
  trigger: string; // e.g., 'new-lead', 'deal-won', 'appointment-booked'
  action: string; // e.g., 'send-sms', 'create-task', 'update-crm'
  isActive: boolean;
  createdAt: string;
  lastTriggered?: string;
  executionCount: number;
}

const APIIntegrationHub = () => {
  const [services, setServices] = useState<APIService[]>([
    {
      id: 'whatsapp',
      name: 'WhatsApp Business',
      category: 'messaging',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg',
      isConnected: true,
      lastSync: '2024-10-15T10:30:00Z',
      enabledFeatures: ['send-messages', 'receive-messages', 'broadcast', 'templates'],
      settings: {
        businessId: '123456789',
        accessToken: '••••••••••••••••',
        webhookUrl: 'https://api.forsythe.com/webhooks/whatsapp'
      },
      connectionParams: ['businessId', 'accessToken', 'webhookUrl'],
      documentationUrl: 'https://developers.facebook.com/docs/whatsapp',
      status: 'connected'
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      category: 'social',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/c/ca/LinkedIn_logo_initials.png',
      isConnected: false,
      lastSync: null,
      enabledFeatures: ['profile-search', 'connection-requests', 'message-sending'],
      settings: {},
      connectionParams: ['clientId', 'clientSecret', 'redirectUri'],
      documentationUrl: 'https://docs.microsoft.com/en-us/linkedin/',
      status: 'disconnected'
    },
    {
      id: 'twilio',
      name: 'Twilio',
      category: 'messaging',
      logo: 'https://cdn.worldvectorlogo.com/logos/twilio.svg',
      isConnected: true,
      lastSync: '2024-10-15T09:45:00Z',
      enabledFeatures: ['voice-calls', 'sms', 'mms', 'chat'],
      settings: {
        accountSid: 'AC•••••••••',
        authToken: '••••••••••••••••',
        phoneNumber: '+15551234567'
      },
      connectionParams: ['accountSid', 'authToken', 'phoneNumber'],
      documentationUrl: 'https://www.twilio.com/docs',
      status: 'connected'
    },
    {
      id: 'zoom',
      name: 'Zoom',
      category: 'calendar',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Zoom_Logo.png',
      isConnected: true,
      lastSync: '2024-10-14T16:20:00Z',
      enabledFeatures: ['schedule-meetings', 'video-calls', 'recordings'],
      settings: {
        apiKey: '••••••••••••',
        secret: '••••••••••••••••',
        meetingSettings: {
          joinBeforeHost: true,
          waitingRoom: false
        }
      },
      connectionParams: ['apiKey', 'secret'],
      documentationUrl: 'https://marketplace.zoom.us/docs',
      status: 'connected'
    },
    {
      id: 'gmail',
      name: 'Gmail',
      category: 'messaging',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg',
      isConnected: true,
      lastSync: '2024-10-15T08:15:00Z',
      enabledFeatures: ['send-email', 'receive-email', 'templates', 'tracking'],
      settings: {
        clientId: 'client-id-placeholder.apps.googleusercontent.com',
        refreshToken: '••••••••••••••••'
      },
      connectionParams: ['clientId', 'refreshToken'],
      documentationUrl: 'https://developers.google.com/gmail',
      status: 'connected'
    }
  ]);
  
  const [connections, setConnections] = useState<IntegrationConnection[]>([
    {
      id: 'conn-1',
      sourceService: 'new-lead',
      targetService: 'whatsapp',
      trigger: 'lead-created',
      action: 'send-welcome-message',
      isActive: true,
      createdAt: '2024-10-10T09:00:00Z',
      lastTriggered: '2024-10-15T10:00:00Z',
      executionCount: 24
    },
    {
      id: 'conn-2',
      sourceService: 'deal-closed',
      targetService: 'gmail',
      trigger: 'deal-won',
      action: 'send-congratulations-email',
      isActive: true,
      createdAt: '2024-10-05T14:30:00Z',
      lastTriggered: '2024-10-14T16:15:00Z',
      executionCount: 12
    },
    {
      id: 'conn-3',
      sourceService: 'appointment-booked',
      targetService: 'zoom',
      trigger: 'demo-scheduled',
      action: 'create-meeting',
      isActive: true,
      createdAt: '2024-10-01T11:20:00Z',
      lastTriggered: '2024-10-15T09:30:00Z',
      executionCount: 18
    }
  ]);
  
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [showConnectionBuilder, setShowConnectionBuilder] = useState(false);
  const [newConnection, setNewConnection] = useState({
    sourceService: '',
    targetService: '',
    trigger: '',
    action: ''
  });
  const [connectionParams, setConnectionParams] = useState<Record<string, string>>({});
  const [copiedService, setCopiedService] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Mock initialization
  useEffect(() => {
    // Simulate API call to load integration data
    setTimeout(() => {
      setLoading(false);
    }, 800);
  }, []);

  const handleServiceConnect = (serviceId: string) => {
    setServices(services.map(service => 
      service.id === serviceId 
        ? { ...service, isConnected: true, status: 'connected', lastSync: new Date().toISOString() } 
        : service
    ));
  };

  const handleServiceDisconnect = (serviceId: string) => {
    setServices(services.map(service => 
      service.id === serviceId 
        ? { ...service, isConnected: false, status: 'disconnected', lastSync: null } 
        : service
    ));
  };

  const handleToggleConnection = (connectionId: string) => {
    setConnections(connections.map(conn => 
      conn.id === connectionId 
        ? { ...conn, isActive: !conn.isActive } 
        : conn
    ));
  };

  const handleCreateConnection = () => {
    if (!newConnection.sourceService || !newConnection.targetService) return;

    const connection: IntegrationConnection = {
      id: `conn-${Date.now()}`,
      sourceService: newConnection.sourceService,
      targetService: newConnection.targetService,
      trigger: newConnection.trigger,
      action: newConnection.action,
      isActive: true,
      createdAt: new Date().toISOString(),
      executionCount: 0
    };

    setConnections([...connections, connection]);
    setNewConnection({ sourceService: '', targetService: '', trigger: '', action: '' });
    setShowConnectionBuilder(false);
  };

  const getServiceCategoryColor = (category: string) => {
    switch (category) {
      case 'messaging': return 'bg-blue-100 text-blue-800';
      case 'social': return 'bg-purple-100 text-purple-800';
      case 'crm': return 'bg-green-100 text-green-800';
      case 'calendar': return 'bg-yellow-100 text-yellow-800';
      case 'analytics': return 'bg-indigo-100 text-indigo-800';
      case 'payment': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getServiceStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'text-green-600 bg-green-100';
      case 'disconnected': return 'text-gray-600 bg-gray-100';
      case 'error': return 'text-red-600 bg-red-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getConnectionStatusColor = (isActive: boolean) => {
    return isActive ? 'text-green-600 bg-green-100' : 'text-gray-600 bg-gray-100';
  };

  const handleCopyCredentials = (paramName: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedService(paramName);
    setTimeout(() => setCopiedService(null), 2000);
  };

  const getApiCategoryIcon = (category: string) => {
    switch (category) {
      case 'messaging': return <MessageSquare className="h-4 w-4" />;
      case 'social': return <Users className="h-4 w-4" />;
      case 'crm': return <Target className="h-4 w-4" />;
      case 'calendar': return <Calendar className="h-4 w-4" />;
      case 'analytics': return <BarChart3 className="h-4 w-4" />;
      case 'payment': return <DollarSign className="h-4 w-4" />;
      default: return <Globe className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            API Integration Hub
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
                API Integration Hub
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Connect third-party services and automate cross-platform workflows
              </p>
            </div>
            <Button onClick={() => setShowConnectionBuilder(true)}>
              <Zap className="h-4 w-4 mr-2" />
              New Integration
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Services List */}
            <div>
              <h3 className="font-medium mb-4 flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Connected Services
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {services.map(service => (
                  <div 
                    key={service.id} 
                    className={`border rounded-lg p-4 transition-colors ${
                      service.isConnected ? 'ring-1 ring-primary/20 bg-primary/5' : 'opacity-70 hover:bg-muted/30'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                          <Globe className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium">{service.name}</h3>
                          <Badge className={getServiceCategoryColor(service.category)}>
                            {service.category}
                          </Badge>
                        </div>
                      </div>
                      <Badge className={getServiceStatusColor(service.status)}>
                        {service.status}
                      </Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Features:</span>
                        <span>{service.enabledFeatures.join(', ')}</span>
                      </div>
                      
                      {service.lastSync && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Last Sync:</span>
                          <span>{new Date(service.lastSync).toLocaleTimeString()}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex gap-2 mt-4">
                      {service.isConnected ? (
                        <>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setSelectedService(service.id)}
                          >
                            <Settings className="h-4 w-4 mr-2" />
                            Configure
                          </Button>
                          <Button 
                            size="sm"
                            variant="outline"
                            onClick={() => handleServiceDisconnect(service.id)}
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Disconnect
                          </Button>
                        </>
                      ) : (
                        <Button 
                          size="sm" 
                          onClick={() => handleServiceConnect(service.id)}
                        >
                          <Link className="h-4 w-4 mr-2" />
                          Connect
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Integration Connections */}
            <div>
              <h3 className="font-medium mb-4 flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Active Integrations
              </h3>
              
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-3">Source → Target</th>
                      <th className="text-left p-3">Trigger</th>
                      <th className="text-left p-3">Action</th>
                      <th className="text-left p-3">Status</th>
                      <th className="text-left p-3">Executions</th>
                      <th className="text-left p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {connections.map(connection => (
                      <tr key={connection.id} className="border-t hover:bg-muted/20">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                              {getApiCategoryIcon(services.find(s => s.id === connection.sourceService)?.category || 'messaging')}
                            </div>
                            <div>
                              <div className="font-medium text-sm">
                                {services.find(s => s.id === connection.sourceService)?.name} →{' '}
                                {services.find(s => s.id === connection.targetService)?.name}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-1 text-sm">
                            {connection.trigger.replace('-', ' ')}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="text-sm">
                            {connection.action.replace('-', ' ')}
                          </div>
                        </td>
                        <td className="p-3">
                          <Badge className={getConnectionStatusColor(connection.isActive)}>
                            {connection.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <div className="text-sm">
                            {connection.executionCount} runs
                          </div>
                          {connection.lastTriggered && (
                            <div className="text-xs text-muted-foreground">
                              Last: {new Date(connection.lastTriggered).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleToggleConnection(connection.id)}
                            >
                              {connection.isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                            </Button>
                            <Button size="sm" variant="outline">
                              <Settings className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            
            {/* API Documentation */}
            <div>
              <h3 className="font-medium mb-4 flex items-center gap-2">
                <Bot className="h-5 w-5" />
                API Documentation
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    WhatsApp Business API
                  </h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Send and receive messages, manage contacts, and automate conversations
                  </p>
                  <div className="space-y-2">
                    <div className="text-xs">
                      <div className="font-medium">Key Features:</div>
                      <ul className="list-disc pl-5 space-y-1 mt-1">
                        <li>Template messages</li>
                        <li>Rich media support</li>
                        <li>Message status tracking</li>
                      </ul>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="mt-3 w-full">
                    <Link className="h-4 w-4 mr-2" />
                    View Documentation
                  </Button>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <Smartphone className="h-4 w-4" />
                    Twilio Integration
                  </h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Voice calls, SMS, and programmable communications
                  </p>
                  <div className="space-y-2">
                    <div className="text-xs">
                      <div className="font-medium">Key Features:</div>
                      <ul className="list-disc pl-5 space-y-1 mt-1">
                        <li>Twilio Voice API</li>
                        <li>Programmable SMS</li>
                        <li>Global messaging</li>
                      </ul>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="mt-3 w-full">
                    <Link className="h-4 w-4 mr-2" />
                    View Documentation
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Service Configuration Modal */}
      {selectedService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">
                Configure {services.find(s => s.id === selectedService)?.name}
              </h3>
              <Button variant="outline" size="sm" onClick={() => setSelectedService(null)}>
                Close
              </Button>
            </div>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Connection Parameters</h4>
                <div className="space-y-3">
                  {services.find(s => s.id === selectedService)?.connectionParams.map(param => (
                    <div key={param} className="flex items-center gap-3">
                      <div className="w-32 text-sm font-medium">{param.replace(/([A-Z])/g, ' $1').trim()}</div>
                      <Input 
                        type={param.toLowerCase().includes('pass') || param.toLowerCase().includes('token') || param.toLowerCase().includes('secret') ? 'password' : 'text'}
                        placeholder={`Enter ${param}...`}
                        value={connectionParams[param] || services.find(s => s.id === selectedService)?.settings[param] || ''}
                        onChange={(e) => setConnectionParams({...connectionParams, [param]: e.target.value})}
                        className="flex-1"
                      />
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleCopyCredentials(param, connectionParams[param] || services.find(s => s.id === selectedService)?.settings[param] || '')}
                      >
                        {copiedService === param ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Features Enabled</h4>
                <div className="flex flex-wrap gap-2">
                  {services.find(s => s.id === selectedService)?.enabledFeatures.map(feature => (
                    <Badge key={feature} variant="outline">
                      {feature.replace(/([A-Z])/g, ' $1').trim()}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setSelectedService(null)}>Cancel</Button>
                <Button>Save Configuration</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Connection Builder Modal */}
      {showConnectionBuilder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Create New Integration</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Source Service</label>
                <select
                  value={newConnection.sourceService}
                  onChange={(e) => setNewConnection({...newConnection, sourceService: e.target.value})}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Select source...</option>
                  <option value="new-lead">New Lead Added</option>
                  <option value="demo-booked">Demo Booked</option>
                  <option value="deal-won">Deal Won</option>
                  <option value="email-opened">Email Opened</option>
                  <option value="appointment-booked">Appointment Booked</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Target Service</label>
                <select
                  value={newConnection.targetService}
                  onChange={(e) => setNewConnection({...newConnection, targetService: e.target.value})}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Select target...</option>
                  {services.filter(s => s.isConnected).map(service => (
                    <option key={service.id} value={service.id}>
                      {service.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Trigger Event</label>
                <select
                  value={newConnection.trigger}
                  onChange={(e) => setNewConnection({...newConnection, trigger: e.target.value})}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="lead-created">Lead Created</option>
                  <option value="deal-won">Deal Won</option>
                  <option value="demo-scheduled">Demo Scheduled</option>
                  <option value="email-response">Email Response Received</option>
                  <option value="appointment-booked">Appointment Booked</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Action to Perform</label>
                <select
                  value={newConnection.action}
                  onChange={(e) => setNewConnection({...newConnection, action: e.target.value})}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="send-welcome-message">Send Welcome Message</option>
                  <option value="create-calendar-event">Create Calendar Event</option>
                  <option value="send-follow-up">Send Follow-up Email</option>
                  <option value="update-crm">Update CRM Record</option>
                  <option value="send-notification">Send Notification</option>
                </select>
              </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setShowConnectionBuilder(false)}>Cancel</Button>
              <Button onClick={handleCreateConnection}>Create Integration</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export { APIIntegrationHub };