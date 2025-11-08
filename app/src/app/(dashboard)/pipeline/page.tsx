'use client'

import { useEffect, useState, useCallback } from 'react'
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  EnhancedCard, 
  EnhancedCardContent, 
  EnhancedCardHeader, 
  EnhancedCardTitle,
  EnhancedButton 
} from '@/components/ui'
import { 
  DollarSign, 
  User, 
  Calendar, 
  Search,
  Filter,
  Plus,
  TrendingUp,
  Target,
  Clock,
  CheckCircle,
  AlertCircle,
  Phone,
  MessageSquare,
  Eye,
  MoreHorizontal,
  ArrowRight,
  BarChart3,
  Users,
  Zap
} from 'lucide-react'
import { useToast } from '@/components/ui/toast-system'

interface Deal {
  id: string
  accountName: string
  amount: number
  plan: string
  owner: string
  updatedAt: string
  probability: number
  stage: string
  accountId?: string
  createdAt: string
  source?: string
  nextAction?: string
  notes?: string
}

interface PipelineStats {
  totalValue: number
  wonValue: number
  activeDeals: number
  avgDealSize: number
  conversionRate: number
  avgSalesCycle: number
}

const stages = [
  { 
    id: 'NEW', 
    name: 'New Leads', 
    color: 'bg-gradient-to-br from-gray-800/20 to-gray-700/20',
    borderColor: 'border-gray-600/30',
    textColor: 'text-gray-300',
    icon: '🆕'
  },
  { 
    id: 'ATTEMPTING', 
    name: 'Attempting', 
    color: 'bg-gradient-to-br from-blue-800/20 to-blue-700/20',
    borderColor: 'border-blue-600/30',
    textColor: 'text-blue-300',
    icon: '📞'
  },
  { 
    id: 'CONNECTED', 
    name: 'Connected', 
    color: 'bg-gradient-to-br from-yellow-800/20 to-yellow-700/20',
    borderColor: 'border-yellow-600/30',
    textColor: 'text-yellow-300',
    icon: '🤝'
  },
  { 
    id: 'INTERESTED', 
    name: 'Interested', 
    color: 'bg-gradient-to-br from-orange-800/20 to-orange-700/20',
    borderColor: 'border-orange-600/30',
    textColor: 'text-orange-300',
    icon: '👀'
  },
  { 
    id: 'DEMO_BOOKED', 
    name: 'Demo Booked', 
    color: 'bg-gradient-to-br from-purple-800/20 to-purple-700/20',
    borderColor: 'border-purple-600/30',
    textColor: 'text-purple-300',
    icon: '📅'
  },
  { 
    id: 'DEMO_COMPLETED', 
    name: 'Demo Completed', 
    color: 'bg-gradient-to-br from-indigo-800/20 to-indigo-700/20',
    borderColor: 'border-indigo-600/30',
    textColor: 'text-indigo-300',
    icon: '✅'
  },
  { 
    id: 'WON', 
    name: 'Won', 
    color: 'bg-gradient-to-br from-green-800/20 to-green-700/20',
    borderColor: 'border-green-600/30',
    textColor: 'text-green-300',
    icon: '🎉'
  },
  { 
    id: 'LOST', 
    name: 'Lost', 
    color: 'bg-gradient-to-br from-red-800/20 to-red-700/20',
    borderColor: 'border-red-600/30',
    textColor: 'text-red-300',
    icon: '❌'
  }
]

