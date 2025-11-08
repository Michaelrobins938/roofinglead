'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Calendar, Clock, CheckCircle, XCircle, ExternalLink } from 'lucide-react'

interface Demo {
  id: string
  accountName: string
  scheduledAt: string
  attended: boolean
  notes?: string
  recordingUrl?: string
  status: 'scheduled' | 'completed' | 'no-show' | 'cancelled'
}

export default function Demos() {
  const [demos, setDemos] = useState<Demo[]>([])
  const [filter, setFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Mock data for now - replace with actual API calls
    const mockDemos: Demo[] = [
      {
        id: '1',
        accountName: 'Advanced Foot & Ankle Associates',
        scheduledAt: '2024-10-18T14:00:00Z',
        attended: true,
        notes: 'Great demo, very interested in the Pro plan',
        recordingUrl: 'https://loom.com/demo1',
        status: 'completed'
      },
      {
        id: '2',
        accountName: 'Affordable Dentist Near Me',
        scheduledAt: '2024-10-19T10:00:00Z',
        attended: false,
        status: 'scheduled'
      },
      {
        id: '3',
        accountName: 'Bison Title',
        scheduledAt: '2024-10-17T15:30:00Z',
        attended: false,
        status: 'no-show'
      }
    ]

    setTimeout(() => {
      setDemos(mockDemos)
      setIsLoading(false)
    }, 1000)
  }, [])

  const filteredDemos = demos.filter(demo => {
    if (filter === 'all') return true
    return demo.status === filter
  })

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800'
      case 'completed': return 'bg-green-100 text-green-800'
      case 'no-show': return 'bg-red-100 text-red-800'
      case 'cancelled': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'scheduled': return <Clock className="h-4 w-4" />
      case 'completed': return <CheckCircle className="h-4 w-4" />
      case 'no-show': return <XCircle className="h-4 w-4" />
      case 'cancelled': return <XCircle className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Demos</h1>
        </div>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading demos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Demos</h1>
        <div className="flex items-center space-x-4">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border rounded-md text-sm"
          >
            <option value="all">All Demos</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
            <option value="no-show">No Show</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <Button>Schedule Demo</Button>
        </div>
      </div>

      {/* Demo Cards */}
      <div className="grid gap-4">
        {filteredDemos.map((demo) => (
          <Card key={demo.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold">{demo.accountName}</h3>
                    <Badge className={getStatusColor(demo.status)}>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(demo.status)}
                        <span className="capitalize">{demo.status}</span>
                      </div>
                    </Badge>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDate(demo.scheduledAt)}</span>
                    </div>
                    
                    {demo.recordingUrl && (
                      <div className="flex items-center space-x-1">
                        <ExternalLink className="h-4 w-4" />
                        <a 
                          href={demo.recordingUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-primary hover:underline"
                        >
                          View Recording
                        </a>
                      </div>
                    )}
                  </div>
                  
                  {demo.notes && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      {demo.notes}
                    </p>
                  )}
                </div>
                
                <div className="flex items-center space-x-2">
                  {demo.status === 'scheduled' && (
                    <Button size="sm" variant="outline">
                      Mark Attended
                    </Button>
                  )}
                  <Button size="sm" variant="outline">
                    Reschedule
                  </Button>
                  <Button size="sm" variant="outline">
                    View Details
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredDemos.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No demos found</h3>
            <p className="text-muted-foreground">
              {filter === 'all' 
                ? 'No demos scheduled yet.' 
                : `No demos found with status: ${filter}.`
              }
            </p>
          </CardContent>
        </Card>
      )}

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Scheduled</p>
                <p className="text-2xl font-bold">
                  {demos.filter(d => d.status === 'scheduled').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Completed</p>
                <p className="text-2xl font-bold">
                  {demos.filter(d => d.status === 'completed').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <XCircle className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm font-medium">No Shows</p>
                <p className="text-2xl font-bold">
                  {demos.filter(d => d.status === 'no-show').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Show Rate</p>
                <p className="text-2xl font-bold">
                  {demos.length > 0 
                    ? Math.round((demos.filter(d => d.status === 'completed').length / demos.length) * 100)
                    : 0}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
