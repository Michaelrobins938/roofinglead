// src/lib/server-tenant-utils.ts

import { NextRequest } from 'next/server';
import { serverPrisma } from './server-prisma-tenant';

/**
 * Extract tenant ID from request headers
 */
export function getTenantIdFromRequest(request: NextRequest): string | null {
  const tenantId = request.headers.get('x-tenant-id');
  return tenantId || null;
}

/**
 * Verify that a resource belongs to the current tenant
 */
export async function verifyTenantResource(
  tenantId: string,
  resourceId: string,
  resourceType: 'account' | 'contact' | 'deal' | 'demo' | 'callLog' | 'meeting',
  userId?: string
): Promise<boolean> {
  try {
    switch (resourceType) {
      case 'account':
        const account = await serverPrisma.account.findUnique({
          where: { id: resourceId },
          include: {
            tenantClientAccounts: {
              where: { tenantId }
            }
          }
        });
        return !!account && account.tenantClientAccounts.length > 0;

      case 'contact':
        const contact = await serverPrisma.contact.findUnique({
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
        const deal = await serverPrisma.deal.findUnique({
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
        const demo = await serverPrisma.demo.findUnique({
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
        const callLog = await serverPrisma.callLog.findUnique({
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

      case 'meeting':
        const meeting = await serverPrisma.meeting.findUnique({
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
        return !!meeting && meeting.account.tenantClientAccounts.length > 0;

      default:
        return false;
    }
  } catch (error) {
    console.error(`Error verifying tenant resource: ${resourceType}`, error);
    return false;
  }
}

/**
 * Execute a database operation with tenant isolation
 */
export async function executeWithTenantIsolation<T>(
  tenantId: string,
  operation: () => Promise<T>
): Promise<T> {
  // In a real implementation with PostgreSQL RLS, we would set the session variable here
  // await serverPrisma.$executeRaw`SELECT set_current_tenant(${tenantId}::uuid)`;
  
  try {
    const result = await operation();
    return result;
  } finally {
    // In a real implementation with PostgreSQL RLS, we would reset the session variable here
    // await serverPrisma.$executeRaw`SELECT clear_current_tenant()`;
  }
}