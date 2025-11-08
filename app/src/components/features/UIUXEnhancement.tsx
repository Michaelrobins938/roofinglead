'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Grid3X3,
  Settings,
  Monitor,
  Smartphone,
  Tablet,
  Move,
  Square,
  Pin,
  Eye,
  EyeOff,
  Palette,
  Moon,
  Sun,
  User,
  Users,
  Phone,
  MessageSquare,
  Calendar,
  Target,
  TrendingUp,
  Bot
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface Widget {
  id: string;
  type: string;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  visible: boolean;
  color: string;
}

interface UserPreference {
  theme: 'light' | 'dark' | 'system';
  layout: 'compact' | 'standard' | 'spacious';
  widgets: Widget[];
}

const UIUXEnhancement = () => {
  const [widgets, setWidgets] = useState<Widget[]>([
    { id: '1', type: 'kpi', title: 'Total Dials', x: 0, y: 0, w: 3, h: 2, visible: true, color: 'blue' },
    { id: '2', type: 'kpi', title: 'Connect Rate', x: 3, y: 0, w: 3, h: 2, visible: true, color: 'green' },
    { id: '3', type: 'chart', title: 'Daily Activity', x: 0, y: 1, w: 6, h: 4, visible: true, color: 'purple' },
    { id: '4', type: 'list', title: 'Recent Leads', x: 6, y: 0, w: 3, h: 4, visible: true, color: 'yellow' },
    { id: '5', type: 'insights', title: 'AI Insights', x: 9, y: 0, w: 3, h: 4, visible: true, color: 'teal' },
  ]);
  
  const [userPreferences, setUserPreferences] = useState<UserPreference>({
    theme: 'system',
    layout: 'standard',
    widgets: [
      { id: '1', type: 'kpi', title: 'Total Dials', x: 0, y: 0, w: 3, h: 2, visible: true, color: 'blue' },
      { id: '2', type: 'kpi', title: 'Connect Rate', x: 3, y: 0, w: 3, h: 2, visible: true, color: 'green' },
      { id: '3', type: 'chart', title: 'Daily Activity', x: 0, y: 1, w: 6, h: 4, visible: true, color: 'purple' },
      { id: '4', type: 'list', title: 'Recent Leads', x: 6, y: 0, w: 3, h: 4, visible: true, color: 'yellow' },
      { id: '5', type: 'insights', title: 'AI Insights', x: 9, y: 0, w: 3, h: 4, visible: true, color: 'teal' },
    ]
  });
  
  const [editingLayout, setEditingLayout] = useState(false);
  const [mobileView, setMobileView] = useState(false);
  const [loading, setLoading] = useState(true);

  // Mock initialization
  useEffect(() => {
    // Simulate loading preferences from API
    setTimeout(() => {
      setLoading(false);
    }, 600);
  }, []);

  const toggleWidgetVisibility = (widgetId: string) => {
    setWidgets(prev => 
      prev.map(widget => 
        widget.id === widgetId ? { ...widget, visible: !widget.visible } : widget
      )
    );
  };

  const updateWidgetPosition = (widgetId: string, x: number, y: number) => {
    setWidgets(prev => 
      prev.map(widget => 
        widget.id === widgetId ? { ...widget, x, y } : widget
      )
    );
  };

  const updateWidgetSize = (widgetId: string, w: number, h: number) => {
    setWidgets(prev => 
      prev.map(widget => 
        widget.id === widgetId ? { ...widget, w, h } : widget
      )
    );
  };

  const getWidgetColor = (color: string) => {
    switch (color) {
      case 'blue': return 'bg-blue-100 border-blue-200';
      case 'green': return 'bg-green-100 border-green-200';
      case 'purple': return 'bg-purple-100 border-purple-200';
      case 'yellow': return 'bg-yellow-100 border-yellow-200';
      case 'teal': return 'bg-teal-100 border-teal-200';
      default: return 'bg-gray-100 border-gray-200';
    }
  };

  const getWidgetIcon = (type: string) => {
    switch (type) {
      case 'kpi': return <Target className="h-4 w-4" />;
      case 'chart': return <TrendingUp className="h-4 w-4" />;
      case 'list': return <Users className="h-4 w-4" />;
      case 'insights': return <Bot className="h-4 w-4" />;
      default: return <Grid3X3 className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Grid3X3 className="h-5 w-5" />
            UI/UX Enhancement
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
                <Grid3X3 className="h-5 w-5" />
                UI/UX Enhancement
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Draggable, resizable widgets with color-coded visuals
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditingLayout(!editingLayout)}>
                {editingLayout ? (
                  <>
                    <Eye className="h-4 w-4 mr-2" />
                    Done Editing
                  </>
                ) : (
                  <>
                    <Move className="h-4 w-4 mr-2" />
                    Edit Layout
                  </>
                )}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setMobileView(!mobileView)}>
                {mobileView ? (
                  <>
                    <Monitor className="h-4 w-4 mr-2" />
                    Desktop View
                  </>
                ) : (
                  <>
                    <Smartphone className="h-4 w-4 mr-2" />
                    Mobile View
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Widget Controls */}
          <div className="mb-6">
            <h3 className="font-medium mb-2 flex items-center gap-2">
              <Grid3X3 className="h-4 w-4" />
              Widget Management
            </h3>
            <div className="flex flex-wrap gap-2">
              {widgets.map(widget => (
                <div key={widget.id} className="flex items-center gap-1 p-2 border rounded">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => toggleWidgetVisibility(widget.id)}
                  >
                    {widget.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  </Button>
                  <span className="text-sm">{widget.title}</span>
                </div>
              ))}
            </div>
          </div>
          
          {/* Dashboard Grid */}
          <div className={`grid gap-4 ${mobileView ? 'grid-cols-1' : 'grid-cols-12'}`}>
            {widgets
              .filter(w => w.visible)
              .sort((a, b) => (a.y * 100 + a.x) - (b.y * 100 + b.x))
              .map(widget => (
                <div 
                  key={widget.id}
                  className={`${getWidgetColor(widget.color)} border rounded-lg p-4 h-32 flex flex-col justify-between relative
                    ${editingLayout ? 'ring-2 ring-primary cursor-move' : ''}`}
                  style={mobileView ? {} : { gridColumn: `span ${widget.w}`, gridRow: `span ${widget.h}` }}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-1">
                      {getWidgetIcon(widget.type)}
                      <h3 className="font-medium text-sm">{widget.title}</h3>
                    </div>
                    {editingLayout && (
                      <div className="flex gap-1">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="h-6 w-6 p-0"
                          onClick={() => toggleWidgetVisibility(widget.id)}
                        >
                          {widget.visible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        </Button>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-xs text-muted-foreground mb-1 capitalize">{widget.type}</div>
                      <div className="text-xs text-muted-foreground">Widget Content</div>
                    </div>
                  </div>
                  
                  {editingLayout && (
                    <div className="absolute top-1 right-1 flex gap-1">
                      <Button size="sm" variant="outline" className="h-6 w-6 p-0">
                        <Square className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="outline" className="h-6 w-6 p-0">
                        <Move className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* Color Coded Visuals */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Color-Coded Visuals
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Priority, engagement, and performance indicators with visual cues
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-3">Priority Indicators</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2 border rounded bg-red-50">
                  <span className="text-sm">High Priority</span>
                  <Badge variant="outline" className="bg-red-100 border-red-200 text-red-800">P1</Badge>
                </div>
                <div className="flex items-center justify-between p-2 border rounded bg-yellow-50">
                  <span className="text-sm">Medium Priority</span>
                  <Badge variant="outline" className="bg-yellow-100 border-yellow-200 text-yellow-800">P2</Badge>
                </div>
                <div className="flex items-center justify-between p-2 border rounded bg-blue-50">
                  <span className="text-sm">Low Priority</span>
                  <Badge variant="outline" className="bg-blue-100 border-blue-200 text-blue-800">P3</Badge>
                </div>
              </div>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-3">Engagement Levels</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2 border rounded">
                  <span className="text-sm">High Engagement</span>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} className="w-2 h-4 bg-green-500 rounded-full mr-1"></div>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between p-2 border rounded">
                  <span className="text-sm">Medium Engagement</span>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} className={`w-2 h-4 rounded-full mr-1 ${i <= 3 ? 'bg-yellow-500' : 'bg-gray-200'}`}></div>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between p-2 border rounded">
                  <span className="text-sm">Low Engagement</span>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} className={`w-2 h-4 rounded-full mr-1 ${i <= 1 ? 'bg-red-500' : 'bg-gray-200'}`}></div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-3">Performance Status</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2 border rounded bg-green-50">
                  <span className="text-sm">Above Target</span>
                  <div className="w-12 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500" style={{ width: '90%' }}></div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-2 border rounded bg-yellow-50">
                  <span className="text-sm">On Track</span>
                  <div className="w-12 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-yellow-500" style={{ width: '65%' }}></div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-2 border rounded bg-red-50">
                  <span className="text-sm">Below Target</span>
                  <div className="w-12 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-red-500" style={{ width: '30%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mobile Optimization */}
      {isFeatureEnabled('MOBILE_OPTIMIZED') && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5" />
              Mobile Optimization
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Responsive design with mobile-optimized navigation and layouts
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">Mobile Navigation</h3>
                <div className="flex justify-between items-center p-3 border rounded bg-muted">
                  <div className="flex items-center gap-2">
                    <Phone className="h-5 w-5" />
                    <span className="text-sm">Call Queue</span>
                  </div>
                  <div className="flex gap-1">
                    <Calendar className="h-4 w-4" />
                    <MessageSquare className="h-4 w-4" />
                    <TrendingUp className="h-4 w-4" />
                  </div>
                </div>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">Responsive Tables</h3>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-2">Contact</th>
                        <th className="text-left p-2">Status</th>
                        <th className="text-left p-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t">
                        <td className="p-2">John Smith</td>
                        <td className="p-2">
                          <Badge variant="outline" className="text-xs">Interested</Badge>
                        </td>
                        <td className="p-2">
                          <div className="flex gap-1">
                            <Button size="sm" variant="outline" className="h-8 w-8 p-0">
                              <Phone className="h-3 w-3" />
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 w-8 p-0">
                              <MessageSquare className="h-3 w-3" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                      <tr className="border-t">
                        <td className="p-2">Sarah Johnson</td>
                        <td className="p-2">
                          <Badge variant="outline" className="text-xs">Demo Set</Badge>
                        </td>
                        <td className="p-2">
                          <div className="flex gap-1">
                            <Button size="sm" variant="outline" className="h-8 w-8 p-0">
                              <Phone className="h-3 w-3" />
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 w-8 p-0">
                              <Calendar className="h-3 w-3" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* User Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            User Preferences
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Customize your dashboard layout and appearance
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-3">Theme</h3>
              <div className="flex gap-2">
                <Button 
                  variant={userPreferences.theme === 'light' ? 'default' : 'outline'} 
                  size="sm"
                  onClick={() => setUserPreferences({...userPreferences, theme: 'light'})}
                >
                  <Sun className="h-4 w-4 mr-2" />
                  Light
                </Button>
                <Button 
                  variant={userPreferences.theme === 'dark' ? 'default' : 'outline'} 
                  size="sm"
                  onClick={() => setUserPreferences({...userPreferences, theme: 'dark'})}
                >
                  <Moon className="h-4 w-4 mr-2" />
                  Dark
                </Button>
                <Button 
                  variant={userPreferences.theme === 'system' ? 'default' : 'outline'} 
                  size="sm"
                  onClick={() => setUserPreferences({...userPreferences, theme: 'system'})}
                >
                  System
                </Button>
              </div>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-3">Layout Density</h3>
              <div className="flex gap-2">
                <Button 
                  variant={userPreferences.layout === 'compact' ? 'default' : 'outline'} 
                  size="sm"
                  onClick={() => setUserPreferences({...userPreferences, layout: 'compact'})}
                >
                  Compact
                </Button>
                <Button 
                  variant={userPreferences.layout === 'standard' ? 'default' : 'outline'} 
                  size="sm"
                  onClick={() => setUserPreferences({...userPreferences, layout: 'standard'})}
                >
                  Standard
                </Button>
                <Button 
                  variant={userPreferences.layout === 'spacious' ? 'default' : 'outline'} 
                  size="sm"
                  onClick={() => setUserPreferences({...userPreferences, layout: 'spacious'})}
                >
                  Spacious
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { UIUXEnhancement };