import { NextRequest, NextResponse } from "next/server";

// Default commission rates
const DEFAULT_COMMISSION_RATES = {
  demoBookedCommission: 35,
  demoAttendedCommission: 25,
  starterPlanCommission: 150,
  proPlanCommission: 200,
  elitePlanCommission: 250
};

export async function GET(req: NextRequest) {
  try {

    // For now, return default rates. In the future, these could be stored in database
    return NextResponse.json({
      ...DEFAULT_COMMISSION_RATES,
      lastUpdated: new Date().toISOString()
    });

  } catch (error) {
    console.error("Error fetching commission settings:", error);
    return NextResponse.json({ error: "Failed to fetch commission settings" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {

    const body = await req.json();
    const { 
      demoBookedCommission, 
      demoAttendedCommission, 
      starterPlanCommission, 
      proPlanCommission, 
      elitePlanCommission 
    } = body;

    // Validate commission rates
    if (demoBookedCommission < 0 || demoAttendedCommission < 0 || 
        starterPlanCommission < 0 || proPlanCommission < 0 || elitePlanCommission < 0) {
      return NextResponse.json({ error: "Commission rates must be positive" }, { status: 400 });
    }

    // For now, just return the updated settings
    // In the future, these would be stored in database
    const updatedSettings = {
      demoBookedCommission,
      demoAttendedCommission,
      starterPlanCommission,
      proPlanCommission,
      elitePlanCommission,
      lastUpdated: new Date().toISOString()
    };

    return NextResponse.json(updatedSettings);

  } catch (error) {
    console.error("Error updating commission settings:", error);
    return NextResponse.json({ error: "Failed to update commission settings" }, { status: 500 });
  }
}
