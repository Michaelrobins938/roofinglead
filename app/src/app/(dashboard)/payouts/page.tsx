'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DollarSign, Calendar, TrendingUp, Download, Target, Users, Activity } from 'lucide-react'
import { Skeleton, SkeletonCard } from '@/components/ui/skeleton'

interface Payout {
  id: string
  userId: string
  userName: string
  userEmail: string
  userRole: string
  weekOf: string
  demoBooked: number
  demoAttended: number
  closed: number
  amountUsd: number
  status: 'pending' | 'paid' | 'processing'
  ledgerJson?: any
  createdAt: string
}

interface CommissionSettings {
  demoBookedCommission: number
  demoAttendedCommission: number
  starterPlanCommission: number
  proPlanCommission: number
  elitePlanCommission: number
  lastUpdated: string
}

interface ProjectedEarnings {
  userTrends: Array<{
    user: {
      id: string
      name: string
      email: string
      role: string
    }
    weeks: Array<{
      weekOf: string
      amount: number
      demoBooked: number
      demoAttended: number
      closed: number
    }>
    totalAmount: number
    avgAmount: number
    trend: 'increasing' | 'decreasing' | 'stable'
    projectedNextWeek: number
    projectedMonthly: number
  }>
  totalProjectedMonthly: number
  calculatedAt: string
}

