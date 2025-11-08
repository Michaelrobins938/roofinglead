'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Calendar, Clock, Users, Phone, Mail, Globe, CheckCircle, AlertCircle, Play, Pause, Settings, Plus, ChevronLeft, ChevronRight, MoreHorizontal, Edit, Trash2, Copy, ExternalLink, Filter, Search, Grid, List, Eye, EyeOff, XCircle } from 'lucide-react'

interface Client {
  id: string
  name: string
  city: string
  phone: string
  website?: string
  vertical?: string
  priorityTier: string
  score?: number
  status: string
  pipelineStage: 'lead' | 'qualified' | 'demo' | 'proposal' | 'negotiation' | 'closed' | 'implementation' | 'live'
  deploymentStep: number
  assignedTo?: string
  nextAction?: string
  nextActionDate?: string
  retellConfig?: {
    greeting?: string
    systemPrompt?: string
    transferNumber?: string
  }
  createdAt: string
  lastContact?: string
  revenue?: number
  notes?: string
}

interface CalendarEvent {
  id: string
  clientId: string
  clientName: string
  title: string
  type: 'call' | 'demo' | 'meeting' | 'implementation' | 'follow-up'
  startTime: string
  endTime: string
  assignedTo: string
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled'
  notes?: string
  priority: 'high' | 'medium' | 'low'
}

