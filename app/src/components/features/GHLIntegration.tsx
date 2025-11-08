'use client';

import { useState, useEffect, ReactElement, React } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  MessageSquare, 
  Calendar, 
  BarChart3, 
  Bot, 
  Workflow,
  Building2,
  Star,
  Target,
  TrendingUp,
  Mail,
  Phone,
  Zap,
  Settings,
  Plus
} from 'lucide-react';
import { LeadManagement } from '@/components/features/LeadManagement';
import { CommunicationHub } from '@/components/features/CommunicationHub';
import { AdvancedCalendar } from '@/components/features/AdvancedCalendar';
import { AnalyticsDashboard } from '@/components/features/AnalyticsDashboard';
import { AIEnhancement } from '@/components/features/AIEnhancement';
import { isFeatureEnabled } from '@/lib/feature-flags';

const GHLIntegration = () => {
  const [activeModule, setActiveModule] = useState('dashboard');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Simulate initialization of features
    const timer = setTimeout(() => {
      setIsInitialized(true);
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  const modules = [
    { id: 'dashboard', name: 'Dashboard Overview', icon: TrendingUp, component: AnalyticsDashboard },
    { id: 'leads', name: 'Lead Management', icon: Users, component: LeadManagement },
    { id: 'communication', name: 'Communication Hub', icon: MessageSquare, component: CommunicationHub },
    { id: 'calendar', name: 'Calendar & Scheduling', icon: Calendar, component: AdvancedCalendar },
    { id: 'automation', name: 'Workflows', icon: Workflow, component: () => <div className="p-6 text-center text-muted-foreground">Workflow automation features coming soon...</div> },
    { id: 'ai', name: 'AI Tools', icon: Bot, component: AIEnhancement },
    { id: 'reputation', name: 'Reputation Mgmt', icon: Star, component: () => <div className="p-6 text-center text-muted-foreground">Review and reputation management features coming soon...</div> },
    { id: 'websites', name: 'Websites & Funnels', icon: Building2, component: () => <div className="p-6 text-center text-muted-foreground">Website and funnel builder features coming soon...</div> },
  ];

  const renderModuleContent = () => {
    if (!isInitialized) {
      return (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      );
    }

    const activeModuleConfig = modules.find(m => m.id === activeModule);
    if (!activeModuleConfig) return null;

    // Special handling for dashboard since it's different from other components
    if (activeModule === 'dashboard') {
      return <AnalyticsDashboard />;
    }

    // For other modules, render their specific component
    const ModuleComponent = activeModuleConfig.component;
    return <ModuleComponent />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Go High Level Integration</h1>
          <p className="text-muted-foreground mt-1">
            Enhanced sales and marketing automation platform
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Lead
          </Button>
        </div>
      </div>

      {/* Feature Status Indicators */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {modules.map((module) => (
          <Button
            key={module.id}
            variant={activeModule === module.id ? 'default' : 'outline'}
            className="flex flex-col items-center justify-center py-3 h-auto"
            onClick={() => setActiveModule(module.id)}
          >
            <module.icon className="h-5 w-5 mb-1" />
            <span className="text-xs">{module.name.split(' ')[0]}</span>
          </Button>
        ))}
      </div>

      {/* Feature Status Badges */}
      <div className="flex flex-wrap gap-2">
        {isFeatureEnabled('ADVANCED_LEAD_SCORING') && (
          <Badge variant="default">
            <Target className="h-3 w-3 mr-1" />
            Advanced Scoring
          </Badge>
        )}
        {isFeatureEnabled('COMMUNICATION_HUB') && (
          <Badge variant="default">
            <MessageSquare className="h-3 w-3 mr-1" />
            Multi-Channel Comm
          </Badge>
        )}
        {isFeatureEnabled('ADVANCED_CALENDAR') && (
          <Badge variant="default">
            <Calendar className="h-3 w-3 mr-1" />
            Advanced Scheduling
          </Badge>
        )}
        {isFeatureEnabled('ADVANCED_ANALYTICS') && (
          <Badge variant="default">
            <BarChart3 className="h-3 w-3 mr-1" />
            Advanced Analytics
          </Badge>
        )}
        {isFeatureEnabled('AI_COPILOT') && (
          <Badge variant="default">
            <Bot className="h-3 w-3 mr-1" />
            AI Copilot
          </Badge>
        )}
        <Badge variant="outline">
          <Zap className="h-3 w-3 mr-1" />
          All Features
        </Badge>
      </div>

      {/* Module Content */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              {(() => {
                const module = modules.find(m => m.id === activeModule);
                const IconComponent = module?.icon;
                return IconComponent ? <IconComponent className="h-5 w-5" /> : null;
              })()}
              {modules.find(m => m.id === activeModule)?.name}
            </CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <MessageSquare className="h-4 w-4 mr-2" />
                Feedback
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Configure
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {renderModuleContent()}
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Leads</p>
              <p className="text-2xl font-bold">1,248</p>
              <p className="text-xs text-green-600">↑ 12% from last month</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Active Deals</p>
              <p className="text-2xl font-bold">87</p>
              <p className="text-xs text-green-600">↑ 8% from last month</p>
            </div>
            <div className="p-3 rounded-full bg-green-100">
              <Target className="h-6 w-6 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Appointments</p>
              <p className="text-2xl font-bold">34</p>
              <p className="text-xs text-green-600">↑ 15% from last month</p>
            </div>
            <div className="p-3 rounded-full bg-purple-100">
              <Calendar className="h-6 w-6 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Revenue</p>
              <p className="text-2xl font-bold">$124.8K</p>
              <p className="text-xs text-green-600">↑ 22% from last month</p>
            </div>
            <div className="p-3 rounded-full bg-emerald-100">
              <BarChart3 className="h-6 w-6 text-emerald-600" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export { GHLIntegration };