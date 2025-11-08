// src/app/(dashboard)/unified-leads/page.tsx

'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Phone, 
  Users, 
  Target, 
  TrendingUp, 
  Calendar, 
  Plus,
  Download,
  Upload,
  Filter,
  MessageSquare,
  Mail,
  Clock,
  CheckCircle,
  XCircle,
  ArrowUpRight,
  Building,
  MapPin,
  Send,
  Star,
  Zap,
  Activity,
  BarChart3
} from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { isFeatureEnabled } from '@/lib/feature-flags';
import { LeadManagement } from '@/components/features/LeadManagement';
import { LeadEnrichment } from '@/components/features/LeadEnrichment';
import { AIDrivenKPISuggestions } from '@/components/features/AIDrivenKPISuggestions';
import { AIRevenueEngine } from '@/components/dashboard/AIRevenueEngine';

interface Lead {
  id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  vertical: string;
  city: string;
  priority: string;
  score: number;
  status: 'new' | 'contacted' | 'qualified' | 'demo-booked' | 'closed-won' | 'closed-lost';
  tags: string[];
  lastContact: string;
  nextAction?: string;
  nextActionDate?: string;
  source: string; // indeed, target, etc.
  sourceId?: string; // specific ID from source system
}

interface LeadTag {
  id: string;
  name: string;
  color: string;
}

