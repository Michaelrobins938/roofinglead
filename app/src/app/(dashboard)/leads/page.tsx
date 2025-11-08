'use client';

import { useState, useEffect } from 'react';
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
  ArrowUpRight
} from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { isFeatureEnabled } from '@/lib/feature-flags';
import { LeadManagement } from '@/components/features/LeadManagement';
import { LeadEnrichment } from '@/components/features/LeadEnrichment';
import { AIDrivenKPISuggestions } from '@/components/features/AIDrivenKPISuggestions';

interface Lead {
  id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  vertical: string;
  priority: string;
  score: number;
  status: 'new' | 'contacted' | 'qualified' | 'demo-booked' | 'closed-won' | 'closed-lost';
  tags: string[];
  lastContact: string;
  nextAction?: string;
  nextActionDate?: string;
}

interface LeadTag {
  id: string;
  name: string;
  color: string;
}

const LeadsPage = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [leadTags, setLeadTags] = useState<LeadTag[]>([]);
  const [activeTab, setActiveTab] = useState('management');
  const [loading, setLoading] = useState(true);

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
        priority: 'A+',
        score: 92,
        status: 'qualified',
        tags: ['hot-lead', 'decision-maker'],
        lastContact: '2024-10-15',
        nextAction: 'Follow up on demo',
        nextActionDate: '2024-10-18'
      },
      {
        id: '2',
        name: 'Sarah Johnson',
        company: 'Marketing Pros LLC',
        phone: '(555) 987-6543',
        email: 'sarah@marketingpros.com',
        vertical: 'Marketing',
        priority: 'A',
        score: 78,
        status: 'demo-booked',
        tags: ['interested', 'b2b'],
        lastContact: '2024-10-14',
        nextAction: 'Prepare demo materials',
        nextActionDate: '2024-10-17'
      },
      {
        id: '3',
        name: 'Michael Brown',
        company: 'Retail Dynamics',
        phone: '(555) 456-7890',
        email: 'michael@retaildynamics.com',
        vertical: 'Retail',
        priority: 'B+',
        score: 65,
        status: 'contacted',
        tags: ['follow-up'],
        lastContact: '2024-10-13',
        nextAction: 'Send proposal',
        nextActionDate: '2024-10-19'
      }
    ];

    const mockTags: LeadTag[] = [
      { id: '1', name: 'Hot Lead', color: '#ef4444' },
      { id: '2', name: 'Decision Maker', color: '#10b981' },
      { id: '3', name: 'Follow Up', color: '#f59e0b' },
      { id: '4', name: 'Competitor', color: '#8b5cf6' },
      { id: '5', name: 'VIP', color: '#ec4899' }
    ];

    setLeads(mockLeads);
    setFilteredLeads(mockLeads);
    setLeadTags(mockTags);
    setLoading(false);
  }, []);

  // Filter leads based on search and tags
  useEffect(() => {
    let result = leads;

    // Search filter
    if (searchTerm) {
      result = result.filter(lead => 
        lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Tag filter
    if (selectedTags.length > 0) {
      result = result.filter(lead => 
        selectedTags.some(tag => lead.tags.includes(tag))
      );
    }

    setFilteredLeads(result);
  }, [searchTerm, selectedTags, leads]);

  const toggleTag = (tagId: string) => {
    if (selectedTags.includes(tagId)) {
      setSelectedTags(selectedTags.filter(id => id !== tagId));
    } else {
      setSelectedTags([...selectedTags, tagId]);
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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">Lead Generation</h1>
            <p className="text-lg text-muted-foreground mt-1">Generate, track, convert leads</p>
          </div>
          <p className="text-muted-foreground">
            Advanced lead management and generation tools to maximize your pipeline.
          </p>
        </div>
        <div className="flex gap-3">
          <EnhancedButton>
            <Plus className="h-4 w-4 mr-2" />
            Add Lead
          </EnhancedButton>
          <EnhancedButton>
            <Download className="h-4 w-4 mr-2" />
            Export
          </EnhancedButton>
          <EnhancedButton variant="luxury">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </EnhancedButton>
        </div>
      </div>

      {/* Lead KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <EnhancedCard className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Total Leads</EnhancedCardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div>
              <div className="text-2xl font-bold">
                1,247
              </div>
              <p className="text-xs text-muted-foreground">
                ↑ 12% from last month
              </p>
            </div>
          </EnhancedCardContent>
        </EnhancedCard>

        <EnhancedCard className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">New This Week</EnhancedCardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div>
              <div className="text-2xl font-bold">
                89
              </div>
              <p className="text-xs text-muted-foreground">
                ↑ 8% from last week
              </p>
            </div>
          </EnhancedCardContent>
        </EnhancedCard>

        <EnhancedCard className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Conversion Rate</EnhancedCardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div>
              <div className="text-2xl font-bold">
                24.3%
              </div>
              <p className="text-xs text-muted-foreground">
                ↑ 3.2% from last month
              </p>
            </div>
          </EnhancedCardContent>
        </EnhancedCard>

        <EnhancedCard className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Avg. Response Time</EnhancedCardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div>
              <div className="text-2xl font-bold">
                2.3h
              </div>
              <p className="text-xs text-muted-foreground">
                ↓ 0.5h from last month
              </p>
            </div>
          </EnhancedCardContent>
        </EnhancedCard>
      </div>

      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex space-x-8">
          <button
            className={`text-sm py-2 border-b-2 ${activeTab === 'management' ? 'border-primary text-primary font-medium' : 'border-transparent text-muted-foreground hover:text-primary'}`}
            onClick={() => setActiveTab('management')}
          >
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Lead Management
            </div>
          </button>
          <button
            className={`text-sm py-2 border-b-2 ${activeTab === 'enrichment' ? 'border-primary text-primary font-medium' : 'border-transparent text-muted-foreground hover:text-primary'}`}
            onClick={() => setActiveTab('enrichment')}
          >
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              Lead Enrichment
            </div>
          </button>
          <button
            className={`text-sm py-2 border-b-2 ${activeTab === 'analytics' ? 'border-primary text-primary font-medium' : 'border-transparent text-muted-foreground hover:text-primary'}`}
            onClick={() => setActiveTab('analytics')}
          >
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Analytics
            </div>
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'management' && (
          <div className="space-y-6">
            <LeadManagement />
          </div>
        )}
        
        {activeTab === 'enrichment' && (
          <div className="space-y-6">
            <LeadEnrichment />
          </div>
        )}
        
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <AIDrivenKPISuggestions />
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadsPage;