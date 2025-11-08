"use client";

import { useState, useEffect } from 'react';
import { 
  Lightbulb, 
  TrendingUp, 
  Zap, 
  Target, 
  Clock, 
  DollarSign, 
  CheckCircle, 
  AlertTriangle,
  Play,
  Pause,
  Settings,
  Brain,
  BarChart3,
  Users,
  Star,
  ArrowRight,
  ExternalLink,
  Filter,
  SortAsc,
  SortDesc,
  RefreshCw,
  Eye,
  EyeOff,
  Bookmark,
  Share2,
  MessageSquare,
  Calendar,
  Timer,
  Award,
  Rocket,
  Shield,
  Activity
} from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { aiSuggestionsEngine, AISuggestion, UserContext } from '@/lib/ai-suggestions-engine';

interface IntelligentSuggestionsProps {
  userContext?: UserContext;
  maxSuggestions?: number;
  showFilters?: boolean;
  showActions?: boolean;
}

export function IntelligentSuggestions({ 
  userContext, 
  maxSuggestions = 6, 
  showFilters = true,
  showActions = true 
}: IntelligentSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [filteredSuggestions, setFilteredSuggestions] = useState<AISuggestion[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'revenue' | 'priority' | 'confidence' | 'effort'>('revenue');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [isLoading, setIsLoading] = useState(false);
  const [expandedSuggestion, setExpandedSuggestion] = useState<string | null>(null);
  const [bookmarkedSuggestions, setBookmarkedSuggestions] = useState<Set<string>>(new Set());

  // Default user context if not provided
  const defaultUserContext: UserContext = {
    role: 'sales-rep',
    experience: 'mid-level',
    currentGoals: ['increase revenue', 'improve conversion'],
    recentActivity: ['pricing analysis', 'follow-up automation'],
    preferences: {
      automationLevel: 'medium',
      focusAreas: ['pricing', 'conversion', 'automation'],
      riskTolerance: 'medium'
    }
  };

  const currentUserContext = userContext || defaultUserContext;

  const loadSuggestions = async () => {
    setIsLoading(true);
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const personalizedSuggestions = aiSuggestionsEngine.getPersonalizedSuggestions(
        currentUserContext, 
        maxSuggestions
      );
      
      setSuggestions(personalizedSuggestions);
      setFilteredSuggestions(personalizedSuggestions);
    } catch (error) {
      console.error('Error loading suggestions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSuggestions();
  }, [currentUserContext, maxSuggestions]);

  useEffect(() => {
    let filtered = [...suggestions];

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(s => s.category === selectedCategory);
    }

    // Filter by priority
    if (selectedPriority !== 'all') {
      filtered = filtered.filter(s => s.priority === selectedPriority);
    }

    // Sort suggestions
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'revenue':
          comparison = a.impact.revenue - b.impact.revenue;
          break;
        case 'priority':
          const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
          comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
          break;
        case 'confidence':
          comparison = a.impact.confidence - b.impact.confidence;
          break;
        case 'effort':
          const effortOrder = { low: 1, medium: 2, high: 3 };
          comparison = effortOrder[a.impact.effort] - effortOrder[b.impact.effort];
          break;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    setFilteredSuggestions(filtered);
  }, [suggestions, selectedCategory, selectedPriority, sortBy, sortOrder]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-500 bg-red-100 border-red-200';
      case 'high': return 'text-orange-500 bg-orange-100 border-orange-200';
      case 'medium': return 'text-yellow-500 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-green-500 bg-green-100 border-green-200';
      default: return 'text-gray-500 bg-gray-100 border-gray-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'pricing': return <DollarSign className="h-4 w-4" />;
      case 'conversion': return <Target className="h-4 w-4" />;
      case 'retention': return <Users className="h-4 w-4" />;
      case 'upsell': return <TrendingUp className="h-4 w-4" />;
      case 'automation': return <Zap className="h-4 w-4" />;
      case 'market': return <BarChart3 className="h-4 w-4" />;
      case 'process': return <Settings className="h-4 w-4" />;
      default: return <Lightbulb className="h-4 w-4" />;
    }
  };

  const getEffortColor = (effort: string) => {
    switch (effort) {
      case 'low': return 'text-green-500 bg-green-100';
      case 'medium': return 'text-yellow-500 bg-yellow-100';
      case 'high': return 'text-red-500 bg-red-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  const getTimeframeColor = (timeframe: string) => {
    switch (timeframe) {
      case 'immediate': return 'text-green-500 bg-green-100';
      case 'short-term': return 'text-blue-500 bg-blue-100';
      case 'medium-term': return 'text-yellow-500 bg-yellow-100';
      case 'long-term': return 'text-purple-500 bg-purple-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  const toggleBookmark = (suggestionId: string) => {
    const newBookmarks = new Set(bookmarkedSuggestions);
    if (newBookmarks.has(suggestionId)) {
      newBookmarks.delete(suggestionId);
    } else {
      newBookmarks.add(suggestionId);
    }
    setBookmarkedSuggestions(newBookmarks);
  };

  const getTotalImpact = () => {
    const total = filteredSuggestions.reduce((sum, s) => sum + s.impact.revenue, 0);
    const avgConfidence = filteredSuggestions.reduce((sum, s) => sum + s.impact.confidence, 0) / filteredSuggestions.length;
    const quickWins = filteredSuggestions.filter(s => s.impact.effort === 'low' && s.impact.revenue >= 10000).length;
    
    return { total, avgConfidence, quickWins };
  };

  const impact = getTotalImpact();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="luxury-card">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="flex items-center text-xl font-semibold heading-luxury mb-2">
                <Brain className="h-6 w-6 mr-2 text-gold" />
                AI-Powered Intelligent Suggestions
              </h2>
              <p className="text-muted-foreground font-elegant">
                Personalized recommendations to maximize your revenue and optimize sales performance
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={loadSuggestions}
                disabled={isLoading}
                className="btn-elegant text-sm px-3 py-1"
              >
                <RefreshCw className={cn("h-4 w-4 mr-1", isLoading && "animate-spin")} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Impact Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">Total Revenue Impact</p>
                <p className="text-2xl font-bold heading-luxury">${impact.total.toLocaleString()}</p>
                <p className="text-xs text-green-500">Potential increase</p>
              </div>
              <DollarSign className="h-8 w-8 text-gold" />
            </div>
          </div>
        </div>

        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">AI Confidence</p>
                <p className="text-2xl font-bold heading-luxury">{(impact.avgConfidence * 100).toFixed(0)}%</p>
                <p className="text-xs text-green-500">Average accuracy</p>
              </div>
              <Brain className="h-8 w-8 text-purple-500" />
            </div>
          </div>
        </div>

        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">Quick Wins</p>
                <p className="text-2xl font-bold heading-luxury">{impact.quickWins}</p>
                <p className="text-xs text-green-500">Low effort, high impact</p>
              </div>
              <Rocket className="h-8 w-8 text-green-500" />
            </div>
          </div>
        </div>

        <div className="luxury-card">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-elegant">Active Suggestions</p>
                <p className="text-2xl font-bold heading-luxury">{filteredSuggestions.length}</p>
                <p className="text-xs text-green-500">Personalized for you</p>
              </div>
              <Target className="h-8 w-8 text-blue-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Controls */}
      {showFilters && (
        <div className="luxury-card">
          <div className="p-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Filters:</span>
              </div>
              
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-40 bg-surface border-gold/20 focus:border-gold/40">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent className="bg-surface border-gold/20">
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="pricing">Pricing</SelectItem>
                  <SelectItem value="conversion">Conversion</SelectItem>
                  <SelectItem value="retention">Retention</SelectItem>
                  <SelectItem value="upsell">Upsell</SelectItem>
                  <SelectItem value="automation">Automation</SelectItem>
                  <SelectItem value="market">Market</SelectItem>
                  <SelectItem value="process">Process</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedPriority} onValueChange={setSelectedPriority}>
                <SelectTrigger className="w-40 bg-surface border-gold/20 focus:border-gold/40">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent className="bg-surface border-gold/20">
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Sort by:</span>
                <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                  <SelectTrigger className="w-32 bg-surface border-gold/20 focus:border-gold/40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-surface border-gold/20">
                    <SelectItem value="revenue">Revenue</SelectItem>
                    <SelectItem value="priority">Priority</SelectItem>
                    <SelectItem value="confidence">Confidence</SelectItem>
                    <SelectItem value="effort">Effort</SelectItem>
                  </SelectContent>
                </Select>
                
                <button
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  className="btn-elegant text-xs px-2 py-1"
                >
                  {sortOrder === 'asc' ? <SortAsc className="h-3 w-3" /> : <SortDesc className="h-3 w-3" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Suggestions Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {filteredSuggestions.map((suggestion) => (
          <div
            key={suggestion.id}
            className="luxury-card hover:shadow-lg transition-all duration-300"
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gold/20 rounded-lg">
                    {getCategoryIcon(suggestion.category)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-text text-lg">{suggestion.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className={cn("text-xs", getPriorityColor(suggestion.priority))}>
                        {suggestion.priority}
                      </Badge>
                      <Badge className="text-xs bg-purple-100 text-purple-600">
                        AI Generated
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleBookmark(suggestion.id)}
                    className={cn(
                      "p-2 rounded-lg transition-colors",
                      bookmarkedSuggestions.has(suggestion.id)
                        ? "bg-yellow-100 text-yellow-600"
                        : "text-muted-foreground hover:bg-gray-100"
                    )}
                  >
                    <Bookmark className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setExpandedSuggestion(
                      expandedSuggestion === suggestion.id ? null : suggestion.id
                    )}
                    className="p-2 text-muted-foreground hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    {expandedSuggestion === suggestion.id ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Description */}
              <p className="text-muted-foreground mb-4 leading-relaxed">
                {suggestion.description}
              </p>

              {/* Metrics */}
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Revenue Impact</p>
                  <p className="text-lg font-semibold text-green-500">
                    ${suggestion.impact.revenue.toLocaleString()}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Confidence</p>
                  <p className="text-lg font-semibold text-blue-500">
                    {(suggestion.impact.confidence * 100).toFixed(0)}%
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">ROI</p>
                  <p className="text-lg font-semibold text-gold">
                    {suggestion.metrics.expectedROI}%
                  </p>
                </div>
              </div>

              {/* Impact Details */}
              <div className="flex items-center gap-4 mb-4 text-sm">
                <div className="flex items-center gap-1">
                  <Badge className={cn("text-xs", getEffortColor(suggestion.impact.effort))}>
                    {suggestion.impact.effort} effort
                  </Badge>
                </div>
                <div className="flex items-center gap-1">
                  <Badge className={cn("text-xs", getTimeframeColor(suggestion.impact.timeframe))}>
                    {suggestion.impact.timeframe}
                  </Badge>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    {suggestion.actions.reduce((sum, a) => sum + a.estimatedTime, 0)} min
                  </span>
                </div>
              </div>

              {/* Expanded Content */}
              {expandedSuggestion === suggestion.id && (
                <div className="border-t border-gold/20 pt-4 space-y-4">
                  {/* Actions */}
                  <div>
                    <h4 className="font-semibold text-text mb-2">Implementation Steps:</h4>
                    <div className="space-y-2">
                      {suggestion.actions.map((action, index) => (
                        <div key={action.id} className="flex items-start gap-3 p-3 bg-surface/50 rounded-lg">
                          <div className="w-6 h-6 bg-gold/20 rounded-full flex items-center justify-center text-xs font-semibold">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <h5 className="font-medium text-text">{action.title}</h5>
                            <p className="text-sm text-muted-foreground">{action.description}</p>
                            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Timer className="h-3 w-3" />
                                {action.estimatedTime} min
                              </span>
                              <span className="flex items-center gap-1">
                                <Activity className="h-3 w-3" />
                                {action.automationLevel}% automated
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Context */}
                  {suggestion.context && (
                    <div>
                      <h4 className="font-semibold text-text mb-2">Best For:</h4>
                      <div className="flex flex-wrap gap-2">
                        {suggestion.context.industry && (
                          <Badge variant="outline">{suggestion.context.industry}</Badge>
                        )}
                        {suggestion.context.accountSize && (
                          <Badge variant="outline">{suggestion.context.accountSize} accounts</Badge>
                        )}
                        {suggestion.context.marketConditions && (
                          <Badge variant="outline">{suggestion.context.marketConditions} market</Badge>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Actions */}
              {showActions && (
                <div className="flex items-center justify-between pt-4 border-t border-gold/20">
                  <div className="flex items-center gap-2">
                    <button className="btn-luxury text-sm px-4 py-2">
                      <Play className="h-4 w-4 mr-2" />
                      Implement
                    </button>
                    <button className="btn-elegant text-sm px-3 py-2">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Learn More
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-2 text-muted-foreground hover:bg-gray-100 rounded-lg transition-colors">
                      <Share2 className="h-4 w-4" />
                    </button>
                    <button className="p-2 text-muted-foreground hover:bg-gray-100 rounded-lg transition-colors">
                      <Calendar className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredSuggestions.length === 0 && !isLoading && (
        <div className="luxury-card">
          <div className="p-12 text-center">
            <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-text mb-2">No suggestions found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your filters or refresh to get new AI recommendations.
            </p>
            <button onClick={loadSuggestions} className="btn-luxury">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Suggestions
            </button>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="luxury-card">
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold mx-auto mb-4"></div>
            <h3 className="text-lg font-semibold text-text mb-2">Generating AI Suggestions</h3>
            <p className="text-muted-foreground">
              Our AI is analyzing your data to provide personalized recommendations...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

