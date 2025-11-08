'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Grid3X3,
  Palette,
  Moon,
  Sun,
  Move,
  Resize,
  Pin,
  Eye,
  EyeOff,
  Settings,
  Monitor,
  Smartphone,
  Tablet,
  Download,
  Upload,
  RotateCcw,
  Type,
  Layout,
  Box,
  Maximize2,
  Target,
  Users,
  Bot,
  Activity,
  Calendar,
  Save,
  Plus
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
  position: number;
}

interface LayoutConfig {
  theme: 'light' | 'dark' | 'system';
  layout: 'compact' | 'standard' | 'spacious';
  widgets: Widget[];
  sidebarCollapsed: boolean;
  showAnimations: boolean;
  fontSize: 'small' | 'normal' | 'large';
  compactMode: boolean;
}

const HyperCustomizableUI = () => {
  const [layoutConfig, setLayoutConfig] = useState<LayoutConfig>({
    theme: 'system',
    layout: 'standard',
    sidebarCollapsed: false,
    showAnimations: true,
    fontSize: 'normal',
    compactMode: false,
    widgets: [
      { id: '1', type: 'kpi', title: 'Total Dials', x: 0, y: 0, w: 2, h: 2, visible: true, color: 'blue', position: 0 },
      { id: '2', type: 'kpi', title: 'Connect Rate', x: 2, y: 0, w: 2, h: 2, visible: true, color: 'green', position: 1 },
      { id: '3', type: 'chart', title: 'Daily Activity', x: 0, y: 1, w: 4, h: 4, visible: true, color: 'purple', position: 2 },
      { id: '4', type: 'list', title: 'Recent Leads', x: 4, y: 0, w: 2, h: 4, visible: true, color: 'yellow', position: 3 },
      { id: '5', type: 'insights', title: 'AI Insights', x: 6, y: 0, w: 2, h: 4, visible: true, color: 'teal', position: 4 },
    ]
  });
  
  const [editingLayout, setEditingLayout] = useState(false);
  const [mobileView, setMobileView] = useState(false);
  const [draggingWidget, setDraggingWidget] = useState<string | null>(null);
  const [resizingWidget, setResizingWidget] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Mock initialization
  useEffect(() => {
    // Simulate loading preferences from API
    setTimeout(() => {
      setLoading(false);
    }, 600);
  }, []);

  const toggleWidgetVisibility = (widgetId: string) => {
    setLayoutConfig(prev => ({
      ...prev,
      widgets: prev.widgets.map(widget => 
        widget.id === widgetId ? { ...widget, visible: !widget.visible } : widget
      )
    }));
  };

  const updateWidgetPosition = (widgetId: string, x: number, y: number) => {
    setLayoutConfig(prev => ({
      ...prev,
      widgets: prev.widgets.map(widget => 
        widget.id === widgetId ? { ...widget, x, y } : widget
      )
    }));
  };

  const updateWidgetSize = (widgetId: string, w: number, h: number) => {
    setLayoutConfig(prev => ({
      ...prev,
      widgets: prev.widgets.map(widget => 
        widget.id === widgetId ? { ...widget, w, h } : widget
      )
    }));
  };

  const moveWidget = (widgetId: string, direction: 'up' | 'down' | 'left' | 'right') => {
    setLayoutConfig(prev => {
      const widgets = [...prev.widgets];
      const index = widgets.findIndex(w => w.id === widgetId);
      
      if (index === -1) return prev;
      
      const widget = widgets[index];
      
      switch (direction) {
        case 'up':
          return {
            ...prev,
            widgets: widgets.map(w => 
              w.id === widgetId ? { ...w, y: Math.max(0, w.y - 1) } : w
            )
          };
        case 'down':
          return {
            ...prev,
            widgets: widgets.map(w => 
              w.id === widgetId ? { ...w, y: w.y + 1 } : w
            )
          };
        case 'left':
          return {
            ...prev,
            widgets: widgets.map(w => 
              w.id === widgetId ? { ...w, x: Math.max(0, w.x - 1) } : w
            )
          };
        case 'right':
          return {
            ...prev,
            widgets: widgets.map(w => 
              w.id === widgetId ? { ...w, x: w.x + 1 } : w
            )
          };
        default:
          return prev;
      }
    });
  };

  const resetLayout = () => {
    setLayoutConfig({
      theme: 'system',
      layout: 'standard',
      sidebarCollapsed: false,
      showAnimations: true,
      fontSize: 'normal',
      compactMode: false,
      widgets: [
        { id: '1', type: 'kpi', title: 'Total Dials', x: 0, y: 0, w: 2, h: 2, visible: true, color: 'blue', position: 0 },
        { id: '2', type: 'kpi', title: 'Connect Rate', x: 2, y: 0, w: 2, h: 2, visible: true, color: 'green', position: 1 },
        { id: '3', type: 'chart', title: 'Daily Activity', x: 0, y: 1, w: 4, h: 4, visible: true, color: 'purple', position: 2 },
        { id: '4', type: 'list', title: 'Recent Leads', x: 4, y: 0, w: 2, h: 4, visible: true, color: 'yellow', position: 3 },
        { id: '5', type: 'insights', title: 'AI Insights', x: 6, y: 0, w: 2, h: 4, visible: true, color: 'teal', position: 4 },
      ]
    });
  };

  const getWidgetColor = (color: string) => {
    switch (color) {
      case 'blue': return 'bg-blue-100 border-blue-200';
      case 'green': return 'bg-green-100 border-green-200';
      case 'purple': return 'bg-purple-100 border-purple-200';
      case 'yellow': return 'bg-yellow-100 border-yellow-200';
      case 'teal': return 'bg-teal-100 border-teal-200';
      case 'red': return 'bg-red-100 border-red-200';
      case 'gray': return 'bg-gray-100 border-gray-200';
      default: return 'bg-gray-100 border-gray-200';
    }
  };

  const getWidgetIcon = (type: string) => {
    switch (type) {
      case 'kpi': return <Target className="h-4 w-4" />;
      case 'chart': return <TrendingUp className="h-4 w-4" />;
      case 'list': return <Users className="h-4 w-4" />;
      case 'insights': return <Bot className="h-4 w-4" />;
      case 'activity': return <Activity className="h-4 w-4" />;
      case 'calendar': return <Calendar className="h-4 w-4" />;
      default: return <Grid3X3 className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Grid3X3 className="h-5 w-5" />
            Hyper-Customizable UI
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
                Hyper-Customizable UI
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Drag-and-drop widgets, resizable panels, and theme options
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button 
                variant={editingLayout ? "default" : "outline"} 
                size="sm" 
                onClick={() => setEditingLayout(!editingLayout)}
              >
                {editingLayout ? (
                  <>
                    <Eye className="h-4 w-4 mr-2" />
                    Done Editing
                  </>
                ) : (
                  <>
                    <Move className="h-4 w-4 mr-2" />
                    Customize
                  </>
                )}
              </Button>
              <Button 
                variant={mobileView ? "outline" : "default"} 
                size="sm" 
                onClick={() => setMobileView(!mobileView)}
              >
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
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export Layout
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Layout Controls */}
          <div className="mb-6">
            <h3 className="font-medium mb-3 flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Layout Controls
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Theme</label>
                <select
                  value={layoutConfig.theme}
                  onChange={(e) => setLayoutConfig({...layoutConfig, theme: e.target.value as any})}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="system">System</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Layout Density</label>
                <select
                  value={layoutConfig.layout}
                  onChange={(e) => setLayoutConfig({...layoutConfig, layout: e.target.value as any})}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="compact">Compact</option>
                  <option value="standard">Standard</option>
                  <option value="spacious">Spacious</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Font Size</label>
                <select
                  value={layoutConfig.fontSize}
                  onChange={(e) => setLayoutConfig({...layoutConfig, fontSize: e.target.value as any})}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="small">Small</option>
                  <option value="normal">Normal</option>
                  <option value="large">Large</option>
                </select>
              </div>
              
              <div className="flex items-end">
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={resetLayout}
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset Layout
                </Button>
              </div>
            </div>
          </div>
          
          {/* Widget Controls */}
          <div className="mb-6">
            <h3 className="font-medium mb-3 flex items-center gap-2">
              <Grid3X3 className="h-4 w-4" />
              Widget Management
            </h3>
            <div className="flex flex-wrap gap-2">
              {layoutConfig.widgets.map(widget => (
                <div key={widget.id} className="flex items-center gap-1 p-2 border rounded">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => toggleWidgetVisibility(widget.id)}
                  >
                    {widget.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  </Button>
                  <span className="text-sm">{widget.title}</span>
                  {editingLayout && (
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => moveWidget(widget.id, 'up')}
                    >
                      ↑
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
          
          {/* Dashboard Grid */}
          <div className={`grid gap-4 ${mobileView ? 'grid-cols-1' : 'grid-cols-8'}`}>
            {layoutConfig.widgets
              .filter(w => w.visible)
              .sort((a, b) => a.position - b.position)
              .map(widget => (
                <div 
                  key={widget.id}
                  className={`${getWidgetColor(widget.color)} border rounded-lg p-4 h-32 flex flex-col justify-between relative
                    ${editingLayout ? 'ring-2 ring-primary cursor-move' : ''}
                    ${mobileView ? '' : `col-span-${widget.w} row-span-${widget.h}`}`}
                  style={mobileView ? {} : { gridColumn: `span ${widget.w}`, gridRow: `span ${widget.h}` }}
                  draggable={editingLayout}
                  onDragStart={() => setDraggingWidget(widget.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (draggingWidget && draggingWidget !== widget.id) {
                      // Swap positions
                      setLayoutConfig(prev => {
                        const widgets = [...prev.widgets];
                        const draggingIndex = widgets.findIndex(w => w.id === draggingWidget);
                        const targetIndex = widgets.findIndex(w => w.id === widget.id);
                        
                        if (draggingIndex !== -1 && targetIndex !== -1) {
                          const newWidgets = [...widgets];
                          [newWidgets[draggingIndex], newWidgets[targetIndex]] = 
                            [newWidgets[targetIndex], newWidgets[draggingIndex]];
                          
                          // Update positions
                          newWidgets.forEach((w, idx) => {
                            newWidgets[idx] = {...w, position: idx};
                          });
                          
                          return {...prev, widgets: newWidgets};
                        }
                        return prev;
                      });
                    }
                    setDraggingWidget(null);
                  }}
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
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="h-6 w-6 p-0"
                        onClick={() => updateWidgetSize(widget.id, Math.min(4, widget.w + 1), widget.h)}
                      >
                        <Maximize2 className="h-3 w-3" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="h-6 w-6 p-0"
                        onClick={() => updateWidgetSize(widget.id, Math.max(1, widget.w - 1), widget.h)}
                      >
                        <Move className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* Customization Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Advanced Customization
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Personalize every aspect of your dashboard experience
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-3">Visual Themes</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Enable Animations</span>
                  <div className="flex items-center">
                    <div 
                      className={`w-10 h-5 flex items-center rounded-full p-1 cursor-pointer ${layoutConfig.showAnimations ? 'bg-blue-500' : 'bg-gray-300'}`}
                      onClick={() => setLayoutConfig({...layoutConfig, showAnimations: !layoutConfig.showAnimations})}
                    >
                      <div className={`bg-white w-3 h-3 rounded-full transform transition-transform ${layoutConfig.showAnimations ? 'translate-x-5' : ''}`}></div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm">Compact Mode</span>
                  <div className="flex items-center">
                    <div 
                      className={`w-10 h-5 flex items-center rounded-full p-1 cursor-pointer ${layoutConfig.compactMode ? 'bg-blue-500' : 'bg-gray-300'}`}
                      onClick={() => setLayoutConfig({...layoutConfig, compactMode: !layoutConfig.compactMode})}
                    >
                      <div className={`bg-white w-3 h-3 rounded-full transform transition-transform ${layoutConfig.compactMode ? 'translate-x-5' : ''}`}></div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm">Collapse Sidebar</span>
                  <div className="flex items-center">
                    <div 
                      className={`w-10 h-5 flex items-center rounded-full p-1 cursor-pointer ${layoutConfig.sidebarCollapsed ? 'bg-blue-500' : 'bg-gray-300'}`}
                      onClick={() => setLayoutConfig({...layoutConfig, sidebarCollapsed: !layoutConfig.sidebarCollapsed})}
                    >
                      <div className={`bg-white w-3 h-3 rounded-full transform transition-transform ${layoutConfig.sidebarCollapsed ? 'translate-x-5' : ''}`}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-3">Layout Options</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Quick Add Widgets</span>
                  <Button size="sm" variant="outline">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm">Save Current Layout</span>
                  <Button size="sm" variant="outline">
                    <Save className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm">Load Layout Preset</span>
                  <select className="rounded-md border border-input bg-background px-3 py-1 text-sm">
                    <option>Default</option>
                    <option>Sales Focus</option>
                    <option>Analytics</option>
                    <option>Minimal</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Color Customization */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Color Customization
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Customize color schemes for different dashboard elements
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-4">
            {['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#8b5cf6'].map((color, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <div 
                  className="w-12 h-12 rounded-lg mb-2 cursor-pointer border-2 border-transparent hover:border-gray-300"
                  style={{ backgroundColor: color }}
                  onClick={() => {
                    // In a real implementation, this would apply the color to the theme
                  }}
                ></div>
                <span className="text-xs">{color}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { HyperCustomizableUI };