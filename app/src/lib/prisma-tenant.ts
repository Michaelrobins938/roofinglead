// src/lib/prisma-tenant.ts

import { PrismaClient } from '@prisma/client';

// This file should only be used in server contexts (API routes, server components, etc.)
// It contains server-side only imports and functionality

// Helper function to check if we're in a server environment
function isServer() {
  return typeof window === 'undefined';
}

// Initialize PrismaClient with server-only checks
declare global {
  var prisma: PrismaClient | undefined;
}

const prismaOptions: any = {};

// In production, we might have different configuration
if (process.env.NODE_ENV === 'production') {
  // Production-specific options can be added here
}

let prisma: PrismaClient;

if (isServer()) {
  // Server context: use Prisma normally
  prisma = global.prisma || new PrismaClient(prismaOptions);
  
  if (process.env.NODE_ENV !== 'production') {
    global.prisma = prisma;
  }
} else {
  // Browser context: throw an error if someone tries to use this
  throw new Error(
    'PrismaClient is not available in the browser environment. ' +
    'This file should only be imported in server-side contexts. ' +
    'Consider using API routes for database operations.'
  );
}

export { prisma };

// Helper functions to determine if a model needs tenant filtering
function needsTenantFilter(model: string): boolean {
  // Models that should be filtered by tenant
  const tenantScopedModels = [
    'Account', 'Contact', 'Deal', 'Demo', 'CallLog', 'Activity',
    'RetellConfig', 'AIVoiceCall', 'AIVoiceCallEvent', 'Meeting',
    'LeadScore', 'LeadTagging', 'Communication', 'SmsLog', 'EmailTracking',
    'WorkflowExecution', 'CalendarEvent', 'SalesAnalytics', 'Review',
    'CustomerFeedback', 'AIPredictiveScore', 'AINextBestAction',
    'AIAnomalyDetection', 'ChannelOptimization', 'AIGeneratedContent',
    'SmartMeetingSchedule', 'DynamicPipelineScore', 'PresentationReport'
  ];
  
  return tenantScopedModels.includes(model);
}

function hasDirectTenantRelation(model: string): boolean {
  // Models that have a direct tenantId field
  const directTenantModels = [
    'User', 'Payout', 'PresentationReport', 'AIGeneratedContent', 'Meeting'
  ];
  
  return directTenantModels.includes(model);
}

function hasAccountRelation(model: string): boolean {
  // Models that are related to accounts which are tenant-scoped
  const accountRelatedModels = [
    'Account', 'Contact', 'Deal', 'Demo', 'CallLog', 'RetellConfig',
    'AIVoiceCall', 'Meeting', 'LeadScore', 'LeadTagging', 'Communication',
    'SmsLog', 'WorkflowExecution', 'Review', 'CustomerFeedback',
    'AIPredictiveScore', 'AINextBestAction', 'ChannelOptimization',
    'AIGeneratedContent', 'SmartMeetingSchedule', 'CalendarEvent'
  ];
  
  return accountRelatedModels.includes(model);
}