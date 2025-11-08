'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts'
import { Download, Calendar, TrendingUp, Users, Phone, Target } from 'lucide-react'

interface ReportData {
  dailyStats: Array<{
    date: string
    dials: number
    connects: number
    demos: number
    closes: number
  }>
  userPerformance: Array<{
    name: string
    dials: number
    connects: number
    demos: number
    closes: number
    revenue: number
  }>
  funnelData: Array<{
    name: string
    value: number
    color: string
  }>
  verticalPerformance: Array<{
    vertical: string
    count: number
    value: number
  }>
}

export default function Reports() {
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [dateRange, setDateRange] = useState('30d')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Mock data for now - replace with actual API calls
    const mockData: ReportData = {
      dailyStats: [
        { date: '2024-10-01', dials: 45, connects: 12, demos: 6, closes: 2 },
        { date: '2024-10-02', dials: 52, connects: 15, demos: 8, closes: 3 },
        { date: '2024-10-03', dials: 38, connects: 10, demos: 5, closes: 1 },
        { date: '2024-10-04', dials: 61, connects: 18, demos: 9, closes: 4 },
        { date: '2024-10-05', dials: 47, connects: 13, demos: 7, closes: 2 },
        { date: '2024-10-06', dials: 39, connects: 11, demos: 6, closes: 3 },
        { date: '2024-10-07', dials: 55, connects: 16, demos: 8, closes: 3 },
      ],
      userPerformance: [
        { name: 'Demo Setter', dials: 156, connects: 42, demos: 18, closes: 8, revenue: 1240 },
        { name: 'Demo Closer', dials: 142, connects: 38, demos: 16, closes: 7, revenue: 1180 },
        { name: 'Admin User', dials: 89, connects: 24, demos: 12, closes: 5, revenue: 750 }
      ],
      funnelData: [
        { name: 'Dials', value: 387, color: '#3b82f6' },
        { name: 'Connects', value: 104, color: '#10b981' },
        { name: 'Demos', value: 46, color: '#f59e0b' },
        { name: 'Closes', value: 20, color: '#ef4444' }
      ],
      verticalPerformance: [
        { vertical: 'Medical', count: 45, value: 54000 },
        { vertical: 'Dental', count: 32, value: 38400 },
        { vertical: 'Real Estate', count: 28, value: 33600 },
        { vertical: 'Legal', count: 15, value: 18000 },
        { vertical: 'Other', count: 12, value: 14400 }
      ]
    }

    setTimeout(() => {
      setReportData(mockData)
      setIsLoading(false)
    }, 1000)
  }, [dateRange])

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Reports</h1>
        </div>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading reports...</p>
        </div>
      </div>
    )
  }

  if (!reportData) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Reports & Analytics</h1>
        <div className="flex items-center space-x-4">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 border rounded-md text-sm"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Phone className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Total Dials</p>
                <p className="text-2xl font-bold">
                  {reportData.dailyStats.reduce((sum, day) => sum + day.dials, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Connect Rate</p>
                <p className="text-2xl font-bold">
                  {Math.round((reportData.dailyStats.reduce((sum, day) => sum + day.connects, 0) / 
                    reportData.dailyStats.reduce((sum, day) => sum + day.dials, 0)) * 100)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium">Demo Rate</p>
                <p className="text-2xl font-bold">
                  {Math.round((reportData.dailyStats.reduce((sum, day) => sum + day.demos, 0) / 
                    reportData.dailyStats.reduce((sum, day) => sum + day.connects, 0)) * 100)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium">Close Rate</p>
                <p className="text-2xl font-bold">
                  {Math.round((reportData.dailyStats.reduce((sum, day) => sum + day.closes, 0) / 
                    reportData.dailyStats.reduce((sum, day) => sum + day.demos, 0)) * 100)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Daily Activity Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={reportData.dailyStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="dials" stroke="#3b82f6" strokeWidth={2} />
                  <Line type="monotone" dataKey="connects" stroke="#10b981" strokeWidth={2} />
                  <Line type="monotone" dataKey="demos" stroke="#f59e0b" strokeWidth={2} />
                  <Line type="monotone" dataKey="closes" stroke="#ef4444" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sales Funnel</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reportData.funnelData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>User Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {reportData.userPerformance.map((user, index) => (
                <div key={user.name} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <h4 className="font-medium">{user.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {user.dials} dials • {user.connects} connects • {user.demos} demos • {user.closes} closes
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">
                      ${user.revenue.toLocaleString()}
                    </p>
                    <p className="text-sm text-muted-foreground">Revenue</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Vertical Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={reportData.verticalPerformance}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(p: any) => `${p.vertical} ${(p.percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {reportData.verticalPerformance.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}




