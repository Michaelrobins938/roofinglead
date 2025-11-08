// src/app/api/automation/actions/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { withTenantIsolation } from '@/lib/tenant-middleware';
import { prisma } from '@/lib/prisma-tenant';

export async function GET(request: NextRequest) {
  return withTenantIsolation(request, async (tenantId) => {
    try {
      const { searchParams } = new URL(request.url);
      const isSystem = searchParams.get('isSystem') === 'true';
      const category = searchParams.get('category');
      const isActive = searchParams.get('isActive');

      const whereClause: any = {};
      if (isSystem !== undefined) whereClause.isSystem = isSystem;
      if (category) whereClause.category = category;
      if (isActive !== undefined) whereClause.isActive = isActive === 'true';

      const actions = await prisma.workflowAction.findMany({
        where: whereClause,
        orderBy: { name: 'asc' }
      });

      return NextResponse.json({ actions });
    } catch (error) {
      console.error('Error fetching workflow actions:', error);
      return NextResponse.json(
        { 
          error: 'Failed to fetch workflow actions',
          message: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }
  });
}

export async function POST(request: NextRequest) {
  return withTenantIsolation(request, async (tenantId) => {
    try {
      const body = await request.json();
      const { name, description, category, icon, settingsSchema } = body;

      if (!name || !category) {
        return NextResponse.json(
          { error: 'Name and category are required' },
          { status: 400 }
        );
      }

      const action = await prisma.workflowAction.create({
        data: {
          name,
          description: description || '',
          category,
          icon: icon || '',
          settingsSchema: settingsSchema || null,
          isSystem: false, // Custom actions are not system actions
          isActive: true
        }
      });

      return NextResponse.json({ action });
    } catch (error) {
      console.error('Error creating workflow action:', error);
      return NextResponse.json(
        { 
          error: 'Failed to create workflow action',
          message: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }
  });
}

export async function PUT(request: NextRequest) {
  return withTenantIsolation(request, async (tenantId) => {
    try {
      const body = await request.json();
      const { id, name, description, category, icon, settingsSchema, isActive } = body;

      if (!id) {
        return NextResponse.json(
          { error: 'Action ID is required' },
          { status: 400 }
        );
      }

      // Check that this action belongs to the tenant or is a system action
      const existingAction = await prisma.workflowAction.findUnique({
        where: { id }
      });

      if (!existingAction) {
        return NextResponse.json(
          { error: 'Action not found' },
          { status: 404 }
        );
      }

      // Only allow modification of non-system actions
      if (existingAction.isSystem) {
        return NextResponse.json(
          { error: 'Cannot modify system actions' },
          { status: 403 }
        );
      }

      const updatedAction = await prisma.workflowAction.update({
        where: { id },
        data: {
          name: name || existingAction.name,
          description: description !== undefined ? description : existingAction.description,
          category: category || existingAction.category,
          icon: icon !== undefined ? icon : existingAction.icon,
          settingsSchema: settingsSchema !== undefined ? settingsSchema : existingAction.settingsSchema,
          isActive: isActive !== undefined ? isActive : existingAction.isActive
        }
      });

      return NextResponse.json({ action: updatedAction });
    } catch (error) {
      console.error('Error updating workflow action:', error);
      return NextResponse.json(
        { 
          error: 'Failed to update workflow action',
          message: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }
  });
}

export async function DELETE(request: NextRequest) {
  return withTenantIsolation(request, async (tenantId) => {
    try {
      const { searchParams } = new URL(request.url);
      const id = searchParams.get('id');

      if (!id) {
        return NextResponse.json(
          { error: 'Action ID is required' },
          { status: 400 }
        );
      }

      // Check that this action belongs to the tenant or is a system action
      const existingAction = await prisma.workflowAction.findUnique({
        where: { id }
      });

      if (!existingAction) {
        return NextResponse.json(
          { error: 'Action not found' },
          { status: 404 }
        );
      }

      // Only allow deletion of non-system actions
      if (existingAction.isSystem) {
        return NextResponse.json(
          { error: 'Cannot delete system actions' },
          { status: 403 }
        );
      }

      await prisma.workflowAction.delete({
        where: { id }
      });

      return NextResponse.json({ message: 'Action deleted successfully' });
    } catch (error) {
      console.error('Error deleting workflow action:', error);
      return NextResponse.json(
        { 
          error: 'Failed to delete workflow action',
          message: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }
  });
}