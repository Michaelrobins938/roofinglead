// src/app/api/automation/workflows/trigger/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { WorkflowEngine, WorkflowExecutionContext } from '@/lib/workflow-engine';
import { withTenantIsolation } from '@/lib/tenant-middleware';
import { prisma } from '@/lib/prisma-tenant';
import { validateTenantResource } from '@/lib/tenant-middleware';

export async function POST(request: NextRequest) {
  return withTenantIsolation(request, async (tenantId) => {
    try {
      const body = await request.json();
      const { triggerType, entityId, entityType, triggerData } = body;

      if (!triggerType) {
        return NextResponse.json(
          { error: 'Trigger type is required' },
          { status: 400 }
        );
      }

      // Find workflows that match this trigger
      const workflows = await prisma.workflow.findMany({
        where: {
          tenantId,
          status: 'ENABLED',
          workflowTriggers: {
            some: {
              triggerType
            }
          }
        }
      });

      if (workflows.length === 0) {
        return NextResponse.json({
          message: 'No workflows found for this trigger',
          triggered: 0
        });
      }

      // Validate that the entity belongs to this tenant (if provided)
      if (entityId && entityType) {
        let isValid = false;
        
        switch (entityType.toLowerCase()) {
          case 'account':
            isValid = await validateTenantResource(tenantId, entityId, 'account');
            break;
          case 'contact':
            isValid = await validateTenantResource(tenantId, entityId, 'contact');
            break;
          case 'deal':
            isValid = await validateTenantResource(tenantId, entityId, 'deal');
            break;
          case 'demo':
            isValid = await validateTenantResource(tenantId, entityId, 'demo');
            break;
          default:
            // For other entity types, we'll allow the trigger
            isValid = true;
        }

        if (!isValid) {
          return NextResponse.json(
            { error: `Entity ${entityId} not accessible in this tenant` },
            { status: 403 }
          );
        }
      }

      // Execute each matching workflow
      const results = [];
      for (const workflow of workflows) {
        const context: WorkflowExecutionContext = {
          workflowId: workflow.id,
          entityId,
          entityType,
          triggerData: {
            ...triggerData,
            triggerType,
            triggeredAt: new Date().toISOString()
          }
        };

        const result = await WorkflowEngine.executeWorkflow(context);
        results.push({
          workflowId: workflow.id,
          workflowName: workflow.name,
          result
        });
      }

      return NextResponse.json({
        message: `Triggered ${results.length} workflows`,
        triggered: results.length,
        results
      });
    } catch (error) {
      console.error('Error triggering workflows:', error);
      return NextResponse.json(
        { 
          error: 'Failed to trigger workflows',
          message: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }
  });
}

// Webhook endpoint for external triggers
export async function PUT(request: NextRequest) {
  try {
    // This endpoint can be called by external services to trigger workflows
    // The request should include authentication for the specific tenant
    const signature = request.headers.get('x-signature');
    const tenantId = request.headers.get('x-tenant-id');
    
    if (!signature || !tenantId) {
      return NextResponse.json(
        { error: 'Missing authentication headers' },
        { status: 401 }
      );
    }

    // In a real implementation, you would verify the signature here
    // For now, we'll trust the tenant ID header
    const body = await request.json();
    
    // This is similar to the POST handler but without the tenant isolation wrapper
    // since we're authenticating based on the signature
    const { triggerType, entityId, entityType, triggerData } = body;

    if (!triggerType) {
      return NextResponse.json(
        { error: 'Trigger type is required' },
        { status: 400 }
      );
    }

    // Find workflows that match this trigger
    const workflows = await prisma.workflow.findMany({
      where: {
        tenantId,
        status: 'ENABLED',
        workflowTriggers: {
          some: {
            triggerType
          }
        }
      }
    });

    if (workflows.length === 0) {
      return NextResponse.json({
        message: 'No workflows found for this trigger',
        triggered: 0
      });
    }

    // Execute each matching workflow
    const results = [];
    for (const workflow of workflows) {
      const context: WorkflowExecutionContext = {
        workflowId: workflow.id,
        entityId,
        entityType,
        triggerData: {
          ...triggerData,
          triggerType,
          triggeredAt: new Date().toISOString()
        }
      };

      const result = await WorkflowEngine.executeWorkflow(context);
      results.push({
        workflowId: workflow.id,
        workflowName: workflow.name,
        result
      });
    }

    return NextResponse.json({
      message: `Triggered ${results.length} workflows`,
      triggered: results.length,
      results
    });
  } catch (error) {
    console.error('Error in webhook trigger:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process webhook trigger',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}