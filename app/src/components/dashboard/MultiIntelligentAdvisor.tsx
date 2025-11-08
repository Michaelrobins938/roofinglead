'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Brain, 
  Search, 
  Phone, 
  MessageSquare, 
  Calendar, 
  FileText, 
  Copy, 
  Target, 
  BookOpen, 
  X, 
  Zap,
  TrendingUp,
  Users,
  DollarSign,
  BarChart3,
  Bot,
  Settings,
  Microscope,
  Network,
  Activity,
  Clock,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  Star,
  Sparkles,
  Workflow,
  Globe,
  Building2,
  Mail,
  Smartphone
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface Resource {
  id: string;
  title: string;
  category: string;
  type: 'script' | 'template' | 'guide' | 'tracker' | 'prompt' | 'analysis' | 'strategy';
  content: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  tags: string[];
  aiEnhanced: boolean;
  priority: 'A' | 'B' | 'C';
}

interface AIInsight {
  id: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  confidence: number; // 0-1
  recommendation: string;
  reason: string;
  sources: string[];
  createdAt: string;
}

interface MultiAgentResult {
  id: string;
  model: string;
  result: string;
  confidence: number;
  timestamp: string;
  relevanceScore: number;
}

interface ComplexAdvisorData {
  salesAdvisor: AIInsight[];
  leadScoring: {
    model: string;
    score: number;
    breakdown: Record<string, number>;
  };
  marketIntelligence: {
    competitiveAnalysis: string;
    verticalInsights: string;
    timingOptimization: string;
  };
  behavioralAnalysis: {
    communicationPattern: string;
    decisionMakingStyle: string;
    buyingCycle: string;
  };
  multiAgentConsensus: MultiAgentResult[];
  nextBestAction: {
    priority: string;
    action: string;
    timing: string;
    channel: 'call' | 'email' | 'sms' | 'linkedin';
  };
  resources: Resource[];
}

