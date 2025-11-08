import { PrismaClient, Account } from "@prisma/client";

const prisma = new PrismaClient();

// Define constants for scoring weights
const TICKET_VALUE_WEIGHT = 0.6; // 60% of total score
const CONVERSION_PROBABILITY_WEIGHT = 0.4; // 40% of total score

// Thresholds for high-value prospects
const HIGH_TICKET_THRESHOLD = 1000; // Deals over $1000 considered high ticket
const HIGH_CONVERSION_THRESHOLD = 0.7; // 70%+ conversion probability considered high

// Service types
const SERVICE_TYPES = {
  AI_AGENT: "AI Agent",
  AI_RECEPTIONIST: "AI Receptionist",
  BOTH: "Both"
};

/**
 * Calculates a combined score for prospects based on ticket value and conversion probability
 * @param ticketValue Estimated deal size
 * @param conversionProbability Likelihood to convert (0-1)
 * @returns Combined score between 0-100
 */
function calculateCombinedScore(ticketValue: number | null, conversionProbability: number | null): number {
  const normalizedTicketValue = ticketValue ? Math.min(ticketValue / 5000, 1) * 100 : 0; // Max value of 5000 normalized to 100
  const normalizedConversion = conversionProbability ? conversionProbability * 100 : 0;
  
  return (normalizedTicketValue * TICKET_VALUE_WEIGHT) + (normalizedConversion * CONVERSION_PROBABILITY_WEIGHT);
}

/**
 * Determines if a prospect is high-value based on thresholds
 */
function isHighValueProspect(ticketValue: number | null, conversionProbability: number | null): boolean {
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
 * Updates scoring metrics for existing accounts
 */
async function updateLeadScoring() {
  console.log("Starting lead scoring update process...");
  
  // Get all accounts that need scoring
  const accounts = await prisma.account.findMany({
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
  
  let updatedCount = 0;
  
  for (const account of accounts) {
    try {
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
      
      updatedCount++;
    } catch (error) {
      console.error(`Error updating account ${account.id}:`, error);
    }
  }
  
  console.log(`Updated scoring for ${updatedCount} accounts`);
}

/**
 * Implements lead rollover - moves low-performing leads to dormant status
 * and marks high-value prospects as priority
 */
async function implementLeadRollover() {
  console.log("Starting lead rollover process...");
  
  const now = new Date();
  
  // Move leads that haven't been contacted in 30+ days and have low scores to dormant status
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  // Find accounts with low scores that haven't been contacted recently
  const lowPerformingAccounts = await prisma.account.findMany({
    where: {
      score: { lte: 30 }, // Low combined score
      updatedAt: { lt: thirtyDaysAgo },
      status: { not: "DO_NOT_CALL" }, // Don't touch accounts already marked do not call
    }
  });
  
  let dormantCount = 0;
  for (const account of lowPerformingAccounts) {
    await prisma.account.update({
      where: { id: account.id },
      data: {
        status: "INACTIVE",
        lastRolloverDate: now
      }
    });
    dormantCount++;
  }
  
  // Find high-value prospects and ensure they're properly prioritized
  const highValueProspects = await prisma.account.findMany({
    where: {
      ticketValue: { gte: HIGH_TICKET_THRESHOLD },
      conversionProbability: { gte: HIGH_CONVERSION_THRESHOLD },
      status: { not: "DO_NOT_CALL" }
    }
  });
  
  let prioritizedCount = 0;
  for (const account of highValueProspects) {
    // Ensure high-value prospects have A+ tier and are active
    await prisma.account.update({
      where: { id: account.id },
      data: {
        priorityTier: "A+",
        prospectTier: "A+",
        status: "ACTIVE",
        lastRolloverDate: now
      }
    });
    prioritizedCount++;
  }
  
  console.log(`Moved ${dormantCount} low-performing leads to dormant status`);
  console.log(`Prioritized ${prioritizedCount} high-value prospects`);
}

/**
 * Main function to run the lead scoring and rollover system
 */
async function runLeadScoringSystem() {
  try {
    console.log("Running lead scoring and rollover system...");
    
    // Update scoring for all accounts
    await updateLeadScoring();
    
    // Implement rollover strategy
    await implementLeadRollover();
    
    console.log("Lead scoring and rollover system completed successfully");
  } catch (error) {
    console.error("Error running lead scoring system:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Export functions for use in other modules
export {
  calculateCombinedScore,
  isHighValueProspect,
  assignProspectTier,
  determineServiceType,
  updateLeadScoring,
  implementLeadRollover,
  runLeadScoringSystem
};

// If this script is run directly, execute the main function
if (require.main === module) {
  runLeadScoringSystem()
    .catch((error) => {
      console.error("Fatal error in lead scoring system:", error);
      process.exit(1);
    });
}