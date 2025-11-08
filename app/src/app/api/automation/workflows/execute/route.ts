// src/app/api/automation/workflows/execute/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { WorkflowEngine, WorkflowExecutionContext } from '@/lib/workflow-engine';
import { withTenantIsolation } from '@/lib/tenant-middleware';
import { prisma } from '@/lib/prisma-tenant';

export async function POST(request: NextRequest) {
  return withTenantIsolation(request, async (tenantId) => {
    try {
      const body = await request.json();
      const { workflowId, entityId, entityType, triggerData, variables } = body;

      if (!workflowId) {
        return NextResponse.json(
          { error: 'Workflow ID is required' },
          { status: 400 }
        );
      }

      // Verify workflow belongs to this tenant
      const workflow = await prisma.workflow.findFirst({
        where: {
          id: workflowId,
          tenantId
        }
      });

      if (!workflow) {
        return NextResponse.json(
          { error: 'Workflow not found in your tenant' },
          { status: 404 }
        );
      }

      // Prepare execution context
      const context: WorkflowExecutionContext = {
        workflowId,
        entityId,
        entityType,
        triggerData,
        variables
      };

      // Execute the workflow
      const result = await WorkflowEngine.executeWorkflow(context);

      return NextResponse.json(result);
    } catch (error) {
      console.error('Error executing workflow:', error);
      return NextResponse.json(
        { 
          error: 'Failed to execute workflow',
          message: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }
  });
}

export async function GET(request: NextRequest) {
  return withTenantIsolation(request, async (tenantId) => {
    try {
      // Get all workflow executions for this tenant
      const { searchParams } = new URL(request.url);
      const workflowId = searchParams.get('workflowId');
      const status = searchParams.get('status');
      const limit = parseInt(searchParams.get('limit') || '50');
      const offset = parseInt(searchParams.get('offset') || '0');

      const whereClause: any = { tenantId };
      if (workflowId) whereClause.workflowId = workflowId;
      if (status) whereClause.status = status;

      const executions = await prisma.workflowExecution.findMany({
        where: whereClause,
        include: {
          workflow: {
            select: {
              name: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset
      });

      const total = await prisma.workflowExecution.count({
        where: whereClause
      });

      return NextResponse.json({
        executions,
        total,
        limit,
        offset
      });
    } catch (error) {
      console.error('Error fetching workflow executions:', error);
      return NextResponse.json(
        { 
          error: 'Failed to fetch workflow executions',
          message: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }
  });
}