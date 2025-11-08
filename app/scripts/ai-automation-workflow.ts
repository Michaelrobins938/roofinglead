import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function seedFollowUpSequences() {
  console.log("Seeding AI agent and receptionist follow-up sequences...");
  
  // AI Agent follow-up sequence (for sales-focused businesses)
  const aiAgentSequence = await prisma.followUpSequence.upsert({
    where: { name: "AI Agent Prospects Follow-up" },
    update: {
      trigger: "INTERESTED",
      isActive: true,
      steps: [
        {
          delayMinutes: 1440, // 24 hours
          channel: "SMS",
          templateId: "first-follow-up",
          content: "Hi {{contactName}}, following up on our AI Agent conversation. Can we schedule a quick demo this week?"
        },
        {
          delayMinutes: 4320, // 72 hours
          channel: "EMAIL",
          templateId: "second-follow-up",
          content: "Hi {{contactName}},\n\nJust wanted to circle back on our discussion about the AI Agent that can handle your sales calls. Would you be available for a 15-min demo to see how it can increase your lead conversion?\n\nBest,\nForsythe Team"
        },
        {
          delayMinutes: 10080, // 1 week
          channel: "SMS",
          templateId: "third-follow-up",
          content: "Hi {{contactName}}, we have limited spots for our AI Agent pilot program. Would you like to secure yours? DM me!"
        }
      ]
    },
    create: {
      name: "AI Agent Prospects Follow-up",
      trigger: "INTERESTED",
      isActive: true,
      steps: [
        {
          delayMinutes: 1440, // 24 hours
          channel: "SMS",
          templateId: "first-follow-up",
          content: "Hi {{contactName}}, following up on our AI Agent conversation. Can we schedule a quick demo this week?"
        },
        {
          delayMinutes: 4320, // 72 hours
          channel: "EMAIL",
          templateId: "second-follow-up",
          content: "Hi {{contactName}},\n\nJust wanted to circle back on our discussion about the AI Agent that can handle your sales calls. Would you be available for a 15-min demo to see how it can increase your lead conversion?\n\nBest,\nForsythe Team"
        },
        {
          delayMinutes: 10080, // 1 week
          channel: "SMS",
          templateId: "third-follow-up",
          content: "Hi {{contactName}}, we have limited spots for our AI Agent pilot program. Would you like to secure yours? DM me!"
        }
      ]
    }
  });
  
  // AI Receptionist follow-up sequence (for service-focused businesses)
  const aiReceptionistSequence = await prisma.followUpSequence.upsert({
    where: { name: "AI Receptionist Prospects Follow-up" },
    update: {
      trigger: "INTERESTED",
      isActive: true,
      steps: [
        {
          delayMinutes: 1440, // 24 hours
          channel: "SMS",
          templateId: "first-follow-up",
          content: "Hi {{contactName}}, following up on our AI Receptionist conversation. Can we schedule a quick demo this week?"
        },
        {
          delayMinutes: 4320, // 72 hours
          channel: "EMAIL",
          templateId: "second-follow-up",
          content: "Hi {{contactName}},\n\nJust wanted to circle back on our discussion about the AI Receptionist that can handle your customer calls. Would you be available for a 15-min demo to see how it can reduce missed calls and appointments?\n\nBest,\nForsythe Team"
        },
        {
          delayMinutes: 10080, // 1 week
          channel: "SMS",
          templateId: "third-follow-up",
          content: "Hi {{contactName}}, we have limited spots for our AI Receptionist pilot program. Would you like to secure yours? DM me!"
        }
      ]
    },
    create: {
      name: "AI Receptionist Prospects Follow-up",
      trigger: "INTERESTED",
      isActive: true,
      steps: [
        {
          delayMinutes: 1440, // 24 hours
          channel: "SMS",
          templateId: "first-follow-up",
          content: "Hi {{contactName}}, following up on our AI Receptionist conversation. Can we schedule a quick demo this week?"
        },
        {
          delayMinutes: 4320, // 72 hours
          channel: "EMAIL",
          templateId: "second-follow-up",
          content: "Hi {{contactName}},\n\nJust wanted to circle back on our discussion about the AI Receptionist that can handle your customer calls. Would you be available for a 15-min demo to see how it can reduce missed calls and appointments?\n\nBest,\nForsythe Team"
        },
        {
          delayMinutes: 10080, // 1 week
          channel: "SMS",
          templateId: "third-follow-up",
          content: "Hi {{contactName}}, we have limited spots for our AI Receptionist pilot program. Would you like to secure yours? DM me!"
        }
      ]
    }
  });
  
  // High-value prospect sequence (for both AI Agent and Receptionist)
  const highValueSequence = await prisma.followUpSequence.upsert({
    where: { name: "High-Value Prospects Intensive Follow-up" },
    update: {
      trigger: "HIGH_VALUE_PROSPECT",
      isActive: true,
      steps: [
        {
          delayMinutes: 60, // 1 hour
          channel: "SMS",
          templateId: "immediate-thank-you",
          content: "Hi {{contactName}}, thanks for your interest in our AI solutions! A representative will call you within 24 hours."
        },
        {
          delayMinutes: 1440, // 24 hours
          channel: "CALL",
          templateId: "follow-up-call",
          content: "Call to {{contactName}} regarding high-value AI Agent/Receptionist opportunity"
        },
        {
          delayMinutes: 2880, // 48 hours
          channel: "EMAIL",
          templateId: "detailed-info",
          content: "Hi {{contactName}},\n\nAs promised, attached is more detailed information about how our AI Agent/Receptionist can transform your business. We'd love to schedule a personalized demo.\n\nBest,\nForsythe Team"
        },
        {
          delayMinutes: 4320, // 72 hours
          channel: "SMS",
          templateId: "demo-request",
          content: "{{contactName}}, ready to see the demo? We have availability Mon/Tue. Let us know your preference!"
        }
      ]
    },
    create: {
      name: "High-Value Prospects Intensive Follow-up",
      trigger: "HIGH_VALUE_PROSPECT",
      isActive: true,
      steps: [
        {
          delayMinutes: 60, // 1 hour
          channel: "SMS",
          templateId: "immediate-thank-you",
          content: "Hi {{contactName}}, thanks for your interest in our AI solutions! A representative will call you within 24 hours."
        },
        {
          delayMinutes: 1440, // 24 hours
          channel: "CALL",
          templateId: "follow-up-call",
          content: "Call to {{contactName}} regarding high-value AI Agent/Receptionist opportunity"
        },
        {
          delayMinutes: 2880, // 48 hours
          channel: "EMAIL",
          templateId: "detailed-info",
          content: "Hi {{contactName}},\n\nAs promised, attached is more detailed information about how our AI Agent/Receptionist can transform your business. We'd love to schedule a personalized demo.\n\nBest,\nForsythe Team"
        },
        {
          delayMinutes: 4320, // 72 hours
          channel: "SMS",
          templateId: "demo-request",
          content: "{{contactName}}, ready to see the demo? We have availability Mon/Tue. Let us know your preference!"
        }
      ]
    }
  });
  
  console.log("Created/updated follow-up sequences:");
  console.log(`- ${aiAgentSequence.name}`);
  console.log(`- ${aiReceptionistSequence.name}`);
  console.log(`- ${highValueSequence.name}`);
  
  // Create SMS templates for the sequences
  const aiAgentSmsTemplate = await prisma.smsTemplate.upsert({
    where: { name: "AI Agent Initial Interest" },
    update: {
      category: "FOLLOW_UP",
      content: "Hi {{contactName}}, excited about our AI Agent helping {{companyName}} convert more leads? Let's schedule a quick demo!",
      variables: ["contactName", "companyName"],
      isActive: true
    },
    create: {
      name: "AI Agent Initial Interest",
      category: "FOLLOW_UP",
      content: "Hi {{contactName}}, excited about our AI Agent helping {{companyName}} convert more leads? Let's schedule a quick demo!",
      variables: ["contactName", "companyName"],
      isActive: true
    }
  });
  
  const aiReceptionistSmsTemplate = await prisma.smsTemplate.upsert({
    where: { name: "AI Receptionist Initial Interest" },
    update: {
      category: "FOLLOW_UP",
      content: "Hi {{contactName}}, excited about our AI Receptionist helping {{companyName}} never miss a customer call? Let's schedule a quick demo!",
      variables: ["contactName", "companyName"],
      isActive: true
    },
    create: {
      name: "AI Receptionist Initial Interest",
      category: "FOLLOW_UP",
      content: "Hi {{contactName}}, excited about our AI Receptionist helping {{companyName}} never miss a customer call? Let's schedule a quick demo!",
      variables: ["contactName", "companyName"],
      isActive: true
    }
  });
  
  console.log("Created SMS templates:");
  console.log(`- ${aiAgentSmsTemplate.name}`);
  console.log(`- ${aiReceptionistSmsTemplate.name}`);
}

