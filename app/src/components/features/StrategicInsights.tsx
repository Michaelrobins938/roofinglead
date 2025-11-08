"use client";

import { useState, useEffect } from 'react';
import { 
  Target, 
  TrendingUp, 
  MapPin, 
  Building2, 
  Users, 
  Zap, 
  Brain, 
  Lightbulb,
  ArrowRight,
  CheckCircle,
  AlertTriangle,
  Info,
  Star,
  DollarSign,
  Clock,
  BarChart3,
  PieChart,
  Globe,
  Search,
  Filter,
  RefreshCw,
  Download,
  Share2,
  Bookmark,
  Eye,
  EyeOff
} from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

interface MarketOpportunity {
  id: string;
  title: string;
  description: string;
  industry: string;
  marketSize: number;
  competition: 'low' | 'medium' | 'high';
  difficulty: 'easy' | 'medium' | 'hard';
  potential: 'high' | 'medium' | 'low';
  avgDealSize: number;
  conversionRate: number;
  timeToClose: number; // in days
  keyPainPoints: string[];
  aiSolutions: string[];
  successFactors: string[];
  examples: string[];
}

interface GeographicOpportunity {
  region: string;
  marketSize: number;
  competition: number;
  avgDealSize: number;
  growthRate: number;
  keyIndustries: string[];
  opportunities: string[];
}

interface CompanyProfile {
  size: string;
  employeeCount: string;
  characteristics: string[];
  painPoints: string[];
  budget: string;
  decisionProcess: string;
  bestApproach: string[];
  successRate: number;
}

