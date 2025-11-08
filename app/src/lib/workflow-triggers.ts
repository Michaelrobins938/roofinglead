// src/lib/workflow-triggers.ts

import { prisma } from '@/lib/prisma-tenant';

export interface WorkflowTrigger {
  id: string;
  name: string;
  description: string;
  category: 'lead' | 'deal' | 'communication' | 'scheduling' | 'custom';
  eventType: string; // The event that triggers this
  parameters: Array<{
    name: string;
    type: 'string' | 'number' | 'boolean' | 'json';
    required: boolean;
    description: string;
  }>;
  validate: (eventData: any) => boolean; // Function to validate if the trigger should fire
  extractContext: (eventData: any) => any; // Function to extract context from event data
}

// Define all available triggers for workflows
const availableTriggers: WorkflowTrigger[] = [
  {
    id: 'new_lead',
    name: 'New Lead Created',
    description: 'Triggered when a new lead is created in the system',
    category: 'lead',
    eventType: 'lead.created',
    parameters: [
      { name: 'vertical', type: 'string', required: false, description: 'Vertical of the lead' },
      { name: 'city', type: 'string', required: false, description: 'City of the lead' }
    ],
    validate: (eventData) => {
      // Check if the event has the right structure
      return eventData && eventData.leadId && eventData.accountId;
    },
    extractContext: (eventData) => {
      return {
        accountId: eventData.accountId,
        contactId: eventData.contactId,
        leadId: eventData.leadId,
        tenantId: eventData.tenantId,
        lead: eventData.lead
      };
    }
  },
  {
    id: 'lead_status_changed',
    name: 'Lead Status Changed',
    description: 'Triggered when a lead changes status',
    category: 'lead',
    eventType: 'lead.status.changed',
    parameters: [
      { name: 'fromStatus', type: 'string', required: false, description: 'Previous status' },
      { name: 'toStatus', type: 'string', required: true, description: 'New status' }
    ],
    validate: (eventData) => {
      return eventData && 
             eventData.leadId && 
             eventData.oldStatus !== undefined && 
             eventData.newStatus !== undefined;
    },
    extractContext: (eventData) => {
      return {
        accountId: eventData.accountId,
        contactId: eventData.contactId,
        leadId: eventData.leadId,
        tenantId: eventData.tenantId,
        oldStatus: eventData.oldStatus,
        newStatus: eventData.newStatus,
        lead: eventData.lead
      };
    }
  },
  {
    id: 'deal_stage_changed',
    name: 'Deal Stage Changed',
    description: 'Triggered when a deal moves to a different stage',
    category: 'deal',
    eventType: 'deal.stage.changed',
    parameters: [
      { name: 'fromStage', type: 'string', required: false, description: 'Previous stage' },
      { name: 'toStage', type: 'string', required: true, description: 'New stage' }
    ],
    validate: (eventData) => {
      return eventData && 
             eventData.dealId && 
             eventData.accountId &&
             eventData.oldStage !== undefined && 
             eventData.newStage !== undefined;
    },
    extractContext: (eventData) => {
      return {
        accountId: eventData.accountId,
        dealId: eventData.dealId,
        tenantId: eventData.tenantId,
        oldStage: eventData.oldStage,
        newStage: eventData.newStage,
        deal: eventData.deal
      };
    }
  },
  {
    id: 'email_opened',
    name: 'Email Opened',
    description: 'Triggered when a recipient opens an email',
    category: 'communication',
    eventType: 'email.opened',
    parameters: [
      { name: 'templateId', type: 'string', required: false, description: 'Email template ID' },
      { name: 'campaignId', type: 'string', required: false, description: 'Campaign ID' }
    ],
    validate: (eventData) => {
      return eventData && 
             eventData.communicationId && 
             eventData.contactId;
    },
    extractContext: (eventData) => {
      return {
        accountId: eventData.accountId,
        contactId: eventData.contactId,
        communicationId: eventData.communicationId,
        tenantId: eventData.tenantId,
        email: eventData.email
      };
    }
  },
  {
    id: 'sms_replied',
    name: 'SMS Replied',
    description: 'Triggered when a recipient replies to an SMS',
    category: 'communication',
    eventType: 'sms.replied',
    parameters: [
      { name: 'messageId', type: 'string', required: false, description: 'Original message ID' }
    ],
    validate: (eventData) => {
      return eventData && 
             eventData.messageId && 
             eventData.contactId && 
             eventData.response;
    },
    extractContext: (eventData) => {
      return {
        accountId: eventData.accountId,
        contactId: eventData.contactId,
        messageId: eventData.messageId,
        response: eventData.response,
        tenantId: eventData.tenantId,
        sms: eventData.sms
      };
    }
  },
  {
    id: 'demo_scheduled',
    name: 'Demo Scheduled',
    description: 'Triggered when a demo is scheduled',
    category: 'scheduling',
    eventType: 'demo.scheduled',
    parameters: [
      { name: 'calendarId', type: 'string', required: false, description: 'Calendar ID' },
      { name: 'meetingType', type: 'string', required: false, description: 'Type of meeting' }
    ],
    validate: (eventData) => {
      return eventData && 
             eventData.meetingId && 
             eventData.accountId && 
             eventData.scheduledTime;
    },
    extractContext: (eventData) => {
      return {
        accountId: eventData.accountId,
        contactId: eventData.contactId,
        meetingId: eventData.meetingId,
        scheduledTime: eventData.scheduledTime,
        tenantId: eventData.tenantId,
        meeting: eventData.meeting
      };
    }
  },
  {
    id: 'call_completed',
    name: 'Call Completed',
    description: 'Triggered when a call is completed',
    category: 'communication',
    eventType: 'call.completed',
    parameters: [
      { name: 'outcome', type: 'string', required: false, description: 'Call outcome' },
      { name: 'duration', type: 'number', required: false, description: 'Call duration in seconds' }
    ],
    validate: (eventData) => {
      return eventData && 
             eventData.callId && 
             eventData.contactId && 
             eventData.outcome;
    },
    extractContext: (eventData) => {
      return {
        accountId: eventData.accountId,
        contactId: eventData.contactId,
        callId: eventData.callId,
        outcome: eventData.outcome,
        duration: eventData.duration,
        tenantId: eventData.tenantId,
        call: eventData.call
      };
    }
  },
  {
    id: 'deal_closed_won',
    name: 'Deal Closed Won',
    description: 'Triggered when a deal is marked as won',
    category: 'deal',
    eventType: 'deal.closed.won',
    parameters: [
      { name: 'amount', type: 'number', required: false, description: 'Deal amount' },
      { name: 'product', type: 'string', required: false, description: 'Product/service sold' }
    ],
    validate: (eventData) => {
      return eventData && 
             eventData.dealId && 
             eventData.accountId && 
             eventData.amount;
    },
    extractContext: (eventData) => {
      return {
        accountId: eventData.accountId,
        dealId: eventData.dealId,
        amount: eventData.amount,
        tenantId: eventData.tenantId,
        deal: eventData.deal
      };
    }
  },
  {
    id: 'form_submitted',
    name: 'Form Submitted',
    description: 'Triggered when a form is submitted',
    category: 'lead',
    eventType: 'form.submitted',
    parameters: [
      { name: 'formId', type: 'string', required: true, description: 'Form identifier' },
      { name: 'source', type: 'string', required: false, description: 'Where form was submitted' }
    ],
    validate: (eventData) => {
      return eventData && 
             eventData.formId && 
             eventData.formData;
    },
    extractContext: (eventData) => {
      return {
        formId: eventData.formId,
        formData: eventData.formData,
        source: eventData.source,
        tenantId: eventData.tenantId,
        ...eventData.context // Add any additional context from the form submission
      };
    }
  },
  {
    id: 'payment_received',
    name: 'Payment Received',
    description: 'Triggered when a payment is received for a deal',
    category: 'deal',
    eventType: 'payment.received',
    parameters: [
      { name: 'amount', type: 'number', required: true, description: 'Payment amount' },
      { name: 'method', type: 'string', required: false, description: 'Payment method' }
    ],
    validate: (eventData) => {
      return eventData && 
             eventData.paymentId && 
             eventData.dealId && 
             eventData.amount;
    },
    extractContext: (eventData) => {
      return {
        accountId: eventData.accountId,
        dealId: eventData.dealId,
        paymentId: eventData.paymentId,
        amount: eventData.amount,
        method: eventData.method,
        tenantId: eventData.tenantId,
        payment: eventData.payment
      };
    }
  }
];

