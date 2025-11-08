// src/lib/ai-revenue-engine.ts

import { prisma } from '@/lib/prisma-tenant';
import { getCurrentTenantId } from '@/lib/tenant';
import OpenAI from 'openai';
import { z } from 'zod';

interface LeadQualificationResult {
  leadId: string;
  score: number;
  category: 'hot' | 'warm' | 'cold';
  nextAction: 'call' | 'email' | 'demo' | 'nurture';
  confidence: number;
  recommendation: string;
}

interface AIGeneratedContent {
  type: 'script' | 'email' | 'sms' | 'task';
  content: string;
  metadata: Record<string, any>;
}

interface CampaignSettings {
  cadence: string; // How often to send messages
  channels: string[]; // Which channels to use (email, sms, call, etc.)
  maxAttempts: number;
  aiPersonalization: boolean;
  personalizationDepth?: number;
}

export class AIRevenueEngine {
  private static openai: OpenAI;

  static initialize() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }

  /**
   * Generate AI-powered scripts based on lead context
   */
  static async generateAIScript(context: {
    leadName: string;
    company: string;
    vertical: string;
    painPoints?: string[];
    objectives?: string[];
    previousInteractions?: string[];
  }): Promise<string> {
    try {
      if (!this.openai) this.initialize();

      const prompt = `
        Generate a personalized phone script for a sales rep calling ${context.leadName} from ${context.company} in the ${context.vertical} industry. 

        Pain Points:
        ${context.painPoints?.join(' • ') || 'Not specified'}

        Objectives:
        ${context.objectives?.join(' • ') || 'Not specified'}

        Previous Interactions:
        ${context.previousInteractions?.join('\n') || 'No previous interactions'}

        Create a conversational but professional script that addresses their specific needs and situation. Keep it under 200 words.
        
        RESPONSE ONLY WITH THE SCRIPT, NO ADDITIONAL TEXT OR MARKERS.
      `;

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are an expert sales consultant who creates highly effective, personalized phone scripts. Always respond with only the script content, no additional text.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 400
      });

      return response.choices[0].message.content?.trim() || 'Failed to generate script';
    } catch (error) {
      console.error('Error generating AI script:', error);
      throw new Error('Failed to generate AI script');
    }
  }

  /**
   * Process lead qualification using AI
   */
  static async processLeadQualification(leadId: string): Promise<LeadQualificationResult> {
    try {
      // Get lead details
      const lead = await prisma.account.findUnique({
        where: { id: leadId },
        include: {
          contact: true,
          activities: {
            orderBy: { createdAt: 'desc' },
            take: 5
          },
          deals: {
            where: { status: 'OPEN' }
          }
        }
      });

      if (!lead) {
        throw new Error(`Lead with ID ${leadId} not found`);
      }

      // Use AI to analyze lead qualification factors
      const analysisPrompt = `
        Analyze this lead for qualification:

        Lead: ${lead.name}
        Company: ${lead.name}
        Vertical: ${lead.vertical || 'N/A'}
        Priority Tier: ${lead.priorityTier || 'N/A'}
        Last Contact: ${lead.lastRolloverDate ? new Date(lead.lastRolloverDate).toLocaleDateString() : 'Never'}
        
        Recent Activities: 
        ${lead.activities.slice(0, 3).map(a => `${a.type}: ${a.notes || 'No details'}`).join('\n') || 'None'}

        Open Deals:
        ${lead.deals.length > 0 ? lead.deals.map(d => `Amount: $${d.amount}, Stage: ${d.stage}`).join('\n') : 'None'}

        Based on this information, provide:
        1. Qualification score from 0-100
        2. Category (hot/warm/cold)
        3. Recommended next action (call/email/demo/nurture)
        4. Confidence level (0-100)
        5. Brief recommendation

        Respond only in valid JSON format:
        {
          "score": number,
          "category": "hot" | "warm" | "cold",
          "nextAction": "call" | "email" | "demo" | "nurture",
          "confidence": number,
          "recommendation": string
        }
      `;

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are an expert sales lead scorer and qualifier. Always respond with only a valid JSON object as specified, no additional text.'
          },
          {
            role: 'user',
            content: analysisPrompt
          }
        ],
        temperature: 0.3,
        max_tokens: 300
      });

      const aiResponse = response.choices[0].message.content?.trim();
      
      if (!aiResponse) {
        throw new Error('Failed to get AI response for lead qualification');
      }

      // Extract JSON from response (in case it includes extra text)
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Failed to parse AI response as JSON');
      }

      const parsedResult = JSON.parse(jsonMatch[0]) as LeadQualificationResult;

      return {
        leadId,
        score: parsedResult.score,
        category: parsedResult.category,
        nextAction: parsedResult.nextAction,
        confidence: parsedResult.confidence,
        recommendation: parsedResult.recommendation
      };
    } catch (error) {
      console.error('Error processing lead qualification:', error);
      // Return default values in case of error
      return {
        leadId,
        score: 50,
        category: 'warm',
        nextAction: 'email',
        confidence: 70,
        recommendation: 'Standard follow-up email'
      };
    }
  }

  /**
   * Generate personalized email content
   */
  static async generateEmailContent(context: {
    recipientName: string;
    company: string;
    subject: string;
    objective: string;
    previousInteractions?: string[];
    personalization?: boolean;
  }): Promise<string> {
    try {
      if (!this.openai) this.initialize();

      const prompt = `
        Generate a personalized email for ${context.recipientName} at ${context.company}.

        Subject: ${context.subject}
        Objective: ${context.objective}

        Previous Interactions:
        ${context.previousInteractions?.join('\n') || 'None'}

        ${
          context.personalization 
            ? 'Include personalized details based on their company and previous interactions.' 
            : 'Keep it general but professional.'
        }

        Create a concise, compelling email under 150 words that encourages a response.

        RESPONSE ONLY WITH THE EMAIL CONTENT, NO ADDITIONAL TEXT OR MARKERS.
      `;

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are an expert email copywriter who creates highly personalized, compelling emails. Always respond with only the email content, no additional text.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.6,
        max_tokens: 300
      });

      return response.choices[0].message.content?.trim() || 'Failed to generate email content';
    } catch (error) {
      console.error('Error generating email content:', error);
      throw new Error('Failed to generate email content');
    }
  }

  /**
   * Generate SMS content
   */
  static async generateSMSContent(context: {
    recipientName: string;
    objective: string;
    callToAction: string;
    personalization?: boolean;
  }): Promise<string> {
    try {
      if (!this.openai) this.initialize();

      const prompt = `
        Generate a personalized SMS for ${context.recipientName}.

        Objective: ${context.objective}
        Call to Action: ${context.callToAction}

        ${
          context.personalization 
            ? 'Include their name and personalize based on known information.' 
            : 'Keep it general but friendly.'
        }

        Keep the SMS under 160 characters and make it engaging.

        RESPONSE ONLY WITH THE SMS CONTENT, NO ADDITIONAL TEXT OR MARKERS.
      `;

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are an expert SMS copywriter who creates highly engaging, personalized text messages under 160 characters. Always respond with only the SMS content, no additional text.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 100
      });

      return response.choices[0].message.content?.trim() || 'Failed to generate SMS content';
    } catch (error) {
      console.error('Error generating SMS content:', error);
      throw new Error('Failed to generate SMS content');
    }
  }

  /**
   * Start an AI-powered outreach campaign
   */
  static async startOutreachCampaign(leadIds: string[], settings: CampaignSettings) {
    try {
      const tenantId = await getCurrentTenantId();
      if (!tenantId) {
        throw new Error('No tenant context available');
      }

      // Create campaign record
      const campaign = await prisma.aICampaign.create({
        data: {
          name: `AI Outreach Campaign - ${new Date().toISOString().split('T')[0]}`,
          type: 'OUTREACH',
          settings: settings as any,
          status: 'ACTIVE',
          tenantId,
          targetLeadCount: leadIds.length,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      });

      // Create campaign steps for each lead
      for (const leadId of leadIds) {
        // Get lead details to personalize campaign
        const lead = await prisma.account.findUnique({
          where: { id: leadId },
          include: { contact: true }
        });

        if (!lead) continue;

        // Generate AI content for this specific lead
        const personalizedContent = await this.generatePersonalizedContent({
          lead: {
            name: lead.name,
            company: lead.name,
            vertical: lead.vertical || '',
            contactName: lead.contact?.name || ''
          },
          objective: 'Initial outreach',
          campaignSettings: settings
        });

        // Create campaign queue entry
        await prisma.aICampaignQueue.create({
          data: {
            campaignId: campaign.id,
            leadId,
            status: 'PENDING',
            scheduledAt: new Date(),
            actionType: 'MULTI_CHANNEL_OUTREACH',
            content: personalizedContent,
            context: { 
              leadId, 
              campaignSettings: settings,
              generatedContent: personalizedContent
            },
            tenantId
          }
        });
      }

      // Start campaign processing
      await this.processCampaignSteps(campaign.id);

      return { success: true, campaignId: campaign.id };
    } catch (error) {
      console.error('Error starting AI outreach campaign:', error);
      throw new Error('Failed to start AI outreach campaign');
    }
  }

  /**
   * Generate personalized content for a specific lead
   */
  private static async generatePersonalizedContent(params: {
    lead: {
      name: string;
      company: string;
      vertical: string;
      contactName: string;
    };
    objective: string;
    campaignSettings: CampaignSettings;
  }) {
    const content: Record<string, string> = {};

    // Generate content for each specified channel
    if (params.campaignSettings.channels.includes('email')) {
      content.email = await this.generateEmailContent({
        recipientName: params.lead.contactName,
        company: params.lead.company, 
        subject: `Following up on ${params.lead.company}`,
        objective: params.objective,
        personalization: params.campaignSettings.aiPersonalization
      });
    }

    if (params.campaignSettings.channels.includes('sms')) {
      content.sms = await this.generateSMSContent({
        recipientName: params.lead.contactName,
        objective: params.objective,
        callToAction: 'Schedule a call',
        personalization: params.campaignSettings.aiPersonalization
      });
    }

    return content;
  }

  /**
   * Process campaign steps in sequence
   */
  private static async processCampaignSteps(campaignId: string) {
    try {
      // In a real implementation, this would be handled by a background job processor
      // For now, we'll simulate processing the steps
      
      // Get pending campaign steps
      const pendingSteps = await prisma.aICampaignQueue.findMany({
        where: {
          campaignId,
          status: 'PENDING',
          scheduledAt: { lte: new Date() }
        },
        take: 10 // Process in batches
      });

      for (const step of pendingSteps) {
        try {
          // Process the campaign step
          await this.executeCampaignStep(step);
          
          // Update step status
          await prisma.aICampaignQueue.update({
            where: { id: step.id },
            data: { 
              status: 'COMPLETED',
              completedAt: new Date()
            }
          });
        } catch (stepError) {
          console.error(`Error processing campaign step ${step.id}:`, stepError);
          
          // Update step with error
          await prisma.aICampaignQueue.update({
            where: { id: step.id },
            data: { 
              status: 'FAILED',
              error: (stepError as Error).message,
              completedAt: new Date()
            }
          });
        }
      }

      // Check if campaign is completed
      const remainingSteps = await prisma.aICampaignQueue.count({
        where: {
          campaignId,
          status: { not: 'COMPLETED' }
        }
      });

      if (remainingSteps === 0) {
        await prisma.aICampaign.update({
          where: { id: campaignId },
          data: { 
            status: 'COMPLETED',
            completedAt: new Date()
          }
        });
      }
    } catch (error) {
      console.error('Error processing campaign steps:', error);
      throw new Error('Failed to process campaign steps');
    }
  }

  /**
   * Execute a single campaign step
   */
  private static async executeCampaignStep(step: any) {
    // In a real implementation, this would:
    // 1. Send the generated content via the appropriate channel (email, SMS, etc.)
    // 2. Track delivery and engagement
    // 3. Update lead status based on response
    
    // For now, we'll just simulate the execution
    console.log(`Executing campaign step for lead ${step.leadId}`, step.content);
    
    // Simulate API calls to send actual messages
    // await sendEmail(step.content.email, lead.email);
    // await sendSMS(step.content.sms, lead.phone);
  }

  /**
   * Get AI-generated insights for the current tenant
   */
  static async getAIInsights(timeframe: 'day' | 'week' | 'month' | 'quarter' = 'month') {
    try {
      const tenantId = await getCurrentTenantId();
      if (!tenantId) {
        throw new Error('No tenant context available');
      }

      // Calculate date range
      const endDate = new Date();
      const startDate = new Date();
      switch (timeframe) {
        case 'day':
          startDate.setDate(startDate.getDate() - 1);
          break;
        case 'week':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(startDate.getMonth() - 1);
          break;
        case 'quarter':
          startDate.setMonth(startDate.getMonth() - 3);
          break;
      }

      // Analyze lead data and generate insights
      const leads = await prisma.account.findMany({
        where: {
          tenantClientAccounts: {
            some: { tenantId }
          },
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        },
        include: {
          activities: {
            where: {
              createdAt: {
                gte: startDate
              }
            }
          },
          deals: {
            where: {
              createdAt: {
                gte: startDate
              }
            }
          }
        }
      });

      // Generate insights using AI
      const insightsPrompt = `
        Analyze the following lead data for the ${timeframe}:
        
        Total Leads: ${leads.length}
        Leads with Activities: ${leads.filter(l => l.activities.length > 0).length}
        Leads with Deals: ${leads.filter(l => l.deals.length > 0).length}
        
        Top Verticals: ${Array.from(
          leads.reduce((acc, lead) => {
            if (lead.vertical) acc.set(lead.vertical, (acc.get(lead.vertical) || 0) + 1);
            return acc;
          }, new Map<string, number>())
        ).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([vertical, count]) => `${vertical}: ${count}`).join(', ')}
        
        Generate 3-5 actionable business insights about lead generation, conversion patterns, and optimization opportunities.
        
        Format each insight as:
        - Title
        - Description
        - Impact level (High/Medium/Low)
        - Recommended action
        
        RESPOND ONLY WITH A VALID JSON ARRAY OF INSIGHTS, NO EXTRA TEXT.
      `;

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are an expert business analyst who provides actionable insights based on lead data. Always respond with only a valid JSON array of insights, no additional text.'
          },
          {
            role: 'user',
            content: insightsPrompt
          }
        ],
        temperature: 0.5,
        max_tokens: 500
      });

      const aiResponse = response.choices[0].message.content?.trim();
      
      if (aiResponse) {
        const jsonMatch = aiResponse.match(/\[([\s\S]*)\]/);
        if (jsonMatch) {
          const insights = JSON.parse(jsonMatch[0]);
          
          // Save insights to database
          for (const insight of insights) {
            await prisma.aIInsight.upsert({
              where: {
                tenantId_key: {
                  tenantId,
                  key: `${timeframe}_${Date.now()}_${insight.title.toLowerCase().replace(/\s+/g, '_')}`
                }
              },
              update: {
                content: JSON.stringify(insight),
                category: 'ANALYTICS',
                priority: insight.impact === 'High' ? 1 : insight.impact === 'Medium' ? 2 : 3
              },
              create: {
                key: `${timeframe}_${Date.now()}_${insight.title.toLowerCase().replace(/\s+/g, '_')}`,
                content: JSON.stringify(insight),
                category: 'ANALYTICS',
                priority: insight.impact === 'High' ? 1 : insight.impact === 'Medium' ? 2 : 3,
                tenantId
              }
            });
          }

          return { success: true, insights };
        }
      }

      return { success: true, insights: [] };
    } catch (error) {
      console.error('Error generating AI insights:', error);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Schedule a demo using AI-assisted calendar integration
   */
  static async scheduleDemo(leadId: string, preferredTimes: Date[]): Promise<{
    success: boolean;
    scheduledTime?: Date;
    calendarEventId?: string;
    error?: string;
  }> {
    try {
      const tenantId = await getCurrentTenantId();
      if (!tenantId) {
        throw new Error('No tenant context available');
      }

      // Get lead details
      const lead = await prisma.account.findUnique({
        where: { id: leadId }
      });

      if (!lead) {
        throw new Error(`Lead with ID ${leadId} not found`);
      }

      // Find the best available time based on preferences and calendar
      const bestTime = this.findBestMeetingTime(preferredTimes);
      
      if (!bestTime) {
        return { 
          success: false, 
          error: 'No suitable meeting times available' 
        };
      }

      // Generate AI-based calendar event details
      const eventDetails = await this.generateCalendarEventDetails({
        leadName: lead.name,
        topic: 'Business Development Discussion',
        duration: 30 // minutes
      });

      // Create calendar event (in a real implementation, this would integrate with Google Calendar, etc.)
      const calendarEvent = await prisma.calendarEvent.create({
        data: {
          title: eventDetails.title,
          description: eventDetails.description,
          start: bestTime,
          end: new Date(bestTime.getTime() + (30 * 60000)), // 30 minutes
          timezone: 'America/Chicago',
          location: eventDetails.location,
          attendees: [eventDetails.organizer, lead.name], // Simplified
          status: 'CONFIRMED',
          visibility: 'PRIVATE',
          accountId: leadId,
          tenantId
        }
      });

      // Create follow-up task to prepare for meeting
      await prisma.activity.create({
        data: {
          type: 'TASK',
          title: `Prepare for meeting with ${lead.name}`,
          description: 'Prepare materials and talking points for the demo',
          status: 'PENDING',
          priority: 'HIGH',
          accountId: leadId,
          tenantId,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      });

      return {
        success: true,
        scheduledTime: bestTime,
        calendarEventId: calendarEvent.id
      };
    } catch (error) {
      console.error('Error scheduling demo:', error);
      return {
        success: false,
        error: (error as Error).message
      };
    }
  }

  /**
   * Find the best meeting time based on preferences
   */
  private static findBestMeetingTime(preferredTimes: Date[]): Date | null {
    // In a real implementation, this would check calendar availability
    // For now, we'll just return the first available time
    return preferredTimes.length > 0 ? preferredTimes[0] : null;
  }

  /**
   * Generate calendar event details using AI
   */
  private static async generateCalendarEventDetails(params: {
    leadName: string;
    topic: string;
    duration: number;
  }): Promise<{
    title: string;
    description: string;
    location: string;
    organizer: string;
  }> {
    try {
      if (!this.openai) this.initialize();

      const prompt = `
        Generate calendar event details for a meeting with ${params.leadName} about ${params.topic}.

        Duration: ${params.duration} minutes

        Provide:
        - A professional title
        - A brief description outlining the meeting objectives
        - A suggested location (virtual or physical)
        - Name of the organizer

        RESPONSE ONLY WITH THE DETAILS IN JSON FORMAT:
        {
          "title": "...",
          "description": "...",
          "location": "...",
          "organizer": "..."
        }
      `;

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are an expert meeting coordinator who creates professional calendar event details. Always respond with only a valid JSON object as specified, no additional text.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.4,
        max_tokens: 300
      });

      const aiResponse = response.choices[0].message.content?.trim();
      
      if (aiResponse) {
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      }

      // Default values if AI generation fails
      return {
        title: `Meeting with ${params.leadName}`,
        description: `Discussion about potential partnership and business development opportunities with ${params.leadName}.`,
        location: 'Virtual Meeting (Zoom link to be sent)',
        organizer: 'AI Revenue Assistant'
      };
    } catch (error) {
      console.error('Error generating calendar event details:', error);
      
      // Return default values
      return {
        title: `Meeting with ${params.leadName}`,
        description: `Discussion about potential partnership and business development opportunities with ${params.leadName}.`,
        location: 'Virtual Meeting (Zoom link to be sent)',
        organizer: 'AI Revenue Assistant'
      };
    }
  }
}