export function StrategicInsights() {
  const [selectedTab, setSelectedTab] = useState('market-opportunities');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [isLoading, setIsLoading] = useState(false);

  const marketOpportunities: MarketOpportunity[] = [
    {
      id: '1',
      title: 'Real Estate Agencies',
      description: 'High call volume, appointment scheduling, and lead management needs',
      industry: 'Real Estate',
      marketSize: 2.1,
      competition: 'low',
      difficulty: 'easy',
      potential: 'high',
      avgDealSize: 1200,
      conversionRate: 28,
      timeToClose: 14,
      keyPainPoints: [
        'Missed calls during off-hours',
        'Manual appointment scheduling',
        'Lead qualification inefficiency',
        'Client communication gaps'
      ],
      aiSolutions: [
        '24/7 AI receptionist',
        'Automated appointment booking',
        'Lead scoring and qualification',
        'Follow-up sequence automation'
      ],
      successFactors: [
        'Focus on ROI of missed opportunities',
        'Demonstrate after-hours coverage',
        'Show lead conversion improvements',
        'Provide industry-specific scripts'
      ],
      examples: ['Keller Williams', 'RE/MAX', 'Coldwell Banker', 'Century 21']
    },
    {
      id: '2',
      title: 'Insurance Companies',
      description: 'Claims processing, customer service, and compliance monitoring',
      industry: 'Insurance',
      marketSize: 1.8,
      competition: 'medium',
      difficulty: 'medium',
      potential: 'high',
      avgDealSize: 2500,
      conversionRate: 22,
      timeToClose: 21,
      keyPainPoints: [
        'High call volume during claims season',
        'Compliance documentation',
        'Customer service bottlenecks',
        'Claims processing delays'
      ],
      aiSolutions: [
        'Claims intake automation',
        'Compliance monitoring',
        'Customer service chatbots',
        'Document processing AI'
      ],
      successFactors: [
        'Emphasize compliance benefits',
        'Show cost reduction metrics',
        'Demonstrate customer satisfaction improvements',
        'Provide regulatory compliance features'
      ],
      examples: ['State Farm', 'Allstate', 'Progressive', 'Geico']
    },
    {
      id: '3',
      title: 'Manufacturing Companies',
      description: 'Quality control, predictive maintenance, and supply chain optimization',
      industry: 'Manufacturing',
      marketSize: 3.2,
      competition: 'low',
      difficulty: 'hard',
      potential: 'high',
      avgDealSize: 5000,
      conversionRate: 18,
      timeToClose: 45,
      keyPainPoints: [
        'Quality control inefficiencies',
        'Equipment downtime',
        'Supply chain disruptions',
        'Manual inspection processes'
      ],
      aiSolutions: [
        'Predictive maintenance AI',
        'Quality control automation',
        'Supply chain optimization',
        'Process monitoring systems'
      ],
      successFactors: [
        'Focus on operational efficiency',
        'Demonstrate ROI through reduced downtime',
        'Show quality improvement metrics',
        'Provide integration capabilities'
      ],
      examples: ['General Motors', 'Boeing', 'Caterpillar', '3M']
    },
    {
      id: '4',
      title: 'Property Management',
      description: 'Tenant communication, maintenance requests, and lease management',
      industry: 'Property Management',
      marketSize: 1.5,
      competition: 'low',
      difficulty: 'easy',
      potential: 'medium',
      avgDealSize: 800,
      conversionRate: 32,
      timeToClose: 10,
      keyPainPoints: [
        'After-hours tenant calls',
        'Maintenance request management',
        'Lease renewal processes',
        'Tenant communication gaps'
      ],
      aiSolutions: [
        '24/7 tenant support',
        'Maintenance request automation',
        'Lease renewal reminders',
        'Tenant communication portals'
      ],
      successFactors: [
        'Emphasize tenant satisfaction',
        'Show operational efficiency gains',
        'Demonstrate cost savings',
        'Provide mobile-friendly solutions'
      ],
      examples: ['Greystar', 'AvalonBay', 'Equity Residential', 'Camden Property Trust']
    },
    {
      id: '5',
      title: 'Financial Services',
      description: 'Loan processing, compliance monitoring, and customer onboarding',
      industry: 'Financial Services',
      marketSize: 2.8,
      competition: 'high',
      difficulty: 'hard',
      potential: 'high',
      avgDealSize: 3500,
      conversionRate: 15,
      timeToClose: 60,
      keyPainPoints: [
        'Regulatory compliance complexity',
        'Loan processing delays',
        'Customer onboarding inefficiencies',
        'Risk assessment challenges'
      ],
      aiSolutions: [
        'Automated loan processing',
        'Compliance monitoring systems',
        'Customer onboarding automation',
        'Risk assessment AI'
      ],
      successFactors: [
        'Emphasize regulatory compliance',
        'Show processing time improvements',
        'Demonstrate risk reduction',
        'Provide audit trail capabilities'
      ],
      examples: ['JPMorgan Chase', 'Bank of America', 'Wells Fargo', 'Goldman Sachs']
    }
  ];

  const geographicOpportunities: GeographicOpportunity[] = [
    {
      region: 'Secondary Cities (50k-500k population)',
      marketSize: 4.2,
      competition: 25,
      avgDealSize: 1200,
      growthRate: 15,
      keyIndustries: ['Manufacturing', 'Healthcare', 'Real Estate', 'Retail'],
      opportunities: [
        'Less competition from enterprise solutions',
        'Higher conversion rates due to personal touch',
        'Lower cost of customer acquisition',
        'Stronger local business relationships'
      ]
    },
    {
      region: 'Rural Areas (<50k population)',
      marketSize: 2.8,
      competition: 15,
      avgDealSize: 800,
      growthRate: 22,
      keyIndustries: ['Agriculture', 'Manufacturing', 'Healthcare', 'Retail'],
      opportunities: [
        'Limited local tech support options',
        'High value for remote solutions',
        'Less price sensitivity',
        'Strong word-of-mouth marketing potential'
      ]
    },
    {
      region: 'Industrial Zones',
      marketSize: 3.5,
      competition: 30,
      avgDealSize: 2800,
      growthRate: 12,
      keyIndustries: ['Manufacturing', 'Logistics', 'Construction', 'Energy'],
      opportunities: [
        'Concentrated business communities',
        'High automation potential',
        'Scalable solutions across multiple companies',
        'Strong ROI focus'
      ]
    },
    {
      region: 'Business Parks',
      marketSize: 2.1,
      competition: 35,
      avgDealSize: 1500,
      growthRate: 18,
      keyIndustries: ['Technology', 'Professional Services', 'Healthcare', 'Finance'],
      opportunities: [
        'Multiple businesses in one location',
        'Shared infrastructure needs',
        'Cross-selling opportunities',
        'Professional networking benefits'
      ]
    }
  ];

  const companyProfiles: CompanyProfile[] = [
    {
      size: 'Small Business',
      employeeCount: '1-20 employees',
      characteristics: [
        'Owner-operated',
        'Limited IT resources',
        'Cost-conscious',
        'Quick decision making'
      ],
      painPoints: [
        'Time management challenges',
        'Limited staff for admin tasks',
        'Need for cost-effective solutions',
        'Competition with larger companies'
      ],
      budget: '$500-2000/month',
      decisionProcess: 'Owner decides quickly (1-2 weeks)',
      bestApproach: [
        'Focus on time savings',
        'Emphasize cost-effectiveness',
        'Provide simple solutions',
        'Offer flexible pricing'
      ],
      successRate: 35
    },
    {
      size: 'Mid-Market',
      employeeCount: '21-200 employees',
      characteristics: [
        'Departmental structure',
        'Some IT resources',
        'Growth-focused',
        'Process-oriented'
      ],
      painPoints: [
        'Scaling challenges',
        'Process inefficiencies',
        'Department coordination',
        'Technology integration needs'
      ],
      budget: '$2000-10000/month',
      decisionProcess: 'Committee decision (2-4 weeks)',
      bestApproach: [
        'Focus on scalability',
        'Emphasize process improvement',
        'Provide integration capabilities',
        'Show ROI metrics'
      ],
      successRate: 28
    },
    {
      size: 'Enterprise',
      employeeCount: '200+ employees',
      characteristics: [
        'Complex organizational structure',
        'Dedicated IT teams',
        'Compliance requirements',
        'Long sales cycles'
      ],
      painPoints: [
        'Complex processes',
        'Compliance challenges',
        'Integration complexity',
        'Change management'
      ],
      budget: '$10000+/month',
      decisionProcess: 'Multi-level approval (2-6 months)',
      bestApproach: [
        'Focus on compliance',
        'Emphasize enterprise features',
        'Provide extensive support',
        'Show long-term value'
      ],
      successRate: 18
    }
  ];

  const getCompetitionColor = (competition: string) => {
    switch (competition) {
      case 'low': return 'text-green-500 bg-green-100';
      case 'medium': return 'text-yellow-500 bg-yellow-100';
      case 'high': return 'text-red-500 bg-red-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-500 bg-green-100';
      case 'medium': return 'text-yellow-500 bg-yellow-100';
      case 'hard': return 'text-red-500 bg-red-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  const getPotentialColor = (potential: string) => {
    switch (potential) {
      case 'high': return 'text-green-500 bg-green-100';
      case 'medium': return 'text-yellow-500 bg-yellow-100';
      case 'low': return 'text-red-500 bg-red-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  const filteredOpportunities = marketOpportunities.filter(opportunity => {
    const matchesSearch = opportunity.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         opportunity.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesIndustry = selectedIndustry === 'all' || opportunity.industry === selectedIndustry;
    const matchesDifficulty = selectedDifficulty === 'all' || opportunity.difficulty === selectedDifficulty;
    
    return matchesSearch && matchesIndustry && matchesDifficulty;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="luxury-card">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="flex items-center text-xl font-semibold heading-luxury mb-2">
                <Target className="h-6 w-6 mr-2 text-gold" />
                Strategic Market Insights
              </h2>
              <p className="text-muted-foreground font-elegant">
                Discover high-potential opportunities and blindspots for AI automation sales
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button className="btn-elegant text-sm px-3 py-1">
                <Download className="h-4 w-4 mr-2" />
                Export
              </button>
              <button className="btn-luxury text-sm px-3 py-1">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="luxury-card">
        <div className="p-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search opportunities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 bg-surface border-gold/20 focus:border-gold/40"
              />
            </div>
            
            <Select value={selectedIndustry} onValueChange={setSelectedIndustry}>
              <SelectTrigger className="w-48 bg-surface border-gold/20 focus:border-gold/40">
                <SelectValue placeholder="Industry" />
              </SelectTrigger>
              <SelectContent className="bg-surface border-gold/20">
                <SelectItem value="all">All Industries</SelectItem>
                <SelectItem value="Real Estate">Real Estate</SelectItem>
                <SelectItem value="Insurance">Insurance</SelectItem>
                <SelectItem value="Manufacturing">Manufacturing</SelectItem>
                <SelectItem value="Property Management">Property Management</SelectItem>
                <SelectItem value="Financial Services">Financial Services</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
              <SelectTrigger className="w-48 bg-surface border-gold/20 focus:border-gold/40">
                <SelectValue placeholder="Difficulty" />
              </SelectTrigger>
              <SelectContent className="bg-surface border-gold/20">
                <SelectItem value="all">All Difficulty Levels</SelectItem>
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-surface border-gold/20">
          <TabsTrigger 
            value="market-opportunities" 
            className="data-[state=active]:bg-gold/20 data-[state=active]:text-gold font-elegant"
          >
            <Target className="h-4 w-4 mr-2" />
            Market Opportunities
          </TabsTrigger>
          <TabsTrigger 
            value="geographic" 
            className="data-[state=active]:bg-gold/20 data-[state=active]:text-gold font-elegant"
          >
            <MapPin className="h-4 w-4 mr-2" />
            Geographic
          </TabsTrigger>
          <TabsTrigger 
            value="company-profiles" 
            className="data-[state=active]:bg-gold/20 data-[state=active]:text-gold font-elegant"
          >
            <Building2 className="h-4 w-4 mr-2" />
            Company Profiles
          </TabsTrigger>
          <TabsTrigger 
            value="insights" 
            className="data-[state=active]:bg-gold/20 data-[state=active]:text-gold font-elegant"
          >
            <Brain className="h-4 w-4 mr-2" />
            AI Insights
          </TabsTrigger>
        </TabsList>

        <TabsContent value="market-opportunities" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {filteredOpportunities.map((opportunity) => (
              <div key={opportunity.id} className="luxury-card hover:shadow-lg transition-all duration-300">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-text text-lg mb-2">{opportunity.title}</h3>
                      <p className="text-muted-foreground text-sm mb-3">{opportunity.description}</p>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{opportunity.industry}</Badge>
                        <Badge className={getCompetitionColor(opportunity.competition)}>
                          {opportunity.competition} competition
                        </Badge>
                        <Badge className={getDifficultyColor(opportunity.difficulty)}>
                          {opportunity.difficulty} difficulty
                        </Badge>
                        <Badge className={getPotentialColor(opportunity.potential)}>
                          {opportunity.potential} potential
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Market Size</p>
                      <p className="text-lg font-semibold text-gold">${opportunity.marketSize}B</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Avg Deal Size</p>
                      <p className="text-lg font-semibold text-green-500">${opportunity.avgDealSize}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Conversion Rate</p>
                      <p className="text-lg font-semibold text-blue-500">{opportunity.conversionRate}%</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Time to Close</p>
                      <p className="text-lg font-semibold text-purple-500">{opportunity.timeToClose} days</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium text-text mb-2">Key Pain Points:</h4>
                      <div className="flex flex-wrap gap-1">
                        {opportunity.keyPainPoints.map((pain, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {pain}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-text mb-2">AI Solutions:</h4>
                      <div className="flex flex-wrap gap-1">
                        {opportunity.aiSolutions.map((solution, index) => (
                          <Badge key={index} className="text-xs bg-gold/20 text-gold">
                            {solution}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="geographic" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {geographicOpportunities.map((geo, index) => (
              <div key={index} className="luxury-card">
                <div className="p-6">
                  <h3 className="font-semibold text-text text-lg mb-4">{geo.region}</h3>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Market Size</p>
                      <p className="text-lg font-semibold text-gold">${geo.marketSize}B</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Competition Level</p>
                      <p className="text-lg font-semibold text-blue-500">{geo.competition}%</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Avg Deal Size</p>
                      <p className="text-lg font-semibold text-green-500">${geo.avgDealSize}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Growth Rate</p>
                      <p className="text-lg font-semibold text-purple-500">{geo.growthRate}%</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium text-text mb-2">Key Industries:</h4>
                      <div className="flex flex-wrap gap-1">
                        {geo.keyIndustries.map((industry, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {industry}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-text mb-2">Opportunities:</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {geo.opportunities.map((opportunity, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                            {opportunity}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="company-profiles" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {companyProfiles.map((profile, index) => (
              <div key={index} className="luxury-card">
                <div className="p-6">
                  <h3 className="font-semibold text-text text-lg mb-2">{profile.size}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{profile.employeeCount}</p>
                  
                  <div className="mb-4">
                    <p className="text-sm font-medium text-text mb-2">Success Rate: {profile.successRate}%</p>
                    <Progress value={profile.successRate} className="h-2" />
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium text-text mb-2">Characteristics:</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {profile.characteristics.map((char, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                            {char}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-medium text-text mb-2">Pain Points:</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {profile.painPoints.map((pain, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <AlertTriangle className="h-3 w-3 text-yellow-500 mt-0.5 flex-shrink-0" />
                            {pain}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-medium text-text mb-2">Best Approach:</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {profile.bestApproach.map((approach, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Lightbulb className="h-3 w-3 text-gold mt-0.5 flex-shrink-0" />
                            {approach}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-gold/20">
                      <p className="text-sm text-muted-foreground">
                        <strong>Budget:</strong> {profile.budget}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        <strong>Decision Process:</strong> {profile.decisionProcess}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="luxury-card">
            <div className="p-6">
              <h3 className="font-semibold text-text text-lg mb-4">AI-Powered Market Insights</h3>
              <div className="grid gap-6 lg:grid-cols-2">
                <div>
                  <h4 className="font-medium text-text mb-3">Top Opportunities by ROI:</h4>
                  <div className="space-y-3">
                    {[
                      { industry: 'Property Management', roi: 340, effort: 'Low' },
                      { industry: 'Real Estate', roi: 280, effort: 'Low' },
                      { industry: 'Insurance', roi: 220, effort: 'Medium' },
                      { industry: 'Manufacturing', roi: 180, effort: 'High' },
                      { industry: 'Financial Services', roi: 150, effort: 'High' }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-surface/50 rounded-lg">
                        <span className="font-medium text-text">{item.industry}</span>
                        <div className="flex items-center gap-3">
                          <Badge className={item.effort === 'Low' ? 'bg-green-100 text-green-600' : 
                                           item.effort === 'Medium' ? 'bg-yellow-100 text-yellow-600' : 
                                           'bg-red-100 text-red-600'}>
                            {item.effort}
                          </Badge>
                          <span className="font-semibold text-gold">{item.roi}% ROI</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-text mb-3">Market Trends:</h4>
                  <div className="space-y-3">
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="h-4 w-4 text-green-600" />
                        <span className="font-medium text-green-800">Growing Demand</span>
                      </div>
                      <p className="text-sm text-green-700">
                        AI automation adoption increased 45% in Q4 2024, with small businesses leading growth.
                      </p>
                    </div>
                    
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Target className="h-4 w-4 text-blue-600" />
                        <span className="font-medium text-blue-800">New Opportunities</span>
                      </div>
                      <p className="text-sm text-blue-700">
                        Real estate and property management sectors show highest untapped potential.
                      </p>
                    </div>
                    
                    <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Zap className="h-4 w-4 text-purple-600" />
                        <span className="font-medium text-purple-800">Quick Wins</span>
                      </div>
                      <p className="text-sm text-purple-700">
                        Companies with 20-50 employees have highest conversion rates and fastest implementation.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

