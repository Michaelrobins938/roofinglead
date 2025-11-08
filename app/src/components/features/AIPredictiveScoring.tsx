'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Target, 
  TrendingUp, 
  AlertTriangle, 
  Bot, 
  BarChart3,
  Brain,
  Zap,
  ArrowRight,
  CheckCircle,
  Clock
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface PredictiveScore {
  id: string;
  accountId: string;
  accountName: string;
  score: number; // 0-100
  predictedValue: number;
  successProbability: number;
  scoreReasons: string[];
  lastUpdated: string;
  modelVersion: string;
}

interface NextBestAction {
  id: string;
  accountId: string;
  accountName: string;
  actionType: string;
  suggestedAction: string;
  priority: number; // 1-5
  confidence: number; // 0-1
  createdAt: string;
}

const AIPredictiveScoring = () => {
  const [predictiveScores, setPredictiveScores] = useState<PredictiveScore[]>([]);
  const [nextBestActions, setNextBestActions] = useState<NextBestAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [anomalies, setAnomalies] = useState<any[]>([]);

  // Mock data initialization
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      const mockScores: PredictiveScore[] = [
        {
          id: '1',
          accountId: 'acc-1',
          accountName: 'Tech Solutions Inc.',
          score: 92,
          predictedValue: 12500,
          successProbability: 0.87,
          scoreReasons: ['High engagement', 'Budget confirmed', 'Decision maker identified', 'Competitor mentioned'],
          lastUpdated: '2024-10-15T10:30:00Z',
          modelVersion: 'v2.1'
        },
        {
          id: '2',
          accountId: 'acc-2',
          accountName: 'Marketing Pros LLC',
          score: 78,
          predictedValue: 8500,
          successProbability: 0.65,
          scoreReasons: ['Warm lead', 'Interested in demo', 'Timeline: 4-6 weeks'],
          lastUpdated: '2024-10-15T09:15:00Z',
          modelVersion: 'v2.1'
        },
        {
          id: '3',
          accountId: 'acc-3',
          accountName: 'Retail Dynamics',
          score: 45,
          predictedValue: 3200,
          successProbability: 0.32,
          scoreReasons: ['Low engagement', 'Budget uncertainty'],
          lastUpdated: '2024-10-14T16:45:00Z',
          modelVersion: 'v2.1'
        }
      ];

      const mockActions: NextBestAction[] = [
        {
          id: '1',
          accountId: 'acc-1',
          accountName: 'Tech Solutions Inc.',
          actionType: 'DEMO',
          suggestedAction: 'Schedule technical demo with decision maker regarding AI voice agent solution',
          priority: 5,
          confidence: 0.92,
          createdAt: '2024-10-15T10:30:00Z'
        },
        {
          id: '2',
          accountId: 'acc-2',
          accountName: 'Marketing Pros LLC',
          actionType: 'FOLLOWUP',
          suggestedAction: 'Send case study on lead conversion improvements',
          priority: 4,
          confidence: 0.78,
          createdAt: '2024-10-15T09:15:00Z'
        },
        {
          id: '3',
          accountId: 'acc-4',
          accountName: 'Service Excellence Group',
          actionType: 'CALL',
          suggestedAction: 'Follow up on proposal sent last week',
          priority: 3,
          confidence: 0.65,
          createdAt: '2024-10-15T08:30:00Z'
        }
      ];

      const mockAnomalies = [
        {
          id: '1',
          metricType: 'DEMO_BOOKINGS',
          description: 'Demo bookings increased 45% compared to same period last month',
          severity: 'HIGH',
          detectedAt: '2024-10-15T08:00:00Z'
        },
        {
          id: '2',
          metricType: 'CONNECT_RATE',
          description: 'Connect rate dropped 12% in last 48 hours',
          severity: 'MEDIUM',
          detectedAt: '2024-10-14T16:30:00Z'
        }
      ];

      setPredictiveScores(mockScores);
      setNextBestActions(mockActions);
      setAnomalies(mockAnomalies);
      setLoading(false);
    }, 800);
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getPriorityColor = (priority: number) => {
    if (priority >= 4) return 'bg-red-100 text-red-800';
    if (priority >= 3) return 'bg-yellow-100 text-yellow-800';
    return 'bg-blue-100 text-blue-800';
  };

  const getAnomalyColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'text-red-600 bg-red-100';
      case 'HIGH': return 'text-orange-600 bg-orange-100';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-100';
      case 'LOW': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Predictive Intelligence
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
      {/* Anomaly Detection Section */}
      {isFeatureEnabled('AI_ANOMALY_DETECTION') && anomalies.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Anomaly Detection
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Unusual patterns detected in your sales metrics
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {anomalies.map(anomaly => (
                <div key={anomaly.id} className="flex items-start gap-3 p-3 border rounded-lg">
                  <div className={`p-2 rounded-full ${getAnomalyColor(anomaly.severity)}`}>
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{anomaly.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className={getAnomalyColor(anomaly.severity)} variant="outline" className="text-xs">
                        {anomaly.severity}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        Detected {new Date(anomaly.detectedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Predictive Scores */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Predictive Lead Scoring
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            AI-powered probability of conversion and deal value predictions
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {predictiveScores.map(score => (
              <div key={score.id} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium">{score.accountName}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className={getScoreColor(score.score)}>
                        Score: {score.score}/100
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        Prob: {(score.successProbability * 100).toFixed(1)}%
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        Val: ${score.predictedValue.toLocaleString()}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">
                      {score.score >= 80 ? (
                        <span className="text-green-600">High Potential</span>
                      ) : score.score >= 60 ? (
                        <span className="text-yellow-600">Medium Potential</span>
                      ) : (
                        <span className="text-red-600">Low Potential</span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Updated {new Date(score.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
                
                <div className="mt-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-muted-foreground">Confidence Score</span>
                    <span className="text-sm font-medium">{score.score}/100</span>
                  </div>
                  <Progress value={score.score} className="h-2" />
                </div>
                
                {score.scoreReasons.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-medium text-muted-foreground mb-1">AI Reasoning:</p>
                    <div className="flex flex-wrap gap-1">
                      {score.scoreReasons.map((reason, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {reason}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Next Best Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            AI Next-Best-Action Suggestions
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            AI-recommended actions with priority and confidence scores
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {nextBestActions.map(action => (
              <div key={action.id} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className={getPriorityColor(action.priority)}>
                        Priority: {action.priority}/5
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        Conf: {(action.confidence * 100).toFixed(1)}%
                      </Badge>
                      <Badge variant="secondary" className="text-xs capitalize">
                        {action.actionType.toLowerCase().replace('_', ' ')}
                      </Badge>
                    </div>
                    <h3 className="font-medium">{action.accountName}</h3>
                    <p className="text-sm mt-1">{action.suggestedAction}</p>
                  </div>
                  <Button size="sm" className="ml-2">
                    <ArrowRight className="h-4 w-4 mr-1" />
                    Execute
                  </Button>
                </div>
                <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>Suggested {new Date(action.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* AI Insights Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            AI Insights Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-5 w-5 text-green-500" />
                <h3 className="font-medium">Conversion Probability</h3>
              </div>
              <p className="text-2xl font-bold text-green-600">68%</p>
              <p className="text-xs text-muted-foreground">Avg. probability across all leads</p>
            </div>
            
            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-5 w-5 text-blue-500" />
                <h3 className="font-medium">Top Actions</h3>
              </div>
              <p className="text-2xl font-bold text-blue-600">12</p>
              <p className="text-xs text-muted-foreground">High-priority actions suggested</p>
            </div>
            
            <div className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Target className="h-5 w-5 text-purple-500" />
                <h3 className="font-medium">Predicted Value</h3>
              </div>
              <p className="text-2xl font-bold text-purple-600">$42.8K</p>
              <p className="text-xs text-muted-foreground">Total value of high-probability deals</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { AIPredictiveScoring };