export default function Pipeline() {
  const [deals, setDeals] = useState<Deal[]>([])
  const [filteredDeals, setFilteredDeals] = useState<Deal[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedOwner, setSelectedOwner] = useState('all')
  const [selectedPlan, setSelectedPlan] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [crmProfiles, setCrmProfiles] = useState<any[]>([])
  const [isLoadingCrmProfiles, setIsLoadingCrmProfiles] = useState(true)
  const [stats, setStats] = useState<PipelineStats>({
    totalValue: 0,
    wonValue: 0,
    activeDeals: 0,
    avgDealSize: 0,
    conversionRate: 0,
    avgSalesCycle: 0
  })
  const { success, error: showError } = useToast()

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        setIsLoading(true)
        const [dealsRes, crmRes] = await Promise.all([
          fetch('/api/deals?limit=500', { cache: 'no-store' }),
          fetch('/api/crm-profiles', { cache: 'no-store' }).catch(() => ({ ok: true, json: () => Promise.resolve({ data: [] }) }))
        ])
        
        if (!dealsRes.ok) {
          throw new Error(`Deals API error! status: ${dealsRes.status}`)
        }
        
        const dealsContentType = dealsRes.headers.get('content-type')
        const crmContentType = crmRes.headers?.get('content-type')
        
        if (!dealsContentType || !dealsContentType.includes('application/json')) {
          throw new Error('Deals response is not JSON')
        }
        if (crmContentType && !crmContentType.includes('application/json')) {
          throw new Error('CRM response is not JSON')
        }
        
        const safeJsonParse = async (response: any) => {
          try {
            // Handle mock response
            if (response.json && typeof response.json === 'function') {
              return response.json()
            }
            // Handle real Response object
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
        
        const dealsJson = await safeJsonParse(dealsRes)
        const crmJson = await safeJsonParse(crmRes)
        
        if (!cancelled) {
          if (dealsJson?.data) {
            setDeals(dealsJson.data)
            setFilteredDeals(dealsJson.data)
            calculateStats(dealsJson.data)
          }
          
          if (crmJson?.data) {
            setCrmProfiles(crmJson.data)
          }
        }
      } catch (e) {
        console.warn('Failed to load pipeline data:', e)
        // Only show error if it's not related to optional CRM API
        if (!(e instanceof Error && e.message.includes('CRM'))) {
          showError('Failed to load pipeline data')
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
          setIsLoadingCrmProfiles(false)
        }
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    let filtered = deals

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(deal => 
        deal.accountName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        deal.owner.toLowerCase().includes(searchTerm.toLowerCase()) ||
        deal.plan.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Owner filter
    if (selectedOwner !== 'all') {
      filtered = filtered.filter(deal => deal.owner === selectedOwner)
    }

    // Plan filter
    if (selectedPlan !== 'all') {
      filtered = filtered.filter(deal => deal.plan === selectedPlan)
    }

    setFilteredDeals(filtered)
  }, [deals, searchTerm, selectedOwner, selectedPlan])

  const calculateStats = (dealsData: Deal[]) => {
    const totalValue = dealsData.reduce((sum, deal) => sum + (deal.amount || 0), 0)
    const wonDeals = dealsData.filter(deal => deal.stage === 'WON')
    const wonValue = wonDeals.reduce((sum, deal) => sum + deal.amount, 0)
    const activeDeals = dealsData.filter(deal => !['WON', 'LOST'].includes(deal.stage)).length
    const avgDealSize = dealsData.length > 0 ? totalValue / dealsData.length : 0
    const conversionRate = dealsData.length > 0 ? (wonDeals.length / dealsData.length) * 100 : 0

    // Calculate average sales cycle (simplified)
    const completedDeals = dealsData.filter(deal => ['WON', 'LOST'].includes(deal.stage))
    const avgSalesCycle = completedDeals.length > 0 ? 
      completedDeals.reduce((sum, deal) => {
        const created = new Date(deal.createdAt)
        const updated = new Date(deal.updatedAt)
        return sum + (updated.getTime() - created.getTime()) / (1000 * 60 * 60 * 24) // days
      }, 0) / completedDeals.length : 0

    setStats({
      totalValue,
      wonValue,
      activeDeals,
      avgDealSize,
      conversionRate,
      avgSalesCycle
    })
  }

  const getDealsByStage = (stageId: string) => filteredDeals.filter(deal => deal.stage === stageId)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const getProbabilityColor = (probability: number) => {
    if (probability >= 80) return 'text-green-400 bg-green-900/30'
    if (probability >= 60) return 'text-blue-400 bg-blue-900/30'
    if (probability >= 40) return 'text-yellow-400 bg-yellow-900/30'
    return 'text-red-400 bg-red-900/30'
  }

  const getPlanColor = (plan: string) => {
    switch (plan?.toLowerCase()) {
      case 'starter': return 'bg-blue-900/30 text-blue-300 border-blue-600/30'
      case 'pro': return 'bg-green-900/30 text-green-300 border-green-600/30'
      case 'elite': return 'bg-purple-900/30 text-purple-300 border-purple-600/30'
      case 'enterprise': return 'bg-gold/20 text-gold border-gold/30'
      default: return 'bg-gray-900/30 text-gray-300 border-gray-600/30'
    }
  }

  const handleMoveDeal = async (dealId: string, newStage: string) => {
    try {
      const response = await fetch('/api/pipeline/move', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dealId, to: newStage })
      })

      if (response.ok) {
        setDeals(prev => prev.map(deal => 
          deal.id === dealId ? { ...deal, stage: newStage, updatedAt: new Date().toISOString() } : deal
        ))
        success('Deal moved successfully')
      } else {
        showError('Failed to move deal')
      }
    } catch (error) {
      console.error('Error moving deal:', error)
      showError('Failed to move deal')
    }
  }

  const uniqueOwners = [...new Set(deals.map(deal => deal.owner))].filter(Boolean)
  const uniquePlans = [...new Set(deals.map(deal => deal.plan))].filter(Boolean)

  if (isLoading) {
  return (
      <div className="min-h-screen bg-gradient-to-br from-surface via-surface to-surface/80">
        <div className="container mx-auto px-6 py-8">
        <div className="animate-pulse space-y-8">
          <div className="h-8 bg-gray-700 rounded w-1/4"></div>
          <div className="grid gap-6 md:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-800 rounded-xl"></div>
            ))}
          </div>
          <div className="h-96 bg-gray-800 rounded-xl"></div>
        </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-surface via-surface to-surface/80">
      <div className="container mx-auto px-6 py-8 space-y-8">
        {/* Header */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-gold/5 via-transparent to-gold/5 rounded-2xl"></div>
          <div className="relative bg-[rgb(17,26,30)]/90 backdrop-blur-sm rounded-2xl p-8 border border-[rgb(30,35,40)]/50 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gold to-gold/80 flex items-center justify-center shadow-xl">
                  <BarChart3 className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-display font-bold text-text mb-2">Sales Pipeline</h1>
                  <p className="text-lg text-text-muted">
                    Track and manage your sales opportunities
                  </p>
                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center gap-1 px-3 py-1 bg-gold/10 rounded-full text-sm font-medium text-gold">
                      <Target className="h-3 w-3" />
                      {stats.activeDeals} Active Deals
                    </div>
                    <div className="flex items-center gap-1 px-3 py-1 bg-green-100 rounded-full text-sm font-medium text-green-700">
                      <TrendingUp className="h-3 w-3" />
                      {formatCurrency(stats.totalValue)} Pipeline
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <EnhancedButton
                  variant="gold"
                  size="lg"
                  className="shadow-xl hover:shadow-2xl transition-all duration-300"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Add Deal
                </EnhancedButton>
                <EnhancedButton
                  variant="outline"
                  size="lg"
                  className="shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <Filter className="h-5 w-5 mr-2" />
                  Filters
                </EnhancedButton>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <EnhancedCard variant="feature">
            <EnhancedCardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-text-muted">Total Pipeline</p>
                  <p className="text-2xl font-bold text-text">{formatCurrency(stats.totalValue)}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-white" />
                </div>
              </div>
            </EnhancedCardContent>
          </EnhancedCard>

          <EnhancedCard variant="feature">
            <EnhancedCardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-text-muted">Won Value</p>
                  <p className="text-2xl font-bold text-text">{formatCurrency(stats.wonValue)}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-white" />
                </div>
              </div>
            </EnhancedCardContent>
          </EnhancedCard>

          <EnhancedCard variant="feature">
            <EnhancedCardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-text-muted">Conversion Rate</p>
                  <p className="text-2xl font-bold text-text">{stats.conversionRate.toFixed(1)}%</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                  <Target className="h-6 w-6 text-white" />
                </div>
              </div>
            </EnhancedCardContent>
          </EnhancedCard>

          <EnhancedCard variant="feature">
            <EnhancedCardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-text-muted">Avg Deal Size</p>
                  <p className="text-2xl font-bold text-text">{formatCurrency(stats.avgDealSize)}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
              </div>
            </EnhancedCardContent>
          </EnhancedCard>
        </div>

        {/* Filters */}
        <EnhancedCard variant="feature">
          <EnhancedCardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-muted" />
                  <Input
                    placeholder="Search deals, accounts, or owners..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <select
                  value={selectedOwner}
                  onChange={(e) => setSelectedOwner(e.target.value)}
                  className="px-3 py-2 border border-border rounded-lg text-sm bg-[rgb(17,26,30)] focus:outline-none focus:ring-2 focus:ring-gold/20"
                >
                  <option value="all">All Owners</option>
                  {uniqueOwners.map(owner => (
                    <option key={owner} value={owner}>{owner}</option>
                  ))}
                </select>
                <select
                  value={selectedPlan}
                  onChange={(e) => setSelectedPlan(e.target.value)}
                  className="px-3 py-2 border border-border rounded-lg text-sm bg-[rgb(17,26,30)] focus:outline-none focus:ring-2 focus:ring-gold/20"
                >
                  <option value="all">All Plans</option>
                  {uniquePlans.map(plan => (
                    <option key={plan} value={plan}>{plan}</option>
                  ))}
                </select>
              </div>
            </div>
          </EnhancedCardContent>
        </EnhancedCard>

        {/* CRM Profiles Section */}
        <EnhancedCard variant="feature">
          <EnhancedCardHeader>
            <EnhancedCardTitle className="flex items-center gap-3">
              <Users className="h-6 w-6 text-gold" />
              CRM Profiles
              <Badge variant="secondary" className="ml-auto">{crmProfiles.length} Profile{crmProfiles.length !== 1 ? 's' : ''}</Badge>
            </EnhancedCardTitle>
            <p className="text-text-muted">Comprehensive business profiles for strategic upsells and relationship management</p>
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {/* Dynamic CRM Profiles */}
              {crmProfiles.map((profile) => (
                <div key={profile.id} className="bg-gradient-to-br from-blue-800/20 to-indigo-800/20 rounded-xl p-6 border border-blue-600/30">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                        <span className="text-white font-bold text-lg">
                          {profile.accountName.split(' ').map((word: string) => word[0]).join('').slice(0, 2)}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-text">{profile.accountName}</h3>
                        <p className="text-sm text-text-muted">{profile.businessType} • {profile.location}</p>
                      </div>
                    </div>
                    <Badge className="bg-green-900/30 text-green-300 border-green-600/30">{profile.status}</Badge>
                  </div>

                  {/* Business Overview */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-sm text-text mb-2">🏢 Business Overview</h4>
                    <div className="text-xs space-y-1 bg-gray-800/30 p-3 rounded-lg">
                      <div><strong>Business:</strong> {profile.businessType}</div>
                      <div><strong>Location:</strong> {profile.location}</div>
                      {profile.website && <div><strong>Website:</strong> {profile.website}</div>}
                      {profile.phone && <div><strong>Phone:</strong> {profile.phone}</div>}
                      {profile.avgJobValue && <div><strong>Avg Job Value:</strong> {profile.avgJobValue}</div>}
                    </div>
                  </div>

                  {/* Pain Points */}
                  {profile.painPoints && profile.painPoints.length > 0 && (
                    <div className="mb-4">
                      <h4 className="font-semibold text-sm text-text mb-2">🎯 Pain Points & Gaps</h4>
                      <div className="text-xs space-y-1 bg-red-900/30 p-3 rounded-lg">
                        {profile.painPoints.slice(0, 3).map((point: string, index: number) => (
                          <div key={index}>{point}</div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Competitive Intelligence */}
                  {profile.competitors && profile.competitors.length > 0 && (
                    <div className="mb-4">
                      <h4 className="font-semibold text-sm text-text mb-2">🏆 Competitive Landscape</h4>
                      <div className="text-xs space-y-1 bg-blue-900/30 p-3 rounded-lg">
                        <div><strong>Competitors:</strong> {profile.competitors.slice(0, 2).join(', ')}</div>
                        {profile.marketSize && <div><strong>Market Size:</strong> {profile.marketSize}</div>}
                      </div>
                    </div>
                  )}

                  {/* Revenue Opportunities */}
                  {profile.revenueOpportunities && profile.revenueOpportunities.length > 0 && (
                    <div className="mb-4">
                      <h4 className="font-semibold text-sm text-text mb-2">💰 Revenue Opportunities</h4>
                      <div className="text-xs space-y-1 bg-green-900/30 p-3 rounded-lg">
                        {profile.revenueOpportunities.slice(0, 2).map((opportunity: string, index: number) => (
                          <div key={index}>{opportunity}</div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Research Data */}
                  {profile.researchData && (
                    <div className="mb-4">
                      <h4 className="font-semibold text-sm text-text mb-2">📊 Research Data</h4>
                      <div className="text-xs space-y-1 bg-purple-900/30 p-3 rounded-lg">
                        <div><strong>Last Updated:</strong> {new Date(profile.researchData.lastUpdated).toLocaleDateString()}</div>
                        <div><strong>Sources:</strong> {profile.researchData.researchSources?.slice(0, 2).join(', ')}</div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-4 border-t border-border/50">
                    <Button size="sm" variant="outline" className="flex-1">
                      <Phone className="h-3 w-3 mr-1" />
                      Call
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <MessageSquare className="h-3 w-3 mr-1" />
                      SMS
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Button>
                  </div>
                </div>
              ))}

              {/* Add New Profile Card */}
              <div className="bg-gradient-to-br from-gray-800/20 to-gray-700/20 rounded-xl p-6 border-2 border-dashed border-gray-600/30 flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-xl bg-gray-800/30 flex items-center justify-center mx-auto mb-4">
                    <Plus className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="font-semibold text-lg text-text mb-2">Add CRM Profile</h3>
                  <p className="text-sm text-text-muted mb-4">Create comprehensive business profiles for strategic upsells</p>
                  <Button variant="outline" size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    New Profile
                  </Button>
                </div>
              </div>
            </div>
          </EnhancedCardContent>
        </EnhancedCard>

        {/* Pipeline Board */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-4 sm:gap-6">
        {stages.map((stage) => {
          const stageDeals = getDealsByStage(stage.id)
            const stageValue = stageDeals.reduce((sum, deal) => sum + deal.amount, 0)
          
          return (
            <div key={stage.id} className="flex flex-col space-y-4">
                {/* Stage Header */}
                <EnhancedCard className={`${stage.color} ${stage.borderColor} border-2`}>
                  <EnhancedCardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{stage.icon}</span>
                        <h3 className={`font-semibold text-sm ${stage.textColor}`}>
                    {stage.name}
                        </h3>
                      </div>
                    <Badge variant="secondary" className="text-xs">
                      {stageDeals.length}
                    </Badge>
                  </div>
                    <div className={`text-xs ${stage.textColor} opacity-75`}>
                      {formatCurrency(stageValue)}
                    </div>
                  </EnhancedCardContent>
                </EnhancedCard>
                
                {/* Deals */}
                <div className="space-y-3 min-h-[200px]">
                {stageDeals.map((deal) => (
                    <EnhancedCard 
                      key={deal.id} 
                      className="hover:shadow-lg transition-all duration-200 cursor-pointer group"
                    >
                      <EnhancedCardContent className="p-4">
                        <div className="space-y-3">
                          {/* Header */}
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold text-sm text-text leading-tight truncate">
                          {deal.accountName}
                        </h4>
                              <p className="text-xs text-text-muted mt-1">
                                {formatCurrency(deal.amount)}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 w-6 p-0"
                                onClick={() => handleMoveDeal(deal.id, 'WON')}
                              >
                                <CheckCircle className="h-3 w-3 text-green-600" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 w-6 p-0"
                                onClick={() => handleMoveDeal(deal.id, 'LOST')}
                              >
                                <AlertCircle className="h-3 w-3 text-red-600" />
                              </Button>
                            </div>
                          </div>
                          
                          {/* Plan Badge */}
                          <div className="flex items-center justify-between">
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${getPlanColor(deal.plan)}`}
                            >
                            {deal.plan}
                          </Badge>
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${getProbabilityColor(deal.probability)}`}
                            >
                              {deal.probability}%
                          </Badge>
                        </div>
                        
                          {/* Owner and Date */}
                          <div className="flex items-center justify-between text-xs text-text-muted">
                            <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                              <span className="truncate">{deal.owner}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              <span>{formatDate(deal.updatedAt)}</span>
                            </div>
                          </div>
                          
                          {/* Progress Bar */}
                          <div className="w-full bg-gray-200 rounded-full h-1.5">
                            <div 
                              className="bg-gradient-to-r from-gold to-gold/80 h-1.5 rounded-full transition-all duration-300" 
                              style={{ width: `${deal.probability}%` }}
                            ></div>
                        </div>
                        
                          {/* Actions */}
                          <div className="flex items-center justify-between pt-2 border-t border-border/50">
                            <div className="flex items-center gap-1">
                              <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                                <Phone className="h-3 w-3" />
                              </Button>
                              <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                                <MessageSquare className="h-3 w-3" />
                              </Button>
                              <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                                <Eye className="h-3 w-3" />
                              </Button>
                            </div>
                            <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                              <MoreHorizontal className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </EnhancedCardContent>
                    </EnhancedCard>
                  ))}
                  
                  {/* Empty State */}
                  {stageDeals.length === 0 && (
                    <div className="flex items-center justify-center h-32 border-2 border-dashed border-border rounded-lg">
                      <div className="text-center">
                        <div className="text-2xl mb-2 opacity-50">{stage.icon}</div>
                        <p className="text-xs text-text-muted">No deals in this stage</p>
                      </div>
                    </div>
                  )}
              </div>
            </div>
          )
        })}
        </div>
      </div>
    </div>
  )
}