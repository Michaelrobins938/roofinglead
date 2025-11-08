import { PrismaClient, Account } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Service to handle lead processing and automation for AI agent/receptionist services
 */

// Service types
export const SERVICE_TYPES = {
  AI_AGENT: "AI Agent",
  AI_RECEPTIONIST: "AI Receptionist",
  BOTH: "Both"
};

/**
 * Processes a new lead and assigns appropriate service type and scoring
 */
export async function processNewLead(accountId: string): Promise<void> {
  const account = await prisma.account.findUnique({
    where: { id: accountId },
    include: {
      activities: {
        where: {
          type: "NOTE"
        },
        orderBy: {
          createdAt: "desc"
        },
        take: 1
      }
    }
  });

  if (!account) {
    throw new Error(`Account with ID ${accountId} not found`);
  }

  // Calculate ticket value if not already set
  let ticketValue = account.ticketValue;
  if (ticketValue === null) {
    // Estimate based on industry - this could be made more sophisticated
    if (account.vertical) {
      if (["real estate", "insurance", "mortgage"].includes(account.vertical.toLowerCase())) {
        ticketValue = 2000;
      } else if (["auto dealership", "home services", "healthcare"].includes(account.vertical.toLowerCase())) {
        ticketValue = 1500;
      } else if (["legal", "dental", "medical"].includes(account.vertical.toLowerCase())) {
        ticketValue = 1000;
      } else {
        ticketValue = 750; // Default for other industries
      }
    } else {
      ticketValue = 500; // Lowest tier if no vertical specified
    }
  }

  // Calculate conversion probability if not already set
  let conversionProbability = account.conversionProbability;
  if (conversionProbability === null) {
    // Estimate based on engagement and other factors
    conversionProbability = 0.3; // Default 30% if no data

    // Increase probability based on engagement indicators
    if (account.activities.length > 0) {
      conversionProbability += 0.1; // +10% for having notes
    }

    if (account.deals.length > 0) {
      conversionProbability += 0.2; // +20% for having deals
    }

    // Cap at 90%
    conversionProbability = Math.min(conversionProbability, 0.9);
  }

  // Calculate combined score
  const combinedScore = calculateCombinedScore(ticketValue, conversionProbability);

  // Determine prospect tier
  const prospectTier = assignProspectTier(combinedScore);

  // Determine service type
  const serviceType = determineServiceType(account.vertical, account.activities[0]?.meta.note as string || null);

  // Update the account with calculated values
  await prisma.account.update({
    where: { id: account.id },
    data: {
      ticketValue,
      conversionProbability,
      prospectTier,
      serviceType,
      score: combinedScore // Store combined score in the existing score field for sorting
    }
  });

  // If this is a high-value prospect, trigger the intensive follow-up sequence
  if (isHighValueProspect(ticketValue, conversionProbability)) {
    await triggerHighValueFollowUp(account.id);
  }
}

/**
 * Calculates a combined score for prospects based on ticket value and conversion probability
 * @param ticketValue Estimated deal size
 * @param conversionProbability Likelihood to convert (0-1)
 * @returns Combined score between 0-100
 */
function calculateCombinedScore(ticketValue: number | null, conversionProbability: number | null): number {
  const TICKET_VALUE_WEIGHT = 0.6; // 60% of total score
  const CONVERSION_PROBABILITY_WEIGHT = 0.4; // 40% of total score

  const normalizedTicketValue = ticketValue ? Math.min(ticketValue / 5000, 1) * 100 : 0; // Max value of 5000 normalized to 100
  const normalizedConversion = conversionProbability ? conversionProbability * 100 : 0;

  return (normalizedTicketValue * TICKET_VALUE_WEIGHT) + (normalizedConversion * CONVERSION_PROBABILITY_WEIGHT);
}

/**
 * Determines if a prospect is high-value based on thresholds
 */
