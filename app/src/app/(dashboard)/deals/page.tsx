'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DollarSign, TrendingUp, User, Calendar, Target } from 'lucide-react'

interface Deal {
  id: string
  accountName: string
  amount: number
  plan: string
  stage: string
  probability: number
  owner: string
  createdAt: string
  updatedAt: string
}

export default function Deals() {
  const [deals, setDeals] = useState<Deal[]>([])
  const [filter, setFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const res = await fetch(`/api/deals?stage=${filter}&limit=500`, { cache: 'no-store' })
        const json = await res.json()
        if (!cancelled && json?.data) setDeals(json.data)
      } catch (e) {
        console.warn('Failed to load deals', e)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [filter])

  const filteredDeals = deals.filter(deal => {
    if (filter === 'all') return true
    return deal.stage === filter
  })

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'NEW': return 'bg-gray-100 text-gray-800'
      case 'ATTEMPTING': return 'bg-blue-100 text-blue-800'
      case 'CONNECTED': return 'bg-yellow-100 text-yellow-800'
      case 'INTERESTED': return 'bg-orange-100 text-orange-800'
      case 'DEMO_BOOKED': return 'bg-purple-100 text-purple-800'
      case 'DEMO_COMPLETED': return 'bg-indigo-100 text-indigo-800'
      case 'WON': return 'bg-green-100 text-green-800'
      case 'LOST': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPlanColor = (plan: string) => {
    switch (plan) {
      case 'Starter': return 'bg-blue-100 text-blue-800'
      case 'Pro': return 'bg-green-100 text-green-800'
      case 'Elite': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Deals</h1>
        </div>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading deals...</p>
        </div>
      </div>
    )
  }

  const totalValue = deals.reduce((sum, deal) => sum + (deal.amount || 0), 0)
  const wonDeals = deals.filter(deal => deal.stage === 'WON')
  const wonValue = wonDeals.reduce((sum, deal) => sum + deal.amount, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Deals</h1>
        <div className="flex items-center space-x-4">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border rounded-md text-sm"
          >
            <option value="all">All Stages</option>
            <option value="NEW">New</option>
            <option value="ATTEMPTING">Attempting</option>
            <option value="CONNECTED">Connected</option>
            <option value="INTERESTED">Interested</option>
            <option value="DEMO_BOOKED">Demo Booked</option>
            <option value="DEMO_COMPLETED">Demo Completed</option>
            <option value="WON">Won</option>
            <option value="LOST">Lost</option>
          </select>
          <Button>Add Deal</Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Total Pipeline</p>
                <p className="text-2xl font-bold">{formatCurrency(totalValue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Active Deals</p>
                <p className="text-2xl font-bold">{deals.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Won Deals</p>
                <p className="text-2xl font-bold">{wonDeals.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium">Won Value</p>
                <p className="text-2xl font-bold">{formatCurrency(wonValue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Deals Table */}
      <Card>
        <CardHeader>
          <CardTitle>Deals</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredDeals.map((deal) => (
              <div key={deal.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
                    <h3 className="text-lg font-semibold">{deal.accountName}</h3>
                    <Badge className={getStageColor(deal.stage)}>
                      {deal.stage.replace('_', ' ')}
                    </Badge>
                    <Badge className={getPlanColor(deal.plan)}>
                      {deal.plan}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-4 w-4" />
                      <span className="font-medium">{formatCurrency(deal.amount)}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4" />
                      <span>{deal.owner}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Target className="h-4 w-4" />
                      <span>{deal.probability}% probability</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4" />
                      <span>{(deal as any).lastActivity ?? '-'}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button size="sm" variant="outline">
                    View Details
                  </Button>
                  <Button size="sm" variant="outline">
                    Update Stage
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {filteredDeals.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No deals found</h3>
            <p className="textCF-muted-foreground">
              {filter === 'all' 
                ? 'No deals in the pipeline yet.' 
                : `No deals found with stage: ${filter}.`
              }
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