// Function to check if a trigger condition is met
export const checkTriggerConditions = (
  triggerType: string, 
  eventData: any, 
  conditions?: Record<string, any>
): boolean => {
  // Find the trigger by type from availableTriggers
  const trigger = availableTriggers.find(t => t.eventType === triggerType);
  if (!trigger) {
    console.error(`Trigger not found for type: ${triggerType}`);
    return false;
  }

  // Validate the basic structure of the event data
  if (!trigger.validate(eventData)) {
    return false;
  }

  // If no conditions are specified, trigger fires
  if (!conditions || Object.keys(conditions).length === 0) {
    return true;
  }

  // Check each condition
  for (const [key, value] of Object.entries(conditions)) {
    // If the event data doesn't have this field, continue
    if (eventData[key] === undefined) continue;
    
    // Check if the value matches
    if (eventData[key] !== value) {
      return false;
    }
  }

  return true;
};

// Function to get context from event data
export const getContextFromEvent = (triggerType: string, eventData: any): any => {
  const trigger = availableTriggers.find(t => t.eventType === triggerType);
  if (!trigger) {
    console.error(`Trigger not found for type: ${triggerType}`);
    return null;
  }

  // Validate the event data first
  if (!trigger.validate(eventData)) {
    console.error(`Invalid event data for trigger: ${triggerType}`);
    return null;
  }

  return trigger.extractContext(eventData);
};