function isHighValueProspect(ticketValue: number | null, conversionProbability: number | null): boolean {
  const HIGH_TICKET_THRESHOLD = 1000; // Deals over $1000 considered high ticket
  const HIGH_CONVERSION_THRESHOLD = 0.7; // 70%+ conversion probability considered high

  if (!ticketValue || !conversionProbability) return false;

  return ticketValue >= HIGH_TICKET_THRESHOLD || conversionProbability >= HIGH_CONVERSION_THRESHOLD;
}

/**
 * Assigns a prospect tier based on their combined score
 */
function assignProspectTier(combinedScore: number): string {
  if (combinedScore >= 80) return "A+";
  if (combinedScore >= 65) return "A";
  if (combinedScore >= 50) return "B+";
  if (combinedScore >= 35) return "B";
  if (combinedScore >= 20) return "C";
  return "D";
}

/**
 * Determines service type interest based on vertical/industry
 */
function determineServiceType(vertical: string | null, notes: string | null): string {
  if (!vertical && !notes) return SERVICE_TYPES.BOTH;

  const verticalLower = (vertical || "").toLowerCase();
  const notesLower = (notes || "").toLowerCase();

  // Check for AI Agent prospects (typically sales-focused businesses)
  const aiAgentKeywords = [
    "real estate", "insurance", "auto dealership", "mortgage",
    "home services", "construction", "healthcare", "dental"
  ];

  // Check for AI Receptionist prospects (typically service-focused businesses)
  const aiReceptionistKeywords = [
    "medical", "legal", "dental", "veterinary", "hotel",
    "retail", "restaurant", "fitness", "spa"
  ];

  const hasAgentInterest = aiAgentKeywords.some(keyword =>
    verticalLower.includes(keyword) || notesLower.includes(keyword)
  );

  const hasReceptionistInterest = aiReceptionistKeywords.some(keyword =>
    verticalLower.includes(keyword) || notesLower.includes(keyword)
  );

  if (hasAgentInterest && hasReceptionistInterest) return SERVICE_TYPES.BOTH;
  if (hasAgentInterest) return SERVICE_TYPES.AI_AGENT;
  if (hasReceptionistInterest) return SERVICE_TYPES.AI_RECEPTIONIST;

  // Default to both if no clear indication
  return SERVICE_TYPES.BOTH;
}

/**
 * Triggers the high-value follow-up sequence for an account
 */
async function triggerHighValueFollowUp(accountId: string): Promise<void> {
  // Find the high-value prospect sequence
  const sequence = await prisma.followUpSequence.findFirst({
    where: { trigger: "HIGH_VALUE_PROSPECT", isActive: true }
  });

  if (!sequence) {
    console.log("No high-value prospect sequence found");
    return;
  }

  // Get account with contacts
  const account = await prisma.account.findUnique({
    where: { id: accountId },
    include: { contacts: true }
  });

  if (!account) {
    throw new Error(`Account with ID ${accountId} not found`);
  }

  // Create follow-up tasks for each step in the sequence
  for (const [index, step] of sequence.steps.entries()) {
    const scheduledFor = new Date();
    scheduledFor.setMinutes(scheduledFor.getMinutes() + step.delayMinutes);

    // Select a contact if available
    const contact = account.contacts[0] || null;

    await prisma.followUpTask.create({
      data: {
        sequenceId: sequence.id,
        accountId: account.id,
        contactId: contact?.id || null,
        channel: step.channel,
        scheduledFor,
        status: "PENDING",
        content: step.content
      }
    });
  }

  console.log(`Triggered follow-up sequence for high-value prospect: ${account.name}`);
}

/**
 * Processes all new leads in the system
 */
export async function processAllNewLeads(): Promise<void> {
  // Find all accounts that don't have scoring information yet
  const unprocessedAccounts = await prisma.account.findMany({
    where: {
      OR: [
        { ticketValue: null },
        { conversionProbability: null },
        { prospectTier: null },
        { serviceType: null }
      ]
    }
  });

  let processedCount = 0;
  for (const account of unprocessedAccounts) {
    try {
      await processNewLead(account.id);
      processedCount++;
    } catch (error) {
      console.error(`Error processing lead ${account.id}:`, error);
    }
  }

  console.log(`Processed ${processedCount} new leads`);
}

export default {
  processNewLead,
  processAllNewLeads
};