import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { leads } = await req.json();
    
    if (!Array.isArray(leads) || leads.length === 0) {
      return NextResponse.json({ error: "No leads provided" }, { status: 400 });
    }

    // Process each lead and create/update in the database
    const createdLeads = [];
    for (const lead of leads) {
      // Check if an account with this name already exists
      let account = await prisma.account.findFirst({
        where: {
          name: lead.company,
          city: lead.city?.includes(',') ? lead.city.split(',')[0] : lead.city // Extract city name if "City, State" format
        }
      });

      if (account) {
        // Update existing account
        account = await prisma.account.update({
          where: { id: account.id },
          data: {
            phone: lead.phone || account.phone,
            vertical: lead.vertical || account.vertical,
            source: lead.source || 'Indeed Import',
            priorityTier: lead.priority || account.priorityTier,
            score: lead.score || account.score,
          }
        });
      } else {
        // Create new account
        account = await prisma.account.create({
          data: {
            name: lead.company || 'Unknown Company',
            city: lead.city?.includes(',') ? lead.city.split(',')[0] : lead.city || '',
            website: lead.website || '',
            phone: lead.phone || '',
            vertical: lead.vertical || 'General',
            source: lead.source || 'Indeed Import',
            priorityTier: lead.priority || 'C',
            score: lead.score || 50,
            status: 'ACTIVE',
          }
        });
      }

      // If email exists and we have a contact name, create/update contact
      if (lead.email && lead.name) {
        const [firstName, lastName] = lead.name.split(' ');
        
        await prisma.contact.upsert({
          where: {
            accountId_email: { // This assumes there's a unique constraint on accountId + email
              accountId: account.id,
              email: lead.email
            }
          },
          update: {
            name: lead.name,
            phone: lead.phone || undefined,
            role: lead.role || 'Primary Contact'
          },
          create: {
            accountId: account.id,
            name: lead.name,
            email: lead.email,
            phone: lead.phone || undefined,
            role: lead.role || 'Primary Contact'
          }
        });
      }
      
      createdLeads.push(account);
    }

    return NextResponse.json({ 
      success: true, 
      message: `Successfully imported ${createdLeads.length} leads`,
      data: createdLeads
    });
  } catch (error) {
    console.error('Error importing leads:', error);
    return NextResponse.json({ 
      error: "Failed to import leads", 
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}