// Function to get all available triggers
export const getAllTriggers = (): WorkflowTrigger[] => {
  return availableTriggers;
};

// Function to get triggers by category
export const getTriggersByCategory = (category: string): WorkflowTrigger[] => {
  return availableTriggers.filter(trigger => trigger.category === category);
};

// Function to get a specific trigger by ID
export const getTriggerById = (id: string): WorkflowTrigger | undefined => {
  return availableTriggers.find(trigger => trigger.id === id);
};

// Function to handle events and check if they trigger any workflows
export const handleEvent = async (eventType: string, eventData: any) => {
  try {
    // Find all active workflows that could be triggered by this event
    const potentialWorkflows = await prisma.workflow.findMany({
      where: {
        status: 'ENABLED',
        triggers: {
          path: '$[*].type', // Look at the type property of any trigger in the array
          equals: eventType
        }
      },
      include: {
        workflowTriggers: true
      }
    });

    for (const workflow of potentialWorkflows) {
      // Find triggers in this workflow that match the event type
      const matchingTriggers = workflow.workflowTriggers.filter(trigger => 
        trigger.triggerType === eventType || trigger.eventType === eventType
      );
      
      for (const trigger of matchingTriggers) {
        // Check if the event data meets the specific conditions for this workflow
        if (checkTriggerConditions(eventType, eventData, trigger.conditions as any)) {
          // Extract context from the event data
          const context = getContextFromEvent(eventType, eventData);
          
          if (context) {
            // Create a workflow execution entry
            const execution = await prisma.workflowExecution.create({
              data: {
                workflowId: workflow.id,
                workflowVersion: workflow.version,
                status: 'PENDING',
                triggerEvent: eventType,
                triggerData: eventData,
                tenantId: context.tenantId || eventData.tenantId
              }
            });

            // Import and execute the workflow execution engine
            const { executeWorkflow } = await import('./workflow-execution');
            await executeWorkflow(workflow.id, context, execution.id);
          }
        }
      }
    }
    
    return { success: true, workflowsTriggered: potentialWorkflows.length };
  } catch (error) {
    console.error('Error handling event:', error);
    return { success: false, error: (error as Error).message };
  }
};

// Function to initialize event listeners
export const initializeEventListeners = () => {
  console.log('Initializing event listeners for workflow triggers...');
  
  // In a real implementation, you would set up event listeners here
  // This could be through:
  // - WebSocket connections
  // - Message queues (like BullMQ)
  // - Database triggers
  // - Event buses (like EventEmitter)
  
  // For now, we'll just log that the listeners are initialized
  return { success: true, message: 'Event listeners initialized' };
};

// Function to register a new trigger condition for a workflow
export const addWorkflowTrigger = async (
  workflowId: string,
  triggerType: string,
  conditions?: Record<string, any>,
  config?: any
) => {
  try {
    // Check if trigger type is valid
    const trigger = getTriggerById(triggerType);
    if (!trigger) {
      throw new Error(`Invalid trigger type: ${triggerType}`);
    }

    // Create the workflow trigger
    const workflowTrigger = await prisma.workflowTrigger.create({
      data: {
        workflowId,
        triggerType: triggerType,
        conditions: conditions || {},
        config: config || {},
        isActive: true
      }
    });

    return { success: true, trigger: workflowTrigger };
  } catch (error) {
    console.error('Error adding workflow trigger:', error);
    return { success: false, error: (error as Error).message };
  }
};

// Function to get all triggers for a workflow
export const getWorkflowTriggers = async (workflowId: string) => {
  try {
    const triggers = await prisma.workflowTrigger.findMany({
      where: { workflowId }
    });
    
    return { success: true, triggers };
  } catch (error) {
    console.error('Error getting workflow triggers:', error);
    return { success: false, error: (error as Error).message };
  }
};

// Function to remove a trigger from a workflow
export const removeWorkflowTrigger = async (triggerId: string) => {
  try {
    await prisma.workflowTrigger.delete({
      where: { id: triggerId }
    });
    
    return { success: true };
  } catch (error) {
    console.error('Error removing workflow trigger:', error);
    return { success: false, error: (error as Error).message };
  }
};