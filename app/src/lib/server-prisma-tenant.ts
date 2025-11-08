// src/lib/server-prisma-tenant.ts

// Server-side only Prisma client with tenant awareness
// This file should ONLY be imported in server components, API routes, or middleware

import { PrismaClient } from '@prisma/client';
import { getServerSideTenantId } from './tenant';

// Extend PrismaClient to add tenant-scoped operations
declare global {
  var prisma: PrismaClient | undefined;
}

const prismaOptions: any = {};

// In production, we might have different configuration
if (process.env.NODE_ENV === 'production') {
  // Production-specific options can be added here
}

const basePrisma = global.prisma || new PrismaClient(prismaOptions);

// Create the tenant-aware Prisma client for server-side usage
export const serverPrisma = basePrisma.$extends({
  query: {
    $allModels: {
      async findMany({ model, args, query }) {
        // Get current tenant ID in server context
        const tenantId = await getServerSideTenantId();
        
        // For tenant-scoped models, add tenant filter
        if (tenantId && needsTenantFilter(model)) {
          // Add tenant filter to where clause
          if (!args.where) {
            args.where = {};
          }
          
          // For models with direct tenant relationship
          if (hasDirectTenantRelation(model)) {
            args.where = {
              AND: [
                args.where,
                { tenantId }
              ]
            };
          } 
          // For models with account relationships (like Account, Deal, etc.)
          else if (hasAccountRelation(model)) {
            args.where = {
              AND: [
                args.where,
                {
                  OR: [
                    // For Account, Contact, Deal, etc. that use TenantClientAccount
                    {
                      tenantClientAccounts: {
                        some: { tenantId }
                      }
                    },
                    // Fallback for any direct tenant relationships
                    { tenantId }
                  ].filter(Boolean)
                }
              ]
            };
          }
        }
        
        return query(args);
      },
      
      async findFirst({ model, args, query }) {
        // Get current tenant ID in server context
        const tenantId = await getServerSideTenantId();
        
        // For tenant-scoped models, add tenant filter
        if (tenantId && needsTenantFilter(model)) {
          // Add tenant filter to where clause
          if (!args.where) {
            args.where = {};
          }
          
          if (hasDirectTenantRelation(model)) {
            args.where = {
              AND: [
                args.where,
                { tenantId }
              ]
            };
          } 
          else if (hasAccountRelation(model)) {
            args.where = {
              AND: [
                args.where,
                {
                  OR: [
                    {
                      tenantClientAccounts: {
                        some: { tenantId }
                      }
                    },
                    { tenantId }
                  ].filter(Boolean)
                }
              ]
            };
          }
        }
        
        return query(args);
      },
      
      async findUnique({ model, args, query }) {
        // For findUnique, we typically don't filter by tenant in where clause
        // Instead, we validate tenant access separately
        return query(args);
      },
      
      async create({ model, args, query }) {
        // Get current tenant ID in server context
        const tenantId = await getServerSideTenantId();
        
        if (tenantId && needsTenantFilter(model)) {
          // Add tenant context to create data where appropriate
          if (hasAccountRelation(model) && model === 'Account') {
            // For Account creation, we need to link to tenant via TenantClientAccount
            if (!args.data.tenantClientAccounts) {
              args.data.tenantClientAccounts = {
                create: {
                  tenantId,
                  status: 'ACTIVE'
                }
              };
            }
          } else if (hasDirectTenantRelation(model)) {
            // Add tenantId to the data being created
            args.data.tenantId = tenantId;
          }
        }
        
        return query(args);
      }
    }
  }
});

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

// For Next.js hot reloading
if (process.env.NODE_ENV !== 'production') {
  global.prisma = serverPrisma;
}