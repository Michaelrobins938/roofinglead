'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Phone, 
  Mail, 
  MessageSquare, 
  Calendar,
  Target,
  Users,
  Bot,
  Zap,
  Settings,
  Clock,
  TrendingUp
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  action: () => void;
  hotkey?: string;
  category: 'calling' | 'communication' | 'scheduling' | 'productivity' | 'ai-tools';
  color: string;
  shortcut: string; // Keyboard shortcut
}

interface QuickActionButtonProps {
  action: QuickAction;
  onExecute: (actionId: string) => void;
}

const QuickActionButton = ({ action, onExecute }: QuickActionButtonProps) => {
  const [executing, setExecuting] = useState(false);

  const handleExecute = () => {
    setExecuting(true);
    onExecute(action.id);
    setTimeout(() => setExecuting(false), 1000);
  };

  return (
    <Button
      variant="outline"
      className={`flex flex-col items-center justify-center h-24 hover:scale-105 transition-transform ${action.color}`}
      onClick={handleExecute}
      disabled={executing}
    >
      {executing ? (
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-current" />
      ) : (
        <>
          <div className="p-3 rounded-full bg-background mb-2">
            {action.icon}
          </div>
          <span className="text-sm font-medium">{action.title}</span>
          {action.hotkey && (
            <Badge variant="secondary" className="text-xs mt-1">
              {action.hotkey}
            </Badge>
          )}
        </>
      )}
    </Button>
  );
};

