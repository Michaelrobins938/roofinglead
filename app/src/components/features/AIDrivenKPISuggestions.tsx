'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Target,
  TrendingUp,
  Users,
  Phone,
  DollarSign,
  BarChart3,
  Bot,
  Zap,
  AlertTriangle,
  CheckCircle,
  Clock,
  Calendar,
  MessageSquare
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface KPISuggestion {
  id: string;
  title: string;
  description: string;
  currentValue: number;
  targetValue: number;
  trend: 'up' | 'down' | 'neutral';
  priority: 'high' | 'medium' | 'low';
  impact: 'high' | 'medium' | 'low';
  explanation: string;
  actionItems: string[];
  lastUpdated: string;
}

interface KPIRecommendation {
  id: string;
  metric: string;
  suggestedValue: number;
  explanation: string;
  confidence: number;
  timeframe: string; // e.g., 'daily', 'weekly', 'monthly'
  relatedMetrics: string[];
}

const AIDrivenKPISuggestions = () => {
  const [suggestedKPIs, setSuggestedKPIs] = useState<KPISuggestion[]>([]);
  const [recommendations, setRecommendations] = useState<KPIRecommendation[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<'day' | 'week' | 'month'>('week');
  const [loading, setLoading] = useState(true);

  // Mock data initialization
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      const mockSuggestedKPIs: KPISuggestion[] = [
        {
          id: '1',
          title: 'Lead Response Time',
          description: 'Average time to respond to new leads',
          currentValue: 2.3,
          targetValue: 1,
          trend: 'down',
          priority: 'high',
          impact: 'high',
          explanation: 'Faster response times lead to 5x higher conversion rates. Your current 2.3 hour response time is significantly above the industry standard of 1 hour.',
          actionItems: [
            'Set up automated responses',
            'Implement lead routing system',
            'Create dedicated lead response team'
          ],
          lastUpdated: '2024-10-15T10:30:00Z'
        },
        {
          id: '2',
          title: 'Demo-to-Booking Rate',
          description: 'Percentage of demos that result in bookings',
          currentValue: 42,
          targetValue: 60,
          trend: 'up',
          priority: 'medium',
          impact: 'high',
          explanation: 'Your demo-to-booking rate of 42% is above average but has room for improvement. Focus on better demo-to-close follow-up processes.',
          actionItems: [
            'Improve demo presentation',
            'Add follow-up sequences',
            'Track demo feedback patterns'
          ],
          lastUpdated: '2024-10-15T09:15:00Z'
        },
        {
          id: '3',
          title: 'Email Open Rate',
          description: 'Percentage of emails opened by recipients',
          currentValue: 18,
          targetValue: 25,
          trend: 'neutral',
          priority: 'low',
          impact: 'medium',
          explanation: 'Your email open rate of 18% is below the industry average of 25%. Consider A/B testing subject lines and send times.',
          actionItems: [
            'A/B test subject lines',
            'Optimize send times',
            'Personalize email content'
          ],
          lastUpdated: '2024-10-14T16:45:00Z'
        }
      ];

      const mockRecommendations: KPIRecommendation[] = [
        {
          id: '1',
          metric: 'Cold Call Connect Rate',
          suggestedValue: 22,
          explanation: 'Based on your sales vertical and lead quality, we recommend aiming for a 22% connect rate.',
          confidence: 0.85,
          timeframe: 'weekly',
          relatedMetrics: ['Dials per Day', 'Time of Day', 'Lead Source']
        },
        {
          id: '2',
          metric: 'Proposal-to-Close Rate',
          suggestedValue: 45,
          explanation: 'Your current 32% rate is good, but targeting 45% is achievable with proper follow-up optimization.',
          confidence: 0.78,
          timeframe: 'monthly',
          relatedMetrics: ['Follow-up Cadence', 'Proposal Quality', 'Customer Pain Points']
        },
        {
          id: '3',
          metric: 'Lead Qualification Accuracy',
          suggestedValue: 85,
          explanation: 'Improve lead qualification process to achieve 85% accuracy in identifying qualified leads.',
          confidence: 0.92,
          timeframe: 'monthly',
          relatedMetrics: ['Lead Source Quality', 'Qualification Criteria', 'Sales Team Training']
        }
      ];

      setSuggestedKPIs(mockSuggestedKPIs);
      setRecommendations(mockRecommendations);
      setLoading(false);
    }, 800);
  }, []);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-purple-100 text-purple-800';
      case 'medium': return 'bg-blue-100 text-blue-800';
      case 'low': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down': return <TrendingUp className="h-4 w-4 text-red-500 rotate-180" />;
      default: return <TrendingUp className="h-4 w-4 text-gray-500" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            AI-Driven KPI Suggestions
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
                <Target className="h-5 w-5" />
                AI-Driven KPI Suggestions
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                AI-predicted KPIs most relevant for your team based on historical trends
              </p>
            </div>
            <div className="flex gap-2">
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value as any)}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="day">Daily</option>
                <option value="week">Weekly</option>
                <option value="month">Monthly</option>
              </select>
              <Button variant="outline">
                <Bot className="h-4 w-4 mr-2" />
                AI Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Suggested KPIs */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-medium flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Suggested KPIs
                </h3>
                <Badge variant="outline" className="text-xs">
                  {suggestedKPIs.length} suggestions
                </Badge>
              </div>
              
              <div className="space-y-4">
                {suggestedKPIs.map(kpi => (
                  <div key={kpi.id} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium">{kpi.title}</h3>
                          <Badge className={getPriorityColor(kpi.priority)}>
                            {kpi.priority} priority
                          </Badge>
                          <Badge className={getImpactColor(kpi.impact)}>
                            {kpi.impact} impact
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{kpi.description}</p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-2">
                          <span className={`text-lg font-bold ${getTrendColor(kpi.trend)}`}>
                            {kpi.currentValue}{typeof kpi.currentValue === 'number' && !Number.isInteger(kpi.currentValue) ? '' : (kpi.title.includes('Rate') || kpi.title.includes('Percentage') ? '%' : (kpi.title.includes('Time') ? 'h' : ''))}
                          </span>
                          {getTrendIcon(kpi.trend)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Target: {kpi.targetValue}{kpi.title.includes('Rate') || kpi.title.includes('Percentage') ? '%' : (kpi.title.includes('Time') ? 'h' : '')}
                        </div>
                      </div>
                    </div>
                    
                    <div className="mb-3 p-3 bg-blue-50 rounded">
                      <p className="text-sm font-medium mb-1">AI Analysis</p>
                      <p className="text-sm">{kpi.explanation}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium mb-2">Recommended Actions:</p>
                      <ul className="space-y-1">
                        {kpi.actionItems.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm">
                            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="flex justify-end mt-3">
                      <Button size="sm" variant="outline">
                        <Target className="h-4 w-4 mr-2" />
                        Set Target
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI KPI Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            AI KPI Recommendations
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Specific metrics AI suggests you focus on for optimal performance
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendations.map(rec => (
              <div key={rec.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium">{rec.metric}</h3>
                  <Badge variant="outline" className="text-xs">
                    {rec.confidence >= 0.9 ? 'Very High' : rec.confidence >= 0.8 ? 'High' : 'Medium'} Confidence
                  </Badge>
                </div>
                
                <div className="mb-2">
                  <p className="text-2xl font-bold text-blue-600">{rec.suggestedValue}{rec.metric.includes('Rate') || rec.metric.includes('Percentage') ? '%' : ''}</p>
                  <p className="text-xs text-muted-foreground">Suggested Target</p>
                </div>
                
                <p className="text-sm text-muted-foreground mb-3">{rec.explanation}</p>
                
                <div className="space-y-2">
                  <p className="text-xs font-medium">Related Metrics:</p>
                  <div className="flex flex-wrap gap-1">
                    {rec.relatedMetrics.map((metric, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {metric}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div className="mt-3">
                  <Button size="sm" className="w-full">
                    <Target className="h-4 w-4 mr-2" />
                    Set This KPI
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* KPI Performance Dashboard */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            KPI Performance Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Phone className="h-5 w-5 text-blue-500" />
                <h3 className="font-medium">Connect Rate</h3>
              </div>
              <p className="text-2xl font-bold text-blue-600">24.3%</p>
              <p className="text-xs text-muted-foreground">↑ 3.2% from last period</p>
            </div>
            
            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-5 w-5 text-green-500" />
                <h3 className="font-medium">Demo Book Rate</h3>
              </div>
              <p className="text-2xl font-bold text-green-600">38.7%</p>
              <p className="text-xs text-muted-foreground">↑ 5.1% from last period</p>
            </div>
            
            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-5 w-5 text-purple-500" />
                <h3 className="font-medium">Close Rate</h3>
              </div>
              <p className="text-2xl font-bold text-purple-600">15.4%</p>
              <p className="text-xs text-muted-foreground">↑ 1.8% from last period</p>
            </div>
            
            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-5 w-5 text-yellow-500" />
                <h3 className="font-medium">Lead Response Time</h3>
              </div>
              <p className="text-2xl font-bold text-yellow-600">2.3h</p>
              <p className="text-xs text-muted-foreground">↓ 0.5h from last period</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { AIDrivenKPISuggestions };