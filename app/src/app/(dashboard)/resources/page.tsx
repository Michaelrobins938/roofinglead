"use client";

import { useState } from 'react';
import Link from "next/link";
import { 
  FileText, 
  Download, 
  ExternalLink, 
  Search, 
  Filter,
  Calculator,
  Video,
  FileSpreadsheet,
  FileImage,
  FileVideo,
  Link as LinkIcon,
  Bot,
  Phone,
  MessageSquare,
  Calendar,
  Brain,
  Zap,
  Settings,
  Star,
  Clock,
  Users,
  TrendingUp,
  Award,
  BookOpen,
  Play,
  ArrowRight,
  Pause,
  RotateCcw,
  Eye,
  Copy,
  Share2
} from 'lucide-react';
import { 
  EnhancedCard, 
  EnhancedCardContent, 
  EnhancedCardHeader, 
  EnhancedCardTitle,
  EnhancedButton 
} from '@/components/ui';
import { PricingCalculator } from '@/components/features/PricingCalculator';

interface Resource {
  id: string;
  title: string;
  description: string;
  category: 'tools' | 'scripts' | 'templates' | 'guides' | 'media' | 'integrations';
  type: 'file' | 'link' | 'tool' | 'integration';
  slug?: string;
  url?: string;
  icon: React.ReactNode;
  action: string;
  featured?: boolean;
  tags?: string[];
}

const resources: Resource[] = [
  // Featured Tools
  {
    id: 'pricing-calculator',
    title: 'Interactive Pricing Calculator',
    description: 'Dynamic calculator for determining optimal pricing for different service tiers, client sizes, and industries.',
    category: 'tools',
    type: 'tool',
    icon: <Calculator className="h-6 w-6" />,
    action: 'Launch Calculator',
    featured: true,
    tags: ['pricing', 'interactive', 'calculator', 'dynamic']
  },
  {
    id: 'ai-assistant',
    title: 'AI Sales Assistant',
    description: 'Get personalized call scripts, SMS templates, and sales insights powered by AI.',
    category: 'tools',
    type: 'tool',
    icon: <Brain className="h-6 w-6" />,
    action: 'Launch AI Assistant',
    featured: true,
    tags: ['ai', 'scripts', 'sales']
  },
  {
    id: 'call-scheduler',
    title: 'Advanced Call Scheduler',
    description: 'Schedule calls with Cal.com and Google Calendar integration for seamless booking.',
    category: 'tools',
    type: 'tool',
    icon: <Calendar className="h-6 w-6" />,
    action: 'Open Scheduler',
    featured: true,
    tags: ['scheduling', 'calendar', 'calls']
  },

  // Scripts & Templates
  {
    id: 'loom-script',
    title: 'Setter Onboarding Script',
    description: 'Complete Loom script for training new setters with proven techniques and best practices.',
    category: 'scripts',
    type: 'file',
    slug: 'loom-script',
    icon: <FileText className="h-6 w-6" />,
    action: 'View Script',
    featured: true,
    tags: ['training', 'script', 'onboarding']
  },
  {
    id: 'demo-setter-onepager',
    title: 'Demo Setter One-Pager',
    description: 'Comprehensive PDF guide for demo setters with key talking points and objection handling.',
    category: 'templates',
    type: 'file',
    slug: 'demo-setter-onepager',
    icon: <FileText className="h-6 w-6" />,
    action: 'Download PDF',
    tags: ['demo', 'pdf', 'guide']
  },
  {
    id: 'recruiting-ad-landing',
    title: 'Recruiting Ad Landing Page',
    description: 'HTML template for recruiting new setters with conversion-optimized design.',
    category: 'templates',
    type: 'file',
    slug: 'recruiting-ad-landing',
    icon: <FileText className="h-6 w-6" />,
    action: 'View Template',
    tags: ['recruiting', 'html', 'landing-page']
  },

  // Media & Videos
  {
    id: 'recruiting-ad-video',
    title: 'Recruiting Ad Video',
    description: 'Professional recruiting video showcasing the setter role and opportunities.',
    category: 'media',
    type: 'file',
    slug: 'recruiting-ad-video',
    icon: <FileVideo className="h-6 w-6" />,
    action: 'Watch Video',
    tags: ['video', 'recruiting', 'marketing']
  },

  // Integrations
  {
    id: 'calcom-integration',
    title: 'Cal.com Integration',
    description: 'Advanced scheduling platform with event types, availability, and automated booking.',
    category: 'integrations',
    type: 'integration',
    icon: <Calendar className="h-6 w-6" />,
    action: 'Configure Cal.com',
    tags: ['scheduling', 'integration', 'automation']
  },
  {
    id: 'retell-ai',
    title: 'Retell AI Integration',
    description: 'AI-powered phone agents for automated demo calls and lead qualification.',
    category: 'integrations',
    type: 'integration',
    icon: <Bot className="h-6 w-6" />,
    action: 'Set Up Retell AI',
    tags: ['ai', 'automation', 'calls']
  },
  {
    id: 'sms-integration',
    title: 'SMS Integration',
    description: 'Send SMS messages directly from the dashboard with Twilio integration.',
    category: 'integrations',
    type: 'integration',
    icon: <MessageSquare className="h-6 w-6" />,
    action: 'Configure SMS',
    tags: ['sms', 'communication', 'twilio']
  },
  {
    id: 'google-calendar',
    title: 'Google Calendar Sync',
    description: 'Sync events and availability with Google Calendar for seamless scheduling.',
    category: 'integrations',
    type: 'integration',
    icon: <Calendar className="h-6 w-6" />,
    action: 'Connect Google',
    tags: ['calendar', 'google', 'sync']
  },

  // Guides & Documentation
  {
    id: 'setup-guide',
    title: 'Complete Setup Guide',
    description: 'Step-by-step guide for configuring all integrations and features.',
    category: 'guides',
    type: 'link',
    url: '/setup-guide',
    icon: <BookOpen className="h-6 w-6" />,
    action: 'View Guide',
    featured: true,
    tags: ['setup', 'documentation', 'guide']
  },
  {
    id: 'architecture-guide',
    title: 'System Architecture',
    description: 'Technical documentation explaining the system architecture and components.',
    category: 'guides',
    type: 'link',
    url: '/architecture',
    icon: <BookOpen className="h-6 w-6" />,
    action: 'View Docs',
    tags: ['architecture', 'technical', 'documentation']
  }
];

