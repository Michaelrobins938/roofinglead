'use client';

import { useState, useEffect } from 'react';
import { 
  Mail, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Send, 
  Copy, 
  Eye,
  Filter,
  Download,
  Upload,
  Calendar,
  Clock,
  User,
  Target,
  TrendingUp
} from 'lucide-react';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  category: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  usageCount: number;
  conversionRate: number;
}

interface EmailCampaign {
  id: string;
  name: string;
  subject: string;
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'cancelled';
  scheduledAt?: string;
  sentAt?: string;
  totalRecipients: number;
  deliveredCount: number;
  openCount: number;
  clickCount: number;
  createdAt: string;
}

const EmailTemplates = () => {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [campaigns, setCampaigns] = useState<EmailCampaign[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isCreating, setIsCreating] = useState(false);
  const [activeTab, setActiveTab] = useState('templates');
  const [editTemplate, setEditTemplate] = useState<EmailTemplate | null>(null);
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    subject: '',
    body: '',
    category: 'general'
  });
  const [loading, setLoading] = useState(true);

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch email templates
        const templatesRes = await fetch('/api/email-templates');
        if (templatesRes.ok) {
          const templatesData = await templatesRes.json();
          setTemplates(templatesData);
        }

        // Since there's no campaigns API yet, we'll use mock data for campaigns
        const mockCampaigns: EmailCampaign[] = [
          {
            id: '1',
            name: 'Q4 Indeed Lead Outreach',
            subject: 'DFW Businesses Are Replacing Receptionists With AI — See How',
            status: 'sent',
            sentAt: '2024-10-16',
            totalRecipients: 156,
            deliveredCount: 148,
            openCount: 72,
            clickCount: 28,
            createdAt: '2024-10-10'
          },
          {
            id: '2',
            name: 'Monthly Follow-ups',
            subject: 'Last chance to see the AI receptionist demo',
            status: 'scheduled',
            scheduledAt: '2024-10-20',
            totalRecipients: 43,
            createdAt: '2024-10-15'
          },
          {
            id: '3',
            name: 'New Receptionist Leads',
            subject: 'Your DFW Office Can Now Answer Every Call — Automatically',
            status: 'draft',
            totalRecipients: 0,
            createdAt: '2024-10-18'
          }
        ];
        setCampaigns(mockCampaigns);
      } catch (error) {
        console.error('Error fetching email templates:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter templates based on search and category
  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          template.subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleCreateTemplate = () => {
    if (newTemplate.name && newTemplate.subject && newTemplate.body) {
      const template: EmailTemplate = {
        id: `template-${Date.now()}`,
        name: newTemplate.name,
        subject: newTemplate.subject,
        body: newTemplate.body,
        category: newTemplate.category,
        isDefault: false,
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
        usageCount: 0,
        conversionRate: 0
      };
      
      setTemplates([template, ...templates]);
      setNewTemplate({ name: '', subject: '', body: '', category: 'general' });
      setIsCreating(false);
    }
  };

  const handleUpdateTemplate = () => {
    if (editTemplate) {
      setTemplates(templates.map(t => t.id === editTemplate.id ? editTemplate : t));
      setEditTemplate(null);
    }
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates(templates.filter(template => template.id !== id));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const previewEmail = (body: string) => {
    // In a real implementation, this would open a preview modal
    alert(`Email preview would open here with content:\n\n${body.substring(0, 200)}...`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'sending': return 'bg-yellow-100 text-yellow-800';
      case 'sent': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">Email Templates</h1>
            <p className="text-lg text-muted-foreground mt-1">Create, manage, and send email campaigns</p>
          </div>
          <p className="text-muted-foreground">
            Professional email templates for your Indeed lead outreach campaigns
          </p>
        </div>
        <div className="flex gap-3">
          <EnhancedButton onClick={() => setIsCreating(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Template
          </EnhancedButton>
          <EnhancedButton variant="luxury">
            <Send className="h-4 w-4 mr-2" />
            Send Campaign
          </EnhancedButton>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card className="animate-slide-up">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Templates</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div>
              <div className="text-2xl font-bold">{templates.length}</div>
              <p className="text-xs text-muted-foreground">
                {templates.filter(t => t.isDefault).length} default templates
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="animate-slide-up">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Campaigns</CardTitle>
            <Send className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div>
              <div className="text-2xl font-bold">{campaigns.length}</div>
              <p className="text-xs text-muted-foreground">
                {campaigns.filter(c => c.status === 'sent').length} sent
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="animate-slide-up">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Open Rate</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div>
              <div className="text-2xl font-bold">
                {campaigns.length > 0 ? Math.round((campaigns.reduce((sum, c) => sum + (c.openCount / (c.deliveredCount || 1)), 0) / campaigns.length) * 100) : 0}%
              </div>
              <p className="text-xs text-muted-foreground">
                Based on sent campaigns
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="animate-slide-up">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Conversion</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div>
              <div className="text-2xl font-bold">
                {templates.length > 0 ? Math.round(templates.reduce((sum, t) => sum + t.conversionRate, 0) / templates.length) : 0}%
              </div>
              <p className="text-xs text-muted-foreground">
                Best performing templates
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex space-x-8">
          <button
            className={`text-sm py-2 border-b-2 ${activeTab === 'templates' ? 'border-primary text-primary font-medium' : 'border-transparent text-muted-foreground hover:text-primary'}`}
            onClick={() => setActiveTab('templates')}
          >
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Templates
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
        {activeTab === 'templates' && (
          <div className="space-y-6">
            {/* Search and Filter Bar */}
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search templates by name or subject..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="indeed-leads">Indeed Leads</SelectItem>
                  <SelectItem value="receptionist-outreach">Receptionist Outreach</SelectItem>
                  <SelectItem value="linkedin">LinkedIn</SelectItem>
                  <SelectItem value="follow-up">Follow-up</SelectItem>
                  <SelectItem value="general">General</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </div>

            {/* Create Template Modal */}
            {isCreating && (
              <Card>
                <CardHeader>
                  <CardTitle>Create New Email Template</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Template Name</label>
                      <Input
                        value={newTemplate.name}
                        onChange={(e) => setNewTemplate({...newTemplate, name: e.target.value})}
                        placeholder="e.g., Indeed Lead Outreach"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Subject Line</label>
                      <Input
                        value={newTemplate.subject}
                        onChange={(e) => setNewTemplate({...newTemplate, subject: e.target.value})}
                        placeholder="Subject line for the email..."
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Category</label>
                      <Select value={newTemplate.category} onValueChange={(value) => setNewTemplate({...newTemplate, category: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="indeed-leads">Indeed Leads</SelectItem>
                          <SelectItem value="receptionist-outreach">Receptionist Outreach</SelectItem>
                          <SelectItem value="linkedin">LinkedIn</SelectItem>
                          <SelectItem value="follow-up">Follow-up</SelectItem>
                          <SelectItem value="general">General</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Email Body</label>
                      <Textarea
                        value={newTemplate.body}
                        onChange={(e) => setNewTemplate({...newTemplate, body: e.target.value})}
                        placeholder="Write your email content here..."
                        rows={10}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Use [First Name] and [Company] as placeholders for personalization
                      </p>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsCreating(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleCreateTemplate}>
                        Create Template
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Edit Template Modal */}
            {editTemplate && (
              <Card>
                <CardHeader>
                  <CardTitle>Edit Email Template</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Template Name</label>
                      <Input
                        value={editTemplate.name}
                        onChange={(e) => setEditTemplate({...editTemplate, name: e.target.value})}
                        placeholder="e.g., Indeed Lead Outreach"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Subject Line</label>
                      <Input
                        value={editTemplate.subject}
                        onChange={(e) => setEditTemplate({...editTemplate, subject: e.target.value})}
                        placeholder="Subject line for the email..."
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Category</label>
                      <Select value={editTemplate.category} onValueChange={(value) => setEditTemplate({...editTemplate, category: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="indeed-leads">Indeed Leads</SelectItem>
                          <SelectItem value="receptionist-outreach">Receptionist Outreach</SelectItem>
                          <SelectItem value="linkedin">LinkedIn</SelectItem>
                          <SelectItem value="follow-up">Follow-up</SelectItem>
                          <SelectItem value="general">General</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Email Body</label>
                      <Textarea
                        value={editTemplate.body}
                        onChange={(e) => setEditTemplate({...editTemplate, body: e.target.value})}
                        placeholder="Write your email content here..."
                        rows={10}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Use [First Name] and [Company] as placeholders for personalization
                      </p>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setEditTemplate(null)}>
                        Cancel
                      </Button>
                      <Button onClick={handleUpdateTemplate}>
                        Update Template
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Templates List */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-medium">Email Templates ({filteredTemplates.length})</h3>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredTemplates.map(template => (
                  <Card key={template.id} className="overflow-hidden">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-base">{template.name}</CardTitle>
                          <p className="text-sm text-muted-foreground">{template.subject}</p>
                        </div>
                        {template.isDefault && (
                          <Badge variant="secondary">Default</Badge>
                        )}
                      </div>
                      <Badge variant="outline" className="w-fit">
                        {template.category.replace('-', ' ')}
                      </Badge>
                    </CardHeader>
                    <CardContent>
                      <div className="text-sm text-muted-foreground mb-3 line-clamp-3">
                        {template.body.substring(0, 100)}...
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Used {template.usageCount} times</span>
                        <span>{template.conversionRate}% conv.</span>
                      </div>
                      <div className="flex justify-between mt-4">
                        <div className="flex gap-1">
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            onClick={() => copyToClipboard(template.body)}
                            title="Copy content"
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            onClick={() => previewEmail(template.body)}
                            title="Preview email"
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                        </div>
                        <div className="flex gap-1">
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            onClick={() => setEditTemplate(template)}
                            title="Edit template"
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            onClick={() => handleDeleteTemplate(template.id)}
                            title="Delete template"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'campaigns' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Email Campaigns</h3>
              <EnhancedButton>
                <Send className="h-4 w-4 mr-2" />
                Create Campaign
              </EnhancedButton>
            </div>
            
            <div className="space-y-4">
              {campaigns.map(campaign => (
                <Card key={campaign.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">{campaign.name}</h4>
                        <p className="text-sm text-muted-foreground">{campaign.subject}</p>
                      </div>
                      <Badge className={getStatusColor(campaign.status)}>
                        {campaign.status}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Recipients</p>
                        <p className="font-medium">{campaign.totalRecipients}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Delivered</p>
                        <p className="font-medium">{campaign.deliveredCount}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Opens</p>
                        <p className="font-medium">{campaign.openCount}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Clicks</p>
                        <p className="font-medium">{campaign.clickCount}</p>
                      </div>
                    </div>
                    
                    <div className="flex justify-end mt-4 space-x-2">
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button variant="outline" size="sm">
                        <User className="h-4 w-4 mr-2" />
                        Recipients
                      </Button>
                      <Button size="sm">
                        <Send className="h-4 w-4 mr-2" />
                        Send
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Email Analytics</h3>
              <div className="flex gap-2">
                <Select>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Last 30 days" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">Last 7 days</SelectItem>
                    <SelectItem value="30">Last 30 days</SelectItem>
                    <SelectItem value="90">Last 90 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Emails Sent</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{campaigns.reduce((sum, c) => sum + c.deliveredCount, 0)}</div>
                  <p className="text-xs text-muted-foreground mt-1">+12% from last month</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Open Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {campaigns.length > 0 ? Math.round((campaigns.reduce((sum, c) => sum + (c.openCount / (c.deliveredCount || 1)), 0) / campaigns.length) * 100) : 0}%
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">+3% from last month</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Click Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {campaigns.length > 0 ? Math.round((campaigns.reduce((sum, c) => sum + (c.clickCount / (c.deliveredCount || 1)), 0) / campaigns.length) * 100) : 0}%
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">-1% from last month</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {templates.length > 0 ? Math.round(templates.reduce((sum, t) => sum + t.conversionRate, 0) / templates.length) : 0}%
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Best: Indeed Lead template</p>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Templates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[...templates]
                    .sort((a, b) => b.conversionRate - a.conversionRate)
                    .slice(0, 5)
                    .map((template, index) => (
                      <div key={template.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="text-lg font-medium w-6">{index + 1}</div>
                          <div>
                            <div className="font-medium">{template.name}</div>
                            <div className="text-sm text-muted-foreground">{template.subject}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">{template.conversionRate}%</div>
                          <div className="text-sm text-muted-foreground">{template.usageCount} uses</div>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export { EmailTemplates };