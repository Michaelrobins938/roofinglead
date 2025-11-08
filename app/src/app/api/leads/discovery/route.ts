import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const source = searchParams.get("source") || "Indeed";
    const vertical = searchParams.get("vertical");
    const city = searchParams.get("city");
    const limit = Math.min(parseInt(searchParams.get("limit") || "100", 10), 500);

    // Query accounts that match the discovery criteria
    const where: any = { status: "ACTIVE" };
    
    if (source) {
      where.OR = [
        ...(where.OR || []),
        { source: { contains: source, mode: "insensitive" } },
        { source: { contains: "indeed", mode: "insensitive" } },
        { name: { contains: "receptionist", mode: "insensitive" } },
        { vertical: { contains: "front desk", mode: "insensitive" } }
      ];
    }
    
    if (vertical) where.vertical = { contains: vertical, mode: "insensitive" };
    if (city) where.city = { contains: city, mode: "insensitive" };

    const accounts = await prisma.account.findMany({
      where,
      orderBy: [{ priorityTier: "desc" }, { score: "desc" }, { name: "asc" }],
      include: { 
        contacts: true,
        retellConfig: true,
        leadScores: true
      },
      take: limit,
    });

    // Format response for lead discovery
    const leads = accounts.map(account => ({
      id: account.id,
      name: account.name,
      company: account.name,
      phone: account.phone || '',
      email: account.contacts?.[0]?.email || '',
      vertical: account.vertical || '',
      city: account.city || '',
      priority: account.priorityTier || 'C',
      score: account.score || 0,
      source: account.source || 'Unknown',
      primaryContact: account.contacts?.[0]?.name || 'N/A',
      primaryContactRole: account.contacts?.[0]?.role || 'N/A',
      lastContact: account.lastRolloverDate ? new Date(account.lastRolloverDate).toISOString().split('T')[0] : null,
      leadScore: account.leadScores?.[0]?.score || 0,
      conversionProbability: account.conversionProbability || 0,
      ticketValue: account.ticketValue || 0,
    }));

    return NextResponse.json({ success: true, data: leads, count: leads.length });
  } catch (error) {
    console.error("Lead Discovery API error:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to fetch leads",
      details: error instanceof Error ? error.message : String(error)
    });
  }
}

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

    let createdCount = 0;
    let updatedCount = 0;
    
    for (const lead of leads) {
      // Check if lead already exists based on name and city
      const existingAccount = await prisma.account.findFirst({
        where: {
          name: lead.name || lead.company,
          city: lead.city?.includes(',') ? lead.city.split(',')[0] : lead.city
        }
      });

      if (existingAccount) {
        // Update existing account with new information
        await prisma.account.update({
          where: { id: existingAccount.id },
          data: {
            phone: lead.phone || existingAccount.phone,
            vertical: lead.vertical || existingAccount.vertical,
            source: lead.source || existingAccount.source,
            priorityTier: lead.priority || existingAccount.priorityTier,
            score: lead.score || existingAccount.score,
            website: lead.website || existingAccount.website,
            status: 'ACTIVE' // Reactivate if previously inactive
          }
        });
        updatedCount++;
      } else {
        // Create new account
        await prisma.account.create({
          data: {
            name: lead.name || lead.company || 'Unknown',
            city: lead.city?.includes(',') ? lead.city.split(',')[0] : lead.city || '',
            phone: lead.phone || '',
            vertical: lead.vertical || 'General',
            source: lead.source || 'Lead Discovery',
            priorityTier: lead.priority || 'C',
            score: lead.score || 50,
            website: lead.website || '',
            status: 'ACTIVE',
          }
        });
        createdCount++;
      }

      // If contact information is provided, create/update contact
      if (lead.email || lead.primaryContact) {
        const account = await prisma.account.findFirst({
          where: {
            name: lead.name || lead.company,
            city: lead.city?.includes(',') ? lead.city.split(',')[0] : lead.city
          }
        });

        if (account) {
          const [firstName, lastName] = (lead.primaryContact || lead.name || '').split(' ');
          
          await prisma.contact.upsert({
            where: {
              accountId_email: { 
                accountId: account.id,
                email: lead.email || 'unknown@unknown.com'
              }
            },
            update: {
              name: lead.primaryContact || lead.name || 'Unknown',
              phone: lead.phone || undefined,
              role: lead.primaryContactRole || 'Primary Contact',
              email: lead.email
            },
            create: {
              accountId: account.id,
              name: lead.primaryContact || lead.name || 'Unknown',
              email: lead.email,
              phone: lead.phone || undefined,
              role: lead.primaryContactRole || 'Primary Contact'
            }
          });
        }
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: `Successfully processed leads`,
      created: createdCount,
      updated: updatedCount
    });
  } catch (error) {
    console.error('Error processing leads:', error);
    return NextResponse.json({ 
      error: "Failed to process leads", 
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}