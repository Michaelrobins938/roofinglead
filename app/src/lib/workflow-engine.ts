// src/lib/workflow-engine.ts

import { prisma } from './prisma-tenant';
import { getCurrentTenantId } from './tenant';
import { WorkflowExecutionStatus, WorkflowActionStatus } from '@prisma/client';

export interface WorkflowExecutionContext {
  workflowId: string;
  entityId?: string; // ID of the entity that triggered the workflow (e.g., lead ID)
  entityType?: string; // Type of entity (e.g., 'lead', 'deal', 'contact')
  triggerData?: any; // Data from the trigger event
  variables?: Record<string, any>;
}

export interface WorkflowExecutionResult {
  success: boolean;
  executionId: string;
  error?: string;
  executedSteps?: number;
}

export class WorkflowEngine {
  /**
   * Execute a workflow with the provided context
   */
  static async executeWorkflow(context: WorkflowExecutionContext): Promise<WorkflowExecutionResult> {
    try {
      const tenantId = await getCurrentTenantId();
      if (!tenantId) {
        throw new Error('No tenant context available');
      }

      // Fetch the workflow definition
      const workflow = await prisma.workflow.findFirst({
        where: {
          id: context.workflowId,
          tenantId,
          status: 'ENABLED' // Only execute enabled workflows
        },
        include: {
          workflowVariables: true
        }
      });

      if (!workflow) {
        throw new Error(`Workflow ${context.workflowId} not found or not enabled`);
      }

      // Create a workflow execution record
      const execution = await prisma.workflowExecution.create({
        data: {
          workflowId: context.workflowId,
          workflowVersion: workflow.version,
          accountId: context.entityType === 'account' ? context.entityId : undefined,
          contactId: context.entityType === 'contact' ? context.entityId : undefined,
          status: WorkflowExecutionStatus.PENDING,
          triggerEvent: context.triggerData,
          variablesSnapshot: context.variables || {},
          tenantId
        }
      });

      // Initialize execution context with workflow variables
      let executionContext = {
        ...context,
        variables: {
          ...workflow.workflowVariables.reduce((acc, variable) => {
            acc[variable.name] = variable.defaultValue || null;
            return acc;
          }, {} as Record<string, any>),
          ...context.variables || {}
        },
        executionId: execution.id
      };

      // Execute workflow steps
      const result = await this.executeWorkflowSteps(
        workflow.id,
        workflow.steps as any,
        executionContext
      );

      // Update execution status
      await prisma.workflowExecution.update({
        where: { id: execution.id },
        data: {
          status: result.success 
            ? WorkflowExecutionStatus.COMPLETED 
            : WorkflowExecutionStatus.FAILED,
          completedAt: new Date(),
          executionLog: {
            executedSteps: result.executedSteps,
            error: result.error
          }
        }
      });

      return {
        success: result.success,
        executionId: execution.id,
        executedSteps: result.executedSteps,
        error: result.error
      };
    } catch (error) {
      console.error('Error executing workflow:', error);
      
      // Update execution status to failed
      if (context.hasOwnProperty('executionId')) {
        await prisma.workflowExecution.update({
          where: { id: (context as any).executionId },
          data: {
            status: WorkflowExecutionStatus.FAILED,
            completedAt: new Date(),
            error: (error as Error).message
          }
        });
      }

      return {
        success: false,
        executionId: '',
        error: (error as Error).message
      };
    }
  }

  /**
   * Execute the steps of a workflow
   */
  private static async executeWorkflowSteps(
    workflowId: string,
    steps: any[],
    context: WorkflowExecutionContext & { executionId: string }
  ): Promise<{ success: boolean; executedSteps: number; error?: string }> {
    let executedSteps = 0;
    let success = true;
    let error: string | undefined;

    try {
      // Process each step in the workflow
      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        
        // Execute the current step
        const stepResult = await this.executeStep(step, context);
        
        if (!stepResult.success) {
          success = false;
          error = stepResult.error;
          break;
        }
        
        executedSteps++;
        
        // Handle delays by scheduling the next step for later execution
        if (step.type === 'delay') {
          await this.scheduleNextStep(workflowId, steps, i + 1, context, step.config);
          break; // Stop execution for now, next step will be executed later
        }
      }
    } catch (err) {
      success = false;
      error = (err as Error).message;
    }