const QuickActionButtons = () => {
  const [actions] = useState<QuickAction[]>([
    {
      id: '1',
      title: 'Start Power Hour',
      description: 'Begin focused calling session',
      icon: <Clock className="h-6 w-6" />,
      action: () => console.log('Starting power hour'),
      hotkey: 'Ctrl+Shift+P',
      category: 'calling',
      color: 'bg-red-50 hover:bg-red-100 text-red-700',
      shortcut: 'Ctrl+Shift+P'
    },
    {
      id: '2',
      title: 'Schedule Demo',
      description: 'Book demo with qualified lead',
      icon: <Calendar className="h-6 w-6" />,
      action: () => console.log('Scheduling demo'),
      hotkey: 'Ctrl+Shift+D',
      category: 'scheduling',
      color: 'bg-blue-50 hover:bg-blue-100 text-blue-700',
      shortcut: 'Ctrl+Shift+D'
    },
    {
      id: '3',
      title: 'Send Follow-up',
      description: 'Quick follow-up email',
      icon: <Mail className="h-6 w-6" />,
      action: () => console.log('Sending follow-up'),
      hotkey: 'Ctrl+Shift+F',
      category: 'communication',
      color: 'bg-green-50 hover:bg-green-100 text-green-700',
      shortcut: 'Ctrl+Shift+F'
    },
    {
      id: '4',
      title: 'Add New Lead',
      description: 'Quickly add a new lead',
      icon: <Target className="h-6 w-6" />,
      action: () => console.log('Adding new lead'),
      hotkey: 'Ctrl+Shift+L',
      category: 'productivity',
      color: 'bg-yellow-50 hover:bg-yellow-100 text-yellow-700',
      shortcut: 'Ctrl+Shift+L'
    },
    {
      id: '5',
      title: 'AI Content Gen',
      description: 'Generate sales content',
      icon: <Bot className="h-6 w-6" />,
      action: () => console.log('Generating AI content'),
      hotkey: 'Ctrl+Shift+A',
      category: 'ai-tools',
      color: 'bg-purple-50 hover:bg-purple-100 text-purple-700',
      shortcut: 'Ctrl+Shift+A'
    },
    {
      id: '6',
      title: 'Call Queue',
      description: 'Review and manage call queue',
      icon: <Phone className="h-6 w-6" />,
      action: () => console.log('Opening call queue'),
      hotkey: 'Ctrl+Shift+C',
      category: 'calling',
      color: 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700',
      shortcut: 'Ctrl+Shift+C'
    },
    {
      id: '7',
      title: 'Send SMS',
      description: 'Quick SMS to prospect',
      icon: <MessageSquare className="h-6 w-6" />,
      action: () => console.log('Sending SMS'),
      hotkey: 'Ctrl+Shift+S',
      category: 'communication',
      color: 'bg-pink-50 hover:bg-pink-100 text-pink-700',
      shortcut: 'Ctrl+Shift+S'
    },
    {
      id: '8',
      title: 'Run Standup',
      description: 'Start daily team standup',
      icon: <Users className="h-6 w-6" />,
      action: () => console.log('Starting standup'),
      hotkey: 'Ctrl+Shift+U',
      category: 'productivity',
      color: 'bg-teal-50 hover:bg-teal-100 text-teal-700',
      shortcut: 'Ctrl+Shift+U'
    }
  ]);
  
  const [favorites] = useState<string[]>(['1', '3', '5']);
  const [recentActions, setRecentActions] = useState<string[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  // Simulate data loading
  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    }, 500);
  }, []);

  const handleExecuteAction = useCallback((actionId: string) => {
    // Find the action that was executed
    const action = actions.find(a => a.id === actionId);
    if (action) {
      // Execute the action
      action.action();
      
      // Add to recent actions (limit to 5 most recent)
      setRecentActions(prev => [actionId, ...prev.filter(id => id !== actionId)].slice(0, 5));
    }
  }, [actions]);

  const executeActionByKey = useCallback((e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey) {
      // Map shortcuts to actions
      switch (e.key.toLowerCase()) {
        case 'p': // Ctrl+Shift+P
          handleExecuteAction('1');
          break;
        case 'd': // Ctrl+Shift+D
          handleExecuteAction('2');
          break;
        case 'f': // Ctrl+Shift+F
          handleExecuteAction('3');
          break;
        case 'l': // Ctrl+Shift+L
          handleExecuteAction('4');
          break;
        case 'a': // Ctrl+Shift+A
          handleExecuteAction('5');
          break;
        case 'c': // Ctrl+Shift+C
          handleExecuteAction('6');
          break;
        case 's': // Ctrl+Shift+S
          handleExecuteAction('7');
          break;
        case 'u': // Ctrl+Shift+U
          handleExecuteAction('8');
          break;
        default:
          return;
      }
      e.preventDefault();
    }
  }, [handleExecuteAction]);

  useEffect(() => {
    window.addEventListener('keydown', executeActionByKey);
    return () => window.removeEventListener('keydown', executeActionByKey);
  }, [executeActionByKey]);

  const filteredActions = categoryFilter === 'all' 
    ? actions 
    : actions.filter(action => action.category === categoryFilter);

  const favoriteActions = actions.filter(action => favorites.includes(action.id));

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Quick Action Buttons
          </CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div>
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Quick Action Buttons
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Productivity shortcuts for common tasks with keyboard accelerators
              </p>
            </div>
            <div className="flex gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="all">All Categories</option>
                <option value="calling">Calling</option>
                <option value="communication">Communication</option>
                <option value="scheduling">Scheduling</option>
                <option value="productivity">Productivity</option>
                <option value="ai-tools">AI Tools</option>
              </select>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Customize
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Favorite Actions */}
          {favoriteActions.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="h-4 w-4 text-yellow-500" />
                <h2 className="font-medium">Favorite Actions</h2>
                <Badge variant="outline" className="text-xs">
                  {favoriteActions.length} pinned
                </Badge>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                {favoriteActions.map(action => (
                  <QuickActionButton 
                    key={action.id} 
                    action={action} 
                    onExecute={handleExecuteAction} 
                  />
                ))}
              </div>
            </div>
          )}

          {/* All Actions */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Settings className="h-4 w-4 text-muted-foreground" />
              <h2 className="font-medium">All Actions</h2>
              <Badge variant="outline" className="text-xs">
                {filteredActions.length} available
              </Badge>
            </div>
            
            {filteredActions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No actions in this category</p>
                <p className="text-sm">Try selecting a different category</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                {filteredActions.map(action => (
                  <QuickActionButton 
                    key={action.id} 
                    action={action} 
                    onExecute={handleExecuteAction} 
                  />
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Actions */}
      {recentActions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Actions
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Your most recently executed quick actions
            </p>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {recentActions.map(actionId => {
                const action = actions.find(a => a.id === actionId);
                if (!action) return null;
                
                return (
                  <button 
                  key={actionId} 
                  onClick={() => handleExecuteAction(actionId)}
                  className="flex items-center gap-1 cursor-pointer hover:bg-muted p-1 rounded"
                >
                  <Badge variant="outline" className="text-xs">
                    {action.icon}
                    <span>{action.title}</span>
                  </Badge>
                </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Keyboard Shortcuts Guide */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Keyboard Shortcuts
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Supercharge your productivity with these shortcuts
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {actions.map(action => (
              <div 
                key={action.id} 
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${action.color.split(' ')[0]}`}>
                    {action.icon}
                  </div>
                  <div>
                    <p className="font-medium">{action.title}</p>
                    <p className="text-sm text-muted-foreground">{action.description}</p>
                  </div>
                </div>
                <Badge variant="outline" className="font-mono text-xs">
                  {action.hotkey}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Productivity Insights */}
      {isFeatureEnabled('QUICK_ACTION_INSIGHTS') && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Productivity Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">Total Executed</h3>
                <p className="text-2xl font-bold text-primary">
                  {recentActions.length + favoriteActions.length * 3} actions
                </p>
                <p className="text-xs text-muted-foreground">This week</p>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">Time Saved</h3>
                <p className="text-2xl font-bold text-green-600">
                  {Math.floor(recentActions.length * 2.5)} min
                </p>
                <p className="text-xs text-muted-foreground">Estimated time saved</p>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">Most Used</h3>
                <p className="text-2xl font-bold text-blue-600">
                  {actions[0]?.title || 'N/A'}
                </p>
                <p className="text-xs text-muted-foreground">Used 24 times</p>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">AI Suggestions</h3>
                <p className="text-2xl font-bold text-purple-600">
                  {Math.floor(actions.length * 0.6)} actions
                </p>
                <p className="text-xs text-muted-foreground">AI-optimized shortcuts</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export { QuickActionButtons };