import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { accountId, accountName, researchData, researchSources } = body

    if (!accountId || !accountName || !researchData) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Process research data to extract structured information
    const processedData = await processResearchData(researchData, accountName)

    // Update or create CRM profile
    const profileResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/crm-profiles/${accountId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        accountName,
        ...processedData,
        researchSources: researchSources || ['AI Research Integration'],
        researchSummary: `Comprehensive analysis of ${accountName} business operations, competitive landscape, and revenue opportunities.`
      })
    })

    if (!profileResponse.ok) {
      // If profile doesn't exist, create it
      const createResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/crm-profiles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          accountId,
          accountName,
          ...processedData,
          researchSources: researchSources || ['AI Research Integration'],
          researchSummary: `Comprehensive analysis of ${accountName} business operations, competitive landscape, and revenue opportunities.`
        })
      })

      if (!createResponse.ok) {
        throw new Error('Failed to create CRM profile')
      }

      const newProfile = await createResponse.json()
      return NextResponse.json({
        success: true,
        data: newProfile.data,
        action: 'created'
      })
    }

    const updatedProfile = await profileResponse.json()
    return NextResponse.json({
      success: true,
      data: updatedProfile.data,
      action: 'updated'
    }, {
      headers: {
        'Content-Type': 'application/json',
      }
    })

  } catch (error) {
    console.error('Error processing research integration:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to process research integration' },
      { 
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        }
      }
    )
  }
}

async function processResearchData(researchData: string, accountName: string) {
  // Extract structured information from research data
  const processedData: any = {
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
    futureUpsellPotential: []
  }

  // Extract business type
  if (researchData.toLowerCase().includes('pet') || researchData.toLowerCase().includes('veterinary')) {
    processedData.businessType = 'Pet Services'
  } else if (researchData.toLowerCase().includes('property') || researchData.toLowerCase().includes('real estate')) {
    processedData.businessType = 'Property Management'
  } else if (researchData.toLowerCase().includes('auto') || researchData.toLowerCase().includes('repair')) {
    processedData.businessType = 'Auto Repair'
  } else if (researchData.toLowerCase().includes('dental') || researchData.toLowerCase().includes('dentist')) {
    processedData.businessType = 'Dental Practice'
  } else if (researchData.toLowerCase().includes('hotel') || researchData.toLowerCase().includes('hospitality')) {
    processedData.businessType = 'Hospitality'
  }

  // Extract location
  const locationMatch = researchData.match(/([A-Z][a-z]+,\s*[A-Z]{2})/g)
  if (locationMatch) {
    processedData.location = locationMatch[0]
  }

  // Extract website
  const websiteMatch = researchData.match(/https?:\/\/[^\s]+/g)
  if (websiteMatch) {
    processedData.website = websiteMatch[0]
  }

  // Extract phone
  const phoneMatch = researchData.match(/\d{3}-\d{3}-\d{4}/g)
  if (phoneMatch) {
    processedData.phone = phoneMatch[0]
  }

  // Extract pain points
  const painPointKeywords = [
    'after-hours', 'missed calls', 'response time', 'staff', 'website', 'marketing',
    'automation', 'follow-up', 'conversion', 'lead', 'competitor'
  ]
  
  const sentences = researchData.split(/[.!?]+/)
  sentences.forEach(sentence => {
    if (painPointKeywords.some(keyword => sentence.toLowerCase().includes(keyword))) {
      processedData.painPoints.push(sentence.trim())
    }
  })

  // Extract competitors
  const competitorKeywords = ['competitor', 'competition', 'rival', 'other']
  sentences.forEach(sentence => {
    if (competitorKeywords.some(keyword => sentence.toLowerCase().includes(keyword))) {
      const businessNameMatch = sentence.match(/([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/g)
      if (businessNameMatch) {
        processedData.competitors.push(...businessNameMatch.slice(0, 3))
      }
    }
  })

  // Extract revenue opportunities
  const revenueKeywords = ['revenue', 'upsell', 'premium', 'high-value', 'profit', 'growth']
  sentences.forEach(sentence => {
    if (revenueKeywords.some(keyword => sentence.toLowerCase().includes(keyword))) {
      processedData.revenueOpportunities.push(sentence.trim())
    }
  })

  // Extract Forsythe solution fit
  const solutionKeywords = ['ai', 'voice', 'agent', 'automation', 'custom', 'ads', 'marketing']
  sentences.forEach(sentence => {
    if (solutionKeywords.some(keyword => sentence.toLowerCase().includes(keyword))) {
      processedData.forsytheSolutionFit.push(sentence.trim())
    }
  })

  // Generate future upsell potential based on business type
  processedData.futureUpsellPotential = generateFutureUpsellPotential(processedData.businessType)

  return processedData
}

function generateFutureUpsellPotential(businessType: string) {
  const upsellTemplates = {
    'Pet Services': [
      'Phase 2: CRM integration, advanced analytics, multi-location support',
      'Phase 3: White-label solutions, franchise expansion tools',
      'Phase 4: AI-powered pet health monitoring, automated check-ins',
      'Phase 5: Pet insurance integration, veterinary partnerships'
    ],
    'Property Management': [
      'Phase 2: Advanced tenant screening, maintenance automation',
      'Phase 3: Multi-property management, investor portals',
      'Phase 4: Smart home integration, IoT monitoring',
      'Phase 5: Real estate investment tools, market analytics'
    ],
    'Auto Repair': [
      'Phase 2: Inventory management, parts ordering automation',
      'Phase 3: Multi-shop management, fleet services',
      'Phase 4: Predictive maintenance, IoT diagnostics',
      'Phase 5: Insurance integration, warranty management'
    ],
    'Dental Practice': [
      'Phase 2: Patient management, appointment optimization',
      'Phase 3: Multi-location practice management',
      'Phase 4: AI-powered diagnosis assistance, treatment planning',
      'Phase 5: Insurance integration, patient financing'
    ],
    'Hospitality': [
      'Phase 2: Guest management, revenue optimization',
      'Phase 3: Multi-property management, loyalty programs',
      'Phase 4: Smart room automation, guest experience AI',
      'Phase 5: Travel booking integration, market analytics'
    ]
  }

  return upsellTemplates[businessType as keyof typeof upsellTemplates] || [
    'Phase 2: CRM integration, advanced analytics',
    'Phase 3: Multi-location support, white-label solutions',
    'Phase 4: Advanced automation, AI integration',
    'Phase 5: Market expansion, partnership opportunities'
  ]
}