export default function Payouts() {
  const [payouts, setPayouts] = useState<Payout[]>([])
  const [commissionSettings, setCommissionSettings] = useState<CommissionSettings>({
    demoBookedCommission: 35,
    demoAttendedCommission: 25,
    starterPlanCommission: 150,
    proPlanCommission: 200,
    elitePlanCommission: 250,
    lastUpdated: ''
  })
  const [projectedEarnings, setProjectedEarnings] = useState<ProjectedEarnings | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        setError(null)

        // Fetch payouts and projected earnings
        const [payoutsResponse, commissionResponse] = await Promise.all([
          fetch('/api/payouts?includeProjections=true'),
          fetch('/api/commission-settings')
        ])

        if (!payoutsResponse.ok) {
          console.error('Payouts response error:', payoutsResponse.status, payoutsResponse.statusText)
          throw new Error(`Failed to fetch payouts: ${payoutsResponse.status}`)
        }

        if (!commissionResponse.ok) {
          console.error('Commission response error:', commissionResponse.status, commissionResponse.statusText)
          throw new Error(`Failed to fetch commission settings: ${commissionResponse.status}`)
        }

        const payoutsData = await payoutsResponse.json()
        const commissionData = await commissionResponse.json()

        console.log('Payouts data:', payoutsData)
        console.log('Commission data:', commissionData)

        if (payoutsData.success === false) {
          throw new Error(payoutsData.error || 'Failed to fetch payouts')
        }

        setPayouts(payoutsData.payouts || [])
        setProjectedEarnings(payoutsData.projectedEarnings)
        setCommissionSettings(commissionData)

      } catch (err) {
        console.error('Error fetching payouts data:', err)
        setError(err instanceof Error ? err.message : 'Failed to load data')
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'processing': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const calculateTotalPayouts = () => {
    return payouts.reduce((sum, payout) => sum + payout.amountUsd, 0)
  }

  const calculateAveragePayout = () => {
    return payouts.length > 0 ? calculateTotalPayouts() / payouts.length : 0
  }

  const getTopPerformer = () => {
    if (payouts.length === 0) return null
    return payouts.reduce((top, current) => 
      current.amountUsd > top.amountUsd ? current : top
    )
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing': return <TrendingUp className="h-4 w-4 text-green-600" />
      case 'decreasing': return <TrendingUp className="h-4 w-4 text-red-600 rotate-180" />
      default: return <Activity className="h-4 w-4 text-gray-600" />
    }
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'increasing': return 'text-green-600'
      case 'decreasing': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  const exportToCSV = () => {
    if (payouts.length === 0) return

    const headers = ['User Name', 'User Email', 'Role', 'Week Of', 'Demos Booked', 'Demos Attended', 'Closed', 'Amount USD', 'Status', 'Created At']
    const csvContent = [
      headers.join(','),
      ...payouts.map(payout => [
        `"${payout.userName}"`,
        `"${payout.userEmail}"`,
        `"${payout.userRole}"`,
        `"${payout.weekOf}"`,
        payout.demoBooked,
        payout.demoAttended,
        payout.closed,
        payout.amountUsd,
        `"${payout.status}"`,
        `"${payout.createdAt}"`
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `payouts-export-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const recalculatePayouts = async () => {
    try {
      const response = await fetch('/api/cron/recalculate-commissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({})
      })

      if (response.ok) {
        // Refresh the data
        window.location.reload()
      } else {
        throw new Error('Failed to recalculate payouts')
      }
    } catch (err) {
      console.error('Error recalculating payouts:', err)
      setError(err instanceof Error ? err.message : 'Failed to recalculate payouts')
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Payouts & Commissions</h1>
        </div>

        {/* Summary Cards Skeleton */}
        <div className="grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <SkeletonCard />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Projected Earnings Skeleton */}
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          </CardContent>
        </Card>

        {/* Commission Settings Skeleton */}
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-40" />
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Payouts Table Skeleton */}
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-4 border rounded-lg">
                  <SkeletonCard />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Payouts</h1>
        </div>
        <Card>
          <CardContent className="p-12 text-center">
            <div className="text-red-600 mb-4">
              <DollarSign className="h-12 w-12 mx-auto" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Error Loading Payouts</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Payouts & Commissions</h1>
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={exportToCSV}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button onClick={recalculatePayouts}>
            Calculate Payouts
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Total Paid Out</p>
                <p className="text-2xl font-bold">{formatCurrency(calculateTotalPayouts())}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Avg Payout</p>
                <p className="text-2xl font-bold">{formatCurrency(calculateAveragePayout())}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium">Total Payouts</p>
                <p className="text-2xl font-bold">{payouts.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium">Top Performer</p>
                <p className="text-lg font-bold">
                  {getTopPerformer()?.userName || 'N/A'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {getTopPerformer() ? formatCurrency(getTopPerformer()!.amountUsd) : '$0'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Projected Earnings */}
      {projectedEarnings && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="h-5 w-5" />
              <span>Projected Earnings</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              {/* Total Projected Monthly */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Total Projected Monthly</h3>
                  <span className="text-2xl font-bold text-green-600">
                    {formatCurrency(projectedEarnings.totalProjectedMonthly)}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Based on performance trends from the last 4 weeks
                </p>
              </div>

              {/* Individual User Projections */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold">Individual Projections</h3>
                <div className="space-y-2">
                  {projectedEarnings.userTrends.map((trend) => (
                    <div key={trend.user.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{trend.user.name || trend.user.email}</p>
                          <p className="text-sm text-muted-foreground">{trend.user.role}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(trend.projectedMonthly)}/month</p>
                          <p className="text-sm text-muted-foreground">
                            {formatCurrency(trend.projectedNextWeek)}/week
                          </p>
                        </div>
                        <div className={`flex items-center space-x-1 ${getTrendColor(trend.trend)}`}>
                          {getTrendIcon(trend.trend)}
                          <span className="text-sm capitalize">{trend.trend}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-4 text-xs text-muted-foreground">
              Last updated: {new Date(projectedEarnings.calculatedAt).toLocaleString()}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Commission Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Commission Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Demo Booked</label>
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold">${commissionSettings.demoBookedCommission}</span>
                <Button size="sm" variant="outline">Edit</Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Demo Attended</label>
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold">${commissionSettings.demoAttendedCommission}</span>
                <Button size="sm" variant="outline">Edit</Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Closed (Pro Plan)</label>
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold">${commissionSettings.proPlanCommission}</span>
                <Button size="sm" variant="outline">Edit</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payouts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Payout History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {payouts.map((payout) => (
              <div key={payout.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold">{payout.userName}</h3>
                    <Badge className={getStatusColor(payout.status)}>
                      {payout.status}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4" />
                      <span>Week of {formatDate(payout.weekOf)}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-4 w-4" />
                      <span className="font-medium">{formatCurrency(payout.amountUsd)}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span>Demos Booked: {payout.demoBooked}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span>Demos Attended: {payout.demoAttended}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span>Closed: {payout.closed}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span>Role: {payout.userRole}</span>
                    </div>
                  </div>
                  
                  {/* Commission Breakdown */}
                  {payout.ledgerJson && (
                    <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                      <h4 className="text-sm font-medium mb-2">Commission Breakdown</h4>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          Demos Booked: {payout.demoBooked} × ${commissionSettings.demoBookedCommission} = {formatCurrency(payout.demoBooked * commissionSettings.demoBookedCommission)}
                        </div>
                        <div>
                          Demos Attended: {payout.demoAttended} × ${commissionSettings.demoAttendedCommission} = {formatCurrency(payout.demoAttended * commissionSettings.demoAttendedCommission)}
                        </div>
                        <div>
                          Closed Deals: {payout.closed} × ${commissionSettings.proPlanCommission} = {formatCurrency(payout.closed * commissionSettings.proPlanCommission)}
                        </div>
                        <div className="font-medium">
                          Total: {formatCurrency(payout.amountUsd)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button size="sm" variant="outline">
                    View Details
                  </Button>
                  <Button size="sm" variant="outline">
                    Download
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {payouts.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No payouts found</h3>
            <p className="text-muted-foreground">
              No payout records in the system yet.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

