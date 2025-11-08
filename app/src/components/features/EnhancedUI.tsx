"use client";

import { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Zap, 
  Target, 
  TrendingUp, 
  Brain, 
  Star,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  Settings,
  Filter,
  Search,
  Bell,
  Bookmark,
  Share2,
  Download,
  Upload,
  Eye,
  EyeOff,
  Maximize,
  Minimize,
  Move,
  GripVertical,
  MoreHorizontal,
  CheckCircle,
  AlertCircle,
  Info,
  X,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';

interface EnhancedUIProps {
  title?: string;
  description?: string;
  showAdvanced?: boolean;
  onAction?: (action: string, data?: any) => void;
}

export function EnhancedUI({ 
  title = "Enhanced AI Interface", 
  description = "Advanced user interface with intelligent interactions",
  showAdvanced = false,
  onAction 
}: EnhancedUIProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [notifications, setNotifications] = useState([
    { id: '1', type: 'success', message: 'AI analysis completed', time: '2 min ago' },
    { id: '2', type: 'info', message: 'New suggestions available', time: '5 min ago' },
    { id: '3', type: 'warning', message: 'Low confidence in pricing data', time: '10 min ago' }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  const handleAction = (action: string, data?: any) => {
    if (onAction) {
      onAction(action, data);
    }
  };

  const toggleSelection = (itemId: string) => {
    const newSelection = new Set(selectedItems);
    if (newSelection.has(itemId)) {
      newSelection.delete(itemId);
    } else {
      newSelection.add(itemId);
    }
    setSelectedItems(newSelection);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning': return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'info': return <Info className="h-4 w-4 text-blue-500" />;
      default: return <Bell className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="luxury-card">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-gold/20 to-purple-500/20 rounded-xl">
                <Sparkles className="h-8 w-8 text-gold" />
              </div>
              <div>
                <h1 className="text-2xl font-bold heading-luxury">{title}</h1>
                <p className="text-muted-foreground font-elegant">{description}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64 bg-surface border-gold/20 focus:border-gold/40"
                />
              </div>
              
              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 text-muted-foreground hover:bg-gray-100 rounded-lg transition-colors relative"
                >
                  <Bell className="h-5 w-5" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {notifications.length}
                    </span>
                  )}
                </button>
                
                {showNotifications && (
                  <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-gold/20 rounded-lg shadow-lg z-50">
                    <div className="p-4 border-b border-gold/20">
                      <h3 className="font-semibold text-text">Notifications</h3>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.map((notification) => (
                        <div key={notification.id} className="p-4 border-b border-gold/10 hover:bg-gray-50">
                          <div className="flex items-start gap-3">
                            {getNotificationIcon(notification.type)}
                            <div className="flex-1">
                              <p className="text-sm text-text">{notification.message}</p>
                              <p className="text-xs text-muted-foreground mt-1">{notification.time}</p>
                            </div>
                            <button className="text-muted-foreground hover:text-red-500">
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleAction('refresh')}
                  className="btn-elegant text-sm px-3 py-2"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Refresh
                </button>
                <button
                  onClick={() => handleAction('settings')}
                  className="btn-luxury text-sm px-3 py-2"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-surface border-gold/20">
          <TabsTrigger 
            value="overview" 
            className="data-[state=active]:bg-gold/20 data-[state=active]:text-gold font-elegant"
          >
            <Target className="h-4 w-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger 
            value="analytics" 
            className="data-[state=active]:bg-gold/20 data-[state=active]:text-gold font-elegant"
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Analytics
          </TabsTrigger>
          <TabsTrigger 
            value="ai-insights" 
            className="data-[state=active]:bg-gold/20 data-[state=active]:text-gold font-elegant"
          >
            <Brain className="h-4 w-4 mr-2" />
            AI Insights
          </TabsTrigger>
          <TabsTrigger 
            value="automation" 
            className="data-[state=active]:bg-gold/20 data-[state=active]:text-gold font-elegant"
          >
            <Zap className="h-4 w-4 mr-2" />
            Automation
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Interactive Cards */}
          <div className="grid gap-6 lg:grid-cols-3">
            {[
              { id: '1', title: 'Revenue Optimization', value: '$125,000', change: '+12.5%', icon: TrendingUp, color: 'green' },
              { id: '2', title: 'Conversion Rate', value: '23.5%', change: '+2.1%', icon: Target, color: 'blue' },
              { id: '3', title: 'AI Confidence', value: '87%', change: '+5.2%', icon: Brain, color: 'purple' }
            ].map((metric) => (
              <div
                key={metric.id}
                className={cn(
                  "luxury-card hover:shadow-lg transition-all duration-300 cursor-pointer",
                  selectedItems.has(metric.id) && "ring-2 ring-gold/50"
                )}
                onClick={() => toggleSelection(metric.id)}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={cn("p-3 rounded-lg", 
                      metric.color === 'green' && "bg-green-100",
                      metric.color === 'blue' && "bg-blue-100",
                      metric.color === 'purple' && "bg-purple-100"
                    )}>
                      <metric.icon className={cn("h-6 w-6",
                        metric.color === 'green' && "text-green-600",
                        metric.color === 'blue' && "text-blue-600",
                        metric.color === 'purple' && "text-purple-600"
                      )} />
                    </div>
                    <div className="flex items-center gap-2">
                      {selectedItems.has(metric.id) && (
                        <CheckCircle className="h-5 w-5 text-gold" />
                      )}
                      <button className="p-1 text-muted-foreground hover:bg-gray-100 rounded">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <h3 className="font-semibold text-text mb-2">{metric.title}</h3>
                  <p className="text-2xl font-bold heading-luxury mb-1">{metric.value}</p>
                  <p className="text-sm text-green-500 flex items-center">
                    <ArrowRight className="h-3 w-3 mr-1" />
                    {metric.change} vs last period
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Progress Bars */}
          <div className="luxury-card">
            <div className="p-6">
              <h3 className="font-semibold text-text mb-4">Performance Metrics</h3>
              <div className="space-y-4">
                {[
                  { label: 'Revenue Growth', value: 75, target: 80, color: 'green' },
                  { label: 'Customer Satisfaction', value: 68, target: 70, color: 'blue' },
                  { label: 'AI Accuracy', value: 87, target: 90, color: 'purple' },
                  { label: 'Process Efficiency', value: 92, target: 85, color: 'gold' }
                ].map((metric, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-text">{metric.label}</span>
                      <span className="text-sm text-muted-foreground">
                        {metric.value}% / {metric.target}%
                      </span>
                    </div>
                    <Progress 
                      value={metric.value} 
                      className="h-2"
                      style={{
                        '--progress-background': metric.value >= metric.target ? '#10b981' : '#f59e0b'
                      } as React.CSSProperties}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="luxury-card">
            <div className="p-6">
              <h3 className="font-semibold text-text mb-4">Advanced Analytics</h3>
              <p className="text-muted-foreground">Interactive analytics dashboard with real-time data visualization.</p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="ai-insights" className="space-y-6">
          <div className="luxury-card">
            <div className="p-6">
              <h3 className="font-semibold text-text mb-4">AI-Powered Insights</h3>
              <p className="text-muted-foreground">Intelligent recommendations and predictions based on your data.</p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="automation" className="space-y-6">
          <div className="luxury-card">
            <div className="p-6">
              <h3 className="font-semibold text-text mb-4">Automation Center</h3>
              <p className="text-muted-foreground">Configure and manage automated workflows and processes.</p>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Enhanced Action Bar */}
      <div className="luxury-card">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-text">
                {selectedItems.size} item{selectedItems.size !== 1 ? 's' : ''} selected
              </span>
              {selectedItems.size > 0 && (
                <div className="flex items-center gap-2">
                  <button className="btn-elegant text-sm px-3 py-1">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </button>
                  <button className="btn-elegant text-sm px-3 py-1">
                    <Share2 className="h-4 w-4 mr-2" />
                    Share
                  </button>
                  <button className="btn-elegant text-sm px-3 py-1">
                    <Bookmark className="h-4 w-4 mr-2" />
                    Bookmark
                  </button>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button className="btn-luxury text-sm px-4 py-2">
                <Play className="h-4 w-4 mr-2" />
                Execute All
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

