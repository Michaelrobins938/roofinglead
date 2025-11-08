'use client';

import { useState, useEffect } from 'react';
import { 
  Search, 
  Target, 
  Users, 
  Phone, 
  MessageSquare, 
  Calendar, 
  Clock,
  TrendingUp,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Eye,
  EyeOff,
  Bot,
  Zap,
  Star,
  Mail,
  Settings,
  Database,
  Download,
  Upload,
  Play,
  Pause,
  SkipForward,
  RotateCcw
} from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface TargetCompany {
  id: string;
  name: string;
  location: string;
  vertical: string;
  jobTitle?: string;
  salary?: string;
  description?: string;
}

interface ResearchResult {
  businessInfo: {
    name: string;
    website?: string;
    phone?: string;
    address?: string;
    description?: string;
  };
  recentNews: Array<{
    title: string;
    url: string;
    date?: string;
    summary: string;
  }>;
  reviews: Array<{
    rating: number;
    text: string;
    date?: string;
    source: string;
  }>;
  competitors: Array<{
    name: string;
    website?: string;
    description?: string;
  }>;
  marketInsights: {
    industryTrends: string[];
    localMarketConditions: string;
    painPoints: string[];
    opportunities: string[];
  };
  tacticalInsights: {
    highPainIndicators: string[];
    potentialDecisionMakers: string[];
    contactNumbers: string[];
    schedulingChallenges: string[];
    highValueOpportunities: string[];
  };
  target: TargetCompany;
}

