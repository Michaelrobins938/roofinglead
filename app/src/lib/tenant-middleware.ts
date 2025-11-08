// src/lib/tenant-middleware.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from './prisma-tenant';

/**
 * Middleware function to ensure tenant isolation for API routes
 */
export async function withTenantIsolation(
  req: NextRequest,
  handler: (tenantId: string) => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    // Get tenant ID from headers (set by main middleware)
    const tenantId = req.headers.get('x-tenant-id');
    
    if (!tenantId) {
      return NextResponse.json(
        { error: 'Tenant ID not found in request' },
        { status: 400 }
      );
    }

    // Verify tenant exists and is active
    const tenant = await prisma.tenant.findFirst({
      where: {
        id: tenantId,
        isActive: true
      },
      select: {
        id: true,
        name: true,
        isActive: true
      }
    });

    if (!tenant) {
      return NextResponse.json(
        { error: 'Tenant not found or inactive' },
        { status: 404 }
      );
    }

    // Call the handler with tenant context
    return await handler(tenantId);
  } catch (error) {
    console.error('Tenant isolation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Function to validate that a resource belongs to the current tenant
 */
export async function validateTenantResource(
  tenantId: string,
  resourceId: string,
  resourceType: 'account' | 'contact' | 'deal' | 'demo' | 'callLog'
): Promise<boolean> {
  try {
    switch (resourceType) {
      case 'account':
        const account = await prisma.account.findUnique({
          where: { id: resourceId },
          include: {
            tenantClientAccounts: {
              where: { tenantId }
            }
          }
        });
        return !!account && account.tenantClientAccounts.length > 0;

      case 'contact':
        const contact = await prisma.contact.findUnique({
          where: { id: resourceId },
          include: {
            account: {
              include: {
                tenantClientAccounts: {
                  where: { tenantId }
                }
              }
            }
          }
        });
        return !!contact && contact.account.tenantClientAccounts.length > 0;

      case 'deal':
        const deal = await prisma.deal.findUnique({
          where: { id: resourceId },
          include: {
            account: {
              include: {
                tenantClientAccounts: {
                  where: { tenantId }
                }
              }
            }
          }
        });
        return !!deal && deal.account.tenantClientAccounts.length > 0;

      case 'demo':
        const demo = await prisma.demo.findUnique({
          where: { id: resourceId },
          include: {
            account: {
              include: {
                tenantClientAccounts: {
                  where: { tenantId }
                }
              }
            }
          }
        });
        return !!demo && demo.account.tenantClientAccounts.length > 0;

      case 'callLog':
        const callLog = await prisma.callLog.findUnique({
          where: { id: resourceId },
          include: {
            account: {
              include: {
                tenantClientAccounts: {
                  where: { tenantId }
                }
              }
            }
          }
        });
        return !!callLog && callLog.account.tenantClientAccounts.length > 0;

      default:
        return false;
    }
  } catch (error) {
    console.error(`Error validating tenant resource: ${resourceType}`, error);
    return false;
  }
}

/**
 * Function to create a tenant-scoped Prisma client
 */
export function createTenantScopedClient(tenantId: string) {
  return {
    // Account operations
    accounts: {
      findMany: (args?: any) => {
        return prisma.account.findMany({
          ...args,
          where: {
            ...args?.where,
            tenantClientAccounts: {
              some: { tenantId }
            }
          }
        });
      },
      
      findUnique: async (id: string) => {
        const account = await prisma.account.findUnique({
          where: { id },
          include: {
            ...args?.include,
            tenantClientAccounts: {
              where: { tenantId }
            }
          }
        });
        
        if (!account || account.tenantClientAccounts.length === 0) {
          return null;
        }
        
        // Remove tenantClientAccounts from result to avoid exposing tenant data
        const { tenantClientAccounts, ...cleanAccount } = account;
        return cleanAccount;
      },
      
      create: (data: any) => {
        return prisma.account.create({
          ...data,
          data: {
            ...data.data,
            tenantClientAccounts: {
              create: {
                tenantId,
                status: 'ACTIVE'
              }
            }
          }
        });
      }
    },
    
    // Contact operations
    contacts: {
      findMany: (args?: any) => {
        return prisma.contact.findMany({
          ...args,
          where: {
            ...args?.where,
            account: {
              tenantClientAccounts: {
                some: { tenantId }
              }
            }
          }
        });
      }
    },
    
    // Deal operations
    deals: {
      findMany: (args?: any) => {
        return prisma.deal.findMany({
          ...args,
          where: {
            ...args?.where,
            account: {
              tenantClientAccounts: {
                some: { tenantId }
              }
            }
          }
        });
      }
    },
    
    // Demo operations
    demos: {
      findMany: (args?: any) => {
        return prisma.demo.findMany({
          ...args,
          where: {
            ...args?.where,
            account: {
              tenantClientAccounts: {
                some: { tenantId }
              }
            }
          }
        });
      }
    }
  };
}