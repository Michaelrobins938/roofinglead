/**
 * Automated Call Scheduler Service
 * Handles automated AI voice calls based on rules and schedules
 */

import { PrismaClient } from '@prisma/client';
import { retellAIService } from '@/lib/retell-ai-service';

const prisma = new PrismaClient();

export class AutomatedCallScheduler {
  /**
   * Process accounts that need to be called
   */
  async processCallQueue(): Promise<void> {
    console.log('Starting automated call queue processing...');

    try {
      // Get active automation rules
      const rules = await prisma.aICallAutomationRule.findMany({
        where: { isActive: true },
        orderBy: { priority: 'desc' },
      });

      for (const rule of rules) {
        await this.processRule(rule);
      }

      // Process retry calls
      await this.processRetryCalls();

      console.log('Automated call queue processing completed');
    } catch (error) {
      console.error('Error processing call queue:', error);
    }
  }

  /**
   * Process a specific automation rule
   */
  private async processRule(rule: any): Promise<void> {
    try {
      console.log(`Processing rule: ${rule.name}`);

      // Find accounts that match the rule conditions
      const accounts = await this.findMatchingAccounts(rule.conditions);

      for (const account of accounts) {
        // Check if account should be called
        if (await this.shouldCallAccount(account, rule)) {
          await this.scheduleCall(account, rule);
        }
      }
    } catch (error) {
      console.error(`Error processing rule ${rule.name}:`, error);
    }
  }

