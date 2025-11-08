import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";
    const limit = parseInt(searchParams.get("limit") || "10", 10);

    // Mock account data
    const mockAccounts = [
      { id: "1", name: "TechCorp Solutions", city: "San Francisco", vertical: "Technology", priorityTier: "A", status: "ACTIVE" },
      { id: "2", name: "Digital Innovations Inc", city: "New York", vertical: "Technology", priorityTier: "B", status: "ACTIVE" },
      { id: "3", name: "Bella Vista Restaurant", city: "Chicago", vertical: "Restaurant", priorityTier: "B", status: "ACTIVE" },
      { id: "4", name: "Golden Dragon Chinese", city: "Los Angeles", vertical: "Restaurant", priorityTier: "C", status: "ACTIVE" },
      { id: "5", name: "HealthFirst Medical", city: "Boston", vertical: "Healthcare", priorityTier: "A", status: "ACTIVE" },
      { id: "6", name: "Premier Dental Care", city: "Seattle", vertical: "Healthcare", priorityTier: "B", status: "ACTIVE" },
      { id: "7", name: "AutoMax Dealership", city: "Dallas", vertical: "Automotive", priorityTier: "B", status: "ACTIVE" },
      { id: "8", name: "FitLife Gym", city: "Miami", vertical: "Fitness", priorityTier: "C", status: "ACTIVE" },
      { id: "9", name: "EduTech Academy", city: "Austin", vertical: "Education", priorityTier: "A", status: "ACTIVE" },
      { id: "10", name: "GreenThumb Landscaping", city: "Denver", vertical: "Landscaping", priorityTier: "C", status: "ACTIVE" },
      { id: "11", name: "Legal Eagles Law Firm", city: "Phoenix", vertical: "Legal", priorityTier: "A", status: "ACTIVE" },
      { id: "12", name: "Creative Design Studio", city: "Portland", vertical: "Marketing", priorityTier: "B", status: "ACTIVE" },
      { id: "13", name: "HomeSweet Home Services", city: "Nashville", vertical: "Home Services", priorityTier: "C", status: "ACTIVE" },
      { id: "14", name: "PetCare Plus", city: "Atlanta", vertical: "Pet Services", priorityTier: "B", status: "ACTIVE" },
      { id: "15", name: "FinanceFirst Credit Union", city: "Minneapolis", vertical: "Finance", priorityTier: "A", status: "ACTIVE" }
    ];

    // Filter based on search query
    let filteredAccounts = mockAccounts;
    if (q && q.length >= 2) {
      const query = q.toLowerCase();
      filteredAccounts = mockAccounts.filter(account => 
        account.name.toLowerCase().includes(query) ||
        account.city.toLowerCase().includes(query) ||
        account.vertical.toLowerCase().includes(query)
      );
    }

    // Limit results
    const limitedAccounts = filteredAccounts.slice(0, limit);

    return NextResponse.json({ 
      success: true, 
      data: limitedAccounts,
      total: filteredAccounts.length,
      query: q
    });
  } catch (error) {
    console.error("Mock accounts API error:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to fetch mock accounts",
      data: []
    }, { status: 500 });
  }
}