// Function to trigger follow-up sequences for high-value prospects
async function triggerFollowUpSequences() {
  console.log("Triggering follow-up sequences for high-value prospects...");
  
  // Find all high-value prospects that don't already have follow-up tasks
  const highValueProspects = await prisma.account.findMany({
    where: {
      ticketValue: { gte: 1000 }, // High ticket value
      conversionProbability: { gte: 0.7 }, // High conversion probability
      AND: [
        { status: { not: "DO_NOT_CALL" } },
        { status: { not: "LOST" } }
      ]
    },
    include: {
      contacts: true,
      deals: true
    }
  });
  
  let triggeredSequences = 0;
  
  for (const account of highValueProspects) {
    // Check if follow-up tasks already exist for this account
    const existingTasks = await prisma.followUpTask.count({
      where: { accountId: account.id }
    });
    
    if (existingTasks === 0) {
      // Find the high-value prospect sequence
      const sequence = await prisma.followUpSequence.findFirst({
        where: { trigger: "HIGH_VALUE_PROSPECT", isActive: true }
      });
      
      if (sequence) {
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
        
        triggeredSequences++;
      }
    }
  }
  
  console.log(`Triggered follow-up sequences for ${triggeredSequences} high-value prospects`);
}

async function runAutomationSystem() {
  try {
    await seedFollowUpSequences();
    await triggerFollowUpSequences();
    console.log("AI agent/receptionist automation system implemented successfully");
  } catch (error) {
    console.error("Error in automation system:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Export functions for use in other modules
export {
  seedFollowUpSequences,
  triggerFollowUpSequences,
  runAutomationSystem
};

// If this script is run directly, execute the main function
if (require.main === module) {
  runAutomationSystem()
    .catch((error) => {
      console.error("Fatal error in automation system:", error);
      process.exit(1);
    });
}