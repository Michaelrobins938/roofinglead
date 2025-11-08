'use client';

import { useState, useEffect } from 'react';
import { 
  Search, 
  Phone, 
  Mail, 
  MessageSquare, 
  Target, 
  TrendingUp, 
  Calendar, 
  Plus,
  Download,
  Upload,
  Filter,
  Send,
  Clock,
  CheckCircle,
  XCircle,
  ArrowUpRight,
  Users,
  Building,
  MapPin,
  Link as LinkIcon
} from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { isFeatureEnabled } from '@/lib/feature-flags';
import { EmailTemplates } from '@/components/features/EmailTemplates';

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
  source: string;
}

interface LeadTag {
  id: string;
  name: string;
  color: string;
}

const IndeedLeadsPage = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [leadTags, setLeadTags] = useState<LeadTag[]>([]);
  const [activeTab, setActiveTab] = useState('leads');
  const [loading, setLoading] = useState(true);
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);

  // Fetch real data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch specifically Indeed-related leads
        const indeedLeadsRes = await fetch('/api/leads/indeed?limit=100');
        if (indeedLeadsRes.ok) {
          const indeedLeadsData = await indeedLeadsRes.json();
          
          if (indeedLeadsData.success && Array.isArray(indeedLeadsData.data)) {
            setLeads(indeedLeadsData.data);
            setFilteredLeads(indeedLeadsData.data);
          } else {
            console.error('API returned error:', indeedLeadsData.error);
          }
        } else {
          console.error('Failed to fetch Indeed leads, trying general accounts');
          // Fallback to general accounts API
          const accountsRes = await fetch('/api/accounts?limit=100');
          if (accountsRes.ok) {
            const accountsData = await accountsRes.json();
            
            // Transform accounts to leads format
            const leadsData: Lead[] = accountsData.data.map((account: any) => ({
              id: account.id,
              name: account.contacts?.[0]?.name || account.name?.includes(' ') 
                ? account.name.split(' ')[0] 
                : 'N/A', // Use contact name or first word of company name
              company: account.name,
              phone: account.phone || 'N/A',
              email: account.contacts?.[0]?.email || 'N/A', // Use first contact email
              vertical: account.vertical || 'N/A',
              city: account.city || 'N/A',
              priority: account.priorityTier || 'B+',
              score: account.score || 50,
              status: 'new', // Default status - would depend on actual data
              tags: [account.source || 'general'], // Use actual source as tag
              lastContact: account.lastRolloverDate ? new Date(account.lastRolloverDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
              nextAction: account.prospectTier || undefined,
              nextActionDate: undefined, // Would need specific field for this
              source: account.source || 'Database'
            }));
            
            setLeads(leadsData);
            setFilteredLeads(leadsData);
          }
        }
        
        // Set default tags
        const defaultTags: LeadTag[] = [
          { id: '1', name: 'Indeed Lead', color: '#ef4444' },
          { id: '2', name: 'High Priority', color: '#10b981' },
          { id: '3', name: 'Dental', color: '#f59e0b' },
          { id: '4', name: 'Healthcare', color: '#8b5cf6' },
          { id: '5', name: 'Hospitality', color: '#ec4899' },
          { id: '6', name: 'Follow Up', color: '#3b82f6' }
        ];
        
        setLeadTags(defaultTags);
      } catch (error) {
        console.error('Error fetching lead data:', error);
        // Fallback to some mock data if API fails
        const mockLeads: Lead[] = [
          {
            id: '1',
            name: 'John Smith',
            company: 'Church & Associates Pediatric Dentistry',
            phone: '(817) 292-2004',
            email: 'contact@churchdds.com',
            vertical: 'Pediatric Dentist',
            city: 'Fort Worth, TX',
            priority: 'A+',
            score: 92,
            status: 'new',
            tags: ['indeed', 'high-priority', 'dental'],
            lastContact: '2024-10-15',
            source: 'Indeed'
          },
          {
            id: '2',
            name: 'Sarah Johnson',
            company: 'Cook Children\'s Health Care System',
            phone: '(682) 885-4000',
            email: 'info@cookchildrens.org',
            vertical: 'Healthcare',
            city: 'Fort Worth, TX',
            priority: 'A',
            score: 78,
            status: 'contacted',
            tags: ['indeed', 'healthcare'],
            lastContact: '2024-10-14',
            nextAction: 'Send follow-up email',
            nextActionDate: '2024-10-17',
            source: 'Indeed'
          }
        ];
        
        setLeads(mockLeads);
        setFilteredLeads(mockLeads);
        
        const mockTags: LeadTag[] = [
          { id: '1', name: 'Indeed Lead', color: '#ef4444' },
          { id: '2', name: 'High Priority', color: '#10b981' },
          { id: '3', name: 'Dental', color: '#f59e0b' },
          { id: '4', name: 'Healthcare', color: '#8b5cf6' },
          { id: '5', name: 'Hospitality', color: '#ec4899' },
          { id: '6', name: 'Follow Up', color: '#3b82f6' }
        ];
        
        setLeadTags(mockTags);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter leads based on search and tags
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

    setFilteredLeads(result);
  }, [searchTerm, selectedTags, leads]);

  const toggleTag = (tagId: string) => {
    if (selectedTags.includes(tagId)) {
      setSelectedTags(selectedTags.filter(id => id !== tagId));
    } else {
      setSelectedTags([...selectedTags, tagId]);
    }
  };

  const toggleSelectLead = (leadId: string) => {
    if (selectedLeads.includes(leadId)) {
      setSelectedLeads(selectedLeads.filter(id => id !== leadId));
    } else {
      setSelectedLeads([...selectedLeads, leadId]);
    }
  };

  const selectAllLeads = () => {
    if (selectedLeads.length === filteredLeads.length) {
      setSelectedLeads([]);
    } else {
      setSelectedLeads(filteredLeads.map(lead => lead.id));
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

  // Function to handle lead import
  const handleImportLeads = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const rows = text.split('\n');
      const headers = rows[0].split(',').map(h => h.trim().toLowerCase());
      
      const newLeads: Lead[] = [];
      
      for (let i = 1; i < rows.length; i++) {
        const row = rows[i].trim();
        if (!row) continue;
        
        const values = row.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
        if (values.length < headers.length) continue;
        
        const leadData: any = {};
        headers.forEach((header, idx) => {
          leadData[header] = values[idx] || '';
        });
        
        // Create a new lead object from the CSV data
        const newLead: Lead = {
          id: `imported-${Date.now()}-${i}`,
          name: leadData['contact_name'] || leadData['primarycontactname'] || leadData['name'] || 'N/A',
          company: leadData['company'] || leadData['businessname'] || 'N/A',
          phone: leadData['phone'] || leadData['primarycontactphone'] || 'N/A',
          email: leadData['email'] || leadData['primarycontactemail'] || 'N/A',
          vertical: leadData['vertical'] || leadData['type'] || 'N/A',
          city: leadData['city'] || leadData['location'] || 'N/A',
          priority: 'B+', // Default priority for imported leads
          score: 50, // Default score for imported leads
          status: 'new',
          tags: ['imported', 'indeed'],
          lastContact: new Date().toISOString().split('T')[0],
          source: 'Indeed CSV Import'
        };
        
        newLeads.push(newLead);
      }
      
      // Call the API to save leads to the database
      const response = await fetch('/api/leads/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ leads: newLeads })
      });
      
      if (response.ok) {
        const result = await response.json();
        alert(result.message);
        
        // Refresh the leads data from the API
        const accountsRes = await fetch('/api/accounts?limit=100');
        if (accountsRes.ok) {
          const accountsData = await accountsRes.json();
          
          // Transform accounts to leads format
          const leadsData: Lead[] = accountsData.data.map((account: any) => ({
            id: account.id,
            name: account.name.includes(' ') 
              ? account.name.split(' ')[0] 
              : account.name, // Assume first word is the name
            company: account.name,
            phone: account.phone || 'N/A',
            email: account.email || 'N/A', // Note: accounts may not have direct email
            vertical: account.vertical || 'N/A',
            city: account.city || 'N/A',
            priority: account.priorityTier || 'B+',
            score: account.score || 50,
            status: 'new', // Default status - would depend on actual data
            tags: ['indeed'], // Default tag for indeed leads
            lastContact: new Date().toISOString().split('T')[0],
            nextAction: account.nextAction || undefined,
            nextActionDate: account.nextActionDate || undefined,
            source: 'Indeed API'
          }));
          
          setLeads(leadsData);
          setFilteredLeads(leadsData);
        }
      } else {
        const error = await response.json();
        alert(`Error importing leads: ${error.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error importing leads:', error);
      alert('Error importing leads. Please check the file format and try again.');
    }
  };

  // Function to handle lead export
  const handleExportLeads = () => {
    if (filteredLeads.length === 0) {
      alert('No leads to export');
      return;
    }

    // Define CSV headers
    const headers = [
      'id',
      'name',
      'company',
      'phone',
      'email',
      'vertical',
      'city',
      'priority',
      'score',
      'status',
      'tags',
      'lastContact',
      'nextAction',
      'nextActionDate',
      'source'
    ];

    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...filteredLeads.map(lead => 
        headers.map(header => {
          const value = lead[header as keyof Lead];
          if (Array.isArray(value)) {
            return `"${value.join(';')}"`;
          }
          return typeof value === 'string' && value.includes(',') 
            ? `"${value}"` 
            : value || '';
        }).join(',')
      )
    ].join('\n');

    // Create a Blob and download the file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `indeed-leads-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      {/* Hidden file input for importing */}
      <input 
        id="lead-upload" 
        type="file" 
        accept=".csv" 
        className="hidden" 
        onChange={handleImportLeads}
      />
      
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">Indeed Leads</h1>
            <Badge variant="outline" className="text-xs">SOURCE: INDEED</Badge>
          </div>
          <p className="text-muted-foreground">
            Manage and outreach to businesses posting for front desk receptionists
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <EnhancedButton>
            <Send className="h-4 w-4 mr-2" />
            Send Campaign
          </EnhancedButton>
          <EnhancedButton 
            variant="outline"
            onClick={() => document.getElementById('lead-upload')?.click()}
          >
            <Upload className="h-4 w-4 mr-2" />
            Import Leads
          </EnhancedButton>
          <EnhancedButton 
            variant="luxury"
            onClick={handleExportLeads}
          >
            <Download className="h-4 w-4 mr-2" />
            Export Results
          </EnhancedButton>
        </div>
      </div>

      {/* Lead KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <EnhancedCard className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Total Indeed Leads</EnhancedCardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div>
              <div className="text-2xl font-bold">
                {leads.length}
              </div>
              <p className="text-xs text-muted-foreground">
                +5 this week
              </p>
            </div>
          </EnhancedCardContent>
        </EnhancedCard>

        <EnhancedCard className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Contact Rate</EnhancedCardTitle>
            <Phone className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div>
              <div className="text-2xl font-bold">
                {leads.length > 0 ? Math.round((leads.filter(l => l.status !== 'new').length / leads.length) * 100) : 0}%
              </div>
              <p className="text-xs text-muted-foreground">
                {leads.filter(l => l.status !== 'new').length} contacted
              </p>
            </div>
          </EnhancedCardContent>
        </EnhancedCard>

        <EnhancedCard className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Demo Booked</EnhancedCardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div>
              <div className="text-2xl font-bold">
                {leads.filter(l => l.status === 'demo-booked').length}
              </div>
              <p className="text-xs text-muted-foreground">
                {leads.length > 0 ? Math.round((leads.filter(l => l.status === 'demo-booked').length / leads.length) * 100) : 0}% of leads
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
                ↓ 0.5h from last week
              </p>
            </div>
          </EnhancedCardContent>
        </EnhancedCard>
      </div>

      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex space-x-8">
          <button
            className={`text-sm py-2 border-b-2 ${activeTab === 'leads' ? 'border-primary text-primary font-medium' : 'border-transparent text-muted-foreground hover:text-primary'}`}
            onClick={() => setActiveTab('leads')}
          >
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Lead Management
            </div>
          </button>
          <button
            className={`text-sm py-2 border-b-2 ${activeTab === 'templates' ? 'border-primary text-primary font-medium' : 'border-transparent text-muted-foreground hover:text-primary'}`}
            onClick={() => setActiveTab('templates')}
          >
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Email Templates
            </div>
          </button>
          <button
            className={`text-sm py-2 border-b-2 ${activeTab === 'campaigns' ? 'border-primary text-primary font-medium' : 'border-transparent text-muted-foreground hover:text-primary'}`}
            onClick={() => setActiveTab('campaigns')}
          >
            <div className="flex items-center gap-2">
              <Send className="h-4 w-4" />
              Campaigns
            </div>
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'leads' && (
          <div className="space-y-6">
            {/* Search and Filter Bar */}
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search leads by name, company, or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
              <Select>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All Verticals" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Verticals</SelectItem>
                  <SelectItem value="dental">Dental</SelectItem>
                  <SelectItem value="healthcare">Healthcare</SelectItem>
                  <SelectItem value="hospitality">Hospitality</SelectItem>
                  <SelectItem value="legal">Legal</SelectItem>
                  <SelectItem value="home-services">Home Services</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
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

            {/* Leads List */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                <h3 className="text-sm font-medium">Indeed Leads ({filteredLeads.length})</h3>
                <div className="flex items-center gap-3 mt-2 sm:mt-0">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={selectAllLeads}
                  >
                    {selectedLeads.length === filteredLeads.length ? 'Deselect All' : `Select All (${filteredLeads.length})`}
                  </Button>
                  {selectedLeads.length > 0 && (
                    <Button size="sm">
                      <Send className="h-4 w-4 mr-2" />
                      Email {selectedLeads.length}
                    </Button>
                  )}
                </div>
              </div>

              <div className="divide-y">
                {filteredLeads.map(lead => (
                  <div key={lead.id} className="py-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-muted/50 p-3 rounded-lg transition-colors">
                    <div className="flex items-start">
                      <input
                        type="checkbox"
                        checked={selectedLeads.includes(lead.id)}
                        onChange={() => toggleSelectLead(lead.id)}
                        className="mt-1 rounded border-gray-300"
                      />
                    </div>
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
          </div>
        )}

        {activeTab === 'templates' && (
          <div className="space-y-6">
            <EmailTemplates />
          </div>
        )}

        {activeTab === 'campaigns' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Email Campaigns for Indeed Leads</h3>
              <EnhancedButton>
                <Send className="h-4 w-4 mr-2" />
                Create Campaign
              </EnhancedButton>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <EnhancedCard>
                <EnhancedCardHeader>
                  <EnhancedCardTitle>Indeed Lead Outreach</EnhancedCardTitle>
                </EnhancedCardHeader>
                <EnhancedCardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Sent to:</span>
                      <span>47 leads</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Delivered:</span>
                      <span>45 (96%)</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Opened:</span>
                      <span>22 (49%)</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Replies:</span>
                      <span>8 (18%)</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Demos:</span>
                      <span>3</span>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Badge className="w-full justify-center bg-green-100 text-green-800">Completed</Badge>
                  </div>
                </EnhancedCardContent>
              </EnhancedCard>
              
              <EnhancedCard>
                <EnhancedCardHeader>
                  <EnhancedCardTitle>Follow-up Campaign</EnhancedCardTitle>
                </EnhancedCardHeader>
                <EnhancedCardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Sent to:</span>
                      <span>12 leads</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Delivered:</span>
                      <span>11 (92%)</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Opened:</span>
                      <span>6 (55%)</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Replies:</span>
                      <span>2 (18%)</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Demos:</span>
                      <span>1</span>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Badge className="w-full justify-center bg-blue-100 text-blue-800">Scheduled</Badge>
                  </div>
                </EnhancedCardContent>
              </EnhancedCard>
              
              <EnhancedCard>
                <EnhancedCardHeader>
                  <EnhancedCardTitle>High Priority Dental</EnhancedCardTitle>
                </EnhancedCardHeader>
                <EnhancedCardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Sent to:</span>
                      <span>8 leads</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Delivered:</span>
                      <span>8 (100%)</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Opened:</span>
                      <span>5 (63%)</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Replies:</span>
                      <span>3 (38%)</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Demos:</span>
                      <span>2</span>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Badge className="w-full justify-center bg-yellow-100 text-yellow-800">Sending</Badge>
                  </div>
                </EnhancedCardContent>
              </EnhancedCard>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default IndeedLeadsPage;