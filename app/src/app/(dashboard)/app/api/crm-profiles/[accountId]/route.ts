import { NextRequest, NextResponse } from 'next/server'

// Mock CRM profiles data - in production, this would connect to a database
let crmProfiles = [
  {
    id: '2nd-family-dogs',
    accountName: '2nd Family Dogs',
    accountId: '2nd-family-dogs',
    businessType: 'Pet Boarding/Daycare',
    location: 'McKinney, TX',
    website: 'https://www.2ndfamilydogs.com/',
    phone: '469-854-6380',
    socialMedia: {
      facebook: '10k+ followers',
      instagram: 'Active'
    },
    services: ['Pet boarding', 'daycare', 'grooming', 'training'],
    premiumServices: [
      { name: 'VIP Suites', price: '$55/night' }
    ],
    avgJobValue: '$2,500+ per client',
    painPoints: [
      'After-Hours Calls: 30%+ of pet owners call outside business hours',
      'Response Time: 30-60 min vs competitors\' 15-30 min',
      'Staff Overwhelm: Small team struggles during peak hours',
      'Website Gaps: No instant callback, chatbot, or smart lead capture',
      'Marketing Gaps: No cinematic ads, limited video content'
    ],
    competitors: [
      'Paws & Claws Pet Resort',
      'The Dog Days of Summer'
    ],
    marketSize: '12+ local boarding/daycare businesses',
    revenueOpportunities: [
      'VIP Suites Upsell: AI can promote $55/night premium service',
      'Emergency Bookings: Last-minute boardings at premium rates',
      'Social Media: Custom 10-second trailers can 3x CTR',
      'ROI Potential: $78k+ monthly revenue growth'
    ],
    forsytheSolutionFit: [
      'AI Voice Agents: Perfect for 24/7 emergency call handling',
      'Custom Ads: Cinematic trailers for VIP Suites and happy pets',
      'Marketing Automation: Convert website visitors with smart pages',
      'Upsell Engine: AI can promote premium packages during calls'
    ],
    futureUpsellPotential: [
      'Phase 2: CRM integration, advanced analytics, multi-location',
      'Phase 3: White-label solutions, franchise expansion tools',
      'Phase 4: AI-powered pet health monitoring, automated check-ins',
      'Phase 5: Pet insurance integration, veterinary partnerships'
    ],
    researchData: {
      lastUpdated: new Date().toISOString(),
      researchSources: ['AI Research Agent 1', 'AI Research Agent 2', 'AI Research Agent 3'],
      researchSummary: 'Comprehensive analysis of 2nd Family Dogs business operations, competitive landscape, and revenue opportunities in McKinney, TX pet services market.'
    },
    status: 'Active Lead',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
]

export async function GET(
  request: NextRequest,
  { params }: { params: { accountId: string } }
) {
  try {
    const { accountId } = params
    
    const profile = crmProfiles.find(p => p.accountId === accountId)
    
    if (!profile) {
      // Return a default profile structure for accounts without CRM data
      const defaultProfile = {
        id: accountId,
        accountName: accountId.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        accountId: accountId,
        businessType: 'Unknown',
        location: 'Unknown',
        website: '',
        phone: '',
        socialMedia: {},
        services: [],
        premiumServices: [],
        avgJobValue: 'Unknown',
        painPoints: [],
        competitors: [],
        marketSize: 'Unknown',
        revenueOpportunities: [],
        forsytheSolutionFit: [],
        futureUpsellPotential: [],
        researchData: {
          lastUpdated: new Date().toISOString(),
          researchSources: [],
          researchSummary: 'No research data available yet'
        },
        status: 'New Lead',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      
      return NextResponse.json({
        success: true,
        data: defaultProfile
      }, {
        headers: {
          'Content-Type': 'application/json',
        }
      })
    }

    return NextResponse.json({
      success: true,
      data: profile
    }, {
      headers: {
        'Content-Type': 'application/json',
      }
    })
  } catch (error) {
    console.error('Error fetching CRM profile:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch CRM profile' },
      { 
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        }
      }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { accountId: string } }
) {
  try {
    const { accountId } = params
    const body = await request.json()
    
    const profileIndex = crmProfiles.findIndex(p => p.accountId === accountId)
    
    if (profileIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'CRM profile not found' },
        { status: 404 }
      )
    }

    // Update the profile with new data
    crmProfiles[profileIndex] = {
      ...crmProfiles[profileIndex],
      ...body,
      updatedAt: new Date().toISOString(),
      researchData: {
        ...crmProfiles[profileIndex].researchData,
        lastUpdated: new Date().toISOString(),
        researchSources: body.researchSources || crmProfiles[profileIndex].researchData.researchSources,
        researchSummary: body.researchSummary || crmProfiles[profileIndex].researchData.researchSummary
      }
    }

    return NextResponse.json({
      success: true,
      data: crmProfiles[profileIndex]
    })
  } catch (error) {
    console.error('Error updating CRM profile:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update CRM profile' },
      { status: 500 }
    )
  }
}