const categoryColors = {
  tools: 'from-blue-500 to-cyan-500',
  scripts: 'from-purple-500 to-indigo-500',
  templates: 'from-green-500 to-emerald-500',
  guides: 'from-orange-500 to-red-500',
  media: 'from-pink-500 to-rose-500',
  integrations: 'from-yellow-500 to-orange-500'
};

const categoryLabels = {
  tools: 'Tools & Calculators',
  scripts: 'Scripts & Training',
  templates: 'Templates & Documents',
  guides: 'Guides & Documentation',
  media: 'Media & Videos',
  integrations: 'Integrations & APIs'
};

export default function EnhancedResourcesPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false);
  const [showPricingCalculator, setShowPricingCalculator] = useState(false);

  const filteredResources = resources.filter(resource => {
    const matchesCategory = selectedCategory === 'all' || resource.category === selectedCategory;
    const matchesSearch = searchTerm === '' || 
      resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesFeatured = !showFeaturedOnly || resource.featured;
    
    return matchesCategory && matchesSearch && matchesFeatured;
  });

  const featuredResources = resources.filter(r => r.featured);
  const categoryCounts = resources.reduce((acc, resource) => {
    acc[resource.category] = (acc[resource.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const handleResourceAction = (resource: Resource) => {
    if (resource.type === 'file' && resource.slug) {
      window.open(`/resources/${resource.slug}`, '_blank');
    } else if (resource.type === 'link' && resource.url) {
      window.location.href = resource.url;
    } else if (resource.type === 'tool' || resource.type === 'integration') {
      // Handle tool/integration actions
      switch (resource.id) {
        case 'pricing-calculator':
          setShowPricingCalculator(true);
          break;
        case 'ai-assistant':
          window.location.href = '/advisor';
          break;
        case 'call-scheduler':
          window.location.href = '/demos';
          break;
        case 'calcom-integration':
        case 'retell-ai':
        case 'sms-integration':
        case 'google-calendar':
          window.location.href = '/settings';
          break;
        default:
          console.log('Action for:', resource.id);
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Resources & Tools</h1>
          <p className="text-muted-foreground">
            Access all your sales tools, scripts, templates, and integrations in one place
          </p>
        </div>
        <div className="flex gap-3">
          <EnhancedButton 
            variant="outline" 
            size="sm"
            onClick={() => setShowFeaturedOnly(!showFeaturedOnly)}
          >
            <Star className="h-4 w-4 mr-2" />
            {showFeaturedOnly ? 'Show All' : 'Featured Only'}
          </EnhancedButton>
          <EnhancedButton 
            variant="gold" 
            size="sm"
          >
            <Download className="h-4 w-4 mr-2" />
            Export All
          </EnhancedButton>
        </div>
      </div>

      {/* Featured Resources */}
      {!showFeaturedOnly && (
        <EnhancedCard variant="feature" className="gradient-primary text-primary-foreground">
          <EnhancedCardHeader>
            <EnhancedCardTitle className="flex items-center">
              <Star className="h-5 w-5 mr-2" />
              Featured Resources
            </EnhancedCardTitle>
            <p className="text-primary-foreground/80">
              Most popular and essential tools for your sales success
            </p>
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {featuredResources.map((resource) => (
                <div 
                  key={resource.id}
                  className="p-4 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 cursor-pointer hover:bg-white/20 transition-all duration-300"
                  onClick={() => handleResourceAction(resource)}
                >
                  <div className="flex items-center gap-3 mb-2">
                    {resource.icon}
                    <h3 className="font-semibold">{resource.title}</h3>
                  </div>
                  <p className="text-sm text-primary-foreground/80 mb-3">
                    {resource.description}
                  </p>
                  <EnhancedButton 
                    variant="glass" 
                    size="sm" 
                    className="w-full text-primary-foreground hover:bg-white/20"
                  >
                    {resource.action}
                  </EnhancedButton>
                </div>
              ))}
            </div>
          </EnhancedCardContent>
        </EnhancedCard>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center p-4 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950">
          <div className="text-2xl font-bold text-blue-600">{resources.length}</div>
          <div className="text-sm text-muted-foreground">Total Resources</div>
        </div>
        <div className="text-center p-4 rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
          <div className="text-2xl font-bold text-green-600">{featuredResources.length}</div>
          <div className="text-sm text-muted-foreground">Featured</div>
        </div>
        <div className="text-center p-4 rounded-lg bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-950 dark:to-indigo-950">
          <div className="text-2xl font-bold text-purple-600">{Object.keys(categoryCounts).length}</div>
          <div className="text-sm text-muted-foreground">Categories</div>
        </div>
        <div className="text-center p-4 rounded-lg bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950">
          <div className="text-2xl font-bold text-orange-600">
            {resources.filter(r => r.type === 'integration').length}
          </div>
          <div className="text-sm text-muted-foreground">Integrations</div>
        </div>
      </div>

      {/* Filters and Search */}
      <EnhancedCard variant="feature">
        <EnhancedCardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search resources..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex gap-2">
              {['all', ...Object.keys(categoryLabels)].map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    selectedCategory === category
                      ? 'bg-primary text-primary-foreground shadow-md'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {category === 'all' ? 'All Resources' : categoryLabels[category as keyof typeof categoryLabels]}
                  {category !== 'all' && categoryCounts[category] && (
                    <span className="ml-1 text-xs">({categoryCounts[category]})</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResources.map((resource) => (
          <EnhancedCard
            key={resource.id}
            variant="feature"
            className={`group hover:scale-105 transition-all duration-300 ${
              resource.featured ? 'ring-2 ring-yellow-400' : ''
            }`}
          >
            <EnhancedCardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-lg bg-gradient-to-r ${categoryColors[resource.category]} text-white`}>
                  {resource.icon}
                </div>
                <div className="flex gap-2">
                  {resource.featured && (
                    <div className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      <Star className="h-3 w-3 inline mr-1" />
                      Featured
                    </div>
                  )}
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                    resource.type === 'integration' ? 'bg-green-100 text-green-800' :
                    resource.type === 'tool' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {resource.type}
                  </div>
                </div>
              </div>
              <EnhancedCardTitle className="text-lg">{resource.title}</EnhancedCardTitle>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {resource.description}
              </p>
              {resource.tags && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {resource.tags.slice(0, 3).map((tag) => (
                    <span 
                      key={tag}
                      className="px-2 py-1 rounded-full text-xs bg-muted text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                  {resource.tags.length > 3 && (
                    <span className="px-2 py-1 rounded-full text-xs bg-muted text-muted-foreground">
                      +{resource.tags.length - 3}
                    </span>
                  )}
                </div>
              )}
            </EnhancedCardHeader>
            
            <EnhancedCardContent className="pt-0">
              <EnhancedButton
                variant={resource.featured ? 'gold' : 'default'}
                size="sm"
                className="w-full group-hover:shadow-lg transition-all duration-300"
                onClick={() => handleResourceAction(resource)}
              >
                {resource.action}
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </EnhancedButton>
            </EnhancedCardContent>
          </EnhancedCard>
        ))}
      </div>

      {/* Empty State */}
      {filteredResources.length === 0 && (
        <EnhancedCard variant="feature">
          <EnhancedCardContent className="text-center py-12">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No resources found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search terms or category filter
            </p>
          </EnhancedCardContent>
        </EnhancedCard>
      )}

      {/* Import Scripts Section */}
      <EnhancedCard variant="feature">
        <EnhancedCardHeader>
          <EnhancedCardTitle>Data Import Scripts</EnhancedCardTitle>
          <p className="text-sm text-muted-foreground">
            Use these scripts to import CSV datasets and configure your system
          </p>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-muted">
              <h4 className="font-semibold mb-2">Import All Data</h4>
              <code className="block text-sm bg-background p-2 rounded">
                pnpm --filter app tsx app/scripts/import-all.ts
              </code>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-muted">
                <h4 className="font-semibold mb-2">Master CSV Import</h4>
                <code className="block text-sm bg-background p-2 rounded">
                  pnpm --filter app tsx app/scripts/import-master-csv.ts
                </code>
              </div>
              
              <div className="p-4 rounded-lg bg-muted">
                <h4 className="font-semibold mb-2">Pipeline Template</h4>
                <code className="block text-sm bg-background p-2 rounded">
                  pnpm --filter app tsx app/scripts/import-pipeline-template.ts
                </code>
              </div>
            </div>
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      {/* Pricing Calculator Modal */}
      {showPricingCalculator && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-surface rounded-2xl max-w-7xl w-full max-h-[95vh] overflow-hidden border border-border shadow-soft-xl">
            <div className="p-6 border-b border-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gold flex items-center justify-center">
                    <Calculator className="h-5 w-5 text-gold-foreground" />
                  </div>
                  <div>
                    <h2 className="text-xl font-display font-bold text-text">Interactive Pricing Calculator</h2>
                    <p className="text-sm text-text-muted">Calculate optimal pricing for different client profiles</p>
                  </div>
                </div>
                <EnhancedButton
                  variant="outline"
                  size="sm"
                  onClick={() => setShowPricingCalculator(false)}
                  className="text-text-muted hover:text-text hover:bg-surface-2"
                >
                  ×
                </EnhancedButton>
              </div>
            </div>
            <div className="p-6 h-[calc(100%-120px)] overflow-y-auto">
              <PricingCalculator />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
