// src/app/api/ai-revenue-engine/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma-tenant';
import { withTenantIsolation } from '@/lib/tenant-middleware';
import { 
  generateAIScript, 
  processLeadQualification, 
  scheduleDemo, 
  sendFollowUp 
} from '@/lib/ai-revenue-automation';

// Define the types for our AI Revenue Engine
interface AIGeneratedContent {
  type: 'script' | 'email' | 'sms' | 'task';
  content: string;
  metadata: Record<string, any>;
}

interface LeadQualificationResult {
  leadId: string;
  score: number;
  category: 'hot' | 'warm' | 'cold';
  nextAction: 'call' | 'email' | 'demo' | 'nurture';
  confidence: number;
}

export async function GET(request: NextRequest) {
  return withTenantIsolation(request, async (tenantId) => {
    try {
      const { searchParams } = new URL(request.url);
      const timeframe = searchParams.get('timeframe') || 'month';
      const metric = searchParams.get('metric') || 'all';

      // Get AI Revenue Engine metrics for the tenant
      const metrics = await prisma.aIRevenueMetric.findFirst({
        where: { tenantId },
        orderBy: { createdAt: 'desc' }
      });

      if (!metrics) {
        return NextResponse.json({ 
          revenue: 0, 
          leadsProcessed: 0, 
          conversionRate: 0,
          aiGeneratedContent: []
        });
      }

      return NextResponse.json(metrics);
    } catch (error) {
      console.error('Error fetching AI Revenue Engine metrics:', error);
      return NextResponse.json(
        { error: 'Failed to fetch AI revenue metrics' },
        { status: 500 }
      );
    }
  });
}

export async function POST(request: NextRequest) {
  return withTenantIsolation(request, async (tenantId) => {
    try {
      const body = await request.json();
      const { action, data } = body;

      switch (action) {
        case 'generate-content':
          return await handleGenerateContent(tenantId, data);
        case 'process-lead':
          return await handleProcessLead(tenantId, data);
        case 'start-campaign':
          return await handleStartCampaign(tenantId, data);
        case 'get-insights':
          return await handleGetInsights(tenantId, data);
        default:
          return NextResponse.json(
            { error: `Unknown action: ${action}` },
            { status: 400 }
          );
      }
    } catch (error) {
      console.error('Error in AI Revenue Engine API:', error);
      return NextResponse.json(
        { error: 'Failed to process AI Revenue Engine request' },
        { status: 500 }
      );
    }
  });
}

async function handleGenerateContent(tenantId: string, data: any) {
  try {
    const { type, context, prompt } = data;

    let generatedContent: AIGeneratedContent;
    
    switch (type) {
      case 'script':
        generatedContent = {
          type: 'script',
          content: await generateAIScript(context),
          metadata: { 
            context, 
            timestamp: new Date().toISOString(),
            tenantId 
          }
        };
        break;
      case 'email':
        generatedContent = {
          type: 'email',
          content: await generateEmailContent(context),
          metadata: { 
            context, 
            timestamp: new Date().toISOString(),
            tenantId 
          }
        };
        break;
      case 'sms':
        generatedContent = {
          type: 'sms',
          content: await generateSMSContent(context),
          metadata: { 
            context, 
            timestamp: new Date().toISOString(),
            tenantId 
          }
        };
        break;
      default:
        return NextResponse.json(
          { error: `Unknown content type: ${type}` },
          { status: 400 }
        );
    }

    // Save the generated content to the database
    await prisma.aIGeneratedContent.create({
      data: {
        type: generatedContent.type,
        content: generatedContent.content,
        metadata: generatedContent.metadata,
        tenantId,
        accountId: data.accountId || null,
        contactId: data.contactId || null
      }
    });

    return NextResponse.json({ success: true, content: generatedContent });
  } catch (error) {
    console.error('Error generating AI content:', error);
    return NextResponse.json(
      { error: 'Failed to generate AI content' },
      { status: 500 }
    );
  }
}

