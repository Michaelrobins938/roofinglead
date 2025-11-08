import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  Calendar,
  DollarSign,
  Home,
  Phone,
  Search,
  Settings,
  Users,
  Workflow,
  Brain,
  Link as LinkIcon,
  Zap,
} from 'lucide-react';

export interface NavigationItem {
  name: string;
  href: string;
  icon: LucideIcon;
  description?: string;
  category?: 'main' | 'tools' | 'admin';
}

export const navigation: NavigationItem[] = [
  // Main Navigation
  {
    name: 'Advisor',
    href: '/advisor',
    icon: Brain,
    description: 'AI-powered guidance',
    category: 'main'
  },
  { 
    name: 'Dashboard', 
    href: '/dashboard', 
    icon: Home, 
    description: 'Overview and KPIs',
    category: 'main'
  },
  { 
    name: 'Call Queue', 
    href: '/call-queue', 
    icon: Phone, 
    description: 'Prioritized call list',
    category: 'main'
  },
  { 
    name: 'Pipeline', 
    href: '/pipeline', 
    icon: Workflow, 
    description: 'Deal management',
    category: 'main'
  },
  { 
    name: 'Booking Calendar', 
    href: '/clients', 
    icon: Calendar, 
    description: 'Schedule appointments and meetings',
    category: 'main'
  },
  { 
    name: 'Leads', 
    href: '/leads', 
    icon: Users, 
    description: 'Lead management and scoring',
    category: 'main'
  },
  { 
    name: 'Research', 
    href: '/research', 
    icon: Search, 
    description: 'AI research and SEO automation',
    category: 'tools'
  },
  
  // Tools
  { 
    name: 'Reports', 
    href: '/reports', 
    icon: BarChart3, 
    description: 'Analytics and insights',
    category: 'tools'
  },
  {
    name: 'Power Tools',
    href: '/power-tools',
    icon: Zap,
    description: 'Strategic power moves',
    category: 'tools'
  },
  
  // Admin
  { 
    name: 'Payouts', 
    href: '/payouts', 
    icon: DollarSign, 
    description: 'Commission tracking',
    category: 'admin'
  },
  { 
    name: 'Quick Links', 
    href: '/quick-links', 
    icon: LinkIcon, 
    description: 'Resource shortcuts',
    category: 'admin'
  },
  { 
    name: 'Settings', 
    href: '/settings', 
    icon: Settings, 
    description: 'System configuration',
    category: 'admin'
  },
];

export const getNavigationByCategory = (category: 'main' | 'tools' | 'admin') => {
  return navigation.filter(item => item.category === category);
};

export const getMainNavigation = () => getNavigationByCategory('main');
export const getToolsNavigation = () => getNavigationByCategory('tools');
export const getAdminNavigation = () => getNavigationByCategory('admin');









