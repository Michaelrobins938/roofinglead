'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Phone, PhoneCall, Clock, Filter, Settings, MessageSquare, Calendar, Bot, Brain, Target, Zap, Globe, Grid3X3, List } from 'lucide-react'
import { SmsComposer } from '@/components/forms'
import { CallViaMyPhone, CalComScheduler, RetellDemoCall, DeepChatAssistant, SalesAdvisorChat, ValueTierMatrix } from '@/components/features'
import { WebResearchService } from '@/lib/web-research'

interface Account {
  id: string
  name: string
  city: string
  phone: string
  website?: string
  vertical?: string
  priorityTier: string
  score?: number
  status: string
}

interface RetellAgent {
  id: string
  name: string
  phone?: string
  phoneDisplay?: string
}

export default function CallQueue() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [agents, setAgents] = useState<RetellAgent[]>([])
  const [selectedAgent, setSelectedAgent] = useState<string>('')
  const [filter, setFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [showDetails, setShowDetails] = useState(false)
  const [selected, setSelected] = useState<Account | null>(null)
  const [summary, setSummary] = useState<any | null>(null)
  const [bestTimes, setBestTimes] = useState<{ suggestions: any[]; sample: number } | null>(null)
  const [showSmsComposer, setShowSmsComposer] = useState(false)
  const [showCalComScheduler, setShowCalComScheduler] = useState(false)
  const [showRetellDemo, setShowRetellDemo] = useState(false)
  const [showSalesAdvisor, setShowSalesAdvisor] = useState(false)
  const [advisor, setAdvisor] = useState<any | null>(null)
  const [notes, setNotes] = useState('')
  const [outcome, setOutcome] = useState<string>('CONNECTED')
  const [saving, setSaving] = useState(false)
  const [showResearchModal, setShowResearchModal] = useState(false)
  const [researchResults, setResearchResults] = useState<any>(null)
  const [isResearching, setIsResearching] = useState(false)
  const [step1Results, setStep1Results] = useState<any>(null)
  const [step2Results, setStep2Results] = useState<any>(null)
  const [step3Results, setStep3Results] = useState<any>(null)
  const [step4Results, setStep4Results] = useState<any>(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [showResourcesSidebar, setShowResourcesSidebar] = useState(false)
  const [showValueTierMatrix, setShowValueTierMatrix] = useState(false)
  const [crmProfile, setCrmProfile] = useState<any | null>(null)
  const [isLoadingCrmProfile, setIsLoadingCrmProfile] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
      const [accRes, agentRes] = await Promise.all([
          fetch('/api/accounts?limit=200', { cache: 'no-store' }),
          fetch('/api/retell-agents', { cache: 'no-store' }),
        ])
        const accJson = await accRes.json()
        const agentJson = agentRes.ok ? await agentRes.json() : null
        if (!cancelled) {
          if (accJson?.data) setAccounts(accJson.data)
          if (agentJson?.data) {
            setAgents(agentJson.data)
            if (agentJson.data[0]?.id) setSelectedAgent(agentJson.data[0].id)
          }
        }
      } catch (e) {
        console.warn('Failed to load queue data', e)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const filteredAccounts = accounts.filter(account => {
    if (filter === 'all') return true
    
    // Handle different priority tier formats
    const tier = account.priorityTier?.toString().toUpperCase()
    const filterUpper = filter.toUpperCase()
    
    // Map numeric tiers to letter tiers
    if (tier === '5' || tier === 'A+') return filterUpper === 'A+'
    if (tier === '4' || tier === 'A') return filterUpper === 'A'
    if (tier === '3' || tier === 'B+') return filterUpper === 'B+'
    if (tier === '2' || tier === 'B') return filterUpper === 'B'
    if (tier === '1' || tier === 'C') return filterUpper === 'C'
    
    // Direct string match
    return tier === filterUpper
  })

  const getPriorityColor = (tier: string) => {
    const tierUpper = tier?.toString().toUpperCase()
    switch (tierUpper) {
      case '5':
      case 'A+': return 'bg-red-100 text-red-800'
      case '4':
      case 'A': return 'bg-orange-100 text-orange-800'
      case '3':
      case 'B+': return 'bg-yellow-100 text-yellow-800'
      case '2':
      case 'B': return 'bg-blue-100 text-blue-800'
      case '1':
      case 'C': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const triggerModelResearch = async (model: string) => {
    if (!selected) return
    
    setIsResearching(true)
    try {
      const response = await fetch('/api/deepchat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: `Research this business: ${selected.name} in ${selected.city} in the ${selected.vertical || 'business'} industry. 

CONTEXT: I'm from Forsythe Publishing & Marketing. We provide a complete conversion ecosystem with 4 core services:

1. AI VOICE AGENTS (Outbound) - Never lose a lead to slow response. AI calls in 2-5 minutes and books appointments automatically. Outperform competitors while you sleep.

2. AI VOICE AGENTS (Inbound) - Never miss an after-hours call again. Smart AI answers 24/7, qualifies leads, handles emergencies, and routes to humans only when needed.

3. CUSTOM 10-SECOND ADS - Stop the scroll in 3 seconds. Professional cinematic ads that look like Hollywood trailers. Proven to 3x click-through rates.

4. MARKETING AUTOMATION - Your website becomes a salesperson. Smart pages that capture leads, trigger instant callbacks, and convert visitors automatically.

Our clients see 2-3x more booked appointments and $78k+ additional monthly revenue.

RESEARCH FOCUS: Find specific information about their business that would help me sell them our complete solution. Look for:
- Their current lead response time and contact rates
- After-hours call handling issues
- Staff availability problems
- Missed call patterns
- Competitor response times in their area
- High-value service indicators (avg job $2k+)
- Emergency/urgent service needs
- Current marketing and lead generation methods
- Pain points around lead follow-up and conversion
- Website conversion issues
- Social media advertising challenges
- Video content needs
- Marketing automation gaps

Provide real, specific information that shows why they need our complete conversion ecosystem.`,
          config: {
            modelName: model,
            temperature: 0.3,
            maxTokens: 2000
          },
          context: {
            accountId: selected.id,
            accountName: selected.name,
            vertical: selected.vertical
          }
        })
      })
      
      const result = await response.json()
      setResearchResults(result.data.message)
      
      // Automatically integrate research data into CRM profile
      await integrateResearchData(result.data.message, model)
    } catch (error) {
      console.error('Research failed:', error)
      setResearchResults('Research failed. Please try again.')
    } finally {
      setIsResearching(false)
    }
  }

  const integrateResearchData = async (researchData: string, researchSource: string) => {
    if (!selected) return
    
    try {
      const response = await fetch('/api/research-integration', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          accountId: selected.id,
          accountName: selected.name,
          researchData: researchData,
          researchSources: [researchSource]
        })
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const contentType = response.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Response is not JSON')
      }
      
      const result = await safeJsonParse(response)
      if (result.success) {
        // Reload CRM profile data
        await loadCrmProfile(selected.id)
      }
    } catch (error) {
      console.error('Research integration failed:', error)
    }
  }

  const safeJsonParse = async (response: Response) => {
    try {
      const text = await response.text()
      if (!text.trim()) {
        throw new Error('Empty response')
      }
      return JSON.parse(text)
    } catch (error) {
      console.error('JSON parse error:', error)
      throw new Error(`Invalid JSON response: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  const loadCrmProfile = async (accountId: string) => {
    setIsLoadingCrmProfile(true)
    try {
      const response = await fetch(`/api/crm-profiles/${accountId}`)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const contentType = response.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Response is not JSON')
      }
      
      const result = await safeJsonParse(response)
      if (result.success) {
        setCrmProfile(result.data)
      } else {
        setCrmProfile(null)
      }
    } catch (error) {
      console.error('Failed to load CRM profile:', error)
      setCrmProfile(null)
    } finally {
      setIsLoadingCrmProfile(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Call Queue</h1>
        </div>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading accounts...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl border border-border/60 bg-[rgba(17,19,22,0.92)] shadow-[0_18px_48px_rgba(0,0,0,0.4)]">
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold">Call Queue</h1>
        
        {/* Mobile Action Menu */}
        <div className="w-full sm:w-auto">
          <div className="flex flex-col sm:flex-row items-center gap-2 w-full">
            {/* Call Button */}
            <CallViaMyPhone />
            
            {/* Mobile Settings and Filters */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 sm:flex-initial">
              <div className="flex items-center space-x-2">
                <Settings className="h-4 w-4 text-muted-foreground" />
                <select
                  value={selectedAgent}
                  onChange={(e) => setSelectedAgent(e.target.value)}
                  className="w-full px-2 sm:px-3 py-1 border border-border/60 rounded-md text-sm bg-[rgba(30,35,40,0.85)] text-foreground focus:outline-none focus:ring-1 focus:ring-[rgba(198,164,98,0.4)]"
                >
                  {agents.map(agent => (
                    <option key={agent.id} value={agent.id}>
                      {agent.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="w-full px-2 sm:px-3 py-1 border border-border/60 rounded-md text-sm bg-[rgba(30,35,40,0.85)] text-foreground focus:outline-none focus:ring-1 focus:ring-[rgba(198,164,98,0.4)]"
                >
                  <option value="all">All Tiers</option>
                  <option value="A+">A+ Priority</option>
                  <option value="A">A Priority</option>
                  <option value="B+">B+ Priority</option>
                  <option value="B">B Priority</option>
                </select>
              </div>

              <Button
                variant={showValueTierMatrix ? "default" : "outline"}
                size="sm"
                onClick={() => setShowValueTierMatrix(!showValueTierMatrix)}
                className="w-full sm:w-auto"
              >
                {showValueTierMatrix ? (
                  <>
                    <List className="h-4 w-4 mr-2" />
                    Call Queue
                  </>
                ) : (
                  <>
                    <Grid3X3 className="h-4 w-4 mr-2" />
                    Value Matrix
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Conditional Rendering: Value Tier Matrix or Call Queue */}
      {showValueTierMatrix ? (
        <ValueTierMatrix 
          onSelectBusiness={(business) => {
            // Convert ValueTierMatrix business to Account format and add to queue
            const newAccount: Account = {
              id: `vtm-${business.id}`,
              name: business.name,
              city: business.location,
              phone: business.phone,
              vertical: business.vertical,
              priorityTier: business.tier === 'Core' ? 'B' : business.tier === 'Pro' ? 'A' : 'A+',
              status: 'active',
              score: business.tier === 'Core' ? 75 : business.tier === 'Pro' ? 85 : 95
            }
            setAccounts(prev => [newAccount, ...prev])
            setShowValueTierMatrix(false)
          }}
        />
      ) : (
        <div className="grid gap-4">
        {filteredAccounts.map((account) => (
          <Card key={account.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
                    <h3 className="text-base sm:text-lg font-semibold truncate">{account.name}</h3>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(account.priorityTier)}>
                        {account.priorityTier}
                      </Badge>
                      {account.score && (
                        <span className="text-xs sm:text-sm text-muted-foreground">
                          Score: {account.score}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
                    <div>
                      <p><strong>Location:</strong> {account.city}</p>
                      <p><strong>Vertical:</strong> {account.vertical || 'N/A'}</p>
                    </div>
                    <div>
                      <p><strong>Phone:</strong> {account.phone}</p>
                      {account.website && (
                        <p><strong>Website:</strong> 
                          <a href={account.website} target="_blank" rel="noopener noreferrer" 
                             className="ml-1 text-primary hover:underline break-all">
                            Visit
                          </a>
                        </p>
                        )}
                      </div>
                    </div>
                  </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <CallViaMyPhone defaultNumber={account.phone} accountId={account.id} />
                  <Button size="sm" variant="outline" className="w-full sm:w-auto" onClick={() => {
                    setSelected(account)
                    setShowDetails(true)
                    try { localStorage.setItem('advisorAccountId', account.id); window.dispatchEvent(new CustomEvent('advisorAccountChanged', { detail: account.id })) } catch {}
                    ;(async () => {
                      try {
                        const [sRes, bRes, aRes] = await Promise.all([
                          fetch(`/api/accounts/${account.id}/summary`, { cache: 'no-store' }),
                          fetch(`/api/accounts/${account.id}/best-times`, { cache: 'no-store' }),
                          fetch(`/api/accounts/${account.id}/advisor`, { cache: 'no-store' }),
                        ])
                        const sOk = sRes.ok, bOk = bRes.ok, aOk = aRes.ok
                        const sJson = sOk ? await sRes.json() : null
                        const bJson = bOk ? await bRes.json() : null
                        const aJson = aOk ? await aRes.json() : null
                        setSummary(sOk ? (sJson?.data || null) : null)
                        setBestTimes(bOk ? (bJson?.data || null) : null)
                        setAdvisor(aOk ? (aJson?.data || null) : null)
                      } catch (e) {
                        console.warn('Failed to load details', e)
                      }
                    })()
                  }}>
                    <PhoneCall className="h-4 w-4 mr-2" />
                    Call
                  </Button>
                  <Button 
                      size="sm"
                      variant="outline"
                    onClick={() => {
                      setSelected(account);
                      setShowSmsComposer(true);
                    }}
                  >
                    <MessageSquare className="h-4 w-4 mr-2" />
                    SMS
                  </Button>
                  <Button 
                    size="sm" 
                      variant="outline"
                    onClick={() => {
                      setSelected(account);
                      setShowCalComScheduler(true);
                    }}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                      Schedule
                  </Button>
                  <Button 
                      size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelected(account);
                      setShowRetellDemo(true);
                    }}
                  >
                    <Bot className="h-4 w-4 mr-2" />
                      AI Demo
                  </Button>
                  <Button 
                      size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelected(account);
                      setShowResearchModal(true);
                      setResearchResults(null);
                    }}
              >
                <Brain className="h-4 w-4 mr-2" />
                    AI Research
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => {
                    setSelected(account)
                    setShowDetails(true)
                    try { localStorage.setItem('advisorAccountId', account.id); window.dispatchEvent(new CustomEvent('advisorAccountChanged', { detail: account.id })) } catch {}
                    ;(async () => {
                      try {
                        const [sRes, bRes, aRes] = await Promise.all([
                          fetch(`/api/accounts/${account.id}/summary`, { cache: 'no-store' }),
                          fetch(`/api/accounts/${account.id}/best-times`, { cache: 'no-store' }),
                          fetch(`/api/accounts/${account.id}/advisor`, { cache: 'no-store' }),
                        ])
                        const sOk = sRes.ok, bOk = bRes.ok, aOk = aRes.ok
                        const sJson = sOk ? await sRes.json() : null
                        const bJson = bOk ? await bRes.json() : null
                        const aJson = aOk ? await aRes.json() : null
                        setSummary(sOk ? (sJson?.data || null) : null)
                        setBestTimes(bOk ? (bJson?.data || null) : null)
                        setAdvisor(aOk ? (aJson?.data || null) : null)
                        
                        // Load CRM profile
                        await loadCrmProfile(account.id)
                      } catch (e) {
                        console.warn('Failed to load details', e)
                      }
                    })()
                  }}>
                    View Details
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        </div>
      )}
              
      {showDetails && selected && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/55" onClick={() => { setShowDetails(false); setSummary(null); }} />
          <div className="absolute right-0 top-0 h-full w-full max-w-md sm:max-w-lg bg-[rgba(11,13,22,0.97)] border-l border-border/70 shadow-[0_25px_60px_rgba(0,0,0,0.55)] p-4 overflow-y-auto">
            <div className="flex items-start justify-between">
                <div>
                <h2 className="text-xl font-semibold">{selected.name}</h2>
                <p className="text-sm text-muted-foreground">{selected.city} • {selected.vertical} • {selected.priorityTier}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setShowDetails(false)}>Close</Button>
            </div>

            <div className="mt-4 grid gap-3">
              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground mb-2">Your efficiency (last 7 days)</div>
                  <div className="text-sm">
                    <strong>Activities:</strong> {summary?.metrics?.myActivityLast7Days ?? '—'}
                  </div>
                  <div className="text-sm">
                    <strong>Total Calls (Account):</strong> {summary?.metrics?.totalCalls ?? '—'}
                  </div>
                  <div className="text-sm">
                    <strong>Last Activity:</strong> {summary?.metrics?.lastActivityAt ? new Date(summary.metrics.lastActivityAt).toLocaleString() : '—'}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground mb-2">Best times to call</div>
                  <ul className="list-disc pl-5 space-y-1 text-sm">
                    {(bestTimes?.suggestions || []).map((s: any, idx: number) => (
                      <li key={idx}>{s.label}{s.successRate ? ` • ${s.successRate}% success` : ''}</li>
                    ))}
                    {(!bestTimes || (bestTimes?.suggestions || []).length === 0) && (
                      <li className="text-muted-foreground">Insufficient data - using generic suggestions</li>
                    )}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground mb-2">Who to speak to</div>
                  <ul className="list-disc pl-5 space-y-1 text-sm">
                    {(advisor?.whoToSpeakTo || []).map((c: any, i: number) => (
                      <li key={i}>{c.name || c.role}{c.role && c.name ? ` - ${c.role}` : ''}</li>
                    ))}
                    {(!advisor || (advisor?.whoToSpeakTo || []).length === 0) && (
                      <li className="text-muted-foreground">Office Manager / Practice Manager</li>
                    )}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground mb-2">Suggested approach</div>
                  <p className="text-sm whitespace-pre-wrap">{advisor?.suggestedApproach || 'Align to vertical: lead with outcomes, then process and configuration.'}</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground mb-2">Call Script</div>
                  <pre className="whitespace-pre-wrap text-sm">
                    {selected.name === '2nd Family Dogs' ? 
                      `Hey ${selected.name}, Michael at Forsythe. Quick one: I noticed many pet owners call after hours for emergencies—lost pets, medical concerns, last-minute boarding. Right now, you might be missing 30%+ of those calls.

Our AI voice agents answer 24/7, qualify leads, and book appointments instantly—helping you capture more high-value clients. Plus, our custom video ads can make your social media stand out with cinematic trailers featuring happy pets.

We've helped pet boarding businesses book 50% more appointments by handling after-hours calls. Your average job value is $2,500+ per client—each missed call is significant revenue loss.

Free 48‑hr trial on your number? Reply TRIAL and I'll flip it on.` :
                    selected.id.startsWith('vtm-') ? (
                      // Tier-specific script based on Value Tier Matrix
                      selected.vertical?.toLowerCase().includes('veterinary') ? 
                        `Hey ${selected.name}, Michael at Forsythe. Quick one: we recover missed calls into emergencies in under 2 minutes—no extra staff. If I text a 30‑sec demo branded for ${selected.name}, want it? Reply YES.

Our AI triage bot handles emergencies + appointment booking + refill requests automatically. We've helped veterinary clinics book 40+ appointments per month with ≥70% contact rates.

Free 48‑hr trial on your number? Reply TRIAL and I'll flip it on.` :
                      selected.vertical?.toLowerCase().includes('property') ?
                        `Hey ${selected.name}, Michael at Forsythe. Quick one: we recover missed calls into showings in under 2 minutes—no extra staff. If I text a 30‑sec demo branded for ${selected.name}, want it? Reply YES.

Our after-hours leasing system books showings + sends pre-qual links automatically. We've helped property management companies book 40+ showings per month with ≤5m response times.

Free 48‑hr trial on your number? Reply TRIAL and I'll flip it on.` :
                      selected.vertical?.toLowerCase().includes('auto') ?
                        `Hey ${selected.name}, Michael at Forsythe. Quick one: we recover missed calls into drop-offs in under 2 minutes—no extra staff. If I text a 30‑sec demo branded for ${selected.name}, want it? Reply YES.

Our AI estimator books drop-offs and texts quotes instantly. We've helped auto repair shops book 80+ drop-offs per month with ≥70% contact rates.

Free 48‑hr trial on your number? Reply TRIAL and I'll flip it on.` :
                      selected.vertical?.toLowerCase().includes('dental') ?
                        `Hey ${selected.name}, Michael at Forsythe. Quick one: we recover missed calls into patients in under 2 minutes—no extra staff. If I text a 30‑sec demo branded for ${selected.name}, want it? Reply YES.

Our HIPAA-aware front desk triages calls and fills cancellations fast. We've helped dental practices book 20+ new patients per month with ≤5m response times.

Free 48‑hr trial on your number? Reply TRIAL and I'll flip it on.` :
                      selected.vertical?.toLowerCase().includes('hotel') ?
                        `Hey ${selected.name}, Michael at Forsythe. Quick one: we recover missed calls into bookings in under 2 minutes—no extra staff. If I text a 30‑sec demo branded for ${selected.name}, want it? Reply YES.

Our voice concierge handles bookings, amenities FAQs, and event inquiries 24/7. We've helped hotels achieve ≥60% calls self-handled with ≤2m FAQ resolution.

Free 48‑hr trial on your number? Reply TRIAL and I'll flip it on.` :
                        `Hey ${selected.name}, Michael at Forsythe. Quick one: we recover missed calls into bookings in under 2 minutes—no extra staff. If I text a 30‑sec demo branded for ${selected.name}, want it? Reply YES.

Our AI system handles your specific ${selected.vertical} needs automatically. We've helped businesses like yours book 20+ appointments per month with ≥70% contact rates.

Free 48‑hr trial on your number? Reply TRIAL and I'll flip it on.`
                    ) : (summary?.script || advisor?.script) || 'Loading script...'}
                  </pre>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground mb-2">Send SMS</div>
                  {selected.id.startsWith('vtm-') && (
                    <div className="mb-3">
                      <div className="text-xs text-muted-foreground mb-2">Tier-specific SMS templates:</div>
                      <div className="text-xs space-y-1 bg-gray-50 p-2 rounded">
                        {selected.vertical?.toLowerCase().includes('veterinary') ? (
                          <div><strong>Emergency:</strong> "{selected.name} — Michael @ Forsythe. We turn missed calls into emergencies fast (2–5 min callback). Free 48‑hr trial on your number? Reply TRIAL and I'll flip it on."</div>
                        ) : selected.vertical?.toLowerCase().includes('property') ? (
                          <div><strong>Showings:</strong> "{selected.name} — Michael @ Forsythe. We turn missed calls into showings fast (2–5 min callback). Free 48‑hr trial on your number? Reply TRIAL and I'll flip it on."</div>
                        ) : selected.vertical?.toLowerCase().includes('auto') ? (
                          <div><strong>Drop-offs:</strong> "{selected.name} — Michael @ Forsythe. We turn missed calls into drop-offs fast (2–5 min callback). Free 48‑hr trial on your number? Reply TRIAL and I'll flip it on."</div>
                        ) : selected.vertical?.toLowerCase().includes('dental') ? (
                          <div><strong>Patients:</strong> "{selected.name} — Michael @ Forsythe. We turn missed calls into patients fast (2–5 min callback). Free 48‑hr trial on your number? Reply TRIAL and I'll flip it on."</div>
                        ) : selected.vertical?.toLowerCase().includes('hotel') ? (
                          <div><strong>Bookings:</strong> "{selected.name} — Michael @ Forsythe. We turn missed calls into bookings fast (2–5 min callback). Free 48‑hr trial on your number? Reply TRIAL and I'll flip it on."</div>
                        ) : (
                          <div><strong>General:</strong> "{selected.name} — Michael @ Forsythe. We turn missed calls into appointments fast (2–5 min callback). Free 48‑hr trial on your number? Reply TRIAL and I'll flip it on."</div>
                        )}
                      </div>
                    </div>
                  )}
                  <SmsComposer to={selected?.phone || ''} accountId={selected?.id} />
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 space-y-2">
                  <div className="text-sm text-muted-foreground">Log Call</div>
                  <div className="grid grid-cols-3 gap-2">
                    {['NO_ANSWER','VOICEMAIL','CONNECTED','QUALIFIED','DEMO_SET','DO_NOT_CALL'].map((o) => (
                      <Button key={o} variant={outcome===o? 'default':'outline'} size="sm" onClick={() => setOutcome(o)}>
                        {o.replace('_',' ')}
                      </Button>
                    ))}
                </div>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Notes"
                    className="w-full rounded-md border p-2 h-24 bg-background"
                  />
                  <Button disabled={saving} onClick={async () => {
                    if (!selected) return
                    setSaving(true)
                    try {
                      await fetch('/api/calls/log', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          accountId: selected.id,
                          outcome,
                          notes,
                        })
                      })
                      setNotes('')
                    } catch (e) {
                      console.warn('Failed to log call', e)
                    } finally {
                      setSaving(false)
                    }
                  }}>Save</Button>
                </CardContent>
              </Card>

              {/* Value Tier Matrix Integration */}
              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground mb-3">Value Tier Matrix</div>
                  
                  {/* Tier-specific Pricing */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-sm mb-2">💰 Pricing Tier</h4>
                    <div className="text-xs space-y-1 bg-blue-50 p-2 rounded">
                      <div><strong>Tier:</strong> {selected.priorityTier === 'A+' ? 'Enterprise' : selected.priorityTier === 'A' ? 'Pro' : 'Core'}</div>
                      <div><strong>Price Range:</strong> {
                        selected.priorityTier === 'A+' ? '$1,500–$4,000/mo' : 
                        selected.priorityTier === 'A' ? '$499–$1,499/mo' : 
                        '$199–$399/mo'
                      }</div>
                      <div><strong>Features:</strong> {
                        selected.priorityTier === 'A+' ? 'Compliance routing; Multi-site analytics; Advanced triage; SLA; White-label ads' :
                        selected.priorityTier === 'A' ? 'Full voice agent; Intelligent routing; CRM sync; CRO page+heatmaps; Call recording' :
                        '24/7 callback; Basic IVR; Basic CRM log; Branded voicemail; Simple dashboard'
                      }</div>
                    </div>
                  </div>

                  {/* Tier-specific KPIs */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-sm mb-2">🎯 Target KPIs</h4>
                    <div className="text-xs space-y-1 bg-green-50 p-2 rounded">
                      <div><strong>Contact Rate:</strong> {
                        selected.priorityTier === 'A+' ? '≥60% overflow handled' :
                        selected.priorityTier === 'A' ? '≥70% contact' :
                        '≥70% contact'
                      }</div>
                      <div><strong>Response Time:</strong> {
                        selected.priorityTier === 'A+' ? '≤3m triage' :
                        selected.priorityTier === 'A' ? '≤5m response' :
                        '≤5m response'
                      }</div>
                      <div><strong>Monthly Targets:</strong> {
                        selected.vertical?.toLowerCase().includes('veterinary') ? '40+ appts/mo' :
                        selected.vertical?.toLowerCase().includes('property') ? '40+ showings/mo' :
                        selected.vertical?.toLowerCase().includes('auto') ? '80+ drop-offs/mo' :
                        selected.vertical?.toLowerCase().includes('dental') ? '20+ new patients/mo' :
                        selected.vertical?.toLowerCase().includes('hotel') ? '24/7 coverage' :
                        '20+ bookings/mo'
                      }</div>
                    </div>
                  </div>

                  {/* Value Matrix Tiers */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-sm mb-2">📊 All Tiers Overview</h4>
                    <div className="text-xs space-y-2">
                      <div className="bg-red-50 p-2 rounded border-l-4 border-red-500">
                        <div className="font-semibold text-red-800">Enterprise (A+)</div>
                        <div>$1,500–$4,000/mo + $2,500 setup • Compliance routing • Multi-site analytics • Advanced triage • SLA • White-label ads</div>
                      </div>
                      <div className="bg-orange-50 p-2 rounded border-l-4 border-orange-500">
                        <div className="font-semibold text-orange-800">Pro (A)</div>
                        <div>$499–$1,499/mo + $1,500 setup • Full voice agent • Intelligent routing • CRM sync • CRO page+heatmaps • Call recording</div>
                      </div>
                      <div className="bg-blue-50 p-2 rounded border-l-4 border-blue-500">
                        <div className="font-semibold text-blue-800">Core (B)</div>
                        <div>$199–$399/mo + $750 setup • 24/7 callback • Basic IVR • Basic CRM log • Branded voicemail • Simple dashboard</div>
                      </div>
                    </div>
                    
                    {/* Setup Fee Flexibility Note */}
                    <div className="mt-3 p-2 bg-yellow-50 rounded border-l-4 border-yellow-400">
                      <div className="text-xs text-yellow-800">
                        <div className="font-semibold">💡 Setup Fee Flexibility</div>
                        <div>Setup fees can be waived or discounted to secure sales. Use as negotiation leverage for competitive deals.</div>
                      </div>
                    </div>
                  </div>

                  {/* Vertical-Specific Targets */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-sm mb-2">🎯 Vertical Targets</h4>
                    <div className="text-xs space-y-1 bg-purple-50 p-2 rounded">
                      <div><strong>Veterinary:</strong> 40+ appointments/month, ≥70% contact rate</div>
                      <div><strong>Property Management:</strong> 40+ showings/month, ≤5m response time</div>
                      <div><strong>Auto Repair:</strong> 80+ drop-offs/month, ≥70% contact rate</div>
                      <div><strong>Dental:</strong> 20+ new patients/month, ≤5m response time</div>
                      <div><strong>Hotels:</strong> 24/7 coverage, ≥60% calls self-handled</div>
                      <div><strong>General:</strong> 20+ bookings/month, ≥70% contact rate</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* CRM Profile */}
              {crmProfile && (
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground mb-3">CRM Profile - {crmProfile.accountName}</div>
                    
                    {/* Business Overview */}
                    <div className="mb-4">
                      <h4 className="font-semibold text-sm mb-2">🏢 Business Overview</h4>
                      <div className="text-xs space-y-1 bg-gray-50 p-2 rounded">
                        <div><strong>Business:</strong> {crmProfile.businessType}</div>
                        <div><strong>Location:</strong> {crmProfile.location}</div>
                        {crmProfile.website && <div><strong>Website:</strong> {crmProfile.website}</div>}
                        {crmProfile.phone && <div><strong>Phone:</strong> {crmProfile.phone}</div>}
                        {crmProfile.avgJobValue && <div><strong>Avg Job Value:</strong> {crmProfile.avgJobValue}</div>}
                      </div>
                    </div>

                    {/* Pain Points */}
                    {crmProfile.painPoints && crmProfile.painPoints.length > 0 && (
                      <div className="mb-4">
                        <h4 className="font-semibold text-sm mb-2">🎯 Pain Points & Gaps</h4>
                        <div className="text-xs space-y-1 bg-red-50 p-2 rounded">
                          {crmProfile.painPoints.slice(0, 4).map((point: string, index: number) => (
                            <div key={index}>{point}</div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Competitive Intelligence */}
                    {crmProfile.competitors && crmProfile.competitors.length > 0 && (
                      <div className="mb-4">
                        <h4 className="font-semibold text-sm mb-2">🏆 Competitive Landscape</h4>
                        <div className="text-xs space-y-1 bg-blue-50 p-2 rounded">
                          <div><strong>Competitors:</strong> {crmProfile.competitors.slice(0, 3).join(', ')}</div>
                          {crmProfile.marketSize && <div><strong>Market Size:</strong> {crmProfile.marketSize}</div>}
                        </div>
                      </div>
                    )}

                    {/* Revenue Opportunities */}
                    {crmProfile.revenueOpportunities && crmProfile.revenueOpportunities.length > 0 && (
                      <div className="mb-4">
                        <h4 className="font-semibold text-sm mb-2">💰 Revenue Opportunities</h4>
                        <div className="text-xs space-y-1 bg-green-50 p-2 rounded">
                          {crmProfile.revenueOpportunities.slice(0, 3).map((opportunity: string, index: number) => (
                            <div key={index}>{opportunity}</div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Forsythe Solution Fit */}
                    {crmProfile.forsytheSolutionFit && crmProfile.forsytheSolutionFit.length > 0 && (
                      <div className="mb-4">
                        <h4 className="font-semibold text-sm mb-2">🎯 Forsythe Solution Fit</h4>
                        <div className="text-xs space-y-1 bg-yellow-50 p-2 rounded">
                          {crmProfile.forsytheSolutionFit.slice(0, 3).map((fit: string, index: number) => (
                            <div key={index}>{fit}</div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Research Data */}
                    {crmProfile.researchData && (
                      <div className="mb-4">
                        <h4 className="font-semibold text-sm mb-2">📊 Research Data</h4>
                        <div className="text-xs space-y-1 bg-purple-50 p-2 rounded">
                          <div><strong>Last Updated:</strong> {new Date(crmProfile.researchData.lastUpdated).toLocaleDateString()}</div>
                          <div><strong>Sources:</strong> {crmProfile.researchData.researchSources?.join(', ')}</div>
                          {crmProfile.researchData.researchSummary && (
                            <div><strong>Summary:</strong> {crmProfile.researchData.researchSummary}</div>
                          )}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Loading State */}
              {isLoadingCrmProfile && (
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground mb-3">Loading CRM Profile...</div>
                    <div className="animate-pulse space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Sales Resources */}
              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground mb-3">Sales Resources</div>
                  
                  {/* 90-Second Demo Script */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-sm mb-2">🎬 90-Second Demo Script</h4>
                    <div className="text-xs space-y-1 bg-gray-50 p-2 rounded">
                      <div><strong>0-5s Hook:</strong> "Here's how your AI receptionist books 3–5 estimates in 5 days—no ads."</div>
                      <div><strong>5-20s Entry:</strong> "Prospects hit your site or call your number. The receptionist answers instantly."</div>
                      <div><strong>20-45s Booking:</strong> "It qualifies (service, ZIP, timing) and books right to your calendar."</div>
                      <div><strong>45-60s Proof:</strong> "Here's the event on your calendar and confirmation the customer gets."</div>
                      <div><strong>60-75s Contrast:</strong> "Most competitors force a voicemail or contact form. You'll book on the spot—even after hours."</div>
                      <div><strong>75-90s CTA:</strong> "We run a free 5-day pilot. If it books ≥3 estimates, we keep it on. Does today at 4:00 or 4:30 work?"</div>
                    </div>
                  </div>

                  {/* Casual Script Pack */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-sm mb-2">📞 Casual Script Pack (Zero Pitch Stink)</h4>
                    <div className="text-xs space-y-1 bg-gray-50 p-2 rounded">
                      <div><strong>Core One-Liner:</strong> "hey man — was looking at your site and I built you a free ai agent that can book you 3–5 leads this week. is that even something you'd want?"</div>
                      <div><strong>Pattern Interrupt:</strong> "hey, did i get {selected.name}? you guys open today, right? google said 'closed' for a sec."</div>
                      <div><strong>If Yes:</strong> "cool — easier to show than explain. i've got [4:10] or [4:40] for a 10-min screen share. which works?"</div>
                      <div><strong>If Busy:</strong> "all good. i'll hold [time a] or [time b] for a quick look. pick one?"</div>
                      <div><strong>Lock It:</strong> "perfect. i'll text the zoom link to this number and drop a calendar invite to [email]."</div>
                      <div><strong>Price Objection:</strong> "free to try. after that it's usually 100–500 depending on setup. wanna kick the tires first?"</div>
                      <div><strong>Send Info:</strong> "totally — but this one's visual. 2 minutes on screen and you'll know. [a] or [b]?"</div>
                    </div>
                  </div>

                  {/* Retell Agent Prompt */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-sm mb-2">🤖 Retell Agent Prompt</h4>
                    <div className="text-xs space-y-1 bg-gray-50 p-2 rounded">
                      {selected.name === '2nd Family Dogs' ? (
                        <>
                          <div><strong>Goal:</strong> "You are Forsythe AI Receptionist for {selected.name} (pet boarding/daycare). Answer inbound/return missed calls, qualify, and BOOK BOARDING/DAYCARE directly to the calendar."</div>
                          <div><strong>Qualify:</strong> "Pet type/size, Service needed (boarding/daycare/grooming), Dates needed, Emergency status, Contact info"</div>
                          <div><strong>Upsell:</strong> "Always mention VIP Suites ($55/night) and premium packages for high-value clients"</div>
                          <div><strong>Booking:</strong> "Mon–Sun 24/7 availability, 60 min slots, +30 min buffer for emergencies"</div>
                          <div><strong>Style:</strong> "Warm, empathetic, pet-focused. Confirm pet details back. Offer reschedule window at end."</div>
                        </>
                      ) : (
                        <>
                          <div><strong>Goal:</strong> "You are Forsythe AI Receptionist for {selected.name}. Answer inbound/return missed calls, qualify, and BOOK ESTIMATES directly to the calendar."</div>
                          <div><strong>Qualify:</strong> "Project type, City/ZIP coverage, Timeline, Budget fit, Contact info"</div>
                          <div><strong>Booking:</strong> "Mon–Fri 9:00–17:00, 60 min slots, +30 min buffer"</div>
                          <div><strong>Style:</strong> "Warm, concise, no jargon. Confirm details back. Offer reschedule window at end."</div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* SMS Templates */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-sm mb-2">📱 SMS Templates (Same Breath)</h4>
                    <div className="text-xs space-y-1 bg-gray-50 p-2 rounded">
                      <div><strong>After No-Answer:</strong> "hey it's m.f. — peeked your site and spun up a free ai agent that books 3–5 leads this week. 10-min look at [4:10] or [4:40]?"</div>
                      <div><strong>Soft Nudge (2hrs):</strong> "can hold [time a] or [time b]. you can poke it yourself. no pressure."</div>
                      <div><strong>Last Call:</strong> "closing my demo slots — want me to hold [time] or circle back next week?"</div>
                      <div><strong>Gatekeeper:</strong> "hey — quick one: who handles estimates/leads over there? i spun up a free ai agent that books 3–5 leads this week. 10-min look today at [time] works?"</div>
                    </div>
                  </div>

                  {/* Voicemail Scripts */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-sm mb-2">📞 Voicemail (8–12s)</h4>
                    <div className="text-xs space-y-1 bg-gray-50 p-2 rounded">
                      <div><strong>Main VM:</strong> "hey — it's m.f. i used your site to spin up a free ai agent that books 3–5 leads this week. if that even sounds interesting, i'll text a 10-min link."</div>
                      <div><strong>Alt VM:</strong> "hey [Name] — built you a free ai agent that books 3–5 leads this week. if that sounds interesting, i'll text a 10-min link."</div>
                    </div>
                  </div>

                  {/* Email Template */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-sm mb-2">📧 Email (One Paragraph, Zero Fluff)</h4>
                    <div className="text-xs space-y-1 bg-gray-50 p-2 rounded">
                      <div><strong>Subject:</strong> 3–5 leads this week (free)?</div>
                      <div><strong>Body:</strong> "hey [Name], was on your site and spun up a free ai agent that books 3–5 leads this week. easier to show than explain — 10-min at [time a] or [time b]? — m.f."</div>
                    </div>
                  </div>

                  {/* 10-Min Show Flow */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-sm mb-2">🎯 10-Min Show Flow (Don't Overtalk)</h4>
                    <div className="text-xs space-y-1 bg-gray-50 p-2 rounded">
                      <div><strong>1.</strong> "30 sec — it catches missed stuff and books into your calendar."</div>
                      <div><strong>2.</strong> Click: chat → number capture → calendar slot → sms confirm.</div>
                      <div><strong>3.</strong> "want to run it free for 5 days and judge by booked leads?"</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
                </div>
              </div>
        </div>
      )}

      {!showValueTierMatrix && filteredAccounts.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Phone className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No accounts found</h3>
            <p className="text-muted-foreground">
              {filter === 'all' 
                ? 'No accounts in the call queue.' 
                : `No accounts found for ${filter} priority tier.`
              }
            </p>
          </CardContent>
        </Card>
      )}

      {/* SMS Composer Modal */}
      {showSmsComposer && selected && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">Send SMS to {selected.name}</h2>
                <Button 
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setShowSmsComposer(false);
                        setSelected(null);
                      }}
                    >
                      ×
                </Button>
                  </div>
                  <SmsComposer 
                    accountId={selected.id}
                    to={selected.phone}
                    onSent={() => {
                      setShowSmsComposer(false);
                      setSelected(null);
                    }}
                  />
                </div>
              </div>
            </div>
          )}

      {/* Cal.com Scheduler Modal */}
      {showCalComScheduler && selected && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">Schedule with {selected.name}</h2>
                <Button 
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setShowCalComScheduler(false);
                        setSelected(null);
                      }}
                    >
                      ×
                </Button>
                  </div>
                  <CalComScheduler 
                    accountId={selected.id}
                    accountName={selected.name}
                contactEmail={selected.phone}
                onBookingCreated={() => {
                      setShowCalComScheduler(false);
                      setSelected(null);
                    }}
                  />
                </div>
              </div>
            </div>
          )}

      {/* Retell AI Demo Modal */}
      {showRetellDemo && selected && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">AI Demo Call for {selected.name}</h2>
                <Button 
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setShowRetellDemo(false);
                        setSelected(null);
                      }}
                    >
                      ×
                </Button>
                  </div>
                  <RetellDemoCall 
                    accountId={selected.id}
                    accountName={selected.name}
                    defaultPhoneNumber={selected.phone}
                onCallInitiated={() => {
                  setShowRetellDemo(false);
                  setSelected(null);
                    }}
                  />
                </div>
              </div>
            </div>
          )}

      {/* AI Research Modal */}
      {showResearchModal && selected && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">AI Research for {selected.name}</h2>
                <Button 
                      variant="outline"
                      size="sm"
                      onClick={() => {
                    setShowResearchModal(false);
                        setSelected(null);
                    setResearchResults(null);
                  }}
                >
                  ×
                </Button>
              </div>
              
              {/* Model Selection Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                <Button
                  onClick={() => triggerModelResearch('qwen/qwen-2.5-7b-instruct')}
                  disabled={isResearching}
                  className="h-16 flex flex-col items-center"
                >
                  <Target className="h-5 w-5 mb-1" />
                  <span className="text-xs">Qwen 2.5 7B</span>
                  <span className="text-xs text-gray-500">Research</span>
                </Button>
                
                <Button
                  onClick={() => triggerModelResearch('meta-llama/llama-3.1-8b-instruct')}
                  disabled={isResearching}
                  className="h-16 flex flex-col items-center"
                >
                  <Brain className="h-5 w-5 mb-1" />
                  <span className="text-xs">Llama 3.1 8B</span>
                  <span className="text-xs text-gray-500">Comprehensive</span>
                </Button>
                
                <Button
                  onClick={() => triggerModelResearch('microsoft/phi-3-mini-128k-instruct')}
                  disabled={isResearching}
                  className="h-16 flex flex-col items-center"
                >
                  <Zap className="h-5 w-5 mb-1" />
                  <span className="text-xs">Phi-3 Mini</span>
                  <span className="text-xs text-gray-500">Fast</span>
                </Button>
                
                <Button
                  onClick={() => triggerModelResearch('mistralai/mistral-7b-instruct')}
                  disabled={isResearching}
                  className="h-16 flex flex-col items-center"
                >
                  <Globe className="h-5 w-5 mb-1" />
                  <span className="text-xs">Mistral 7B</span>
                  <span className="text-xs text-gray-500">Multilingual</span>
                </Button>
              </div>
              
              {/* Research Results */}
              {isResearching && (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                  <p>Researching {selected.name}...</p>
                </div>
              )}
              
              {researchResults && !isResearching && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-3">Research Results</h3>
                  <div className="whitespace-pre-wrap text-sm">
                    {researchResults}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* DeepChat AI Assistant */}
      {selected && (
        <div className="mt-6">
                  <DeepChatAssistant 
                    accountId={selected.id}
                    accountName={selected.name}
                    vertical={selected.vertical}
                    onScriptGenerated={(script) => {
              // Handle script generation if needed
                      console.log('Generated script:', script);
                    }}
                  />
                </div>
      )}
    </div>
  )
}