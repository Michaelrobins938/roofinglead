'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  BarChart3,
  PieChart,
  TrendingUp,
  Users,
  Phone,
  Calendar,
  DollarSign,
  Bot,
  Settings,
  Grid3X3,
  Plus,
  Download,
  Upload,
  Copy,
  Move,
  Eye,
  EyeOff,
  Layout,
  Target
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface AnalyticsWidget {
  id: string;
  title: string;
  type: 'kpi' | 'chart' | 'list' | 'trend' | 'heatmap' | 'funnel';
  dataKey: string; // Key to identify what data to display
  cols: number; // Width: 1, 2, or 3 columns
  rows: number; // Height: 1 or 2 rows
  x: number; // Position x (0-3)
  y: number; // Position y
  visible: boolean;
  settings: Record<string, any>;
}

interface WidgetTemplate {
  id: string;
  name: string;
  type: AnalyticsWidget['type'];
  description: string;
  preview: string; // URL or component name
  category: 'sales' | 'marketing' | 'calls' | 'pipeline' | 'revenue';
}

const CustomAnalyticsWidgets = () => {
  const [widgets, setWidgets] = useState<AnalyticsWidget[]>([
    {
      id: '1',
      title: 'Total Calls',
      type: 'kpi',
      dataKey: 'total_calls',
      cols: 1,
      rows: 1,
      x: 0,
      y: 0,
      visible: true,
      settings: {
        value: 1247,
        trend: '+12%',
        trendDirection: 'up'
      }
    },
    {
      id: '2',
      title: 'Connect Rate',
      type: 'kpi',
      dataKey: 'connect_rate',
      cols: 1,
      rows: 1,
      x: 1,
      y: 0,
      visible: true,
      settings: {
        value: '26.4%',
        trend: '+3.2%',
        trendDirection: 'up'
      }
    },
    {
      id: '3',
      title: 'Daily Activity Trend',
      type: 'chart',
      dataKey: 'daily_activity',
      cols: 2,
      rows: 2,
      x: 2,
      y: 0,
      visible: true,
      settings: {
        chartType: 'line',
        timeFrame: '30d'
      }
    },
    {
      id: '4',
      title: 'Lead Source Breakdown',
      type: 'chart',
      dataKey: 'lead_sources',
      cols: 1,
      rows: 2,
      x: 0,
      y: 1,
      visible: true,
      settings: {
        chartType: 'pie',
        metric: 'count'
      }
    },
    {
      id: '5',
      title: 'Recent Activity',
      type: 'list',
      dataKey: 'recent_activity',
      cols: 1,
      rows: 2,
      x: 1,
      y: 1,
      visible: true,
      settings: {
        itemCount: 5,
        showAvatars: true
      }
    }
  ]);
  
  const [widgetTemplates] = useState<WidgetTemplate[]>([
    {
      id: 't1',
      name: 'Sales Performance KPI',
      type: 'kpi',
      description: 'Track key sales metrics with trend indicators',
      preview: 'kpi-preview',
      category: 'sales'
    },
    {
      id: 't2',
      name: 'Call Volume Chart',
      type: 'chart',
      description: 'Visualize call volumes over different time periods',
      preview: 'chart-preview',
      category: 'calls'
    },
    {
      id: 't3',
      name: 'Lead Pipeline Funnel',
      type: 'funnel',
      description: 'Visualize leads through different stages of the pipeline',
      preview: 'funnel-preview',
      category: 'pipeline'
    },
    {
      id: 't4',
      name: 'Revenue by Source',
      type: 'chart',
      description: 'Breakdown of revenue by different lead sources',
      preview: 'revenue-preview',
      category: 'revenue'
    },
    {
      id: 't5',
      name: 'Performance Heatmap',
      type: 'heatmap',
      description: 'Heatmap showing performance across different time periods',
      preview: 'heatmap-preview',
      category: 'sales'
    },
    {
      id: 't6',
      name: 'Lead Activity Timeline',
      type: 'trend',
      description: 'Timeline of lead activities and interactions',
      preview: 'timeline-preview',
      category: 'marketing'
    }
  ]);
  
  const [selectedWidget, setSelectedWidget] = useState<string | null>(null);
  const [showWidgetSelector, setShowWidgetSelector] = useState(false);
  const [editingLayout, setEditingLayout] = useState(false);
  const [layoutMode, setLayoutMode] = useState<'grid' | 'list'>('grid');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  // Mock data initialization
  useEffect(() => {
    // Simulate loading dashboard configuration
    setTimeout(() => {
      setLoading(false);
    }, 600);
  }, []);

  const toggleWidgetVisibility = (widgetId: string) => {
    setWidgets(widgets.map(widget => 
      widget.id === widgetId 
        ? { ...widget, visible: !widget.visible } 
        : widget
    ));
  };

  const removeWidget = (widgetId: string) => {
    setWidgets(widgets.filter(widget => widget.id !== widgetId));
    if (selectedWidget === widgetId) {
      setSelectedWidget(null);
    }
  };

  const addWidget = (template: WidgetTemplate) => {
    const newWidget: AnalyticsWidget = {
      id: `widget-${Date.now()}`,
      title: template.name,
      type: template.type,
      dataKey: template.id,
      cols: template.type === 'chart' ? 2 : 1,
      rows: template.type === 'chart' ? 2 : 1,
      x: 0, // Will be positioned automatically
      y: 0,
      visible: true,
      settings: {}
    };
    
    // Position the new widget in an available spot
    const maxX = Math.max(...widgets.map(w => w.x + w.cols), 0);
    const maxY = Math.max(...widgets.map(w => w.y + w.rows), 0);
    
    setWidgets([...widgets, {
      ...newWidget,
      x: maxX + 1,
      y: maxY + 1
    }]);
    
    setShowWidgetSelector(false);
  };

  const duplicateWidget = (widgetId: string) => {
    const widgetToCopy = widgets.find(w => w.id === widgetId);
    if (widgetToCopy) {
      const newWidget = {
        ...widgetToCopy,
        id: `widget-${Date.now()}`,
        title: `${widgetToCopy.title} (Copy)`,
        x: widgetToCopy.x + 1,
        y: widgetToCopy.y + 1
      };
      setWidgets([...widgets, newWidget]);
    }
  };

  const updateWidgetPosition = (widgetId: string, x: number, y: number) => {
    setWidgets(widgets.map(widget => 
      widget.id === widgetId 
        ? { ...widget, x, y } 
        : widget
    ));
  };

  const updateWidgetSize = (widgetId: string, cols: number, rows: number) => {
    setWidgets(widgets.map(widget => 
      widget.id === widgetId 
        ? { ...widget, cols, rows } 
        : widget
    ));
  };

  const filteredTemplates = selectedCategory === 'all' 
    ? widgetTemplates 
    : widgetTemplates.filter(t => t.category === selectedCategory);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'sales': return 'bg-blue-100 text-blue-800';
      case 'marketing': return 'bg-purple-100 text-purple-800';
      case 'calls': return 'bg-green-100 text-green-800';
      case 'pipeline': return 'bg-yellow-100 text-yellow-800';
      case 'revenue': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getWidgetIcon = (type: string) => {
    switch (type) {
      case 'kpi': return <Target className="h-5 w-5" />;
      case 'chart': return <BarChart3 className="h-5 w-5" />;
      case 'list': return <Users className="h-5 w-5" />;
      case 'trend': return <TrendingUp className="h-5 w-5" />;
      case 'heatmap': return <Grid3X3 className="h-5 w-5" />;
      case 'funnel': return <BarChart3 className="h-5 w-5" />;
      default: return <BarChart3 className="h-5 w-5" />;
    }
  };

  const getWidgetComponent = (widget: AnalyticsWidget) => {
    switch (widget.type) {
      case 'kpi':
        return (
          <div className="h-full flex flex-col justify-center items-center text-center">
            <div className="text-3xl font-bold">
              {typeof widget.settings.value === 'number' 
                ? widget.settings.value.toLocaleString() 
                : widget.settings.value}
            </div>
            <div className={`flex items-center gap-1 mt-1 ${widget.settings.trendDirection === 'up' ? 'text-green-600' : 'text-red-600'}`}>
              <TrendingUp className={`h-4 w-4 ${widget.settings.trendDirection === 'down' ? 'rotate-180' : ''}`} />
              <span className="text-sm">{widget.settings.trend}</span>
            </div>
          </div>
        );
      case 'chart':
        return (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <BarChart3 className="h-10 w-10 mx-auto text-muted-foreground opacity-50" />
              <p className="text-muted-foreground text-sm mt-2">Chart Visualization</p>
              <p className="text-xs text-muted-foreground">Data: {widget.dataKey}</p>
            </div>
          </div>
        );
      case 'list':
        return (
          <div className="h-full space-y-3 p-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-3 p-2 hover:bg-muted rounded">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs">
                  U{i}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">User {i}</p>
                  <p className="text-xs text-muted-foreground truncate">Sample activity</p>
                </div>
                <span className="text-xs text-muted-foreground">10m ago</span>
              </div>
            ))}
          </div>
        );
      case 'trend':
        return (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <TrendingUp className="h-10 w-10 mx-auto text-muted-foreground opacity-50" />
              <p className="text-muted-foreground text-sm mt-2">Trend Visualization</p>
              <p className="text-xs text-muted-foreground">Over time analysis</p>
            </div>
          </div>
        );
      case 'heatmap':
        return (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <Grid3X3 className="h-10 w-10 mx-auto text-muted-foreground opacity-50" />
              <p className="text-muted-foreground text-sm mt-2">Heatmap Visualization</p>
              <p className="text-xs text-muted-foreground">Performance patterns</p>
            </div>
          </div>
        );
      case 'funnel':
        return (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <BarChart3 className="h-10 w-10 mx-auto text-muted-foreground opacity-50" />
              <p className="text-muted-foreground text-sm mt-2">Funnel Visualization</p>
              <p className="text-xs text-muted-foreground">Conversion stages</p>
            </div>
          </div>
        );
      default:
        return (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <BarChart3 className="h-10 w-10 mx-auto text-muted-foreground opacity-50" />
              <p className="text-muted-foreground text-sm mt-2">Visualization</p>
              <p className="text-xs text-muted-foreground">Data representation</p>
            </div>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Custom Analytics Widgets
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
                <BarChart3 className="h-5 w-5" />
                Custom Analytics Widgets
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Fully customizable dashboard widgets with AI insights
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={() => setEditingLayout(!editingLayout)}>
                <Settings className="h-4 w-4 mr-2" />
                {editingLayout ? 'Done Editing' : 'Edit Layout'}
              </Button>
              <Button size="sm" variant="outline" onClick={() => setShowWidgetSelector(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Widget
              </Button>
              <Button size="sm" variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button size="sm" variant="outline">
                <Upload className="h-4 w-4 mr-2" />
                Import
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Layout Controls */}
          <div className="flex flex-wrap gap-4 mb-6 p-4 bg-muted rounded-lg">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Layout:</span>
              <div className="flex gap-1">
                <Button 
                  size="sm" 
                  variant={layoutMode === 'grid' ? 'default' : 'outline'}
                  onClick={() => setLayoutMode('grid')}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button 
                  size="sm" 
                  variant={layoutMode === 'list' ? 'default' : 'outline'}
                  onClick={() => setLayoutMode('list')}
                >
                  <Layout className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Category:</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="all">All Categories</option>
                <option value="sales">Sales</option>
                <option value="marketing">Marketing</option>
                <option value="calls">Calls</option>
                <option value="pipeline">Pipeline</option>
                <option value="revenue">Revenue</option>
              </select>
            </div>
          </div>

          {/* Widget Grid */}
          <div className="relative">
            {editingLayout && (
              <div className="absolute top-4 right-4 z-10 bg-background p-2 rounded-lg shadow-lg border">
                <p className="text-xs text-muted-foreground mb-1">Drag widgets to reposition</p>
                <p className="text-xs text-muted-foreground">Resize using corner handles</p>
              </div>
            )}
            
            <div className="grid grid-cols-4 gap-4 min-h-[600px]">
              {widgets
                .filter(w => w.visible)
                .sort((a, b) => (a.y * 4 + a.x) - (b.y * 4 + b.x))
                .map(widget => (
                  <div 
                    key={widget.id}
                    className={`relative border rounded-lg overflow-hidden ${
                      editingLayout ? 'ring-2 ring-primary cursor-move' : ''
                    }`}
                    style={{ 
                      gridColumn: `span ${widget.cols}`, 
                      gridRow: `span ${widget.rows}`,
                      minHeight: widget.rows === 2 ? '200px' : '100px'
                    }}
                    onClick={() => editingLayout ? null : setSelectedWidget(widget.id)}
                  >
                    <div className="absolute top-2 right-2 z-10 flex gap-1">
                      {editingLayout && (
                        <>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="h-6 w-6 p-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWidgetVisibility(widget.id);
                            }}
                          >
                            {widget.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="h-6 w-6 p-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              duplicateWidget(widget.id);
                            }}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="h-6 w-6 p-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeWidget(widget.id);
                            }}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                    
                    <Card className="h-full border-0 shadow-none rounded-none">
                      <CardHeader className="p-3 pb-2">
                        <CardTitle className="flex items-center gap-2 text-sm font-medium">
                          {getWidgetIcon(widget.type)}
                          <span>{widget.title}</span>
                          {editingLayout && (
                            <Badge variant="outline" className="text-xs">
                              {widget.cols}×{widget.rows}
                            </Badge>
                          )}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-3 pt-0">
                        {getWidgetComponent(widget)}
                      </CardContent>
                    </Card>
                    
                    {editingLayout && (
                      <div 
                        className="absolute bottom-1 right-1 w-4 h-4 bg-primary rounded-sm cursor-se-resize opacity-0 hover:opacity-100 transition-opacity"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          // In a real implementation, this would handle resizing
                        }}
                      >
                        <Move className="h-3 w-3 text-primary-foreground" />
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Widget Configuration Panel */}
      {selectedWidget && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Widget Configuration
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Customize the selected widget's appearance and data
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium mb-3">Widget Properties</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Title</label>
                    <Input
                      value={widgets.find(w => w.id === selectedWidget)?.title || ''}
                      onChange={(e) => {
                        setWidgets(widgets.map(w => 
                          w.id === selectedWidget ? { ...w, title: e.target.value } : w
                        ));
                      }}
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1 block">Type</label>
                    <select
                      value={widgets.find(w => w.id === selectedWidget)?.type || 'kpi'}
                      onChange={(e) => {
                        setWidgets(widgets.map(w => 
                          w.id === selectedWidget ? { ...w, type: e.target.value as any } : w
                        ));
                      }}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="kpi">KPI Card</option>
                      <option value="chart">Chart</option>
                      <option value="list">List</option>
                      <option value="trend">Trend</option>
                      <option value="heatmap">Heatmap</option>
                      <option value="funnel">Funnel</option>
                    </select>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Width</label>
                      <select
                        value={widgets.find(w => w.id === selectedWidget)?.cols || 1}
                        onChange={(e) => {
                          updateWidgetSize(selectedWidget, Number(e.target.value), widgets.find(w => w.id === selectedWidget)!.rows);
                        }}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      >
                        <option value={1}>1 Column</option>
                        <option value={2}>2 Columns</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-1 block">Height</label>
                      <select
                        value={widgets.find(w => w.id === selectedWidget)?.rows || 1}
                        onChange={(e) => {
                          updateWidgetSize(selectedWidget, widgets.find(w => w.id === selectedWidget)!.cols, Number(e.target.value));
                        }}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      >
                        <option value={1}>1 Row</option>
                        <option value={2}>2 Rows</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-medium mb-3">Data Configuration</h3>
                
                <div className="border rounded-lg p-4">
                  <p className="text-sm text-muted-foreground mb-3">
                    Configure data source and visualization options for your widget
                  </p>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Data Source</label>
                      <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                        <option>Total Calls</option>
                        <option>Connect Rate</option>
                        <option>Demos Booked</option>
                        <option>Revenue Generated</option>
                        <option>Lead Sources</option>
                        <option>Conversion Rates</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-1 block">Time Range</label>
                      <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                        <option>Last 24 hours</option>
                        <option>Last 7 days</option>
                        <option>Last 30 days</option>
                        <option>Month to date</option>
                        <option>Quarter to date</option>
                        <option>Year to date</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-1 block">Update Frequency</label>
                      <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                        <option>Every 5 seconds</option>
                        <option>Every 30 seconds</option>
                        <option>Every minute</option>
                        <option>Every 5 minutes</option>
                        <option>Manual refresh</option>
                      </select>
                    </div>
                  </div>
                  
                  <Button className="w-full mt-4">
                    <Zap className="h-4 w-4 mr-2" />
                    Apply Changes
                  </Button>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setSelectedWidget(null)}>Cancel</Button>
              <Button onClick={() => setSelectedWidget(null)}>Save Configuration</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Widget Selector Modal */}
      {showWidgetSelector && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">Add New Widget</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowWidgetSelector(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="mb-6">
              <h4 className="font-medium mb-3">Categories</h4>
              <div className="flex flex-wrap gap-2">
                <Button 
                  variant={selectedCategory === 'all' ? 'default' : 'outline'} 
                  size="sm"
                  onClick={() => setSelectedCategory('all')}
                >
                  All
                </Button>
                {['sales', 'marketing', 'calls', 'pipeline', 'revenue'].map(category => (
                  <Button 
                    key={category}
                    variant={selectedCategory === category ? 'default' : 'outline'} 
                    size="sm"
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </Button>
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTemplates.map(template => (
                <div 
                  key={template.id} 
                  className="border rounded-lg p-4 hover:bg-muted/30 cursor-pointer transition-colors"
                  onClick={() => addWidget(template)}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-full ${getCategoryColor(template.category)}`}>
                      {getWidgetIcon(template.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h4 className="font-medium">{template.name}</h4>
                        <Badge variant="outline" className="text-xs">
                          {template.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{template.description}</p>
                      <div className="mt-3 p-2 bg-muted rounded text-xs">
                        <p className="font-medium mb-1">Preview:</p>
                        <div className="h-16 flex items-center justify-center bg-white rounded">
                          {getWidgetIcon(template.type)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex justify-end mt-6">
              <Button variant="outline" onClick={() => setShowWidgetSelector(false)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}

      {/* AI Insights */}
      {isFeatureEnabled('AI_WIDGET_SUGGESTIONS') && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              AI Widget Recommendations
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              AI suggests the most valuable widgets for your current goals
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Conversion Rate Widget
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  You have high call volume but low conversion. Track conversion rates by time of day.
                </p>
                <Button size="sm" variant="outline" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Widget
                </Button>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Demo-to-Deal Trend
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Monitor the trend of demos that convert to deals over time.
                </p>
                <Button size="sm" variant="outline" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Widget
                </Button>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Lead Source Performance
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Track which lead sources generate the highest value deals.
                </p>
                <Button size="sm" variant="outline" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Widget
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export { CustomAnalyticsWidgets };