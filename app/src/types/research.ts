// Research interface definitions for the hybrid AI system

export interface BusinessReview {
  rating: number;
  text: string;
  author: string;
  date: string;
  source: 'google' | 'yelp' | 'facebook' | 'website';
}

export interface SocialProfiles {
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  twitter?: string;
  hasSocialPresence: boolean;
}

export interface ActivityData {
  type: string;
  date: string;
  description: string;
  source: string;
}

export interface BusinessResearch {
  name: string;
  phone?: string;
  email?: string;
  website?: string;
  address?: string;
  industry?: string;
  employeeCount?: string;
  established?: string;
  reviews?: BusinessReview[];
  socialMedia?: SocialProfiles;
  recentActivity?: ActivityData[];
  confidence: number;
  sources: string[];
  location?: string;
}

export interface WebsiteAnalysis {
  url: string;
  hasOnlineBooking: boolean;
  hasPhoneContact: boolean;
  hasContactForm: boolean;
  hasPricingPage: boolean;
  loadTime: number;
  lastUpdated: string;
}

export interface EnhancedResponse {
  content: string;
  researchContext?: BusinessResearch;
  queryType: 'business-research' | 'general' | 'hybrid';
  confidence: number;
  sources: string[];
  model: string;
  timestamp: Date;
}

export interface QueryDetectionResult {
  type: 'business-research' | 'general' | 'hybrid';
  businessName?: string;
  location?: string;
}