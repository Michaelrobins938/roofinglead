import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const source = searchParams.get("source");
    const vertical = searchParams.get("vertical");
    const city = searchParams.get("city");
    const priority = searchParams.get("priority");
    const limit = Math.min(parseInt(searchParams.get("limit") || "100", 10), 500);

    // Build query based on parameters
    const where: any = { status: "ACTIVE" };
    
    if (source) where.source = { contains: source, mode: "insensitive" };
    if (vertical) where.vertical = { contains: vertical, mode: "insensitive" };
    if (city) where.city = { contains: city, mode: "insensitive" };
    if (priority) where.priorityTier = priority;
    
    // Specifically look for leads that might have come from Indeed
    where.OR = [
      ...(where.OR || []),
      { source: { contains: "indeed", mode: "insensitive" } },
      { source: { contains: "receptionist", mode: "insensitive" } },
      { vertical: { contains: "front desk", mode: "insensitive" } }
    ];

    const accounts = await prisma.account.findMany({
      where,
      orderBy: [{ priorityTier: "asc" }, { score: "desc" }, { name: "asc" }],
      include: { 
        contacts: true, // Include related contacts for additional information
        retellConfig: true 
      },
      take: limit,
    });

    // Transform accounts to lead format
    const leads = accounts.map(account => ({
      id: account.id,
      name: account.contacts?.[0]?.name || 'N/A', // Use first contact name or default
      company: account.name,
      phone: account.phone || 'N/A',
      email: account.contacts?.[0]?.email || 'N/A', // Use first contact email
      vertical: account.vertical || 'N/A',
      city: account.city || 'N/A',
      priority: account.priorityTier || 'B+',
      score: account.score || 50,
      status: 'new', // This would need to be determined from actual data
      tags: [account.source || 'general'],
      lastContact: account.lastRolloverDate ? new Date(account.lastRolloverDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      nextAction: account.prospectTier || undefined,
      nextActionDate: undefined, // Would need specific field for this
      source: account.source || 'Database'
    }));

    return NextResponse.json({ success: true, data: leads });
  } catch (error) {
    console.error("Indeed Leads API error:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to fetch Indeed leads",
      details: error instanceof Error ? error.message : String(error)
    });
  }
}