    return { success, executedSteps, error };
  }

  /**
   * Execute a single step in the workflow
   */
  private static async executeStep(
    step: any,
    context: WorkflowExecutionContext & { executionId: string }
  ): Promise<{ success: boolean; error?: string }> {
    try {
      switch (step.type) {
        case 'action':
          return await this.executeActionStep(step, context);
        case 'condition':
          return await this.executeConditionStep(step, context);
        case 'delay':
          return { success: true }; // Delay is handled separately
        default:
          return { success: false, error: `Unknown step type: ${step.type}` };
      }
    } catch (error) {
      console.error(`Error executing step ${step.id}:`, error);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Execute an action step
   */
  private static async executeActionStep(
    step: any,
    context: WorkflowExecutionContext & { executionId: string }
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Create action execution record
      const actionExecution = await prisma.workflowActionExecution.create({
        data: {
          executionId: context.executionId,
          actionId: step.config.actionId || 'generic-action',
          status: WorkflowActionStatus.PENDING,
          inputParameters: step.config
        }
      });

      // Update status to executing
      await prisma.workflowActionExecution.update({
        where: { id: actionExecution.id },
        data: { status: WorkflowActionStatus.EXECUTING }
      });

      // Execute the specific action based on its type
      let result;
      switch (step.config.actionType) {
        case 'send_email':
          result = await this.executeSendEmailAction(step.config, context);
          break;
        case 'send_sms':
          result = await this.executeSendSmsAction(step.config, context);
          break;
        case 'update_contact':
          result = await this.executeUpdateContactAction(step.config, context);
          break;
        case 'schedule_meeting':
          result = await this.executeScheduleMeetingAction(step.config, context);
          break;
        default:
          result = { success: false, error: `Unknown action type: ${step.config.actionType}` };
      }

      // Update action execution status
      await prisma.workflowActionExecution.update({
        where: { id: actionExecution.id },
        data: {
          status: result.success ? WorkflowActionStatus.COMPLETED : WorkflowActionStatus.FAILED,
          completedAt: new Date(),
          outputResult: result.output || null,
          error: result.error || null
        }
      });

      return result;
    } catch (error) {
      console.error(`Error executing action step ${step.id}:`, error);
      
      // Update action execution status to failed
      await prisma.workflowActionExecution.update({
        where: { id: (context as any).actionExecutionId || '' },
        data: {
          status: WorkflowActionStatus.FAILED,
          completedAt: new Date(),
          error: (error as Error).message
        }
      });

      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Execute a condition step
   */
  private static async executeConditionStep(
    step: any,
    context: WorkflowExecutionContext & { executionId: string }
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // For now, we'll implement basic condition checking
      // In a real implementation, this would evaluate complex conditions
      const condition = step.config.condition;
      
      // Example: evaluate a simple condition
      if (condition && condition.field && condition.operator && condition.value !== undefined) {
        const fieldValue = context.variables?.[condition.field] || 
                          this.getEntityFieldValue(condition.field, context);
        
        let conditionResult = false;
        
        switch (condition.operator) {
          case 'equals':
            conditionResult = fieldValue === condition.value;
            break;
          case 'not_equals':
            conditionResult = fieldValue !== condition.value;
            break;
          case 'greater_than':
            conditionResult = Number(fieldValue) > Number(condition.value);
            break;
          case 'less_than':
            conditionResult = Number(fieldValue) < Number(condition.value);
            break;
          case 'contains':
            conditionResult = String(fieldValue).includes(String(condition.value));
            break;
          default:
            return { success: false, error: `Unsupported operator: ${condition.operator}` };
        }
        
        // Update context based on condition result
        context.variables = {
          ...context.variables,
          [`${step.id}_result`]: conditionResult
        };
        
        return { success: true };
      }
      
      return { success: false, error: 'Invalid condition configuration' };
    } catch (error) {
      console.error(`Error evaluating condition step ${step.id}:`, error);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Schedule a step to execute after a delay
   */
  private static async scheduleNextStep(
    workflowId: string,
    steps: any[],
    nextStepIndex: number,
    context: WorkflowExecutionContext & { executionId: string },
    delayConfig: any
  ): Promise<void> {
    if (nextStepIndex >= steps.length) {
      // No more steps to execute
      await prisma.workflowExecution.update({
        where: { id: context.executionId },
        data: {
          status: WorkflowExecutionStatus.COMPLETED,
          completedAt: new Date()
        }
      });
      return;
    }

    // Calculate when the next step should execute
    const delayDuration = delayConfig.duration || 1; // Default to 1 hour
    const delayUnit = delayConfig.unit || 'hours'; // Default to hours
    
    let delayMs = delayDuration * 60 * 60 * 1000; // Default to hours
    
    switch (delayUnit) {
      case 'minutes':
        delayMs = delayDuration * 60 * 1000;
        break;
      case 'hours':
        delayMs = delayDuration * 60 * 60 * 1000;
        break;
      case 'days':
        delayMs = delayDuration * 24 * 60 * 60 * 1000;
        break;
    }
    
    const scheduledAt = new Date(Date.now() + delayMs);
    
    // Create a scheduled action for the next step
    await prisma.workflowSchedule.create({
      data: {
        workflowId,
        executionId: context.executionId,
        scheduledAt,
        status: 'PENDING',
        action: {
          stepIndex: nextStepIndex,
          step: steps[nextStepIndex]
        },
        context: {
          ...context,
          nextStepIndex
        }
      }
    });
  }

  /**
   * Execute a send email action
   */
  private static async executeSendEmailAction(
    config: any,
    context: WorkflowExecutionContext
  ): Promise<{ success: boolean; error?: string; output?: any }> {
    // This is where you'd integrate with your email service
    // For now, we'll simulate the email sending
    
    try {
      // In a real implementation, you would:
      // 1. Get recipient from context
      // 2. Format email using template and context variables
      // 3. Send email via SendGrid, SMTP, etc.
      
      console.log(`Sending email:`, {
        to: config.to || context.variables?.email,
        subject: config.subject,
        template: config.templateId
      });
      
      return { success: true, output: { messageId: `msg-${Date.now()}` } };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Execute a send SMS action
   */
  private static async executeSendSmsAction(
    config: any,
    context: WorkflowExecutionContext
  ): Promise<{ success: boolean; error?: string; output?: any }> {
    // This is where you'd integrate with your SMS service
    // For now, we'll simulate the SMS sending
    
    try {
      // In a real implementation, you would:
      // 1. Get recipient from context
      // 2. Format SMS using context variables
      // 3. Send SMS via Twilio, etc.
      
      console.log(`Sending SMS:`, {
        to: config.to || context.variables?.phone,
        message: config.message
      });
      
      return { success: true, output: { messageId: `sms-${Date.now()}` } };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Execute an update contact action
   */
  private static async executeUpdateContactAction(
    config: any,
    context: WorkflowExecutionContext
  ): Promise<{ success: boolean; error?: string; output?: any }> {
    try {
      if (!context.entityId) {
        return { success: false, error: 'No entity ID provided to update' };
      }

      // In a real implementation, you would update the contact in the database
      console.log(`Updating contact ${context.entityId}:`, config);
      
      // Update variables in context
      if (config.field && config.value !== undefined) {
        context.variables = {
          ...context.variables,
          [config.field]: config.value
        };
      }
      
      return { success: true, output: { updatedEntityId: context.entityId } };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Execute a schedule meeting action
   */
  private static async executeScheduleMeetingAction(
    config: any,
    context: WorkflowExecutionContext
  ): Promise<{ success: boolean; error?: string; output?: any }> {
    try {
      // In a real implementation, you would integrate with calendar systems
      console.log(`Scheduling meeting:`, config);
      
      return { success: true, output: { meetingId: `meeting-${Date.now()}` } };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Get a field value from the current entity
   */
  private static getEntityFieldValue(fieldName: string, context: WorkflowExecutionContext): any {
    // This would fetch the actual value from the entity (lead, contact, etc.)
    // For now, we'll return a placeholder value
    return context.variables?.[fieldName] || null;
  }

  /**
   * Process scheduled workflow actions
   */
  static async processScheduledActions(): Promise<number> {
    try {
      const now = new Date();
      
      // Find all scheduled actions that are ready to execute
      const scheduledActions = await prisma.workflowSchedule.findMany({
        where: {
          scheduledAt: { lte: now },
          status: 'PENDING'
        },
        take: 50 // Limit batch size
      });
      
      let processedCount = 0;
      
      for (const schedule of scheduledActions) {
        try {
          // Update schedule status to EXECUTING
          await prisma.workflowSchedule.update({
            where: { id: schedule.id },
            data: { status: 'EXECUTED' }
          });
          
          // Execute the scheduled action
          if (schedule.context && schedule.action) {
            const context = schedule.context as any as WorkflowExecutionContext;
            
            // If this was a delayed step in a workflow, continue execution
            if (schedule.action.stepIndex !== undefined && schedule.action.step) {
              // Continue workflow execution from the next step
              const workflow = await prisma.workflow.findUnique({
                where: { id: schedule.workflowId }
              });
              
              if (workflow) {
                const steps = workflow.steps as any[];
                const nextStepIndex = schedule.action.stepIndex as number;
                
                if (nextStepIndex < steps.length) {
                  // Execute the remaining steps
                  await this.executeWorkflowSteps(
                    workflow.id,
                    steps.slice(nextStepIndex),
                    { ...context, executionId: schedule.executionId || '' }
                  );
                }
              }
            }
            
            processedCount++;
          }
        } catch (error) {
          console.error(`Error processing scheduled action ${schedule.id}:`, error);
          
          // Update schedule status to FAILED
          await prisma.workflowSchedule.update({
            where: { id: schedule.id },
            data: { 
              status: 'FAILED',
              error: (error as Error).message
            }
          });
        }
      }
      
      return processedCount;
    } catch (error) {
      console.error('Error processing scheduled actions:', error);
      return 0;
    }
  }
}