const TacticalOutreachPlan = () => {
  const [targets, setTargets] = useState<TargetCompany[]>([
    {
      id: '1',
      name: 'Marriott International, Inc',
      location: 'Fort Worth, TX 76107',
      vertical: 'hospitality',
      jobTitle: 'Front Desk Agent',
      description: 'addressing guest requests, completing reports, sharing highlights of the local area'
    },
    {
      id: '2',
      name: 'Biolife Plasma Services',
      location: 'Arlington, TX',
      vertical: 'medical',
      jobTitle: 'Fast Paced RECEPTIONIST Role',
      description: 'Monday to Friday 10:6:30pm schedule, high-volume scheduler'
    },
    {
      id: '3',
      name: 'LEWISVILLE FAMILY MEDICINE',
      location: 'Lewisville, TX 75067',
      vertical: 'medical',
      jobTitle: 'Medical Receptionist',
      description: 'greeting patients, answering telephones, scheduling, verify insurance, collect co-pays'
    },
    {
      id: '4',
      name: 'Fort Worth Hand Center',
      location: 'Fort Worth, TX 76104',
      vertical: 'medical',
      jobTitle: 'Receptionist',
      description: 'Answers telephone, schedules appointments, greets patients, collects patient information and co-payments'
    },
    {
      id: '5',
      name: 'Stonebriar Facial & Oral Surgery',
      location: 'Frisco, TX 75034',
      vertical: 'medical',
      jobTitle: 'Front Desk Receptionist',
      description: 'high volume phone calls, scheduling, check-in/out, treatment plans, verifying insurance'
    }
  ]);
  
  const [researchResults, setResearchResults] = useState<ResearchResult[]>([]);
  const [currentTargetIndex, setCurrentTargetIndex] = useState(0);
  const [isResearching, setIsResearching] = useState(false);
  const [researchProgress, setResearchProgress] = useState(0);
  const [researchStatus, setResearchStatus] = useState<string>('');
  const [activeTab, setActiveTab] = useState('targets');
  const [searchTerm, setSearchTerm] = useState('');

  const startTacticalResearch = async () => {
    if (targets.length === 0) return;
    
    setIsResearching(true);
    setResearchProgress(0);
    setResearchStatus('Starting research...');
    
    const results: ResearchResult[] = [];
    
    for (let i = 0; i < targets.length; i++) {
      const target = targets[i];
      setResearchStatus(`Researching ${target.name} (${i + 1}/${targets.length})...`);
      setResearchProgress(Math.round(((i + 1) / targets.length) * 100));
      
      try {
        const response = await fetch('/api/research/tactical-outreach', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            target,
            targetIndex: i,
            totalTargets: targets.length,
            researchType: 'full'
          })
        });
        
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            results.push(result.data);
          }
        }
      } catch (error) {
        console.error(`Error researching ${target.name}:`, error);
      }
    }
    
    setResearchResults(results);
    setIsResearching(false);
    setResearchStatus('Research complete!');
    setActiveTab('results');
  };

  const filteredTargets = targets.filter(target =>
    target.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    target.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    target.vertical.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800';
      case 'not-started': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getVerticalColor = (vertical: string) => {
    switch (vertical) {
      case 'medical': return 'bg-red-100 text-red-800';
      case 'hospitality': return 'bg-blue-100 text-blue-800';
      case 'dental': return 'bg-green-100 text-green-800';
      case 'legal': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">Tactical Outreach Plan</h1>
            <Badge variant="outline" className="text-xs">5 TARGETS IN 24 HOURS</Badge>
          </div>
          <p className="text-muted-foreground">
            Research and target identification for immediate client acquisition
          </p>
        </div>
        <div className="flex gap-3">
          <EnhancedButton 
            onClick={startTacticalResearch} 
            disabled={isResearching}
            className="flex items-center gap-2"
          >
            {isResearching ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                {researchStatus}
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 mr-2" />
                Execute Research Plan
              </>
            )}
          </EnhancedButton>
          <EnhancedButton variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Results
          </EnhancedButton>
        </div>
      </div>

      {/* Progress Bar */}
      {isResearching && (
        <EnhancedCard>
          <EnhancedCardHeader>
            <EnhancedCardTitle>Research Progress</EnhancedCardTitle>
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div className="space-y-4">
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" 
                  style={{ width: `${researchProgress}%` }}
                ></div>
              </div>
              <p className="text-sm text-muted-foreground">{researchStatus}</p>
              <p className="text-xs text-muted-foreground">Progress: {researchProgress}%</p>
            </div>
          </EnhancedCardContent>
        </EnhancedCard>
      )}

      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex space-x-8">
          <button
            className={`text-sm py-2 border-b-2 ${activeTab === 'targets' ? 'border-primary text-primary font-medium' : 'border-transparent text-muted-foreground hover:text-primary'}`}
            onClick={() => setActiveTab('targets')}
          >
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              Target List
            </div>
          </button>
          <button
            className={`text-sm py-2 border-b-2 ${activeTab === 'results' ? 'border-primary text-primary font-medium' : 'border-transparent text-muted-foreground hover:text-primary'}`}
            onClick={() => setActiveTab('results')}
          >
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Research Results
            </div>
          </button>
          <button
            className={`text-sm py-2 border-b-2 ${activeTab === 'outreach' ? 'border-primary text-primary font-medium' : 'border-transparent text-muted-foreground hover:text-primary'}`}
            onClick={() => setActiveTab('outreach')}
          >
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              Outreach Scripts
            </div>
          </button>
          <button
            className={`text-sm py-2 border-b-2 ${activeTab === 'tracking' ? 'border-primary text-primary font-medium' : 'border-transparent text-muted-foreground hover:text-primary'}`}
            onClick={() => setActiveTab('tracking')}
          >
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              Progress Tracking
            </div>
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'targets' && (
          <div className="space-y-6">
            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search targets by company, location, or vertical..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
              <EnhancedButton variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Filter
              </EnhancedButton>
            </div>

            {/* Targets List */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-medium">High-Pain Targets ({filteredTargets.length})</h3>
                <div className="text-sm text-muted-foreground">
                  {researchResults.length} of {targets.length} researched
                </div>
              </div>

              <div className="grid gap-4">
                {filteredTargets.map((target, index) => {
                  const result = researchResults.find(r => r.target.id === target.id);
                  const status = result ? 'completed' : 'not-started';
                  
                  return (
                    <EnhancedCard key={target.id} className="hover:shadow-lg transition-shadow">
                      <EnhancedCardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-3">
                              <EnhancedCardTitle className="text-lg">
                                {target.jobTitle ? `${target.jobTitle} @ ` : ''}
                                {target.name}
                              </EnhancedCardTitle>
                              <Badge className={getVerticalColor(target.vertical)}>
                                {target.vertical}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              {target.location}
                            </p>
                          </div>
                          <Badge className={getStatusColor(status)}>
                            {status === 'completed' ? (
                              <>
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Researched
                              </>
                            ) : (
                              <>
                                <Clock className="h-3 w-3 mr-1" />
                                Pending
                              </>
                            )}
                          </Badge>
                        </div>
                      </EnhancedCardHeader>
                      <EnhancedCardContent>
                        <div className="space-y-3">
                          <div>
                            <p className="text-sm text-muted-foreground">Job Description</p>
                            <p className="text-sm">{target.description}</p>
                          </div>
                          
                          {result && (
                            <div className="pt-3 border-t">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <p className="text-xs font-semibold text-muted-foreground mb-1">PAIN INDICATORS</p>
                                  <div className="flex flex-wrap gap-1">
                                    {result.tacticalInsights.highPainIndicators.slice(0, 3).map((pain, idx) => (
                                      <Badge key={idx} variant="outline" className="text-xs">
                                        {pain}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                                
                                <div>
                                  <p className="text-xs font-semibold text-muted-foreground mb-1">DECISION MAKERS</p>
                                  <div className="flex flex-wrap gap-1">
                                    {result.tacticalInsights.potentialDecisionMakers.slice(0, 3).map((dm, idx) => (
                                      <Badge key={idx} variant="outline" className="text-xs">
                                        {dm}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              </div>
                              
                              <div className="mt-3">
                                <p className="text-xs font-semibold text-muted-foreground mb-1">CONTACT NUMBERS</p>
                                <div className="flex flex-wrap gap-2">
                                  {result.tacticalInsights.contactNumbers.length > 0 ? (
                                    result.tacticalInsights.contactNumbers.map((phone, idx) => (
                                      <Badge key={idx} variant="outline" className="text-xs flex items-center gap-1">
                                        <Phone className="h-3 w-3" />
                                        {phone}
                                      </Badge>
                                    ))
                                  ) : (
                                    <span className="text-xs text-muted-foreground">No phone numbers found</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                          
                          <div className="flex justify-end pt-3">
                            <EnhancedButton 
                              size="sm" 
                              variant="outline"
                              onClick={() => {
                                // Mark as researched
                                const newTarget = { ...target, status: 'completed' };
                                setTargets(targets.map(t => t.id === target.id ? newTarget : t));
                              }}
                            >
                              <Search className="h-4 w-4 mr-2" />
                              Research Target
                            </EnhancedButton>
                          </div>
                        </div>
                      </EnhancedCardContent>
                    </EnhancedCard>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'results' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Research Results</h3>
              <EnhancedButton>
                <Download className="h-4 w-4 mr-2" />
                Export All Data
              </EnhancedButton>
            </div>

            {researchResults.length === 0 ? (
              <EnhancedCard>
                <EnhancedCardContent className="text-center py-12">
                  <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No research results yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Execute the research plan to populate results
                  </p>
                  <EnhancedButton onClick={startTacticalResearch}>
                    <Zap className="h-4 w-4 mr-2" />
                    Execute Research Plan
                  </EnhancedButton>
                </EnhancedCardContent>
              </EnhancedCard>
            ) : (
              <div className="grid gap-6">
                {researchResults.map((result, index) => (
                  <EnhancedCard key={result.target.id}>
                    <EnhancedCardHeader>
                      <div className="flex items-center justify-between">
                        <EnhancedCardTitle>
                          {result.target.jobTitle ? `${result.target.jobTitle} @ ` : ''}
                          {result.target.name}
                        </EnhancedCardTitle>
                        <Badge className={getVerticalColor(result.target.vertical)}>
                          {result.target.vertical}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {result.target.location}
                      </p>
                    </EnhancedCardHeader>
                    <EnhancedCardContent>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Business Info */}
                        <div>
                          <h4 className="font-semibold mb-3 flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            Business Information
                          </h4>
                          <div className="space-y-2 text-sm">
                            {result.businessInfo.website && (
                              <div>
                                <span className="text-muted-foreground">Website: </span>
                                <span>{result.businessInfo.website}</span>
                              </div>
                            )}
                            {result.businessInfo.phone && (
                              <div className="flex items-center gap-2">
                                <Phone className="h-4 w-4 text-muted-foreground" />
                                <span>{result.businessInfo.phone}</span>
                              </div>
                            )}
                            {result.businessInfo.address && (
                              <div>
                                <span className="text-muted-foreground">Address: </span>
                                <span>{result.businessInfo.address}</span>
                              </div>
                            )}
                            {result.businessInfo.description && (
                              <div>
                                <span className="text-muted-foreground">Description: </span>
                                <p>{result.businessInfo.description}</p>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Tactical Insights */}
                        <div>
                          <h4 className="font-semibold mb-3 flex items-center gap-2">
                            <Target className="h-4 w-4" />
                            Tactical Insights
                          </h4>
                          
                          <div className="space-y-4">
                            <div>
                              <p className="text-xs font-semibold text-muted-foreground mb-1">HIGH PAIN INDICATORS</p>
                              <div className="flex flex-wrap gap-1">
                                {result.tacticalInsights.highPainIndicators.map((pain, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs">
                                    {pain}
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            <div>
                              <p className="text-xs font-semibold text-muted-foreground mb-1">POTENTIAL DECISION MAKERS</p>
                              <div className="flex flex-wrap gap-1">
                                {result.tacticalInsights.potentialDecisionMakers.map((dm, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs">
                                    {dm}
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            <div>
                              <p className="text-xs font-semibold text-muted-foreground mb-1">SCHEDULING CHALLENGES</p>
                              <div className="flex flex-wrap gap-1">
                                {result.tacticalInsights.schedulingChallenges.map((challenge, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs">
                                    {challenge}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Market Insights */}
                        <div className="lg:col-span-2">
                          <h4 className="font-semibold mb-3 flex items-center gap-2">
                            <TrendingUp className="h-4 w-4" />
                            Market Insights
                          </h4>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <p className="text-xs font-semibold text-muted-foreground mb-1">INDUSTRY TRENDS</p>
                              <ul className="text-sm space-y-1">
                                {result.marketInsights.industryTrends.slice(0, 3).map((trend, idx) => (
                                  <li key={idx} className="flex items-start">
                                    <Star className="h-3 w-3 text-yellow-500 mt-0.5 mr-2 flex-shrink-0" />
                                    {trend}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            
                            <div>
                              <p className="text-xs font-semibold text-muted-foreground mb-1">PAIN POINTS</p>
                              <ul className="text-sm space-y-1">
                                {result.marketInsights.painPoints.slice(0, 3).map((pain, idx) => (
                                  <li key={idx} className="flex items-start">
                                    <AlertTriangle className="h-3 w-3 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                                    {pain}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            
                            <div>
                              <p className="text-xs font-semibold text-muted-foreground mb-1">OPPORTUNITIES</p>
                              <ul className="text-sm space-y-1">
                                {result.tacticalInsights.highValueOpportunities.slice(0, 3).map((opp, idx) => (
                                  <li key={idx} className="flex items-start">
                                    <Zap className="h-3 w-3 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                                    {opp}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                        <EnhancedButton variant="outline">
                          <Phone className="h-4 w-4 mr-2" />
                          Generate Call Script
                        </EnhancedButton>
                        <EnhancedButton variant="outline">
                          <Mail className="h-4 w-4 mr-2" />
                          Generate Email
                        </EnhancedButton>
                        <EnhancedButton>
                          <Bot className="h-4 w-4 mr-2" />
                          Schedule Outreach
                        </EnhancedButton>
                      </div>
                    </EnhancedCardContent>
                  </EnhancedCard>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'outreach' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Outreach Scripts & Templates</h3>
              <div className="flex gap-2">
                <EnhancedButton variant="outline">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset Scripts
                </EnhancedButton>
                <EnhancedButton>
                  <Play className="h-4 w-4 mr-2" />
                  Generate Scripts
                </EnhancedButton>
              </div>
            </div>

            {researchResults.length === 0 ? (
              <EnhancedCard>
                <EnhancedCardContent className="text-center py-12">
                  <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No research data available</h3>
                  <p className="text-muted-foreground mb-4">
                    Complete the research phase to generate personalized outreach scripts
                  </p>
                  <EnhancedButton onClick={() => setActiveTab('targets')}>
                    <Search className="h-4 w-4 mr-2" />
                    Go to Research
                  </EnhancedButton>
                </EnhancedCardContent>
              </EnhancedCard>
            ) : (
              <div className="grid gap-6">
                {researchResults.map((result, index) => (
                  <EnhancedCard key={`script-${result.target.id}`}>
                    <EnhancedCardHeader>
                      <EnhancedCardTitle>
                        Outreach Scripts for {result.target.name}
                      </EnhancedCardTitle>
                      <p className="text-sm text-muted-foreground">
                        Personalized based on research findings
                      </p>
                    </EnhancedCardHeader>
                    <EnhancedCardContent>
                      <div className="space-y-6">
                        {/* Phone Script */}
                        <div>
                          <h4 className="font-semibold mb-3 flex items-center gap-2">
                            <Phone className="h-4 w-4" />
                            Phone Outreach Script
                          </h4>
                          <div className="bg-muted p-4 rounded-lg text-sm whitespace-pre-line">
                            {`Hi, this is Michael from Forsythe Publishing. I saw you're hiring a ${result.target.jobTitle || 'receptionist'} for ${result.target.name}. I noticed from my research that ${result.target.name} might be experiencing high call volume challenges based on the nature of ${result.target.vertical} businesses in ${result.target.location.split(',')[0]}. What if you could have an AI agent answer 100% of calls, schedule appointments, and handle common questions about services and availability—24/7? Your human staff could then focus entirely on the customers right in front of them. Can I show you a 15-minute demo of how it works today?`}
                          </div>
                        </div>

                        {/* Email Template */}
                        <div>
                          <h4 className="font-semibold mb-3 flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            Email Template
                          </h4>
                          <div className="bg-muted p-4 rounded-lg text-sm">
                            <div className="mb-3">
                              <strong>Subject:</strong> AI Solution for {result.target.name}'s Front Desk Operations
                            </div>
                            <div className="whitespace-pre-line">
                              {`Hi there,

I noticed that ${result.target.name} is currently hiring for a ${result.target.jobTitle || 'receptionist'} position to manage ${result.target.description}. As someone in the ${result.target.vertical} industry, you're likely experiencing common challenges such as:

• High call volume that's difficult to manage
• Missed calls during busy periods
• Scheduling conflicts and manual appointment booking
• Customer wait times for simple inquiries

I've developed an AI receptionist solution that handles 100% of incoming calls, schedules appointments automatically, and answers common customer questions 24/7. This allows your human staff to focus on more complex customer needs while ensuring no lead is ever missed.

Would you be interested in a 15-minute demo to see how this AI agent works in action?

Best regards,
Michael Forsythe
Forsythe Publishing & Marketing Agency`}
                            </div>
                          </div>
                        </div>

                        {/* Follow-up Sequence */}
                        <div>
                          <h4 className="font-semibold mb-3 flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            Follow-up Sequence
                          </h4>
                          <div className="space-y-4">
                            <div className="border-l-4 border-blue-500 pl-4 py-1">
                              <div className="text-sm">
                                <strong>Day +1:</strong> Follow up if no response to initial contact
                              </div>
                              <div className="text-xs text-muted-foreground mt-1">
                                "Following up on my message about the AI receptionist solution for {result.target.name}. Would a quick 5-minute phone call work?"
                              </div>
                            </div>
                            <div className="border-l-4 border-yellow-500 pl-4 py-1">
                              <div className="text-sm">
                                <strong>Day +3:</strong> Second follow-up with case study
                              </div>
                              <div className="text-xs text-muted-foreground mt-1">
                                {"Hi " + result.target.name + ", I thought you might find this case study interesting - {similar business} reduced their missed calls by 95% using our AI solution. Want to see how?"}
                              </div>
                            </div>
                            <div className="border-l-4 border-green-500 pl-4 py-1">
                              <div className="text-sm">
                                <strong>Day +7:</strong> Final follow-up
                              </div>
                              <div className="text-xs text-muted-foreground mt-1">
                                {"Last follow-up regarding the 24/7 AI receptionist solution. I have some free test slots available this week if you're interested in seeing how it works for " + result.target.name + "."}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end gap-3 pt-4 border-t">
                          <EnhancedButton variant="outline">
                            <Mail className="h-4 w-4 mr-2" />
                            Copy Email Template
                          </EnhancedButton>
                          <EnhancedButton variant="outline">
                            <MessageSquare className="h-4 w-4 mr-2" />
                            Copy Phone Script
                          </EnhancedButton>
                          <EnhancedButton>
                            <Play className="h-4 w-4 mr-2" />
                            Schedule Outreach
                          </EnhancedButton>
                        </div>
                      </div>
                    </EnhancedCardContent>
                  </EnhancedCard>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'tracking' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Outreach Progress Tracking</h3>
              <EnhancedButton>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Stats
              </EnhancedButton>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <EnhancedCard>
                <EnhancedCardHeader className="pb-2">
                  <EnhancedCardTitle className="text-sm font-medium">Targets Researched</EnhancedCardTitle>
                </EnhancedCardHeader>
                <EnhancedCardContent>
                  <div className="text-2xl font-bold">{researchResults.length}</div>
                  <p className="text-xs text-muted-foreground">of {targets.length} total</p>
                </EnhancedCardContent>
              </EnhancedCard>

              <EnhancedCard>
                <EnhancedCardHeader className="pb-2">
                  <EnhancedCardTitle className="text-sm font-medium">Outreach Attempts</EnhancedCardTitle>
                </EnhancedCardHeader>
                <EnhancedCardContent>
                  <div className="text-2xl font-bold">0</div>
                  <p className="text-xs text-muted-foreground">Calls/emails sent</p>
                </EnhancedCardContent>
              </EnhancedCard>

              <EnhancedCard>
                <EnhancedCardHeader className="pb-2">
                  <EnhancedCardTitle className="text-sm font-medium">Demo Booked</EnhancedCardTitle>
                </EnhancedCardHeader>
                <EnhancedCardContent>
                  <div className="text-2xl font-bold">0</div>
                  <p className="text-xs text-muted-foreground">Goal: 1 in 24 hours</p>
                </EnhancedCardContent>
              </EnhancedCard>

              <EnhancedCard>
                <EnhancedCardHeader className="pb-2">
                  <EnhancedCardTitle className="text-sm font-medium">Success Rate</EnhancedCardTitle>
                </EnhancedCardHeader>
                <EnhancedCardContent>
                  <div className="text-2xl font-bold">0%</div>
                  <p className="text-xs text-muted-foreground">Demo booked / attempts</p>
                </EnhancedCardContent>
              </EnhancedCard>
            </div>

            {/* Tracking Table */}
            <EnhancedCard>
              <EnhancedCardHeader>
                <EnhancedCardTitle>Outreach Tracking</EnhancedCardTitle>
              </EnhancedCardHeader>
              <EnhancedCardContent>
                <div className="border rounded-lg overflow-hidden">
                  <div className="grid grid-cols-12 gap-4 px-4 py-3 border-b text-sm font-medium bg-muted/50">
                    <div className="col-span-4">Company</div>
                    <div className="col-span-1">Status</div>
                    <div className="col-span-2">Last Contact</div>
                    <div className="col-span-2">Next Action</div>
                    <div className="col-span-2">Contact</div>
                    <div className="col-span-1">Actions</div>
                  </div>
                  <div className="divide-y">
                    {targets.map((target, index) => {
                      const result = researchResults.find(r => r.target.id === target.id);
                      const status = result ? 'researched' : 'pending';
                      
                      return (
                        <div key={target.id} className="py-4 px-4 hover:bg-muted/50">
                          <div className="grid grid-cols-12 gap-4 items-center">
                            <div className="col-span-4">
                              <div className="font-medium">{target.name}</div>
                              <div className="text-sm text-muted-foreground">{target.location}</div>
                            </div>
                            <div className="col-span-1">
                              <Badge className={getStatusColor(status)}>
                                {status === 'researched' ? 'Researched' : 'Pending'}
                              </Badge>
                            </div>
                            <div className="col-span-2">
                              {result ? (
                                <span className="text-sm">{new Date(result.target.processedAt || Date.now()).toLocaleDateString()}</span>
                              ) : (
                                <span className="text-sm text-muted-foreground">-</span>
                              )}
                            </div>
                            <div className="col-span-2">
                              <span className="text-sm text-muted-foreground">Schedule outreach</span>
                            </div>
                            <div className="col-span-2">
                              {result && result.tacticalInsights.contactNumbers.length > 0 ? (
                                <span className="text-sm">{result.tacticalInsights.contactNumbers[0]}</span>
                              ) : (
                                <span className="text-sm text-muted-foreground">-</span>
                              )}
                            </div>
                            <div className="col-span-1">
                              <div className="flex gap-1">
                                <Button size="sm" variant="outline" disabled={!result}>
                                  <Phone className="h-4 w-4" />
                                </Button>
                                <Button size="sm" variant="outline" disabled={!result}>
                                  <Mail className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </EnhancedCardContent>
            </EnhancedCard>
          </div>
        )}
      </div>
    </div>
  );
};

export { TacticalOutreachPlan };