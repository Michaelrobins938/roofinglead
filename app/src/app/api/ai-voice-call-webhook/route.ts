import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Interface for AI Call Data
interface AICallData {
  lead_id?: string; // If provided, link to existing lead
  lead_name: string;
  lead_email?: string;
  lead_phone: string;
  accountName?: string;
  callDuration?: number;
  outcome: string; // CONNECTED, NO_ANSWER, VOICEMAIL, etc.
  disposition: string;
  notes?: string;
  urgency_level?: string; // EMERGENCY, QUALIFIED, etc.
  qualification_status: string; // NEW, CONTACTED, QUALIFIED, etc.
  booked_appointment_time?: string; // ISO datetime
  transcript?: string; // Full call transcript
  summary?: string; // AI-generated summary
  ai_analysis?: {
    sentiment: string;
    key_points: string[];
    next_action: string;
  };
  custom_fields?: Record<string, any>; // Any custom fields from the AI agent
}

export async function POST(request: NextRequest) {
  try {
    // Verify the request comes from an authorized source
    const authHeader = request.headers.get('authorization');
    const webhookSecret = process.env.AI_WEBHOOK_SECRET;
    
    if (webhookSecret && authHeader !== `Bearer ${webhookSecret}`) {
      return new Response('Unauthorized', { status: 401 });
    }

    // Parse the incoming JSON data
    const callData: AICallData = await request.json();

    console.log('Received AI Call Data:', callData);

    // Validate required fields
    if (!callData.lead_name || !callData.lead_phone) {
      return new Response(
        JSON.stringify({ 
          error: 'Missing required fields: lead_name or lead_phone' 
        }), 
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Check if lead already exists by phone number
    let lead = await prisma.account.findFirst({
      where: {
        phone: callData.lead_phone
      }
    });

    // If lead doesn't exist, create a new one
    if (!lead) {
      lead = await prisma.account.create({
        data: {
          name: callData.lead_name,
          phone: callData.lead_phone,
          email: callData.lead_email,
          source: 'AI Voice Call',
          priorityTier: callData.urgency_level || 'B',
          status: mapQualificationStatusToAccountStatus(callData.qualification_status),
          conversionProbability: calculateConversionProbability(callData.urgency_level, callData.qualification_status),
          prospectTier: mapUrgencyToProspectTier(callData.urgency_level),
          ticketValue: estimateTicketValue(callData.urgency_level),
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      });
    } else {
      // Update existing lead with new call information
      lead = await prisma.account.update({
        where: { id: lead.id },
        data: {
          name: callData.lead_name,
          email: callData.lead_email || lead.email,
          source: lead.source || 'AI Voice Call',
          priorityTier: callData.urgency_level || lead.priorityTier || 'B',
          status: mapQualificationStatusToAccountStatus(callData.qualification_status),
          conversionProbability: calculateConversionProbability(callData.urgency_level, callData.qualification_status),
          prospectTier: mapUrgencyToProspectTier(callData.urgency_level),
          ticketValue: estimateTicketValue(callData.urgency_level),
          updatedAt: new Date(),
        }
      });
    }

    // Create or update contact record
    let contact = await prisma.contact.findFirst({
      where: {
        accountId: lead.id,
        phone: callData.lead_phone
      }
    });

    if (!contact) {
      contact = await prisma.contact.create({
        data: {
          accountId: lead.id,
          name: callData.lead_name,
          email: callData.lead_email,
          phone: callData.lead_phone,
          role: 'Primary Contact',
          notes: callData.notes,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      });
    } else {
      contact = await prisma.contact.update({
        where: { id: contact.id },
        data: {
          name: callData.lead_name,
          email: callData.lead_email || contact.email,
          notes: callData.notes || contact.notes,
          updatedAt: new Date()
        }
      });
    }

    // Create call log record
    const callLog = await prisma.callLog.create({
      data: {
        accountId: lead.id,
        contactId: contact.id,
        outcome: callData.outcome as any,
        disposition: callData.disposition,
        notes: callData.notes,
        timestamp: new Date(),
        durationSeconds: callData.callDuration
      }
    });

    // Create activity record
    await prisma.activity.create({
      data: {
        type: 'ai_call_completed',
        accountId: lead.id,
        meta: {
          callData,
          callLogId: callLog.id
        },
        createdAt: new Date()
      }
    });

    // Update lead scoring based on AI analysis
    if (callData.ai_analysis) {
      await prisma.leadScore.upsert({
        where: { accountId: lead.id },
        update: {
          score: calculateLeadScoreFromAnalysis(callData.ai_analysis),
          scoreReasons: {
            sentiment: callData.ai_analysis.sentiment,
            keyPoints: callData.ai_analysis.key_points,
            nextAction: callData.ai_analysis.next_action
          },
          lastCalculated: new Date(),
        },
        create: {
          accountId: lead.id,
          score: calculateLeadScoreFromAnalysis(callData.ai_analysis),
          scoreReasons: {
            sentiment: callData.ai_analysis.sentiment,
            keyPoints: callData.ai_analysis.key_points,
            nextAction: callData.ai_analysis.next_action
          },
          lastCalculated: new Date(),
        }
      });
    }

    // Handle appointment booking if provided
    if (callData.booked_appointment_time) {
      // Create a demo booking if an appointment time was provided
      await prisma.demo.create({
        data: {
          accountId: lead.id,
          scheduledAt: new Date(callData.booked_appointment_time),
          notes: `Booked via AI Voice Agent: ${callData.summary || callData.notes || ''}`
        }
      });

      // Update lead status to reflect demo booking
      await prisma.account.update({
        where: { id: lead.id },
        data: { status: 'DEMO_BOOKED' }
      });
    }

    // Handle any custom fields provided by the AI agent
    if (callData.custom_fields) {
      // This could be extended based on specific custom field requirements
      console.log('Processing custom fields:', callData.custom_fields);
    }

    console.log(`AI Call data processed successfully for lead: ${lead.id}`);

    return new Response(
      JSON.stringify({ 
        message: 'AI Call data processed successfully',
        leadId: lead.id,
        accountName: lead.name,
        status: 'success'
      }), 
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error('Error processing AI call webhook:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error processing AI call data',
        details: error instanceof Error ? error.message : 'Unknown error'
      }), 
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Helper functions to map AI agent data to dashboard fields
function mapQualificationStatusToAccountStatus(status: string): string {
  const mapping: Record<string, string> = {
    'NEW': 'ACTIVE',
    'CONTACTED': 'ACTIVE',
    'QUALIFIED': 'ACTIVE',
    'INTERESTED': 'ACTIVE',
    'NOT_INTERESTED': 'INACTIVE',
    'DO_NOT_CALL': 'DO_NOT_CALL',
    'DEMO_BOOKED': 'ACTIVE',
    'DEMO_COMPLETED': 'ACTIVE',
    'CLOSED_WON': 'ACTIVE', // Note: This should typically be handled separately as a deal
    'CLOSED_LOST': 'LOST'
  };
  
  return mapping[status.toUpperCase()] || 'ACTIVE';
}

function calculateConversionProbability(urgency_level?: string, qualification_status?: string): number {
  let baseProbability = 0.1; // Default low probability
  
  // Increase probability based on urgency
  switch (urgency_level?.toUpperCase()) {
    case 'EMERGENCY':
      baseProbability += 0.5; // Very high probability
      break;
    case 'A+':
      baseProbability += 0.4;
      break;
    case 'A':
      baseProbability += 0.3;
      break;
    case 'B+':
      baseProbability += 0.2;
      break;
    case 'B':
      baseProbability += 0.15;
      break;
    default:
      baseProbability += 0.1; // Standard
  }
  
  // Increase probability based on qualification status
  switch (qualification_status?.toUpperCase()) {
    case 'QUALIFIED':
    case 'INTERESTED':
    case 'DEMO_BOOKED':
    case 'DEMO_COMPLETED':
      baseProbability += 0.2;
      break;
    case 'CLOSED_WON':
      baseProbability = 1.0; // Definite conversion
      break;
    case 'NOT_INTERESTED':
    case 'CLOSED_LOST':
      baseProbability = 0.0; // No chance
      break;
    default:
      baseProbability += 0.05; // Small bump for contact
  }
  
  // Cap at 1.0 (100%)
  return Math.min(baseProbability, 1.0);
}

function mapUrgencyToProspectTier(urgency_level?: string): string {
  if (!urgency_level) return 'B+';
  
  const mapping: Record<string, string> = {
    'EMERGENCY': 'A+',
    'A+': 'A+',
    'A': 'A',
    'B+': 'B+',
    'B': 'B',
    'C': 'C',
    'LOW': 'C'
  };
  
  return mapping[urgency_level.toUpperCase()] || 'B+';
}

function estimateTicketValue(urgency_level?: string): number | null {
  if (!urgency_level) return null;
  
  const mapping: Record<string, number> = {
    'EMERGENCY': 5000,
    'A+': 3000,
    'A': 2000,
    'B+': 1500,
    'B': 1000,
    'C': 500
  };
  
  return mapping[urgency_level.toUpperCase()] || 1000;
}

function calculateLeadScoreFromAnalysis(ai_analysis: any): number {
  let score = 50; // Base score
  
  // Adjust based on sentiment
  switch (ai_analysis.sentiment?.toLowerCase()) {
    case 'positive':
      score += 20;
      break;
    case 'neutral':
      score += 5;
      break;
    case 'negative':
      score -= 15;
      break;
  }
  
  // Adjust based on number of positive key points
  const positiveKeywords = ['yes', 'definitely', 'absolutely', 'book', 'schedule', 'when', 'need', 'problem'];
  if (ai_analysis.key_points) {
    const positivePointCount = ai_analysis.key_points.filter((point: string) => 
      positiveKeywords.some(keyword => point.toLowerCase().includes(keyword))
    ).length;
    
    score += positivePointCount * 5;
  }
  
  // Adjust based on next action
  if (ai_analysis.next_action) {
    if (ai_analysis.next_action.toLowerCase().includes('book') || 
        ai_analysis.next_action.toLowerCase().includes('schedule')) {
      score += 15;
    } else if (ai_analysis.next_action.toLowerCase().includes('call back')) {
      score += 5;
    } else if (ai_analysis.next_action.toLowerCase().includes('not interested')) {
      score -= 25;
    }
  }
  
  // Cap score between 0-100
  return Math.max(0, Math.min(100, score));
}

// GET endpoint to return current stats for debugging
export async function GET(request: NextRequest) {
  try {
    // Verify the request comes from an authorized source
    const authHeader = request.headers.get('authorization');
    const webhookSecret = process.env.AI_WEBHOOK_SECRET;
    
    if (webhookSecret && authHeader !== `Bearer ${webhookSecret}`) {
      return new Response('Unauthorized', { status: 401 });
    }
    
    const totalCallsProcessed = await prisma.callLog.count({
      where: {
        timestamp: {
          gte: new Date(new Date().setDate(new Date().getDate() - 7)) // Last 7 days
        }
      }
    });
    
    const totalLeads = await prisma.account.count();
    const qualifiedLeads = await prisma.account.count({
      where: {
        priorityTier: { in: ['A+', 'A', 'B+'] },
        status: { in: ['ACTIVE'] }
      }
    });
    
    return new Response(
      JSON.stringify({ 
        totalCallsProcessed,
        totalLeads,
        qualifiedLeads,
        message: 'AI Call webhook stats retrieved successfully'
      }), 
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error('Error retrieving AI call stats:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error retrieving stats' }), 
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } finally {
    await prisma.$disconnect();
  }
}