// src/lib/workflow-actions.ts

import { prisma } from '@/lib/prisma-tenant';
import { getCurrentTenantId } from '@/lib/tenant';
import { sendEmail } from '@/lib/email-service'; // Hypothetical email service
import { sendSms } from '@/lib/sms-service'; // Hypothetical SMS service
import { scheduleMeeting } from '@/lib/calendar-service'; // Hypothetical calendar service

export interface WorkflowAction {
  id: string;
  name: string;
  description: string;
  category: 'communication' | 'crm' | 'scheduling' | 'data' | 'custom';
  inputs: Array<{
    name: string;
    type: 'string' | 'number' | 'boolean' | 'select' | 'textarea';
    required: boolean;
    options?: string[]; // For select inputs
    defaultValue?: any;
  }>;
  execute: (params: Record<string, any>, context: any) => Promise<any>;
}

// Define all available actions for workflows
export const availableActions: WorkflowAction[] = [
  {
    id: 'send_email',
    name: 'Send Email',
    description: 'Send an email to a contact',
    category: 'communication',
    inputs: [
      { name: 'to', type: 'string', required: true },
      { name: 'subject', type: 'string', required: true },
      { name: 'body', type: 'textarea', required: true },
      { name: 'templateId', type: 'string', required: false }
    ],
    execute: async (params, context) => {
      // Send email using our email service
      const result = await sendEmail({
        to: params.to,
        subject: params.subject,
        body: params.body,
        templateId: params.templateId
      });

      return { success: true, messageId: result.messageId };
    }
  },
  {
    id: 'send_sms',
    name: 'Send SMS',
    description: 'Send an SMS to a contact',
    category: 'communication',
    inputs: [
      { name: 'to', type: 'string', required: true },
      { name: 'message', type: 'textarea', required: true }
    ],
    execute: async (params, context) => {
      // Send SMS using our SMS service
      const result = await sendSms({
        to: params.to,
        message: params.message
      });

      return { success: true, messageId: result.messageId };
    }
  },
  {
    id: 'create_task',
    name: 'Create Task',
    description: 'Create a task in the CRM',
    category: 'crm',
    inputs: [
      { name: 'title', type: 'string', required: true },
      { name: 'description', type: 'textarea', required: false },
      { name: 'assignee', type: 'string', required: false },
      { name: 'dueDate', type: 'string', required: false },
      { name: 'priority', type: 'select', required: false, options: ['low', 'medium', 'high'], defaultValue: 'medium' }
    ],
    execute: async (params, context) => {
      // Create a task in the CRM
      const task = await prisma.activity.create({
        data: {
          type: 'TASK',
          title: params.title,
          description: params.description,
          status: 'PENDING',
          assignedTo: params.assignee,
          dueDate: params.dueDate ? new Date(params.dueDate) : null,
          priority: params.priority || 'MEDIUM',
          accountId: context.accountId,
          contactId: context.contactId,
          tenantId: context.tenantId
        }
      });

      return { success: true, taskId: task.id };
    }
  },
  {
    id: 'update_contact',
    name: 'Update Contact',
    description: 'Update contact information',
    category: 'crm',
    inputs: [
      { name: 'field', type: 'select', required: true, options: ['status', 'priority', 'tags', 'notes'] },
      { name: 'value', type: 'string', required: true },
      { name: 'operation', type: 'select', required: false, options: ['set', 'add', 'remove'], defaultValue: 'set' }
    ],
    execute: async (params, context) => {
      // Update contact information based on field and operation
      const updates: any = {};
      
      switch (params.field) {
        case 'status':
          updates.status = params.value;
          break;
        case 'priority':
          updates.priority = params.value;
          break;
        case 'tags':
          // This would handle tag operations
          break;
        case 'notes':
          updates.notes = params.value;
          break;
        default:
          throw new Error(`Unknown field: ${params.field}`);
      }

      const contact = await prisma.contact.update({
        where: { id: context.contactId },
        data: updates
      });

      return { success: true, contactId: contact.id };
    }
  },
  {
    id: 'schedule_meeting',
    name: 'Schedule Meeting',
    description: 'Schedule a meeting with a contact',
    category: 'scheduling',
    inputs: [
      { name: 'title', type: 'string', required: true },
      { name: 'date', type: 'string', required: true },
      { name: 'startTime', type: 'string', required: true },
      { name: 'duration', type: 'number', required: true, defaultValue: 30 },
      { name: 'attendees', type: 'textarea', required: false }, // JSON string of attendee emails
      { name: 'location', type: 'string', required: false, defaultValue: 'Virtual' }
    ],
    execute: async (params, context) => {
      // Schedule a meeting using the calendar service
      const attendees = params.attendees ? JSON.parse(params.attendees) : [];
      
      const meeting = await scheduleMeeting({
        title: params.title,
        startDateTime: new Date(`${params.date}T${params.startTime}`),
        duration: params.duration,
        attendees: [context.contactEmail, ...attendees],
        location: params.location
      });

      // Create a calendar event in our system
      await prisma.calendarEvent.create({
        data: {
          title: params.title,
          start: new Date(`${params.date}T${params.startTime}`),
          end: new Date(new Date(`${params.date}T${params.startTime}`).getTime() + params.duration * 60000),
          location: params.location,
          attendees: attendees,
          status: 'CONFIRMED',
          accountId: context.accountId,
          contactId: context.contactId,
          tenantId: context.tenantId
        }
      });

      return { success: true, meetingId: meeting.id, calendarId: meeting.calendarEventId };
    }
  },
  {
    id: 'update_deal_stage',
    name: 'Update Deal Stage',
    description: 'Move a deal to a different stage',
    category: 'crm',
    inputs: [
      { name: 'dealId', type: 'string', required: true },
      { name: 'newStage', type: 'select', required: true, options: ['prospecting', 'qualification', 'proposal', 'negotiation', 'won', 'lost'] }
    ],
    execute: async (params, context) => {
      // Update the deal stage in the CRM
      const deal = await prisma.deal.update({
        where: { id: params.dealId },
        data: {
          stage: params.newStage.toUpperCase(),
          updatedAt: new Date()
        }
      });

      return { success: true, dealId: deal.id };
    }
  },
  {
    id: 'send_slack_notification',
    name: 'Send Slack Notification',
    description: 'Send a notification to a Slack channel',
    category: 'communication',
    inputs: [
      { name: 'channel', type: 'string', required: true },
      { name: 'message', type: 'textarea', required: true },
      { name: 'mention', type: 'string', required: false }
    ],
    execute: async (params, context) => {
      // Send a Slack notification (would need to implement Slack API integration)
      // For now, we'll just return success
      console.log(`Would send Slack message to ${params.channel}: ${params.message}`);
      
      return { success: true };
    }
  },
  {
    id: 'create_note',
    name: 'Create Note',
    description: 'Create a note attached to a contact or account',
    category: 'crm',
    inputs: [
      { name: 'title', type: 'string', required: true },
      { name: 'content', type: 'textarea', required: true },
      { name: 'entityType', type: 'select', required: true, options: ['contact', 'account'], defaultValue: 'contact' }
    ],
    execute: async (params, context) => {
      // Create a note in the CRM
      if (params.entityType === 'contact') {
        await prisma.communication.create({
          data: {
            type: 'NOTE',
            title: params.title,
            content: params.content,
            direction: 'INTERNAL',
            accountId: context.accountId,
            contactId: context.contactId,
            tenantId: context.tenantId,
            createdAt: new Date()
          }
        });
      } else if (params.entityType === 'account') {
        await prisma.communication.create({
          data: {
            type: 'NOTE',
            title: params.title,
            content: params.content,
            direction: 'INTERNAL',
            accountId: context.accountId,
            tenantId: context.tenantId,
            createdAt: new Date()
          }
        });
      }

      return { success: true };
    }
  }
];

