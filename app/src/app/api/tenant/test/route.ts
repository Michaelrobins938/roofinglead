// src/app/api/tenant/test/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma-tenant';
import { getCurrentTenantId, getCurrentTenant } from '@/lib/tenant';

export async function GET(request: NextRequest) {
  try {
    // Get current tenant context
    const tenantId = await getCurrentTenantId();
    const tenant = await getCurrentTenant();
    
    if (!tenantId) {
      return NextResponse.json(
        { 
          error: 'No tenant context found', 
          message: 'Request does not contain tenant information' 
        },
        { status: 400 }
      );
    }
    
    if (!tenant) {
      return NextResponse.json(
        { 
          error: 'Tenant not found', 
          message: 'Tenant does not exist or is inactive' 
        },
        { status: 404 }
      );
    }
    
    // Perform a test query to verify tenant isolation
    const testAccounts = await prisma.account.findMany({
      where: {
        tenantClientAccounts: {
          some: { tenantId }
        }
      },
      take: 5, // Just get a few to verify access
      select: {
        id: true,
        name: true,
        createdAt: true
      }
    });
    
    // Verify that we can access tenant settings
    const tenantSettingsCount = await prisma.tenantSetting.count({
      where: { tenantId }
    });
    
    // Verify that we can access tenant client accounts
    const tenantClientAccountsCount = await prisma.tenantClientAccount.count({
      where: { tenantId }
    });
    
    return NextResponse.json({
      success: true,
      tenant: {
        id: tenant.id,
        name: tenant.name,
        subdomain: tenant.subdomain,
        isWhiteLabel: tenant.isWhiteLabel,
        isActive: tenant.isActive
      },
      tenantContext: {
        settings: tenantSettingsCount,
        clientAccounts: tenantClientAccountsCount
      },
      testData: {
        accountsAccessible: testAccounts.length,
        sampleAccounts: testAccounts
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Tenant test error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error during tenant test',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const tenantId = await getCurrentTenantId();
    const tenant = await getCurrentTenant();
    
    if (!tenantId || !tenant) {
      return NextResponse.json(
        { error: 'No tenant context' },
        { status: 400 }
      );
    }
    
    // Parse request body
    const body = await request.json();
    const { action, testData } = body;
    
    switch (action) {
      case 'createTestAccount':
        // Create a test account for this tenant
        const testAccount = await prisma.account.create({
          data: {
            name: testData?.name || `Test Account - ${Date.now()}`,
            city: testData?.city || 'Test City',
            website: testData?.website || 'https://test.example.com',
            source: 'Tenant Test',
            status: 'ACTIVE',
            tenantClientAccounts: {
              create: {
                tenantId,
                status: 'ACTIVE'
              }
            }
          },
          include: {
            tenantClientAccounts: true
          }
        });
        
        return NextResponse.json({
          success: true,
          message: 'Test account created successfully',
          account: testAccount
        });
        
      case 'validateResourceAccess':
        // Test that we can only access resources from the correct tenant
        if (!testData?.accountId) {
          return NextResponse.json(
            { error: 'accountId is required for validation' },
            { status: 400 }
          );
        }
        
        // Try to access the account
        const account = await prisma.account.findUnique({
          where: { id: testData.accountId },
          include: {
            tenantClientAccounts: {
              where: { tenantId }
            }
          }
        });
        
        if (!account) {
          return NextResponse.json({
            success: false,
            message: 'Account not found or not accessible by this tenant',
            accessible: false
          });
        }
        
        const isAccessible = account.tenantClientAccounts.length > 0;
        
        return NextResponse.json({
          success: true,
          message: isAccessible 
            ? 'Account is accessible by this tenant' 
            : 'Account is not accessible by this tenant (proper isolation)',
          accessible: isAccessible,
          account: {
            id: account.id,
            name: account.name,
            tenantAccess: account.tenantClientAccounts.length > 0
          }
        });
        
      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Tenant test POST error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error during tenant test POST',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}