async function handleProcessLead(tenantId: string, data: any) {
  try {
    const { leadId, context } = data;

    // Perform AI-based lead qualification
    const qualificationResult: LeadQualificationResult = await processLeadQualification(
      leadId,
      context
    );

    // Update lead with AI qualification
    await prisma.lead.update({
      where: { id: leadId },
      data: {
        aiScore: qualificationResult.score,
        aiCategory: qualificationResult.category,
        nextActionRecommended: qualificationResult.nextAction,
        nextActionConfidence: qualificationResult.confidence
      }
    });

    // Create AI activity log
    await prisma.aIActivityLog.create({
      data: {
        tenantId,
        leadId,
        action: 'LEAD_QUALIFICATION',
        result: qualificationResult,
        confidence: qualificationResult.confidence,
        context
      }
    });

    return NextResponse.json({ success: true, result: qualificationResult });
  } catch (error) {
    console.error('Error processing lead:', error);
    return NextResponse.json(
      { error: 'Failed to process lead' },
      { status: 500 }
    );
  }
}

async function handleStartCampaign(tenantId: string, data: any) {
  try {
    const { campaignType, targetLeads, settings } = data;

    // Create AI-driven campaign
    const campaign = await prisma.aICampaign.create({
      data: {
        name: `${campaignType} Campaign`,
        type: campaignType,
        settings,
        status: 'ACTIVE',
        tenantId,
        targetLeadCount: targetLeads.length,
        createdAt: new Date()
      }
    });

    // Queue campaign actions for each target lead
    for (const leadId of targetLeads) {
      await prisma.aICampaignQueue.create({
        data: {
          campaignId: campaign.id,
          leadId,
          status: 'PENDING',
          scheduledAt: new Date(),
          actionType: campaignType,
          context: { ...settings, leadId }
        }
      });
    }

    // Start campaign processing worker
    await startCampaignWorker(campaign.id);

    return NextResponse.json({ success: true, campaign });
  } catch (error) {
    console.error('Error starting campaign:', error);
    return NextResponse.json(
      { error: 'Failed to start AI campaign' },
      { status: 500 }
    );
  }
}

async function handleGetInsights(tenantId: string, data: any) {
  try {
    const { timeframe = 'month', category = 'all' } = data;

    // Get AI-generated insights for the tenant
    const insights = await prisma.aIInsight.findMany({
      where: {
        tenantId,
        createdAt: {
          gte: getTimeframeDate(timeframe)
        },
        category: category === 'all' ? undefined : category
      },
      orderBy: { createdAt: 'desc' },
      take: 50
    });

    return NextResponse.json({ success: true, insights });
  } catch (error) {
    console.error('Error getting insights:', error);
    return NextResponse.json(
      { error: 'Failed to get AI insights' },
      { status: 500 }
    );
  }
}

// Helper function to get date based on timeframe
function getTimeframeDate(timeframe: string): Date {
  const now = new Date();
  switch (timeframe) {
    case 'day':
      now.setDate(now.getDate() - 1);
      break;
    case 'week':
      now.setDate(now.getDate() - 7);
      break;
    case 'month':
      now.setMonth(now.getMonth() - 1);
      break;
    case 'quarter':
      now.setMonth(now.getMonth() - 3);
      break;
    default:
      now.setMonth(now.getMonth() - 1); // Default to month
  }
  return now;
}

// Function to start campaign processing worker
async function startCampaignWorker(campaignId: string) {
  // In a real implementation, this would add a job to a queue (like BullMQ)
  // to process the campaign asynchronously
  console.log(`Campaign worker started for campaign ${campaignId}`);
  
  // This would typically call a background job processor
  // await campaignQueue.add('process-campaign', { campaignId });
}

// Function to generate email content using AI
async function generateEmailContent(context: any): Promise<string> {
  // In a real implementation, this would call an LLM API
  // For now, we'll return templated content based on context
  return `Subject: Follow-up on ${context.topic || 'your interest'}

Dear ${context.name || 'there'},

I hope this message finds you well. Following up on our recent conversation about ${context.topic || 'our services'}, I wanted to provide you with more information that might be helpful.

${context.additionalInfo || 'We have some exciting developments that I think would interest you.'}

Would you be available for a brief call this week to discuss further?

Best regards,
AI Revenue Assistant`;
}

// Function to generate SMS content using AI
async function generateSMSContent(context: any): Promise<string> {
  // In a real implementation, this would call an LLM API
  // For now, we'll return templated content based on context
  return `Hi ${context.name || 'there'}, following up on ${context.topic || 'our discussion'}. Are you available for a quick call this week? Reply YES to schedule.`;
}