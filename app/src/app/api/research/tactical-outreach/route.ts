import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { webResearchService } from "@/lib/web-research";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "5", 10);
    const vertical = searchParams.get("vertical");
    const location = searchParams.get("location");

    // Get companies from the database that match the criteria
    const where: any = {
      source: { contains: "indeed", mode: "insensitive" }
    };
    
    if (vertical) where.vertical = { contains: vertical, mode: "insensitive" };
    if (location) where.city = { contains: location, mode: "insensitive" };

    const accounts = await prisma.account.findMany({
      where,
      orderBy: [{ priorityTier: "desc" }, { score: "desc" }],
      take: limit
    });

    // Transform to target format expected by the outreach plan
    const targets = accounts.map((account, index) => ({
      id: `${account.id}-${index}`,
      name: account.name,
      location: account.city || "TX",
      vertical: account.vertical || "general",
      jobTitle: "Receptionist",
      description: account.source || "Front desk role",
      priority: account.priorityTier || "C",
      score: account.score || 50
    }));

    return NextResponse.json({ 
      success: true, 
      data: targets,
      count: targets.length 
    });
  } catch (error) {
    console.error("Tactical targets API error:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to fetch tactical targets",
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
    const { 
      target, 
      targetIndex, 
      totalTargets,
      researchType = "full",
      generateScripts = false
    } = await req.json();

    if (!target || !target.name || !target.location) {
      return NextResponse.json({ 
        error: "Target name and location are required" 
      }, { status: 400 });
    }

    console.log(`Researching target ${targetIndex + 1}/${totalTargets}: ${target.name} in ${target.location}`);

    // Perform research based on researchType
    let researchResult;
    
    if (researchType === "contact") {
      // Focus on finding contact info and decision makers
      researchResult = await webResearchService.researchBusiness(
        `${target.name} ${target.location} contact information`,
        target.location,
        target.vertical || undefined
      );
    } else if (researchType === "reviews") {
      // Focus on finding customer reviews for pain points
      researchResult = await webResearchService.researchBusiness(
        `${target.name} ${target.location} reviews complaints`,
        target.location,
        target.vertical || undefined
      );
    } else {
      // Full research
      researchResult = await webResearchService.researchBusiness(
        target.name,
        target.location,
        target.vertical || undefined
      );
    }

    // Enhance the research result with tactical outreach insights
    const enhancedResult = {
      ...researchResult,
      tacticalInsights: {
        // Identify potential pain points from reviews
        highPainIndicators: extractPainIndicators(researchResult.reviews),
        
        // Identify potential decision makers
        potentialDecisionMakers: extractDecisionMakers(target),
        
        // Extract phone numbers for contact
        contactNumbers: extractPhoneNumbers(researchResult.businessInfo),
        
        // Identify scheduling challenges based on industry
        schedulingChallenges: extractSchedulingChallenges(
          target.vertical || '', 
          researchResult.marketInsights.painPoints
        ),
        
        // Identify high-value opportunities
        highValueOpportunities: extractHighValueOpportunities(target.vertical || ''),
      },
      target: {
        ...target,
        processedAt: new Date().toISOString()
      }
    };

    // If requested, also generate personalized outreach scripts
    let outreachScripts = null;
    if (generateScripts) {
      outreachScripts = generateOutreachScripts(enhancedResult);
    }

    const result = {
      success: true, 
      data: enhancedResult,
      outreachScripts,
      targetIndex,
      message: `Successfully researched ${target.name}`
    };

    // Save the research result to the database (optional - continue if it fails)
    try {
      await prisma.researchResult.upsert({
        where: {
          targetId: target.id
        },
        update: {
          targetName: target.name,
          targetLocation: target.location,
          targetVertical: target.vertical,
          researchData: result.data,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        create: {
          targetId: target.id,
          userId: session.user.id,
          targetName: target.name,
          targetLocation: target.location,
          targetVertical: target.vertical,
          researchData: result.data,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      });
    } catch (dbError) {
      console.error("Error saving research result to database:", dbError);
      // Continue execution even if database save fails
      // This could be due to database not initialized yet
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in tactical research API:', error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to research target",
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}

// Helper function to extract pain indicators from reviews
function extractPainIndicators(reviews: any[]): string[] {
  const painKeywords = [
    'wait time', 'on hold', 'no answer', 'missed call', 
    'busy phone', 'long line', 'poor service', 'staff',
    'response time', 'availability', 'scheduling', 'appointments'
  ];
  
  const painIndicators: string[] = [];
  
  for (const review of reviews || []) {
    const text = review.text?.toLowerCase() || '';
    
    for (const keyword of painKeywords) {
      if (text.includes(keyword) && !painIndicators.includes(keyword)) {
        painIndicators.push(keyword);
      }
    }
  }
  
  return painIndicators;
}

// Helper function to identify potential decision makers
function extractDecisionMakers(target: any): string[] {
  const vertical = target.vertical?.toLowerCase() || inferVerticalFromCompany(target.name);
  let decisionMakers: string[] = [];
  
  if (vertical.includes('medical') || vertical.includes('clinic') || vertical.includes('health')) {
    decisionMakers = [
      'Office Manager',
      'Practice Administrator', 
      'Front Office Manager',
      'Operations Manager',
      'Medical Director'
    ];
  } else if (vertical.includes('hospitality') || vertical.includes('hotel') || vertical.includes('inn')) {
    decisionMakers = [
      'General Manager',
      'Operations Manager',
      'Front Office Manager',
      'Director of Operations',
      'Assistant Manager'
    ];
  } else if (vertical.includes('dental') || vertical.includes('dentist')) {
    decisionMakers = [
      'Office Manager',
      'Practice Administrator',
      'Front Desk Manager',
      'Dental Practice Owner'
    ];
  } else if (vertical.includes('legal') || vertical.includes('law')) {
    decisionMakers = [
      'Office Manager',
      'Managing Partner',
      'Legal Administrator',
      'Operations Manager'
    ];
  } else {
    decisionMakers = [
      'Operations Manager',
      'Office Manager',
      'General Manager',
      'Administrative Manager',
      'Business Owner'
    ];
  }
  
  return decisionMakers;
}

// Helper function to extract phone numbers
function extractPhoneNumbers(businessInfo: any): string[] {
  const phones: string[] = [];
  
  if (businessInfo.phone) {
    phones.push(businessInfo.phone);
  }
  
  // In a real implementation, we would extract more phone numbers from the research
  return phones;
}

// Helper function to extract scheduling challenges
function extractSchedulingChallenges(vertical: string, painPoints: string[]): string[] {
  const schedulingChallenges: string[] = [];
  
  if (vertical.includes('medical') || vertical.includes('dental') || vertical.includes('clinic')) {
    schedulingChallenges.push(
      'appointment scheduling',
      'insurance verification',
      'patient reminders',
      'referral processing',
      'multi-line phone systems'
    );
  } else if (vertical.includes('hospitality') || vertical.includes('hotel')) {
    schedulingChallenges.push(
      'reservation system',
      'guest services',
      'check-in process',
      '24/7 availability',
      'multi-line phone systems'
    );
  } else if (vertical.includes('legal') || vertical.includes('law')) {
    schedulingChallenges.push(
      'appointment booking',
      'client intake',
      'calendar management',
      'phone coverage',
      'multi-line phone systems'
    );
  } else {
    schedulingChallenges.push(
      'customer service',
      'call handling',
      'appointment booking',
      'multi-line phone systems',
      'after-hours coverage'
    );
  }
  
  // Add pain points that relate to scheduling/communication
  for (const pain of painPoints) {
    if (pain.toLowerCase().includes('call') || pain.toLowerCase().includes('phone') || 
        pain.toLowerCase().includes('scheduling') || pain.toLowerCase().includes('availability')) {
      if (!schedulingChallenges.includes(pain)) {
        schedulingChallenges.push(pain);
      }
    }
  }
  
  return schedulingChallenges;
}

// Helper function to extract high-value opportunities
function extractHighValueOpportunities(vertical: string): string[] {
  const opportunities: string[] = [];
  
  if (vertical.includes('medical') || vertical.includes('dental') || vertical.includes('clinic')) {
    opportunities.push(
      'Reduce patient no-shows',
      'Automate insurance verification',
      'Handle appointment scheduling 24/7',
      'Improve patient experience scores',
      'Capture every patient inquiry'
    );
  } else if (vertical.includes('hospitality') || vertical.includes('hotel')) {
    opportunities.push(
      'Handle guest requests instantly',
      'Reduce front desk wait times',
      'Automate amenity inquiries',
      'Handle booking questions',
      'Provide 24/7 guest service'
    );
  } else if (vertical.includes('legal') || vertical.includes('law')) {
    opportunities.push(
      'Capture every client inquiry',
      'Handle initial consultations',
      'Schedule appointments after hours',
      'Automate client intake',
      'Improve client response time'
    );
  } else {
    opportunities.push(
      'Capture every customer call',
      'Automate appointment booking',
      'Reduce staff workload',
      'Improve customer satisfaction',
      'Handle high-volume periods'
    );
  }
  
  return opportunities;
}

// Helper function to infer vertical from company name
function inferVerticalFromCompany(company: string): string {
  const companyLower = company.toLowerCase();
  
  if (companyLower.includes('medical') || companyLower.includes('clinic') || 
      companyLower.includes('health') || companyLower.includes('hospital') ||
      companyLower.includes('urgent care')) {
    return 'medical';
  } else if (companyLower.includes('dental') || companyLower.includes('dentist') ||
             companyLower.includes('ortho') || companyLower.includes('oral surgery')) {
    return 'dental';
  } else if (companyLower.includes('hotel') || companyLower.includes('marriott') || 
             companyLower.includes('holiday inn') || companyLower.includes('inn') || 
             companyLower.includes('motel') || companyLower.includes('resort')) {
    return 'hospitality';
  } else if (companyLower.includes('law') || companyLower.includes('legal') ||
             companyLower.includes('attorney') || companyLower.includes('lawyer')) {
    return 'legal';
  } else if (companyLower.includes('plasma') || companyLower.includes('blood') ||
             companyLower.includes('surgery')) {
    return 'medical';
  } else {
    return 'general';
  }
}

// Helper function to generate personalized outreach scripts
function generateOutreachScripts(researchResult: any) {
  const { target, tacticalInsights, marketInsights } = researchResult;
  
  // Phone script
  const phoneScript = `Hi, this is Michael from Forsythe Publishing. I saw you're hiring a ${target.jobTitle || 'receptionist'} for ${target.name}. I noticed from my research that ${target.name} might be experiencing ${tacticalInsights.schedulingChallenges[0] || 'high call volume'} challenges. What if you could have an AI agent answer 100% of calls, schedule appointments, and handle common questions about services and availability—24/7? Your human staff could then focus entirely on the customers right in front of them. Can I show you a 15-minute demo of how it works today?`;

  // Email template
  const emailSubject = `AI Solution for ${target.name}'s Front Desk Operations`;
  const emailTemplate = `Hi there,

I noticed that ${target.name} is currently hiring for a ${target.jobTitle || 'receptionist'} position. As someone in the ${target.vertical || 'service'} industry, you're likely experiencing common challenges such as:

• ${tacticalInsights.schedulingChallenges[0] || 'High call volume that\'s difficult to manage'}
• ${tacticalInsights.schedulingChallenges[1] || 'Missed calls during busy periods'}
• ${marketInsights.painPoints[0] || 'Customer wait times for simple inquiries'}

I've developed an AI receptionist solution that handles 100% of incoming calls, schedules appointments automatically, and answers common customer questions 24/7. This allows your human staff to focus on more complex customer needs while ensuring no lead is ever missed.

Would you be interested in a 15-minute demo to see how this AI agent works in action?

Best regards,
Michael Forsythe
Forsythe Publishing & Marketing Agency`;

  // Follow-up sequence
  const followUpSequence = [
    {
      day: 1,
      subject: `Follow-up: AI Receptionist for ${target.name}`,
      message: `Following up on my message about the AI receptionist solution for ${target.name}. Would a quick 5-minute phone call work?`
    },
    {
      day: 3,
      subject: `Case Study: ${target.name}'s Industry`,
      message: `Hi ${target.name}, I thought you might find this case study interesting - ${target.vertical ? target.vertical.charAt(0).toUpperCase() + target.vertical.slice(1) : 'a similar business'} reduced their missed calls by 95% using our AI solution. Want to see how?`
    },
    {
      day: 7,
      subject: `Final: AI Receptionist for ${target.name}`,
      message: `Last follow-up regarding the 24/7 AI receptionist solution. I have some free test slots available this week if you're interested in seeing how it works for ${target.name}.`
    }
  ];

  return {
    phoneScript,
    emailSubject,
    emailTemplate,
    followUpSequence
  };
}