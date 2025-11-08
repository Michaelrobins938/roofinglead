import { PrismaClient, Account, RetellConfig } from "@prisma/client";
import { processNewLead } from "./lead-processing-service";

const prisma = new PrismaClient();

/**
 * Service to connect research findings to AI voice agent automation
 */

/**
 * Processes job posting leads and creates AI automation configurations
 */
export async function processJobPostingLeadsForAutomation() {
  console.log("Processing job posting leads for AI automation...");
  
  // Find all accounts that originated from job postings and don't have AI configs yet
  const jobPostingLeads = await prisma.account.findMany({
    where: {
      source: {
        contains: "Job Posting"
      },
      retellConfig: null, // Don't have AI config yet
      serviceType: "AI Receptionist" // Focus on receptionist services for job posting leads
    }
  });
  
  let processedCount = 0;
  
  for (const account of jobPostingLeads) {
    try {
      // Create default AI receptionist configuration for the account
      const aiConfig = await createDefaultAIReceptionistConfig(account);
      
      // Process the lead to ensure all scoring is up to date
      await processNewLead(account.id);
      
      // Trigger follow-up sequences specific to job posting leads
      await triggerJobPostingFollowUp(account.id);
      
      processedCount++;
      console.log(`Processed job posting lead for AI automation: ${account.name}`);
    } catch (error) {
      console.error(`Error processing job posting lead ${account.id}:`, error);
    }
  }
  
  console.log(`Processed ${processedCount} job posting leads for AI automation`);
  return processedCount;
}

/**
 * Creates a default AI receptionist configuration for an account
 */
async function createDefaultAIReceptionistConfig(account: Account): Promise<RetellConfig> {
  // Determine the best script based on the industry
  const industry = account.vertical;
  let systemPrompt = "";
  let greeting = "";
  
  if (industry && industry.toLowerCase().includes("medical")) {
    systemPrompt = `You are a professional medical office receptionist. Your role is to answer calls, schedule appointments, take messages, and provide basic information about our services. Be polite, professional, and empathetic. For appointment scheduling, ask for their name, preferred date and time, and reason for visit. If the doctor is unavailable, offer alternative times or suggest speaking with a nurse. For after-hours calls, provide the emergency number or on-call physician information.`;
    greeting = `Thank you for calling ${account.name}. How can I assist you today?`;
  } else if (industry && industry.toLowerCase().includes("legal")) {
    systemPrompt = `You are a professional law firm receptionist. Your role is to answer calls, connect to the right attorney, take messages, and schedule consultations. Be courteous and respectful. Ask for caller's name, number, and reason for call. For new clients, offer to schedule a consultation. For existing clients, connect them to their attorney or take a detailed message. If the attorney is in court, provide an estimated return time.`;
    greeting = `Thank you for calling ${account.name}. How may I direct your call?`;
  } else if (industry && industry.toLowerCase().includes("hospitality")) {
    systemPrompt = `You are a professional hotel receptionist. Your role is to answer calls about reservations, check-in times, amenities, and local recommendations. Be warm and welcoming. For reservations, ask for dates, room type, and special requests. For existing guests, assist with housekeeping requests, room service, or directions. For check-in inquiries, provide lobby hours and parking information.`;
    greeting = `Thank you for calling ${account.name}. How can I help you today?`;
  } else {
    // Default for other industries
    systemPrompt = `You are a professional receptionist for ${account.name || "this business"}. Your role is to answer calls, direct them to the right person, take messages, and assist with basic inquiries. Be friendly and efficient. For appointment scheduling, ask for their name, preferred time, and purpose of visit. For other inquiries, take a message with their contact information. If you don't have the information, offer to have someone call them back.`;
    greeting = `Thank you for calling ${account.name || "our business"}. How can I assist you today?`;
  }
  
  // Create or update the Retell configuration
  const retellConfig = await prisma.retellConfig.upsert({
    where: { 
      accountId: account.id 
    },
    update: {
      category: industry || "General Services",
      greeting,
      systemPrompt,
      transferNumber: account.phone || undefined,
    },
    create: {
      accountId: account.id,
      category: industry || "General Services",
      greeting,
      systemPrompt,
      transferNumber: account.phone || undefined,
    }
  });
  
  return retellConfig;
}

/**
 * Triggers follow-up sequences specific to job posting leads
 */