const MultiIntelligentAdvisor = () => {
  const [advisorData, setAdvisorData] = useState<ComplexAdvisorData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'insights' | 'strategy' | 'resources' | 'intelligence'>('insights');
  const [searchTerm, setSearchTerm] = useState('');

  // Simulate loading complex advisor data
  useEffect(() => {
    const loadAdvisorData = async () => {
      setTimeout(() => {
        // Mock complex multi-intelligent advisor data
        const mockData: ComplexAdvisorData = {
          salesAdvisor: [
            {
              id: '1',
              title: 'Lead Response Optimization',
              description: 'AI analysis suggests optimal response timing and approach',
              impact: 'high',
              confidence: 0.92,
              recommendation: 'Contact within 2 hours via phone call',
              reason: 'Lead engaged with demo video content and returned to website',
              sources: ['website-analytics', 'email-open', 'behavior-pattern'],
              createdAt: '2024-10-15T10:30:00Z'
            },
            {
              id: '2',
              title: 'Channel Preference Detection',
              description: 'Identified preferred communication channel based on interaction history',
              impact: 'medium',
              confidence: 0.87,
              recommendation: 'Use email for initial contact, follow up with SMS',
              reason: 'Lead responded to 3 out of 4 previous emails but never picked up calls',
              sources: ['email-history', 'call-attempts', 'response-timing'],
              createdAt: '2024-10-15T09:45:00Z'
            },
            {
              id: '3',
              title: 'Negotiation Positioning',
              description: 'Recommended value proposition based on company pain points',
              impact: 'high',
              confidence: 0.95,
              recommendation: 'Lead with efficiency gains and ROI metrics',
              reason: 'Lead is in retail vertical with seasonal pressures',
              sources: ['vertical-analysis', 'financial-pressure', 'seasonal-patterns'],
              createdAt: '2024-10-14T16:20:00Z'
            }
          ],
          leadScoring: {
            model: 'Gaussian Naive Bayes Ensemble',
            score: 89,
            breakdown: {
              'engagement-score': 92,
              'vertical-fit': 85,
              'budget-confirmation': 78,
              'decision-timeline': 95,
              'authority-level': 84
            }
          },
          marketIntelligence: {
            competitiveAnalysis: 'Competitor X launched similar AI solution 3 weeks ago with 15% lower pricing. Lead may be evaluating alternatives.',
            verticalInsights: 'Technology vertical shows 23% higher close rates when emphasizing technical implementation details.',
            timingOptimization: 'Best contact times: Tuesdays-Thursdays, 10-11 AM EST. Avoid Mondays and afternoons during Q4.'
          },
          behavioralAnalysis: {
            communicationPattern: 'Prefers concise, data-driven conversations. Responds well to ROI metrics and implementation timelines.',
            decisionMakingStyle: 'Collaborative, consults with multiple stakeholders. Focus on team benefits rather than individual impact.',
            buyingCycle: 'Typical 6-8 week decision cycle with 2.3 evaluation touchpoints. Budget approval usually happens in month 2.'
          },
          multiAgentConsensus: [
            {
              id: 'agent-1',
              model: 'GPT-4 Turbo',
              result: 'Strong interest with 89% close probability if contacted within 24h',
              confidence: 0.89,
              timestamp: '2024-10-15T10:28:00Z',
              relevanceScore: 0.92
            },
            {
              id: 'agent-2',
              model: 'Claude 3 Opus',
              result: 'Lead in evaluation phase, provide ROI case studies to accelerate decision',
              confidence: 0.84,
              timestamp: '2024-10-15T10:29:00Z',
              relevanceScore: 0.88
            },
            {
              id: 'agent-3',
              model: 'Gemini Pro',
              result: 'Authority figure identified, prepare technical implementation details',
              confidence: 0.91,
              timestamp: '2024-10-15T10:30:00Z',
              relevanceScore: 0.94
            }
          ],
          nextBestAction: {
            priority: 'A+',
            action: 'Send ROI calculator and case study',
            timing: 'Within 1 hour',
            channel: 'email'
          },
          resources: [
            {
              id: 'roi-calculator',
              title: 'ROI Calculator',
              category: 'Valuation Tools',
              type: 'analysis',
              content: `# AI Voice Agent ROI Calculator

**Assumptions:**
- Current missed calls: 15/day
- Conversion rate for recovered calls: 12%
- Avg deal value: $2,500
- Months to calculate: 12

**Calculations:**
- Recovered calls/month: 324 (15*21.6 days)
- New deals/month: 39 (324 * 12%)
- Monthly new revenue: $97,500 (39 * $2,500)
- Annual new revenue: $1,170,000

**Payback period: < 60 days**`,
              description: 'Calculate exact ROI for AI voice agent implementation',
              icon: DollarSign,
              tags: ['roi', 'calculator', 'valuation'],
              aiEnhanced: true,
              priority: 'A'
            },
            {
              id: 'technical-case-study',
              title: 'Technical Case Study',
              category: 'Proof Materials',
              type: 'guide',
              content: `# TechCorp Implementation Case Study

**Client:** TechCorp (SaaS, Series B)
**Deployment:** 30 days
**Agents:** 2 AI voice agents
**Results:**
- 85% reduction in missed calls
- 34% increase in demo bookings
- 67% faster lead response time
- 23% higher close rate

**Technical Details:**
- API integration in 4 hours
- CRM sync completed same day
- Custom greeting created in 5 minutes
- Training completed in 1 day

**Testimonials:**
"This cut our follow-up time in half and increased our booked demos by 34%" - CTO John Smith`,
              description: 'Technical implementation case study for similar companies',
              icon: Target,
              tags: ['case-study', 'technical', 'proof'],
              aiEnhanced: true,
              priority: 'A'
            },
            {
              id: 'objection-handler',
              title: 'Objection Handling Scripts',
              category: 'Sales Scripts',
              type: 'script',
              content: `# Common Objection Handlers

**"We don't have budget/time"**
"Understood. Actually, the AI agent pays for itself in the first month by capturing just 2 missed leads that would have otherwise gone to a competitor. Want to see the math?"

**"We already have an IVR"**
"Our AI agent doesn't just transfer calls--it qualifies them. Most IVRs dump everything to humans. Our AI books appointments while humans sleep."

**"Too many tools"**
"We replace 5+ tools with one AI agent that handles intake, qualification, booking, and follow-up. Your team does fewer tasks, gets more results."`,
              description: 'AI-enhanced objection handling for common concerns',
              icon: Phone,
              tags: ['objections', 'scripts', 'handling'],
              aiEnhanced: true,
              priority: 'A'
            }
          ]
        };
        
        setAdvisorData(mockData);
        setLoading(false);
      }, 1200);
    };

    loadAdvisorData();
  }, []);

  const filteredResources = useMemo(() => {
    if (!advisorData) return [];
    return advisorData.resources.filter(resource => 
      resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [advisorData, searchTerm]);

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'A': return 'bg-red-100 text-red-800';
      case 'B': return 'bg-yellow-100 text-yellow-800';
      case 'C': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleCopyContent = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!advisorData) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Brain className="h-12 w-12 mx-auto mb-4" />
        <p>Error loading advisor data</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Multi-Intelligent AI Advisor
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Sophisticated AI system with research, scripts, and real-time strategy
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Configure AI
              </Button>
              <Button size="sm">
                <Sparkles className="h-4 w-4 mr-2" />
                Get AI Insights
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Tab Navigation */}
          <div className="border-b mb-6">
            <nav className="flex space-x-8">
              <Button
                variant={activeTab === 'insights' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('insights')}
              >
                <Activity className="h-4 w-4 mr-2" />
                AI Insights
              </Button>
              <Button
                variant={activeTab === 'strategy' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('strategy')}
              >
                <Target className="h-4 w-4 mr-2" />
                Strategy
              </Button>
              <Button
                variant={activeTab === 'intelligence' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('intelligence')}
              >
                <Network className="h-4 w-4 mr-2" />
                Intelligence
              </Button>
              <Button
                variant={activeTab === 'resources' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('resources')}
              >
                <BookOpen className="h-4 w-4 mr-2" />
                Resources
              </Button>
            </nav>
          </div>

          {/* Tab Content */}
          {activeTab === 'insights' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium flex items-center gap-2 mb-2">
                    <Target className="h-4 w-4 text-blue-500" />
                    Lead Score
                  </h3>
                  <p className="text-3xl font-bold text-blue-600">{advisorData.leadScoring.score}/100</p>
                  <p className="text-sm text-muted-foreground mt-1">Using {advisorData.leadScoring.model}</p>
                  
                  <div className="mt-4 space-y-2">
                    {Object.entries(advisorData.leadScoring.breakdown).map(([factor, score]) => (
                      <div key={factor} className="flex justify-between text-sm">
                        <span className="capitalize">{factor.replace('-', ' ')}</span>
                        <span className="font-medium">{score}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium flex items-center gap-2 mb-2">
                    <Workflow className="h-4 w-4 text-green-500" />
                    Next Best Action
                  </h3>
                  <p className="text-xl font-bold text-green-600">{advisorData.nextBestAction.action}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge>{advisorData.nextBestAction.priority}</Badge>
                    <span className="text-sm text-muted-foreground">
                      Via {advisorData.nextBestAction.channel} • {advisorData.nextBestAction.timing}
                    </span>
                  </div>
                  
                  <Button className="w-full mt-4">
                    <Zap className="h-4 w-4 mr-2" />
                    Execute Action
                  </Button>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium flex items-center gap-2 mb-2">
                    <Bot className="h-4 w-4 text-purple-500" />
                    AI Consensus
                  </h3>
                  <p className="text-2xl font-bold text-purple-600">
                    {Math.round(advisorData.multiAgentConsensus.reduce((sum, agent) => sum + agent.confidence, 0) / advisorData.multiAgentConsensus.length * 100)}% agreement
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    From {advisorData.multiAgentConsensus.length} different models
                  </p>
                  
                  <div className="mt-4 space-y-2 text-xs">
                    <p>Agreement level: <span className="font-medium text-green-600">High</span></p>
                    <p>Confidence: <span className="font-medium text-green-600">Very Strong</span></p>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-medium mb-4 flex items-center gap-2">
                  <Bot className="h-4 w-4" />
                  Detailed AI Insights
                </h3>
                
                <div className="space-y-4">
                  {advisorData.salesAdvisor.map(insight => (
                    <div key={insight.id} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium">{insight.title}</h4>
                        <div className="flex gap-2">
                          <Badge className={getImpactColor(insight.impact)}>
                            {insight.impact}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {Math.round(insight.confidence * 100)}% certainty
                          </Badge>
                        </div>
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-3">{insight.description}</p>
                      
                      <div className="p-3 bg-blue-50 rounded-lg text-sm">
                        <p className="font-medium text-blue-800 mb-1">Recommendation:</p>
                        <p>{insight.recommendation}</p>
                        <p className="font-medium text-blue-800 mt-2 mb-1">Reasoning:</p>
                        <p>{insight.reason}</p>
                      </div>
                      
                      <div className="flex flex-wrap gap-1 mt-3">
                        {insight.sources.map(source => (
                          <Badge key={source} variant="secondary" className="text-xs">
                            {source}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'strategy' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Multi-Intelligent Strategy
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Sophisticated approach combining multiple AI insights
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-medium mb-3">Behavioral Analysis</h3>
                      <div className="space-y-4">
                        <div className="p-4 border rounded-lg">
                          <p className="font-medium text-sm mb-1">Communication Pattern</p>
                          <p className="text-sm">{advisorData.behavioralAnalysis.communicationPattern}</p>
                        </div>
                        <div className="p-4 border rounded-lg">
                          <p className="font-medium text-sm mb-1">Decision Making Style</p>
                          <p className="text-sm">{advisorData.behavioralAnalysis.decisionMakingStyle}</p>
                        </div>
                        <div className="p-4 border rounded-lg">
                          <p className="font-medium text-sm mb-1">Buying Cycle</p>
                          <p className="text-sm">{advisorData.behavioralAnalysis.buyingCycle}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-medium mb-3">Timing Optimization</h3>
                      <div className="space-y-4">
                        <div className="p-4 border rounded-lg bg-blue-50">
                          <p className="font-medium text-sm mb-2 flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            Optimal Contact Times
                          </p>
                          <p className="text-sm">{advisorData.marketIntelligence.timingOptimization}</p>
                        </div>
                        
                        <div className="p-4 border rounded-lg bg-green-50">
                          <p className="font-medium text-sm mb-2 flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4" />
                            Competitive Considerations
                          </p>
                          <p className="text-sm">{advisorData.marketIntelligence.competitiveAnalysis}</p>
                        </div>
                        
                        <div className="p-4 border rounded-lg bg-purple-50">
                          <p className="font-medium text-sm mb-2 flex items-center gap-2">
                            <TrendingUp className="h-4 w-4" />
                            Vertical Insights
                          </p>
                          <p className="text-sm">{advisorData.marketIntelligence.verticalInsights}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bot className="h-5 w-5" />
                    AI Agent Collaboration
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Results from multiple AI agents working together
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {advisorData.multiAgentConsensus.map(agentResult => (
                      <div key={agentResult.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                            <Bot className="h-4 w-4 text-green-500" />
                            <h4 className="font-medium">{agentResult.model}</h4>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {Math.round(agentResult.confidence * 100)}% confidence
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {Math.round(agentResult.relevanceScore * 100)}% relevance
                            </Badge>
                          </div>
                        </div>
                        <p className="text-sm">{agentResult.result}</p>
                        <p className="text-xs text-muted-foreground mt-2">
                          Analyzed at: {new Date(agentResult.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h4 className="font-medium flex items-center gap-2 mb-2">
                      <Sparkles className="h-4 w-4" />
                      AI Synthesis
                    </h4>
                    <p className="text-sm">
                      After analyzing inputs from multiple AI agents, the system recommends focusing on technical benefits with ROI proof points. 
                      The lead has a high likelihood (92% confidence) of responding positively to a technical implementation demonstration.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          
          {activeTab === 'resources' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="relative w-full max-w-md">
                  <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search resources..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  Customize
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredResources.map(resource => (
                  <div 
                    key={resource.id} 
                    className="border rounded-lg p-4 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-start gap-2">
                        <div className="p-2 rounded-lg bg-muted">
                          <resource.icon className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium">{resource.title}</h3>
                            {resource.aiEnhanced && (
                              <Badge variant="outline" className="text-xs">
                                <Bot className="h-3 w-3 mr-1" />
                                AI Enhanced
                              </Badge>
                            )}
                          </div>
                          <Badge className={getPriorityColor(resource.priority)} className="text-xs mt-1">
                            {resource.priority}
                          </Badge>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => handleCopyContent(resource.content)}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-4">{resource.description}</p>
                    
                    <div className="flex flex-wrap gap-1 mb-4">
                      {resource.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          // In a real implementation, this would open the resource
                          console.log('Opening resource:', resource.id);
                        }}
                      >
                        <Target className="h-4 w-4 mr-2" />
                        Use
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleCopyContent(resource.content)}
                      >
                        <Copy className="h-4 w-4 mr-2" />
                        Copy
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {activeTab === 'intelligence' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Network className="h-5 w-5" />
                    Multi-Intelligence Matrix
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Cross-analysis from multiple AI intelligence layers
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="border rounded-lg p-4 bg-gradient-to-r from-blue-50 to-purple-50">
                        <h4 className="font-medium flex items-center gap-2 mb-2">
                          <Microscope className="h-4 w-4" />
                          Deep Behavioral Analysis
                        </h4>
                        <p className="text-sm">
                          {advisorData.behavioralAnalysis.communicationPattern}
                        </p>
                      </div>
                      
                      <div className="border rounded-lg p-4 bg-gradient-to-r from-green-50 to-blue-50">
                        <h4 className="font-medium flex items-center gap-2 mb-2">
                          <Globe className="h-4 w-4" />
                          Market Intelligence
                        </h4>
                        <p className="text-sm">
                          {advisorData.marketIntelligence.competitiveAnalysis}
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="border rounded-lg p-4 bg-gradient-to-r from-purple-50 to-pink-50">
                        <h4 className="font-medium flex items-center gap-2 mb-2">
                          <TrendingUp className="h-4 w-4" />
                          Predictive Analytics
                        </h4>
                        <p className="text-sm">
                          {advisorData.marketIntelligence.verticalInsights}
                        </p>
                      </div>
                      
                      <div className="border rounded-lg p-4 bg-gradient-to-r from-yellow-50 to-green-50">
                        <h4 className="font-medium flex items-center gap-2 mb-2">
                          <Target className="h-4 w-4" />
                          Lead Scoring Intelligence
                        </h4>
                        <p className="text-sm">
                          Using advanced ensemble model to predict close probability and optimal approach strategy
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6 border rounded-lg p-6 bg-gradient-to-r from-slate-50 to-slate-100">
                    <h4 className="font-medium flex items-center gap-2 mb-3">
                      <Zap className="h-5 w-5 text-yellow-500" />
                      AI Integration Hub
                    </h4>
                    <p className="text-sm mb-4">
                      Our multi-intelligent system combines insights from behavioral analysis, market intelligence, predictive modeling, 
                      and real-time engagement tracking to provide the most accurate and actionable recommendations.
                    </p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-3 border rounded-lg">
                        <Phone className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                        <p className="text-sm font-medium">Call Analytics</p>
                        <p className="text-xs text-muted-foreground">98% accuracy</p>
                      </div>
                      <div className="text-center p-3 border rounded-lg">
                        <Mail className="h-8 w-8 mx-auto mb-2 text-green-500" />
                        <p className="text-sm font-medium">Email Tracking</p>
                        <p className="text-xs text-muted-foreground">Real-time</p>
                      </div>
                      <div className="text-center p-3 border rounded-lg">
                        <Calendar className="h-8 w-8 mx-auto mb-2 text-purple-500" />
                        <p className="text-sm font-medium">Calendar AI</p>
                        <p className="text-xs text-muted-foreground">Smart scheduling</p>
                      </div>
                      <div className="text-center p-3 border rounded-lg">
                        <Smartphone className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
                        <p className="text-sm font-medium">Multi-Channel</p>
                        <p className="text-xs text-muted-foreground">Unified tracking</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export { MultiIntelligentAdvisor };