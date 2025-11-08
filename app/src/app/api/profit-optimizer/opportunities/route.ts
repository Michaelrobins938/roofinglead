import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Fetch all deals with their accounts
    const deals = await prisma.deal.findMany({
      where: {
        stage: {
          notIn: ['WON', 'LOST'] // Only active deals
        }
      },
      include: {
        account: true,
        owner: true
      },
      orderBy: {
        updatedAt: 'desc'
      }
    });

    // Calculate metrics for each deal
    const opportunities = deals
      .filter(deal => deal.amount && deal.amount > 0)
      .map(deal => {
        const daysStale = Math.floor(
          (new Date().getTime() - new Date(deal.updatedAt).getTime()) / (1000 * 60 * 60 * 24)
        );

        // Determine urgency based on days stale and stage
        let urgency: 'critical' | 'high' | 'medium' | 'low' = 'low';
        if (daysStale > 30 && deal.stage !== 'NEW') {
          urgency = 'critical';
        } else if (daysStale > 14 && ['DEMO_BOOKED', 'DEMO_COMPLETED'].includes(deal.stage)) {
          urgency = 'high';
        } else if (daysStale > 7 && deal.stage === 'INTERESTED') {
          urgency = 'high';
        } else if (daysStale > 7) {
          urgency = 'medium';
        }

        // Determine risk level
        let riskLevel: 'high' | 'medium' | 'low' = 'low';
        if (daysStale > 30) {
          riskLevel = 'high';
        } else if (daysStale > 14) {
          riskLevel = 'medium';
        }

        // Set probability based on stage
        const probability = deal.probability || getDefaultProbabilityForStage(deal.stage);

        // Calculate commission (assuming 15% commission rate)
        const potentialCommission = Math.floor((deal.amount || 0) * 0.15);

        // Generate next action recommendation
        const nextAction = getNextActionForDeal(deal.stage, daysStale);

        return {
          id: deal.id,
          accountName: deal.account.name,
          amount: deal.amount || 0,
          probability,
          stage: formatStage(deal.stage),
          urgency,
          daysStale,
          nextAction,
          potentialCommission,
          riskLevel
        };
      })
      .filter(opp => opp.urgency !== 'low' || opp.amount > 500); // Only show meaningful opportunities

    // Calculate summary metrics
    const metrics = {
      totalPipeline: opportunities.reduce((sum, opp) => sum + opp.amount, 0),
      atRisk: opportunities
        .filter(opp => opp.riskLevel === 'high')
        .reduce((sum, opp) => sum + opp.amount, 0),
      likelyToClose: opportunities
        .filter(opp => opp.probability >= 70)
        .reduce((sum, opp) => sum + (opp.amount * opp.probability / 100), 0),
      expectedCommission: opportunities.reduce(
        (sum, opp) => sum + (opp.potentialCommission * opp.probability / 100),
        0
      ),
      dealsNeedingAttention: opportunities.filter(opp =>
        opp.urgency === 'critical' || opp.urgency === 'high'
      ).length
    };

    return NextResponse.json({
      opportunities,
      metrics
    });

  } catch (error) {
    console.error('Error fetching profit optimizer data:', error);
    return NextResponse.json(
      { error: 'Failed to load opportunities' },
      { status: 500 }
    );
  }
}

// Helper functions
function getDefaultProbabilityForStage(stage: string): number {
  const stageProbabilities: Record<string, number> = {
    'NEW': 10,
    'ATTEMPTING': 15,
    'CONNECTED': 20,
    'INTERESTED': 35,
    'DEMO_BOOKED': 50,
    'DEMO_COMPLETED': 65,
    'NURTURE': 25
  };
  return stageProbabilities[stage] || 20;
}

function formatStage(stage: string): string {
  return stage
    .split('_')
    .map(word => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ');
}

function getNextActionForDeal(stage: string, daysStale: number): string {
  // Critical - stale deals
  if (daysStale > 30) {
    return 'URGENT: Re-engage this cold prospect with a value-focused call';
  }

  // Stage-specific recommendations
  switch (stage) {
    case 'NEW':
      return 'Make initial contact call to qualify and build rapport';
    case 'ATTEMPTING':
      if (daysStale > 3) {
        return 'Try different contact method or time - send SMS + voicemail combo';
      }
      return 'Continue outreach attempts - try calling during different hours';
    case 'CONNECTED':
      return 'Schedule discovery call to understand their pain points';
    case 'INTERESTED':
      if (daysStale > 7) {
        return 'Send personalized value proposition email and schedule demo';
      }
      return 'Book demo call to showcase solution';
    case 'DEMO_BOOKED':
      if (daysStale > 2) {
        return 'Send demo confirmation + calendar invite with prep materials';
      }
      return 'Prepare demo script tailored to their industry';
    case 'DEMO_COMPLETED':
      if (daysStale > 7) {
        return 'URGENT: Follow up on demo - address objections and close';
      }
      return 'Send proposal and schedule close call within 48 hours';
    case 'NURTURE':
      return 'Check in with value-add content - case study or industry insights';
    default:
      return 'Review account and plan next touchpoint';
  }
}