const PIPELINE_STAGES = [
  { key: 'lead', label: 'Lead', color: 'bg-gray-100 text-gray-800', icon: Users },
  { key: 'qualified', label: 'Qualified', color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
  { key: 'demo', label: 'Demo', color: 'bg-yellow-100 text-yellow-800', icon: Play },
  { key: 'proposal', label: 'Proposal', color: 'bg-orange-100 text-orange-800', icon: AlertCircle },
  { key: 'negotiation', label: 'Negotiation', color: 'bg-purple-100 text-purple-800', icon: Settings },
  { key: 'closed', label: 'Closed', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  { key: 'implementation', label: 'Implementation', color: 'bg-indigo-100 text-indigo-800', icon: Settings },
  { key: 'live', label: 'Live', color: 'bg-emerald-100 text-emerald-800', icon: CheckCircle }
]

const DEPLOYMENT_STEPS = [
  'Discovery Call',
  'Technical Setup',
  'AI Agent Training',
  'Calendar Integration',
  'Testing & QA',
  'Go-Live Prep',
  'Launch & Monitor'
]

const TIME_SLOTS = [
  '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM',
  '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM'
]

export default function Clients() {
  const [clients, setClients] = useState<Client[]>([])
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [isLoading, setIsLoading] = useState(true)
  const [showEventModal, setShowEventModal] = useState(false)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month')
  const [showFilters, setShowFilters] = useState(false)
  const [filteredEvents, setFilteredEvents] = useState<CalendarEvent[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [showEventDetails, setShowEventDetails] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    loadClients()
    loadEvents()
  }, [])

  const loadClients = async () => {
      try {
        const res = await fetch('/api/accounts?limit=200', { cache: 'no-store' })
        const json = await res.json()
      
      if (json?.data) {
        const transformedClients = json.data.map((account: any) => ({
          ...account,
          pipelineStage: getRandomPipelineStage(),
          deploymentStep: Math.floor(Math.random() * 7) + 1,
          assignedTo: getRandomAssignee(),
          nextAction: getRandomNextAction(),
          nextActionDate: getRandomDate(),
          revenue: Math.floor(Math.random() * 50000) + 5000,
          notes: 'Client notes and updates...'
        }))
        setClients(transformedClients)
        }
      } catch (e) {
      console.warn('Failed to load clients', e)
      } finally {
      setIsLoading(false)
    }
  }

  const loadEvents = async () => {
    try {
      // Fetch calendar events from the API
      const res = await fetch('/api/calendar?limit=200', { cache: 'no-store' });
      const json = await res.json();
      
      if (json?.data) {
        const transformedEvents = json.data.map((event: any) => ({
          id: event.id,
          clientId: event.accountId || event.clientId || 'unknown',
          clientName: event.account?.name || event.contact?.name || 'N/A',
          title: event.title,
          type: event.meetingProvider?.toLowerCase() as any || 'meeting',
          startTime: event.start,
          endTime: event.end,
          assignedTo: event.calendar?.name || 'Unassigned',
          status: event.status.toLowerCase() as any,
          priority: event.visibility?.toLowerCase() === 'public' ? 'high' : 'medium',
          notes: event.description
        }));
        setEvents(transformedEvents);
      }
    } catch (e) {
      console.warn('Failed to load calendar events', e);
      // Fallback to sample events if API fails
      const sampleEvents: CalendarEvent[] = [
        {
          id: '1',
          clientId: '1',
          clientName: 'ABC Construction',
          title: 'Discovery Call',
          type: 'call',
          startTime: '2024-12-20T10:00:00',
          endTime: '2024-12-20T10:30:00',
          assignedTo: 'Mike',
          status: 'scheduled',
          priority: 'high'
        },
        {
          id: '2',
          clientId: '2',
          clientName: 'XYZ Roofing',
          title: 'Demo Session',
          type: 'demo',
          startTime: '2024-12-20T14:00:00',
          endTime: '2024-12-20T15:00:00',
          assignedTo: 'Sarah',
          status: 'scheduled',
          priority: 'medium'
        },
        {
          id: '3',
          clientId: '3',
          clientName: 'Elite HVAC',
          title: 'Implementation Call',
          type: 'implementation',
          startTime: '2024-12-20T16:00:00',
          endTime: '2024-12-20T17:00:00',
          assignedTo: 'David',
          status: 'scheduled',
          priority: 'high'
        }
      ];
      setEvents(sampleEvents);
    }
  };

  const getRandomPipelineStage = () => {
    const stages = ['lead', 'qualified', 'demo', 'proposal', 'negotiation', 'closed', 'implementation', 'live']
    return stages[Math.floor(Math.random() * stages.length)] as any
  }

  const getRandomAssignee = () => {
    const assignees = ['Mike', 'Sarah', 'David', 'Lisa', 'John']
    return assignees[Math.floor(Math.random() * assignees.length)]
  }

  const getRandomNextAction = () => {
    const actions = ['Follow up call', 'Send proposal', 'Demo scheduled', 'Contract review', 'Implementation call']
    return actions[Math.floor(Math.random() * actions.length)]
  }

  const getRandomDate = () => {
    const date = new Date()
    date.setDate(date.getDate() + Math.floor(Math.random() * 14))
    return date.toISOString().split('T')[0]
  }

  const getEventsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0]
    return events.filter(event => event.startTime.startsWith(dateStr))
  }

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'call': return 'bg-slate-800 text-slate-200 border-slate-600'
      case 'demo': return 'bg-amber-900 text-amber-200 border-amber-700'
      case 'meeting': return 'bg-slate-700 text-slate-200 border-slate-500'
      case 'implementation': return 'bg-slate-600 text-slate-200 border-slate-400'
      case 'follow-up': return 'bg-slate-800 text-slate-200 border-slate-600'
      default: return 'bg-slate-800 text-slate-200 border-slate-600'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-900 text-red-200'
      case 'medium': return 'bg-amber-900 text-amber-200'
      case 'low': return 'bg-slate-700 text-slate-200'
      default: return 'bg-slate-800 text-slate-200'
    }
  }
  
  // Helper function to convert time to 24-hour format
  const convertTimeTo24Hour = (time12h: string): string => {
    if (!time12h) return '09:00'; // Default time
    
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');
    
    if (hours === '12') {
      hours = '00';
    }
    
    if (modifier === 'PM') {
      hours = (parseInt(hours, 10) + 12).toString();
    }
    
    return `${hours.padStart(2, '0')}:${minutes}`;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate)
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1)
    } else {
      newDate.setMonth(newDate.getMonth() + 1)
    }
    setCurrentDate(newDate)
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day))
    }
    
    return days
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Client Calendar</h1>
        </div>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading calendar...</p>
        </div>
      </div>
    )
  }

  const days = getDaysInMonth(currentDate)
  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Premium Header */}
      <div className="bg-slate-900 border-b border-slate-700 sticky top-0 z-40">
        <div className="px-4 py-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-col">
              <h1 className="text-2xl lg:text-3xl font-bold text-white">Client Calendar</h1>
              <p className="text-slate-300 text-xs lg:text-sm font-medium">Manage appointments and client meetings</p>
            </div>
            
            {/* View Mode Toggle - Mobile: Collapsed by default, expandable */}
            <div className="flex flex-wrap gap-2 lg:flex-nowrap">
              <div className="flex overflow-x-auto pb-1 -mx-2 px-2 scrollbar-hide">
                <div className="flex space-x-1">
                  <Button
                    variant={viewMode === 'month' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('month')}
                    className={`h-9 px-3 font-medium transition-all duration-200 whitespace-nowrap ${
                      viewMode === 'month' 
                        ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-lg' 
                        : 'text-slate-300 hover:text-white hover:bg-slate-700'
                    }`}
                  >
                    <Grid className="h-4 w-4 mr-1" />
                    <span className="hidden sm:inline">Month</span>
                    <span className="sm:hidden">Mo</span>
                  </Button>
                  <Button
                    variant={viewMode === 'week' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('week')}
                    className={`h-9 px-3 font-medium transition-all duration-200 whitespace-nowrap ${
                      viewMode === 'week' 
                        ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-lg' 
                        : 'text-slate-300 hover:text-white hover:bg-slate-700'
                    }`}
                  >
                    <List className="h-4 w-4 mr-1" />
                    <span className="hidden sm:inline">Week</span>
                    <span className="sm:hidden">Wk</span>
                  </Button>
                  <Button
                    variant={viewMode === 'day' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('day')}
                    className={`h-9 px-3 font-medium transition-all duration-200 whitespace-nowrap ${
                      viewMode === 'day' 
                        ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-lg' 
                        : 'text-slate-300 hover:text-white hover:bg-slate-700'
                    }`}
                  >
                    <Calendar className="h-4 w-4 mr-1" />
                    <span className="hidden sm:inline">Day</span>
                    <span className="sm:hidden">Dy</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Search and Action Buttons - On mobile, these collapse into a single row */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 gap-3 mt-4">
            {/* Search */}
            <div className="flex-1 min-w-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search appointments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full h-11 bg-slate-800 border-slate-700 text-white placeholder-slate-400 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 rounded-xl"
                />
              </div>
            </div>
            
            <div className="flex space-x-2">
              {/* Filters */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="h-11 px-3 sm:px-4 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 hover:border-slate-600 rounded-xl font-medium"
              >
                <Filter className="h-4 w-4" />
                <span className="hidden sm:inline ml-2">Filters</span>
              </Button>

              {/* Create Appointment */}
              <Button 
                onClick={() => setShowEventModal(true)}
                className="h-11 px-4 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline ml-2">Create</span>
              </Button>
            </div>
          </div>

          {/* Calendar Navigation */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mt-4 gap-3">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-3">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => navigateMonth('prev')}
                  className="h-10 w-10 p-0 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 hover:border-slate-600 rounded-xl"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => navigateMonth('next')}
                  className="h-10 w-10 p-0 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 hover:border-slate-600 rounded-xl"
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>
              <h2 className="text-xl font-bold text-white">{monthName}</h2>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setCurrentDate(new Date())}
                className="h-10 px-4 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 hover:border-slate-600 rounded-xl font-medium"
              >
                Today
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Calendar Container */}
      <div className="p-4 lg:p-8 bg-slate-900">
        {/* Calendar Grid */}
        <div className="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden">
          <div className="grid grid-cols-7 gap-px border-b border-slate-700">
            {/* Day Headers */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="bg-slate-800 p-3 text-center">
                <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  {day}
                </div>
              </div>
            ))}
            
            {/* Calendar Days */}
            {days.map((day, index) => {
              if (!day) {
                return (
                  <div 
                    key={index} 
                    className="bg-slate-900 border-r border-b border-slate-700 min-h-24 sm:min-h-32 md:min-h-40 hover:bg-slate-800 transition-all duration-300"
                  ></div>
                )
              }
              
              const dayEvents = getEventsForDate(day)
              const isCurrentDay = isToday(day)
              const isSelected = selectedDate && day.toDateString() === selectedDate.toDateString()
              
              return (
                <div 
                  key={day.toISOString()} 
                  className={`bg-slate-900 border-r border-b border-slate-700 min-h-24 sm:min-h-32 md:min-h-40 p-2 cursor-pointer transition-all duration-300 hover:bg-slate-800 ${
                    isCurrentDay ? 'bg-amber-900/30 border-amber-700 shadow-inner' : ''
                  } ${isSelected ? 'bg-slate-800/50 border-slate-600 shadow-md' : ''}`}
                  onClick={() => {
                    setSelectedDate(day);
                    setSidebarOpen(true); // Show sidebar on mobile when selecting date
                  }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className={`text-sm font-bold ${
                      isCurrentDay ? 'text-amber-300 bg-amber-800 rounded-full w-6 h-6 flex items-center justify-center shadow-md text-xs' : 
                      isSelected ? 'text-slate-200' : 'text-slate-300'
                    }`}>
                      {day.getDate()}
                    </div>
                    {dayEvents.length > 0 && (
                      <div className="text-xs text-slate-300 bg-slate-700 rounded-full px-2 py-0.5 font-semibold">
                        {dayEvents.length}
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-1">
                    {dayEvents.slice(0, 2).map(event => (
                      <div
                        key={event.id}
                        className={`text-xs p-2 rounded-lg border-l-[3px] ${getEventTypeColor(event.type)} cursor-pointer hover:shadow-md transition-all duration-200 truncate`}
                        title={`${event.title} - ${event.clientName} - ${new Date(event.startTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedEvent(event)
                          setShowEventDetails(true)
                        }}
                      >
                        <div className="font-bold truncate text-slate-200">{event.title}</div>
                        <div className="text-xs opacity-80 truncate text-slate-300 font-medium">{event.clientName}</div>
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div 
                        className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer font-medium hover:bg-slate-800 rounded px-1 py-1 transition-colors"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedDate(day)
                          setSidebarOpen(true); // Show sidebar on mobile when viewing more events
                        }}
                      >
                        +{dayEvents.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Day View Mobile Drawer - Hidden on larger screens */}
      <div className={`fixed inset-0 z-50 lg:hidden transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-y-0' : 'translate-y-full'}`}>
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        ></div>
        
        {/* Mobile Drawer Content */}
        <div className="absolute bottom-0 left-0 right-0 bg-slate-900 rounded-t-3xl border-t border-slate-700 min-h-[60vh] max-h-[90vh] overflow-hidden flex flex-col">
          <div className="sticky top-0 z-10 bg-slate-900 border-b border-slate-700 p-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">
              {selectedDate.toLocaleDateString('en-US', { 
                weekday: 'short', 
                month: 'short', 
                day: 'numeric' 
              })}
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(false)}
              className="h-10 w-10 p-0 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl"
            >
              <XCircle className="h-5 w-5" />
            </Button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 bg-slate-900">
            {getEventsForDate(selectedDate).length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 mb-4 font-medium">No appointments scheduled</p>
                <Button 
                  onClick={() => {
                    setShowEventModal(true);
                    setSidebarOpen(false);
                  }}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-6 py-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Schedule
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {getEventsForDate(selectedDate)
                  .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
                  .map(event => (
                    <div 
                      key={event.id} 
                      className="group p-4 border border-slate-700 rounded-xl hover:shadow-xl hover:border-slate-600 transition-all duration-300 cursor-pointer bg-slate-800"
                      onClick={() => {
                        setSelectedEvent(event);
                        setShowEventDetails(true);
                        setSidebarOpen(false); // Close the mobile drawer when viewing event details
                      }}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className={`w-3 h-3 rounded-full ${getPriorityColor(event.priority)}`}></div>
                          <div className="flex-1">
                            <h4 className="font-bold text-white group-hover:text-amber-400 transition-colors">
                              {event.title}
                            </h4>
                            <p className="text-slate-300 text-sm">{event.clientName}</p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center text-slate-400">
                            <Clock className="h-4 w-4 mr-1" />
                            <span className="font-medium">
                              {new Date(event.startTime).toLocaleTimeString('en-US', { 
                                hour: 'numeric', 
                                minute: '2-digit' 
                              })}
                            </span>
                          </div>
                          <div className="flex items-center text-slate-400">
                            <Users className="h-4 w-4 mr-1" />
                            <span className="font-medium">{event.assignedTo}</span>
                          </div>
                        </div>
                        <Badge className={`${getEventTypeColor(event.type)} text-[10px] font-semibold px-2 py-1`}>
                          {event.type}
                        </Badge>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Day View Sidebar - Hidden on mobile, visible on larger screens */}
      <div className={`fixed right-0 top-0 h-full w-80 bg-slate-900 border-l border-slate-700 shadow-2xl z-30 transform transition-transform duration-300 lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : 'translate-x-full'
      } hidden lg:block`}>
        <div className="p-6 border-b border-slate-700 bg-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-white">
                {selectedDate.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </h3>
              <p className="text-slate-300 text-sm font-medium">
                {getEventsForDate(selectedDate).length} appointment{getEventsForDate(selectedDate).length !== 1 ? 's' : ''}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelectedDate(null);
                setSidebarOpen(false);
              }}
              className="h-10 w-10 p-0 text-slate-400 hover:text-white hover:bg-slate-700 rounded-xl"
            >
              <XCircle className="h-5 w-5" />
            </Button>
          </div>
        </div>
        
        <div className="p-6 overflow-y-auto h-[calc(100%-80px)] bg-slate-900">
          {getEventsForDate(selectedDate).length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-16 w-16 text-slate-600 mx-auto mb-6" />
              <p className="text-slate-400 mb-6 text-lg font-medium">No appointments scheduled</p>
              <Button 
                onClick={() => setShowEventModal(true)}
                className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <Plus className="h-5 w-5 mr-2" />
                Schedule Appointment
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {getEventsForDate(selectedDate)
                .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
                .map(event => (
                  <div 
                    key={event.id} 
                    className="group p-4 border border-slate-700 rounded-xl hover:shadow-xl hover:border-slate-600 transition-all duration-300 cursor-pointer bg-slate-800"
                    onClick={() => {
                      setSelectedEvent(event)
                      setShowEventDetails(true)
                    }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className={`w-4 h-4 rounded-full ${getPriorityColor(event.priority)}`}></div>
                        <div className="flex-1">
                          <h4 className="font-bold text-white group-hover:text-amber-400 transition-colors">
                            {event.title}
                          </h4>
                          <p className="text-slate-300 text-sm">{event.clientName}</p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0 text-slate-400 hover:text-white hover:bg-slate-700 rounded-xl"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center text-slate-400">
                          <Clock className="h-4 w-4 mr-2" />
                          <span className="font-medium">
                            {new Date(event.startTime).toLocaleTimeString('en-US', { 
                              hour: 'numeric', 
                              minute: '2-digit' 
                            })}
                          </span>
                        </div>
                        <div className="flex items-center text-slate-400">
                          <Users className="h-4 w-4 mr-2" />
                          <span className="font-medium">{event.assignedTo}</span>
                        </div>
                      </div>
                      <Badge className={`${getEventTypeColor(event.type)} text-xs font-semibold px-2 py-1`}>
                        {event.type}
                      </Badge>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
                
      {/* Event Details Modal */}
      {showEventDetails && selectedEvent && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-hidden border border-slate-700 shadow-2xl">
            <div className="p-6 border-b border-slate-700 bg-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">Event Details</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowEventDetails(false)}
                  className="h-10 w-10 p-0 text-slate-400 hover:text-white hover:bg-slate-700 rounded-xl"
                >
                  <XCircle className="h-5 w-5" />
                </Button>
              </div>
            </div>

            <div className="p-6 space-y-6 bg-slate-900 overflow-y-auto max-h-[calc(90vh-140px)]">
              <div>
                <h4 className="text-xl font-bold text-white mb-2">{selectedEvent.title}</h4>
                <p className="text-slate-300 font-medium">{selectedEvent.clientName}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Start Time</label>
                  <p className="text-base text-white font-semibold mt-1">
                    {new Date(selectedEvent.startTime).toLocaleString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">End Time</label>
                  <p className="text-base text-white font-semibold mt-1">
                    {new Date(selectedEvent.endTime).toLocaleString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Type</label>
                  <Badge className={`${getEventTypeColor(selectedEvent.type)} mt-1 text-xs font-bold px-3 py-1`}>
                    {selectedEvent.type}
                  </Badge>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Assigned To</label>
                  <p className="text-base text-white font-semibold mt-1">{selectedEvent.assignedTo}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Priority</label>
                  <Badge className={`${getPriorityColor(selectedEvent.priority)} mt-1 text-xs font-bold px-3 py-1`}>
                    {selectedEvent.priority}
                  </Badge>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Status</label>
                  <Badge variant="outline" className="mt-1 text-xs font-bold px-3 py-1 border-slate-600 text-slate-300">
                    {selectedEvent.status}
                  </Badge>
                </div>
              </div>
              
              {selectedEvent.notes && (
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Notes</label>
                  <p className="text-slate-300 mt-2 p-3 bg-slate-800 rounded-lg border border-slate-700">
                    {selectedEvent.notes}
                  </p>
                </div>
              )}
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-700">
                <Button variant="outline" className="h-12 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 hover:border-slate-600 rounded-lg font-semibold flex flex-col items-center justify-center">
                  <Edit className="h-4 w-4 mb-1" />
                  <span className="text-xs">Edit</span>
                </Button>
                <Button variant="outline" className="h-12 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 hover:border-slate-600 rounded-lg font-semibold flex flex-col items-center justify-center">
                  <Copy className="h-4 w-4 mb-1" />
                  <span className="text-xs">Duplicate</span>
                </Button>
                <Button variant="outline" className="h-12 text-red-400 hover:text-red-300 hover:bg-red-900/20 border-red-800 hover:border-red-700 rounded-lg font-semibold flex flex-col items-center justify-center">
                  <Trash2 className="h-4 w-4 mb-1" />
                  <span className="text-xs">Delete</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Book Appointment Modal */}
      {showEventModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-700 shadow-2xl">
            <div className="p-6 border-b border-slate-700 bg-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">Schedule Appointment</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowEventModal(false)}
                  className="h-10 w-10 p-0 text-slate-400 hover:text-white hover:bg-slate-700 rounded-xl"
                >
                  <XCircle className="h-5 w-5" />
                </Button>
              </div>
            </div>
            
            <div className="p-6 space-y-6 bg-slate-900">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wide">Client</label>
                  <select className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200">
                    <option className="bg-slate-800 text-white">Select a client...</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id} className="bg-slate-800 text-white">{client.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wide">Type</label>
                  <select className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200">
                    <option value="call" className="bg-slate-800 text-white">📞 Call</option>
                    <option value="demo" className="bg-slate-800 text-white">🎬 Demo</option>
                    <option value="meeting" className="bg-slate-800 text-white">🤝 Meeting</option>
                    <option value="implementation" className="bg-slate-800 text-white">⚙️ Implementation</option>
                    <option value="follow-up" className="bg-slate-800 text-white">🔄 Follow-up</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wide">Date</label>
                  <input 
                    type="date" 
                    className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200"
                    defaultValue={selectedDate ? selectedDate.toISOString().split('T')[0] : new Date().toISOString().split('T')[0]}
                  />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wide">Start Time</label>
                    <select className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200">
                      {TIME_SLOTS.map(time => (
                        <option key={time} value={time} className="bg-slate-800 text-white">{time}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wide">End Time</label>
                    <select className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200">
                      {TIME_SLOTS.map(time => (
                        <option key={time} value={time} className="bg-slate-800 text-white">{time}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wide">Assigned To</label>
                    <select className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200">
                      <option value="Mike" className="bg-slate-800 text-white">👨‍💼 Mike</option>
                      <option value="Sarah" className="bg-slate-800 text-white">👩‍💼 Sarah</option>
                      <option value="David" className="bg-slate-800 text-white">👨‍💻 David</option>
                      <option value="Lisa" className="bg-slate-800 text-white">👩‍💻 Lisa</option>
                      <option value="John" className="bg-slate-800 text-white">👨‍🔧 John</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wide">Priority</label>
                    <select className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200">
                      <option value="low" className="bg-slate-800 text-white">🟢 Low</option>
                      <option value="medium" className="bg-slate-800 text-white">🟡 Medium</option>
                      <option value="high" className="bg-slate-800 text-white">🔴 High</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wide">Notes</label>
                  <textarea 
                    className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 h-24 resize-none placeholder-slate-400"
                    placeholder="Add appointment notes, agenda items, or special instructions..."
                  />
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-slate-700 bg-slate-800">
              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setShowEventModal(false)}
                  className="px-6 py-3 h-12 border-slate-600 text-slate-300 hover:text-white hover:bg-slate-700 hover:border-slate-500 rounded-lg font-semibold"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={async () => {
                    // Get form values - Use more reliable selectors
                    const selects = document.querySelectorAll('select');
                    const textareas = document.querySelectorAll('textarea');
                    
                    const clientSelect = selects[0] as HTMLSelectElement; // First select is the client select
                    const typeSelect = selects[1] as HTMLSelectElement; // Second select is the type
                    const dateInput = document.querySelector('input[type="date"]') as HTMLInputElement;
                    const startTimeSelect = selects[2] as HTMLSelectElement; // Third select is start time
                    const endTimeSelect = selects[3] as HTMLSelectElement; // Fourth select is end time
                    const assignedSelect = selects[4] as HTMLSelectElement; // Fifth select is assigned to
                    const prioritySelect = selects[5] as HTMLSelectElement; // Sixth select is priority
                    const notesTextarea = textareas[0] as HTMLTextAreaElement; // First textarea
                    
                    // Validate that we found the elements
                    if (!clientSelect || !typeSelect || !dateInput || !startTimeSelect || !endTimeSelect || !notesTextarea) {
                      console.error('Could not find all required form elements');
                      toast.error('Could not find form elements. Please try again.');
                      return;
                    }
                    
                    // Format dates properly
                    const startDateTime = new Date(`${dateInput.value}T${convertTimeTo24Hour(startTimeSelect.value)}`);
                    const endDateTime = new Date(`${dateInput.value}T${convertTimeTo24Hour(endTimeSelect.value)}`);
                    
                    // Prepare the event data, with safe access to selected option text
                    const selectedClientOption = clientSelect.options[clientSelect.selectedIndex];
                    const clientName = selectedClientOption ? selectedClientOption.textContent || selectedClientOption.innerText : 'Unknown Client';
                    
                    const eventData = {
                      title: `${typeSelect.value.charAt(0).toUpperCase() + typeSelect.value.slice(1)} for ${clientName}`,
                      description: notesTextarea.value,
                      start: startDateTime.toISOString(),
                      end: endDateTime.toISOString(),
                      timezone: 'America/Chicago',
                      location: 'Virtual Meeting',
                      attendees: [],
                      visibility: prioritySelect.value.toUpperCase(),
                      isAllDay: false,
                      accountId: clientSelect.value,
                      contactId: null, // Would need to fetch contact ID if needed
                      meetingProvider: typeSelect.value
                    };
                    
                    try {
                      const res = await fetch('/api/calendar', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(eventData)
                      });
                      
                      if (res.ok) {
                        const result = await res.json();
                        alert('Event scheduled successfully!');
                        
                        // Refresh events
                        loadEvents();
                        
                        // Close modal
                        setShowEventModal(false);
                      } else {
                        const error = await res.json();
                        alert(`Failed to schedule event: ${error.error || 'Unknown error'}`);
                      }
                    } catch (error) {
                      console.error('Error scheduling event:', error);
                      alert('Error scheduling event. Please try again.');
                    }
                  }}
                  className="px-6 py-3 h-12 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  <span>Schedule</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}