  /**
   * Find accounts that match rule conditions
   */
  private async findMatchingAccounts(conditions: any): Promise<any[]> {
    const whereClause: any = {
      status: 'ACTIVE',
      phone: { not: null },
    };

    // Apply rule conditions
    if (conditions.vertical) {
      whereClause.vertical = conditions.vertical;
    }

    if (conditions.priorityTier) {
      whereClause.priorityTier = conditions.priorityTier;
    }

    if (conditions.source) {
      whereClause.source = conditions.source;
    }

    if (conditions.scoreMin) {
      whereClause.score = { gte: conditions.scoreMin };
    }

    if (conditions.scoreMax) {
      whereClause.score = { lte: conditions.scoreMax };
    }

    return await prisma.account.findMany({
      where: whereClause,
      include: {
        contacts: true,
        aiVoiceCalls: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });
  }

  /**
   * Check if an account should be called
   */
  private async shouldCallAccount(account: any, rule: any): Promise<boolean> {
    // Check if account has been called recently
    const lastCall = account.aiVoiceCalls[0];
    if (lastCall) {
      const lastCallDate = new Date(lastCall.createdAt);
      const now = new Date();
      const hoursSinceLastCall = (now.getTime() - lastCallDate.getTime()) / (1000 * 60 * 60);

      // Don't call if called within retry delay
      if (hoursSinceLastCall < rule.retryDelayHours) {
        return false;
      }

      // Don't call if max retries reached
      if (lastCall.retryCount >= rule.maxRetries) {
        return false;
      }
    }

    // Check business hours
    if (rule.businessHoursOnly) {
      if (!this.isBusinessHours(rule.timezone)) {
        return false;
      }
    }

    // Check if there's already a pending call
    const pendingCall = await prisma.aIVoiceCall.findFirst({
      where: {
        accountId: account.id,
        status: { in: ['PENDING', 'INITIATING', 'RINGING', 'IN_PROGRESS'] },
      },
    });

    if (pendingCall) {
      return false;
    }

    return true;
  }

  /**
   * Schedule a call for an account
   */
  private async scheduleCall(account: any, rule: any): Promise<void> {
    try {
      // Get the appropriate Retell agent
      const retellAgent = await prisma.retellAgent.findFirst({
        where: {
          agentType: rule.agentType,
          retellId: rule.retellAgentId ? { not: null } : undefined,
        },
      });

      if (!retellAgent || !retellAgent.retellId) {
        console.warn(`No Retell agent found for rule ${rule.name}`);
        return;
      }

      // Determine phone number and contact
      const contact = account.contacts.find((c: any) => c.phone) || null;
      const phoneNumber = contact?.phone || account.phone;

      if (!phoneNumber) {
        console.warn(`No phone number found for account ${account.name}`);
        return;
      }

      // Create AI voice call record
      const aiCall = await prisma.aIVoiceCall.create({
        data: {
          accountId: account.id,
          contactId: contact?.id,
          retellAgentId: retellAgent.id,
          phoneNumber,
          agentType: rule.agentType,
          voice: retellAgent.voice,
          status: 'PENDING',
          retryCount: account.aiVoiceCalls[0]?.retryCount || 0,
          maxRetries: rule.maxRetries,
        },
      });

      // Apply delay if specified
      if (rule.delayMinutes > 0) {
        const scheduledTime = new Date(Date.now() + rule.delayMinutes * 60 * 1000);
        await prisma.aIVoiceCall.update({
          where: { id: aiCall.id },
          data: { nextRetryAt: scheduledTime },
        });
        console.log(`Call scheduled for ${account.name} at ${scheduledTime.toISOString()}`);
        return;
      }

      // Start the call immediately
      await this.startCall(aiCall, retellAgent);

    } catch (error) {
      console.error(`Error scheduling call for ${account.name}:`, error);
    }
  }

  /**
   * Start a call with Retell AI
   */
  private async startCall(aiCall: any, retellAgent: any): Promise<void> {
    try {
      const retellResponse = await retellAIService.createCall({
        phoneNumber: aiCall.phoneNumber,
        agentId: retellAgent.retellId,
        metadata: {
          accountId: aiCall.accountId,
          contactId: aiCall.contactId,
          aiCallId: aiCall.id,
          automatedCall: true,
        },
        webhookUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/retell/webhook`,
      });

      // Update call with Retell call ID
      await prisma.aIVoiceCall.update({
        where: { id: aiCall.id },
        data: {
          retellCallId: retellResponse.callId,
          status: 'INITIATING',
          startedAt: new Date(),
        },
      });

      // Create call event
      await prisma.aIVoiceCallEvent.create({
        data: {
          callId: aiCall.id,
          eventType: 'CALL_STARTED',
          message: 'Automated call initiated',
          data: {
            retellCallId: retellResponse.callId,
            agentType: aiCall.agentType,
            automatedCall: true,
          },
        },
      });

      console.log(`Started automated call for ${aiCall.accountId} with Retell ID: ${retellResponse.callId}`);

    } catch (error) {
      console.error(`Error starting call ${aiCall.id}:`, error);
      
      // Mark call as failed
      await prisma.aIVoiceCall.update({
        where: { id: aiCall.id },
        data: { status: 'FAILED' },
      });
    }
  }

  /**
   * Process retry calls
   */
  private async processRetryCalls(): Promise<void> {
    const now = new Date();
    
    const retryCalls = await prisma.aIVoiceCall.findMany({
      where: {
        status: 'RETRY_SCHEDULED',
        nextRetryAt: { lte: now },
        retryCount: { lt: 3 }, // Max 3 retries
      },
      include: {
        retellAgent: true,
        account: true,
      },
    });

    for (const call of retryCalls) {
      if (call.retellAgent?.retellId) {
        await this.startCall(call, call.retellAgent);
      }
    }
  }

  /**
   * Check if current time is within business hours
   */
  private isBusinessHours(timezone: string): boolean {
    const now = new Date();
    const hour = now.getHours();
    
    // Business hours: 9 AM to 5 PM (adjust as needed)
    return hour >= 9 && hour < 17;
  }

  /**
   * Create default automation rules
   */
  async createDefaultRules(): Promise<void> {
    const defaultRules = [
      {
        name: 'High Priority Leads - Immediate',
        priority: 100,
        conditions: {
          priorityTier: 'A+',
          scoreMin: 80,
        },
        agentType: 'FORSYTHE_OUTBOUND',
        delayMinutes: 0,
        maxRetries: 3,
        retryDelayHours: 4,
        businessHoursOnly: true,
        timezone: 'America/Chicago',
      },
      {
        name: 'High Priority Leads - Delayed',
        priority: 90,
        conditions: {
          priorityTier: 'A',
          scoreMin: 70,
        },
        agentType: 'FORSYTHE_OUTBOUND',
        delayMinutes: 30,
        maxRetries: 3,
        retryDelayHours: 6,
        businessHoursOnly: true,
        timezone: 'America/Chicago',
      },
      {
        name: 'Follow-up Calls',
        priority: 50,
        conditions: {
          scoreMin: 50,
        },
        agentType: 'FORSYTHE_FOLLOWUP',
        delayMinutes: 0,
        maxRetries: 2,
        retryDelayHours: 24,
        businessHoursOnly: true,
        timezone: 'America/Chicago',
      },
    ];

    for (const ruleData of defaultRules) {
      await prisma.aICallAutomationRule.upsert({
        where: { name: ruleData.name },
        update: ruleData,
        create: ruleData,
      });
    }

    console.log('Default automation rules created');
  }

  /**
   * Get call statistics
   */
  async getCallStatistics(): Promise<any> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const stats = await prisma.aIVoiceCall.groupBy({
      by: ['status'],
      where: {
        createdAt: { gte: today },
      },
      _count: true,
    });

    const totalCalls = await prisma.aIVoiceCall.count({
      where: { createdAt: { gte: today } },
    });

    const successfulCalls = await prisma.aIVoiceCall.count({
      where: {
        createdAt: { gte: today },
        outcome: { in: ['CONNECTED', 'BOOKED_DEMO'] },
      },
    });

    const demoBookings = await prisma.aIVoiceCall.count({
      where: {
        createdAt: { gte: today },
        outcome: 'BOOKED_DEMO',
      },
    });

    return {
      totalCalls,
      successfulCalls,
      demoBookings,
      successRate: totalCalls > 0 ? (successfulCalls / totalCalls) * 100 : 0,
      demoBookingRate: totalCalls > 0 ? (demoBookings / totalCalls) * 100 : 0,
      statusBreakdown: stats,
    };
  }
}

export const automatedCallScheduler = new AutomatedCallScheduler();