async function triggerJobPostingFollowUp(accountId: string) {
  // Find the job posting follow-up sequence
  const sequence = await prisma.followUpSequence.findFirst({
    where: { 
      name: "Job Posting Lead Follow-up",
      isActive: true
    }
  });
  
  if (!sequence) {
    // Create the job posting follow-up sequence if it doesn't exist
    const newSequence = await prisma.followUpSequence.create({
      data: {
        name: "Job Posting Lead Follow-up",
        trigger: "JOB_POSTING_LEAD",
        isActive: true,
        steps: [
          {
            delayMinutes: 1440, // 24 hours
            channel: "EMAIL",
            content: "Hi, we noticed your recent job posting for a receptionist position. We have an AI solution that could handle those duties automatically. Would you be interested in a demonstration?"
          },
          {
            delayMinutes: 4320, // 72 hours
            channel: "SMS", 
            content: "{{companyName}}, instead of hiring a receptionist, consider our AI that handles calls 24/7. Interested in a demo?"
          },
          {
            delayMinutes: 10080, // 1 week
            channel: "CALL",
            content: "Call to discuss AI receptionist for {{companyName}}"
          }
        ]
      }
    });
    
    // Create follow-up tasks for this account
    for (const [index, step] of newSequence.steps.entries()) {
      const scheduledFor = new Date();
      scheduledFor.setMinutes(scheduledFor.getMinutes() + step.delayMinutes);
      
      await prisma.followUpTask.create({
        data: {
          sequenceId: newSequence.id,
          accountId: accountId,
          channel: step.channel,
          scheduledFor,
          status: "PENDING",
          content: step.content
        }
      });
    }
  } else {
    // Use existing sequence - create follow-up tasks for this account
    for (const [index, step] of sequence.steps.entries()) {
      const scheduledFor = new Date();
      scheduledFor.setMinutes(scheduledFor.getMinutes() + step.delayMinutes);
      
      await prisma.followUpTask.create({
        data: {
          sequenceId: sequence.id,
          accountId: accountId,
          channel: step.channel,
          scheduledFor,
          status: "PENDING",
          content: step.content
        }
      });
    }
  }
}

/**
 * Creates targeted SEO keywords based on job posting research
 */
async function generateSEOKewordsForAccount(accountId: string) {
  const account = await prisma.account.findUnique({
    where: { id: accountId }
  });
  
  if (!account) {
    throw new Error(`Account with ID ${accountId} not found`);
  }
  
  // Based on industry, generate relevant SEO keywords for AI receptionist services
  let keywords: string[] = [];
  
  if (account.vertical) {
    const vertical = account.vertical.toLowerCase();
    
    if (vertical.includes("medical") || vertical.includes("dental") || vertical.includes("health")) {
      keywords = [
        "AI medical receptionist",
        "automated patient scheduling",
        "virtual healthcare assistant",
        "medical call handling AI",
        "appointment scheduling AI"
      ];
    } else if (vertical.includes("legal")) {
      keywords = [
        "AI law office receptionist",
        "automated legal intake",
        "virtual law firm assistant",
        "legal consultation scheduling AI",
        "attorney call handling"
      ];
    } else if (vertical.includes("hospitality")) {
      keywords = [
        "AI hotel receptionist",
        "automated guest services",
        "virtual hotel concierge",
        "hotel reservation AI",
        "24/7 hospitality AI"
      ];
    } else {
      keywords = [
        "AI receptionist",
        "automated front desk",
        "virtual assistant",
        "call handling AI",
        "business communication AI"
      ];
    }
  } else {
    keywords = [
      "AI receptionist",
      "automated front desk",
      "virtual assistant",
      "call handling AI",
      "business communication AI"
    ];
  }
  
  // In a real implementation, you might store these keywords in a separate table
  // for tracking and targeting purposes
  console.log(`Generated SEO keywords for ${account.name}:`, keywords);
  
  return keywords;
}

/**
 * Main function to run the complete research-to-automation pipeline
 */
export async function runResearchToAutomationPipeline() {
  console.log("Starting research-to-automation pipeline...");
  
  try {
    // Process job posting leads for AI automation
    const processedCount = await processJobPostingLeadsForAutomation();
    
    // Additional processing steps would go here
    // For example: updating SEO keyword targeting, triggering marketing campaigns, etc.
    
    console.log(`Research-to-automation pipeline completed. Processed ${processedCount} leads.`);
    return processedCount;
  } catch (error) {
    console.error("Error in research-to-automation pipeline:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

export default {
  processJobPostingLeadsForAutomation,
  createDefaultAIReceptionistConfig,
  triggerJobPostingFollowUp,
  generateSEOKewordsForAccount,
  runResearchToAutomationPipeline
};