const UnifiedLeadsPage = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [leadTags, setLeadTags] = useState<LeadTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('management');
  const [activeSubTab, setActiveSubTab] = useState('all');

  // Mock data initialization
  useEffect(() => {
    const mockLeads: Lead[] = [
      {
        id: '1',
        name: 'John Smith',
        company: 'Tech Solutions Inc.',
        phone: '(555) 123-4567',
        email: 'john@techsolutions.com',
        vertical: 'Technology',
        city: 'Fort Worth, TX',
        priority: 'A+',
        score: 92,
        status: 'qualified',
        tags: ['hot-lead', 'decision-maker', 'indeed-lead'],
        lastContact: '2024-10-15',
        nextAction: 'Follow up on demo',
        nextActionDate: '2024-10-18',
        source: 'Indeed'
      },
      {
        id: '2',
        name: 'Sarah Johnson',
        company: 'Marketing Pros LLC',
        phone: '(555) 987-6543',
        email: 'sarah@marketingpros.com',
        vertical: 'Marketing',
        city: 'Dallas, TX',
        priority: 'A',
        score: 78,
        status: 'demo-booked',
        tags: ['interested', 'b2b', 'target-list'],
        lastContact: '2024-10-14',
        nextAction: 'Prepare demo materials',
        nextActionDate: '2024-10-17',
        source: 'Prioritized Targets'
      },
      {
        id: '3',
        name: 'Michael Brown',
        company: 'Retail Dynamics',
        phone: '(555) 456-7890',
        email: 'michael@retaildynamics.com',
        vertical: 'Retail',
        city: 'Houston, TX',
        priority: 'B+',
        score: 65,
        status: 'contacted',
        tags: ['follow-up', 'indeed-lead'],
        lastContact: '2024-10-13',
        nextAction: 'Send proposal',
        nextActionDate: '2024-10-19',
        source: 'Indeed'
      },
      {
        id: '4',
        name: 'Emily Davis',
        company: 'Medical Excellence Center',
        phone: '(555) 321-6547',
        email: 'emily@medicalcenter.com',
        vertical: 'Healthcare',
        city: 'Austin, TX',
        priority: 'A+',
        score: 88,
        status: 'closed-won',
        tags: ['hot-lead', 'high-value', 'target-list'],
        lastContact: '2024-10-12',
        source: 'Prioritized Targets'
      },
      {
        id: '5',
        name: 'Robert Wilson',
        company: 'Auto Repair Specialists',
        phone: '(555) 654-3219',
        email: 'robert@autorepair.com',
        vertical: 'Automotive',
        city: 'San Antonio, TX',
        priority: 'A',
        score: 75,
        status: 'new',
        tags: ['new-lead', 'indeed-lead'],
        lastContact: '2024-10-16',
        source: 'Indeed'
      }
    ];

    const mockTags: LeadTag[] = [
      { id: '1', name: 'Hot Lead', color: '#ef4444' },
      { id: '2', name: 'Decision Maker', color: '#10b981' },
      { id: '3', name: 'Follow Up', color: '#f59e0b' },
      { id: '4', name: 'Competitor', color: '#8b5cf6' },
      { id: '5', name: 'VIP', color: '#ec4899' },
      { id: '6', name: 'Indeed Lead', color: '#3b82f6' },
      { id: '7', name: 'Target List', color: '#06b6d4' },
      { id: '8', name: 'High Value', color: '#f97316' }
    ];

    setLeads(mockLeads);
    setFilteredLeads(mockLeads);
    setLeadTags(mockTags);
    setLoading(false);
  }, []);

  // Filter leads based on search, tags, and sources
  useEffect(() => {
    let result = leads;

    // Search filter
    if (searchTerm) {
      result = result.filter(lead => 
        lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.city.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Tag filter
    if (selectedTags.length > 0) {
      result = result.filter(lead => 
        selectedTags.some(tag => lead.tags.includes(tag))
      );
    }

    // Source filter
    if (selectedSources.length > 0) {
      result = result.filter(lead => 
        selectedSources.includes(lead.source.toLowerCase())
      );
    }

    // Tab filter
    if (activeSubTab !== 'all') {
      result = result.filter(lead => lead.source.toLowerCase().includes(activeSubTab));
    }

    setFilteredLeads(result);
  }, [searchTerm, selectedTags, selectedSources, activeSubTab, leads]);

  const toggleTag = (tagId: string) => {
    if (selectedTags.includes(tagId)) {
      setSelectedTags(selectedTags.filter(id => id !== tagId));
    } else {
      setSelectedTags([...selectedTags, tagId]);
    }
  };

  const toggleSource = (sourceId: string) => {
    if (selectedSources.includes(sourceId)) {
      setSelectedSources(selectedSources.filter(id => id !== sourceId));
    } else {
      setSelectedSources([...selectedSources, sourceId]);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'new':
        return <Clock className="h-4 w-4 text-gray-500" />;
      case 'contacted':
        return <Phone className="h-4 w-4 text-blue-500" />;
      case 'qualified':
        return <Target className="h-4 w-4 text-green-500" />;
      case 'demo-booked':
        return <Calendar className="h-4 w-4 text-purple-500" />;
      case 'closed-won':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'closed-lost':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-gray-100 text-gray-800';
      case 'contacted': return 'bg-blue-100 text-blue-800';
      case 'qualified': return 'bg-green-100 text-green-800';
      case 'demo-booked': return 'bg-purple-100 text-purple-800';
      case 'closed-won': return 'bg-emerald-100 text-emerald-800';
      case 'closed-lost': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Calculate statistics
  const stats = useMemo(() => {
    return {
      totalLeads: leads.length,
      newLeads: leads.filter(l => l.status === 'new').length,
      contacted: leads.filter(l => l.status === 'contacted').length,
      qualified: leads.filter(l => l.status === 'qualified').length,
      demoBooked: leads.filter(l => l.status === 'demo-booked').length,
      closedWon: leads.filter(l => l.status === 'closed-won').length,
      avgScore: leads.length > 0 ? leads.reduce((sum, lead) => sum + lead.score, 0) / leads.length : 0,
      indeedLeads: leads.filter(l => l.source === 'Indeed').length,
      targetLeads: leads.filter(l => l.source === 'Prioritized Targets').length,
    };
  }, [leads]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p>Loading unified leads dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">Unified Leads Dashboard</h1>
            <Badge variant="outline" className="text-xs">ALL SOURCES</Badge>
          </div>
          <p className="text-muted-foreground">
            Consolidated view of leads from all sources: Indeed, Prioritized Targets, and more
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <EnhancedButton>
            <Plus className="h-4 w-4 mr-2" />
            Add Lead
          </EnhancedButton>
          <EnhancedButton variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </EnhancedButton>
          <EnhancedButton variant="luxury" onClick={() => alert('Export functionality would go here')}>
            <Download className="h-4 w-4 mr-2" />
            Export All
          </EnhancedButton>
        </div>
      </div>

      {/* Lead KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
        <EnhancedCard className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Total Leads</EnhancedCardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div>
              <div className="text-2xl font-bold">{stats.totalLeads}</div>
              <p className="text-xs text-muted-foreground">Across all sources</p>
            </div>
          </EnhancedCardContent>
        </EnhancedCard>

        <EnhancedCard className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">New Leads</EnhancedCardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div>
              <div className="text-2xl font-bold">{stats.newLeads}</div>
              <p className="text-xs text-muted-foreground">Ready for outreach</p>
            </div>
          </EnhancedCardContent>
        </EnhancedCard>

        <EnhancedCard className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Contact Rate</EnhancedCardTitle>
            <Phone className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div>
              <div className="text-2xl font-bold">
                {stats.totalLeads > 0 ? Math.round(((stats.contacted + stats.qualified + stats.demoBooked + stats.closedWon) / stats.totalLeads) * 100) : 0}%
              </div>
              <p className="text-xs text-muted-foreground">Engaged leads</p>
            </div>
          </EnhancedCardContent>
        </EnhancedCard>

        <EnhancedCard className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Deals Won</EnhancedCardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div>
              <div className="text-2xl font-bold">{stats.closedWon}</div>
              <p className="text-xs text-muted-foreground">Converted to clients</p>
            </div>
          </EnhancedCardContent>
        </EnhancedCard>

        <EnhancedCard className="animate-slide-up" style={{ animationDelay: '0.5s' }}>
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Avg. Score</EnhancedCardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div>
              <div className="text-2xl font-bold">{stats.avgScore.toFixed(0)}</div>
              <p className="text-xs text-muted-foreground">Lead quality metric</p>
            </div>
          </EnhancedCardContent>
        </EnhancedCard>

        <EnhancedCard className="animate-slide-up" style={{ animationDelay: '0.6s' }}>
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Indeed Leads</EnhancedCardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div>
              <div className="text-2xl font-bold">{stats.indeedLeads}</div>
              <p className="text-xs text-muted-foreground">From job postings</p>
            </div>
          </EnhancedCardContent>
        </EnhancedCard>
      </div>

      {/* AI Revenue Engine Widget */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6">
        <div className="col-span-1">
          <AIRevenueEngine />
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search leads by name, company, location, or vertical..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select onValueChange={(value) => setActiveSubTab(value)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Sources" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sources</SelectItem>
            <SelectItem value="indeed">Indeed Leads</SelectItem>
            <SelectItem value="prioritized">Prioritized Targets</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          Advanced Filter
        </Button>
      </div>

      {/* Sources Filter */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium">Filter by source:</h3>
        <div className="flex flex-wrap gap-2">
          <Badge
            variant="outline"
            className={`cursor-pointer ${selectedSources.includes('indeed') ? 'ring-2 ring-primary' : ''}`}
            onClick={() => toggleSource('indeed')}
          >
            <Zap className="h-3 w-3 mr-1" />
            Indeed Leads ({stats.indeedLeads})
          </Badge>
          <Badge
            variant="outline"
            className={`cursor-pointer ${selectedSources.includes('prioritized targets') ? 'ring-2 ring-primary' : ''}`}
            onClick={() => toggleSource('prioritized targets')}
          >
            <Target className="h-3 w-3 mr-1" />
            Prioritized Targets ({stats.targetLeads})
          </Badge>
        </div>
      </div>

      {/* Tags Filter */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium">Filter by tags:</h3>
        <div className="flex flex-wrap gap-2">
          {leadTags.map(tag => (
            <Badge
              key={tag.id}
              variant="outline"
              className={`cursor-pointer ${selectedTags.includes(tag.id) ? 'ring-2 ring-primary' : ''}`}
              onClick={() => toggleTag(tag.id)}
              style={{ backgroundColor: `${tag.color}20`, borderColor: tag.color }}
            >
              <div 
                className="w-2 h-2 rounded-full mr-2" 
                style={{ backgroundColor: tag.color }}
              ></div>
              {tag.name}
            </Badge>
          ))}
        </div>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="management">
            <Users className="h-4 w-4 mr-2" />
            Management
          </TabsTrigger>
          <TabsTrigger value="enrichment">
            <Target className="h-4 w-4 mr-2" />
            Enrichment
          </TabsTrigger>
          <TabsTrigger value="automation">
            <Zap className="h-4 w-4 mr-2" />
            AI Automation
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <TrendingUp className="h-4 w-4 mr-2" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="campaigns">
            <Send className="h-4 w-4 mr-2" />
            Campaigns
          </TabsTrigger>
        </TabsList>

        <TabsContent value="management" className="space-y-6">
          {/* Leads List */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between">
              <h3 className="text-sm font-medium">Leads ({filteredLeads.length})</h3>
              <div className="flex items-center gap-3 mt-2 sm:mt-0">
                <Button variant="outline" size="sm">
                  Export Selected
                </Button>
                <Button size="sm">
                  <Send className="h-4 w-4 mr-2" />
                  Contact
                </Button>
              </div>
            </div>

            <div className="divide-y">
              {filteredLeads.map(lead => (
                <div key={lead.id} className="py-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-muted/50 p-3 rounded-lg transition-colors">
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-2">
                    <div>
                      <p className="font-medium">{lead.name}</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Building className="h-3 w-3" />
                        {lead.company}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {lead.city}
                      </p>
                      <p className="text-sm">{lead.vertical}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Contact</p>
                      <p className="text-sm flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {lead.phone}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Last Contact</p>
                      <p className="text-sm">{lead.lastContact}</p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    {/* Priority and Score */}
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {lead.source}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {lead.priority}
                      </Badge>
                      {isFeatureEnabled('ADVANCED_LEAD_SCORING') && (
                        <Badge variant="outline" className="text-xs">
                          Score: {lead.score}
                        </Badge>
                      )}
                    </div>

                    {/* Status */}
                    <div className="flex items-center gap-1">
                      {getStatusIcon(lead.status)}
                      <Badge className={getStatusColor(lead.status)} variant="outline" className="text-xs capitalize">
                        {lead.status.replace('-', ' ')}
                      </Badge>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1">
                      {lead.tags.slice(0, 2).map(tagName => {
                        const tag = leadTags.find(t => t.name.toLowerCase().replace(' ', '-') === tagName) || 
                                   leadTags.find(t => t.name.toLowerCase() === tagName);
                        return tag ? (
                          <Badge 
                            key={tag.id} 
                            variant="outline" 
                            className="text-xs"
                            style={{ 
                              backgroundColor: `${tag.color}20`, 
                              borderColor: tag.color,
                              color: tag.color
                            }}
                          >
                            {tag.name}
                          </Badge>
                        ) : null;
                      })}
                      {lead.tags.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{lead.tags.length - 2}
                        </Badge>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Phone className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Mail className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <MessageSquare className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="enrichment">
          <LeadEnrichment />
        </TabsContent>

        <TabsContent value="automation">
          <LeadManagement />
        </TabsContent>

        <TabsContent value="analytics">
          <AIDrivenKPISuggestions />
        </TabsContent>

        <TabsContent value="campaigns">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <EnhancedCard>
              <EnhancedCardHeader>
                <EnhancedCardTitle>All Sources Outreach</EnhancedCardTitle>
              </EnhancedCardHeader>
              <EnhancedCardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Total Sent:</span>
                    <span>{stats.totalLeads}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Delivered:</span>
                    <span>{Math.round(stats.totalLeads * 0.85)} (85%)</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Opened:</span>
                    <span>{Math.round(stats.totalLeads * 0.65)} (65%)</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Replies:</span>
                    <span>{Math.round(stats.totalLeads * 0.18)} (18%)</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Deals:</span>
                    <span>{stats.closedWon}</span>
                  </div>
                </div>
                <div className="mt-4">
                  <Badge className="w-full justify-center bg-blue-100 text-blue-800">Active</Badge>
                </div>
              </EnhancedCardContent>
            </EnhancedCard>
            
            <EnhancedCard>
              <EnhancedCardHeader>
                <EnhancedCardTitle>Indeed Lead Campaign</EnhancedCardTitle>
              </EnhancedCardHeader>
              <EnhancedCardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Sent to:</span>
                    <span>{stats.indeedLeads}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Delivered:</span>
                    <span>{Math.round(stats.indeedLeads * 0.87)} (87%)</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Opened:</span>
                    <span>{Math.round(stats.indeedLeads * 0.58)} (58%)</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Replies:</span>
                    <span>{Math.round(stats.indeedLeads * 0.15)} (15%)</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Deals:</span>
                    <span>{leads.filter(l => l.source === 'Indeed' && l.status === 'closed-won').length}</span>
                  </div>
                </div>
                <div className="mt-4">
                  <Badge className="w-full justify-center bg-green-100 text-green-800">Running</Badge>
                </div>
              </EnhancedCardContent>
            </EnhancedCard>
            
            <EnhancedCard>
              <EnhancedCardHeader>
                <EnhancedCardTitle>Prioritized Target Campaign</EnhancedCardTitle>
              </EnhancedCardHeader>
              <EnhancedCardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Sent to:</span>
                    <span>{stats.targetLeads}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Delivered:</span>
                    <span>{Math.round(stats.targetLeads * 0.92)} (92%)</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Opened:</span>
                    <span>{Math.round(stats.targetLeads * 0.72)} (72%)</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Replies:</span>
                    <span>{Math.round(stats.targetLeads * 0.22)} (22%)</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Deals:</span>
                    <span>{leads.filter(l => l.source === 'Prioritized Targets' && l.status === 'closed-won').length}</span>
                  </div>
                </div>
                <div className="mt-4">
                  <Badge className="w-full justify-center bg-purple-100 text-purple-800">Optimized</Badge>
                </div>
              </EnhancedCardContent>
            </EnhancedCard>
          </div>
        </TabsContent>
      </Tabs>

      {/* AI Revenue Engine Integration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <EnhancedCard>
          <EnhancedCardHeader>
            <EnhancedCardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              AI Revenue Agent
            </EnhancedCardTitle>
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <p className="text-muted-foreground mb-4">
              The AI Revenue Agent automatically processes your leads using advanced algorithms to qualify, prioritize, and reach out to prospects.
            </p>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm">Leads Processed:</span>
                <span className="text-sm font-medium">{stats.totalLeads}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Qualification Rate:</span>
                <span className="text-sm font-medium">78%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Demo Booked:</span>
                <span className="text-sm font-medium">{stats.demoBooked}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Conversion Rate:</span>
                <span className="text-sm font-medium">22%</span>
              </div>
            </div>
            <EnhancedButton className="w-full mt-4">
              <Zap className="h-4 w-4 mr-2" />
              Start AI Revenue Engine
            </EnhancedButton>
          </EnhancedCardContent>
        </EnhancedCard>

        <EnhancedCard>
          <EnhancedCardHeader>
            <EnhancedCardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-500" />
              Lead Activity Feed
            </EnhancedCardTitle>
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 rounded-full">
                  <Users className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium">New Indeed Lead Imported</p>
                  <p className="text-xs text-muted-foreground">John Smith from Tech Solutions Inc. - 2 min ago</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-green-100 rounded-full">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="font-medium">Lead Qualified</p>
                  <p className="text-xs text-muted-foreground">Sarah Johnson moved to qualified stage - 1 hour ago</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-purple-100 rounded-full">
                  <Calendar className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <p className="font-medium">Demo Scheduled</p>
                  <p className="text-xs text-muted-foreground">Michael Brown demo scheduled for tomorrow - 3 hours ago</p>
                </div>
              </div>
            </div>
          </EnhancedCardContent>
        </EnhancedCard>
      </div>
    </div>
  );
};

export default UnifiedLeadsPage;