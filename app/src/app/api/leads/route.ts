import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface LeadData {
  name: string;
  company: string;
  email: string;
  phone: string;
  website: string;
  title: string;
  source: string;
  status: string;
  priorityTier: string;
  address?: string;
}

export async function POST(request: NextRequest) {
  try {
    const { leads }: { leads: LeadData[] } = await request.json();

    if (!Array.isArray(leads) || leads.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No leads provided' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Process leads in batches to avoid overwhelming the database
    const batchSize = 100;
    let savedCount = 0;

    for (let i = 0; i < leads.length; i += batchSize) {
      const batch = leads.slice(i, i + batchSize);
      
      // Create accounts and contacts in batch
      const batchResults = await Promise.allSettled(
        batch.map(async (lead) => {
          // Check if account already exists
          let account = await prisma.account.findFirst({
            where: {
              OR: [
                { name: lead.company },
                { website: lead.website },
                { phone: lead.phone }
              ]
            }
          });

          if (!account) {
            // Create new account if it doesn't exist
            account = await prisma.account.create({
              data: {
                name: lead.company,
                website: lead.website,
                phone: lead.phone,
                address: lead.address,
                source: lead.source,
                status: lead.status,
                priorityTier: lead.priorityTier,
                conversionProbability: calculateConversionProbability(lead.priorityTier),
                ticketValue: estimateTicketValue(lead.priorityTier),
                prospectTier: mapPriorityToProspectTier(lead.priorityTier),
              }
            });
          } else {
            // Update existing account with new information
            account = await prisma.account.update({
              where: { id: account.id },
              data: {
                name: lead.company || account.name,
                website: lead.website || account.website,
                phone: lead.phone || account.phone,
                address: lead.address || account.address,
                source: lead.source || account.source,
                status: lead.status || account.status,
                priorityTier: lead.priorityTier || account.priorityTier,
                conversionProbability: calculateConversionProbability(lead.priorityTier),
                ticketValue: estimateTicketValue(lead.priorityTier),
                prospectTier: mapPriorityToProspectTier(lead.priorityTier),
                updatedAt: new Date(),
              }
            });
          }

          // Find or create contact associated with this account
          let contact = await prisma.contact.findFirst({
            where: {
              accountId: account.id,
              OR: [
                { email: lead.email },
                { name: lead.name },
                { phone: lead.phone }
              ]
            }
          });

          if (!contact) {
            // Create new contact
            contact = await prisma.contact.create({
              data: {
                accountId: account.id,
                name: lead.name,
                email: lead.email,
                phone: lead.phone,
                title: lead.title,
                role: 'Primary Contact',
                source: lead.source,
                status: lead.status,
                createdAt: new Date(),
                updatedAt: new Date(),
              }
            });
          } else {
            // Update existing contact
            contact = await prisma.contact.update({
              where: { id: contact.id },
              data: {
                name: lead.name || contact.name,
                email: lead.email || contact.email,
                phone: lead.phone || contact.phone,
                title: lead.title || contact.title,
                status: lead.status || contact.status,
                updatedAt: new Date(),
              }
            });
          }

          // Create activity log entry
          await prisma.activity.create({
            data: {
              type: 'lead_imported',
              accountId: account.id,
              contactId: contact.id,
              description: `Lead imported from CSV via ${lead.source}`,
              timestamp: new Date(),
              metadata: {
                importSource: lead.source,
                priorityTier: lead.priorityTier,
                originalData: lead
              }
            }
          });

          return { account, contact };
        })
      );

      // Count successfully processed leads
      const successfulResults = batchResults.filter(result => result.status === 'fulfilled');
      savedCount += successfulResults.length;

      // Log any errors
      const errors = batchResults.filter(result => result.status === 'rejected');
      if (errors.length > 0) {
        console.error('Errors occurred while processing batch:', errors);
      }
    }

    return new Response(
      JSON.stringify({ 
        message: `Successfully saved ${savedCount} leads to database`,
        savedCount 
      }),
      { 
        status: 200, 
        headers: { 'Content-Type': 'application/json' } 
      }
    );
  } catch (error) {
    console.error('Error saving leads to database:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Helper function to calculate conversion probability based on priority tier
function calculateConversionProbability(priorityTier: string): number {
  switch (priorityTier) {
    case 'A+':
      return 0.8; // 80% chance
    case 'A':
      return 0.65; // 65% chance
    case 'B+':
      return 0.5; // 50% chance
    case 'B':
      return 0.35; // 35% chance
    case 'C':
      return 0.2; // 20% chance
    default:
      return 0.1; // 10% chance
  }
}

// Helper function to estimate ticket value based on priority tier
function estimateTicketValue(priorityTier: string): number | null {
  switch (priorityTier) {
    case 'A+':
      return 5000;
    case 'A':
      return 3000;
    case 'B+':
      return 2000;
    case 'B':
      return 1000;
    case 'C':
      return 500;
    default:
      return null;
  }
}

// Helper function to map priority tier to prospect tier
function mapPriorityToProspectTier(priorityTier: string): string {
  if (['A+', 'A'].includes(priorityTier)) return 'A';
  if (['B+', 'B'].includes(priorityTier)) return 'B';
  return 'C';
}