"use client";

import { useState } from 'react';
import { 
  Bot, 
  Calendar, 
  MessageSquare, 
  Phone, 
  Brain, 
  Zap, 
  Users, 
  BarChart3,
  Settings,
  Link as LinkIcon,
  Sparkles,
  CheckCircle,
  ArrowRight
} from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';

interface Feature {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  category: 'ai' | 'communication' | 'scheduling' | 'analytics' | 'automation';
  status: 'available' | 'configured' | 'premium';
  action?: {
    label: string;
    href: string;
    variant?: 'default' | 'outline' | 'gold' | 'purple';
  };
}

const features: Feature[] = [
  {
    id: 'ai-assistant',
    title: 'AI Research Assistant',
    description: 'Advanced AI powered by OpenRouter with Llama 3.1 8B, web research, and comprehensive business intelligence.',
    icon: <Brain className="h-6 w-6" />,
    category: 'ai',
    status: 'available',
    action: {
      label: 'Configure OpenRouter',
      href: '/settings',
      variant: 'purple'
    }
  },
  {
    id: 'retell-demo',
    title: 'Retell AI Demo Calls',
    description: 'Make AI-powered demo calls with customizable agents and voice settings.',
    icon: <Bot className="h-6 w-6" />,
    category: 'automation',
    status: 'available',
    action: {
      label: 'Set Up Agents',
      href: '/settings',
      variant: 'gold'
    }
  },
  {
    id: 'cal-com-scheduling',
    title: 'Cal.com Integration',
    description: 'Advanced scheduling with event types, availability, and automated booking.',
    icon: <Calendar className="h-6 w-6" />,
    category: 'scheduling',
    status: 'available',
    action: {
      label: 'Configure Cal.com',
      href: '/settings',
      variant: 'outline'
    }
  },
  {
    id: 'google-calendar',
    title: 'Google Calendar',
    description: 'Sync with Google Calendar for seamless event management and scheduling.',
    icon: <Calendar className="h-6 w-6" />,
    category: 'scheduling',
    status: 'available',
    action: {
      label: 'Connect Google',
      href: '/settings',
      variant: 'outline'
    }
  },
  {
    id: 'sms-integration',
    title: 'SMS Messaging',
    description: 'Send SMS messages directly from the dashboard with Twilio integration.',
    icon: <MessageSquare className="h-6 w-6" />,
    category: 'communication',
    status: 'available',
    action: {
      label: 'Set Up Twilio',
      href: '/settings',
      variant: 'outline'
    }
  },
  {
    id: 'advisor-system',
    title: 'AI Advisor',
    description: 'Get personalized call guidance, scripts, and best practices for each account.',
    icon: <Sparkles className="h-6 w-6" />,
    category: 'ai',
    status: 'available',
    action: {
      label: 'View Advisor',
      href: '/advisor',
      variant: 'purple'
    }
  },
  {
    id: 'analytics-dashboard',
    title: 'Advanced Analytics',
    description: 'Comprehensive reporting with charts, KPIs, and performance insights.',
    icon: <BarChart3 className="h-6 w-6" />,
    category: 'analytics',
    status: 'available',
    action: {
      label: 'View Reports',
      href: '/reports',
      variant: 'outline'
    }
  },
  {
    id: 'resource-management',
    title: 'Resource Hub',
    description: 'Access pricing calculators, scripts, templates, and marketing materials.',
    icon: <LinkIcon className="h-6 w-6" />,
    category: 'automation',
    status: 'available',
    action: {
      label: 'Browse Resources',
      href: '/quick-links',
      variant: 'outline'
    }
  }
];

const categoryColors = {
  ai: 'from-purple-500 to-indigo-500',
  communication: 'from-blue-500 to-cyan-500',
  scheduling: 'from-green-500 to-emerald-500',
  analytics: 'from-orange-500 to-red-500',
  automation: 'from-yellow-500 to-orange-500'
};

const categoryLabels = {
  ai: 'AI & Intelligence',
  communication: 'Communication',
  scheduling: 'Scheduling',
  analytics: 'Analytics',
  automation: 'Automation'
};

export function FeatureShowcase() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredFeatures = selectedCategory === 'all' 
    ? features 
    : features.filter(feature => feature.category === selectedCategory);

  const categories = ['all', ...Array.from(new Set(features.map(f => f.category)))];

  return (
    <div className="space-y-6">
      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              selectedCategory === category
                ? 'bg-primary text-primary-foreground shadow-md'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {category === 'all' ? 'All Features' : categoryLabels[category as keyof typeof categoryLabels]}
          </button>
        ))}
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFeatures.map((feature) => (
          <EnhancedCard
            key={feature.id}
            variant="feature"
            className="group hover:scale-105 transition-all duration-300"
          >
            <EnhancedCardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-lg bg-gradient-to-r ${categoryColors[feature.category]} text-white`}>
                  {feature.icon}
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  feature.status === 'available' ? 'bg-blue-100 text-blue-800' :
                  feature.status === 'configured' ? 'bg-green-100 text-green-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {feature.status === 'available' ? 'Available' :
                   feature.status === 'configured' ? 'Configured' : 'Premium'}
                </div>
              </div>
              <EnhancedCardTitle className="text-lg">{feature.title}</EnhancedCardTitle>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </EnhancedCardHeader>
            
            <EnhancedCardContent className="pt-0">
              {feature.action && (
                <EnhancedButton
                  variant={feature.action.variant as any}
                  size="sm"
                  className="w-full group-hover:shadow-lg transition-all duration-300"
                  onClick={() => window.location.href = feature.action!.href}
                >
                  {feature.action.label}
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </EnhancedButton>
              )}
            </EnhancedCardContent>
          </EnhancedCard>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        <div className="text-center p-4 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950">
          <div className="text-2xl font-bold text-blue-600">{features.length}</div>
          <div className="text-sm text-muted-foreground">Total Features</div>
        </div>
        <div className="text-center p-4 rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
          <div className="text-2xl font-bold text-green-600">
            {features.filter(f => f.status === 'configured').length}
          </div>
          <div className="text-sm text-muted-foreground">Configured</div>
        </div>
        <div className="text-center p-4 rounded-lg bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-950 dark:to-indigo-950">
          <div className="text-2xl font-bold text-purple-600">
            {features.filter(f => f.category === 'ai').length}
          </div>
          <div className="text-sm text-muted-foreground">AI Features</div>
        </div>
        <div className="text-center p-4 rounded-lg bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950">
          <div className="text-2xl font-bold text-orange-600">
            {features.filter(f => f.status === 'available').length}
          </div>
          <div className="text-sm text-muted-foreground">Ready to Use</div>
        </div>
      </div>
    </div>
  );
}