// Function to execute a specific action
export const executeWorkflowAction = async (
  actionId: string,
  params: Record<string, any>,
  context: any
) => {
  const action = availableActions.find(a => a.id === actionId);
  
  if (!action) {
    throw new Error(`Action not found: ${actionId}`);
  }

  try {
    // Execute the action
    const result = await action.execute(params, context);
    
    return {
      success: true,
      result,
      actionId,
      executedAt: new Date()
    };
  } catch (error) {
    console.error(`Error executing action ${actionId}:`, error);
    return {
      success: false,
      error: (error as Error).message,
      actionId,
      executedAt: new Date()
    };
  }
};

// Function to get all available actions, potentially filtered by category
export const getAvailableActions = (category?: string) => {
  if (category) {
    return availableActions.filter(action => action.category === category);
  }
  return availableActions;
};

// Function to validate action parameters
export const validateActionParams = (actionId: string, params: Record<string, any>) => {
  const action = availableActions.find(a => a.id === actionId);
  
  if (!action) {
    throw new Error(`Action not found: ${actionId}`);
  }

  // Check required parameters
  for (const input of action.inputs) {
    if (input.required && (params[input.name] === undefined || params[input.name] === null || params[input.name] === '')) {
      throw new Error(`Missing required parameter: ${input.name}`);
    }
  }

  return true;
};