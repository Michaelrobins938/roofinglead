"use client";

import { useEffect, useState } from 'react';
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  ExternalLink,
  Plus,
  Filter,
  Search,
  Video,
  Users,
  TrendingUp,
  Bot,
  Zap,
  Settings,
  Play,
  Pause,
  RotateCcw,
  Eye,
  MessageSquare,
  Phone
} from 'lucide-react';
import { 
  EnhancedCard, 
  EnhancedCardContent, 
  EnhancedCardHeader, 
  EnhancedCardTitle,
  EnhancedButton 
} from '@/components/ui';
import { CalComScheduler, CalendarScheduler } from '@/components/features';

interface Demo {
  id: string;
  accountName: string;
  scheduledAt: string;
  attended: boolean;
  notes?: string;
  recordingUrl?: string;
  status: 'scheduled' | 'completed' | 'no-show' | 'cancelled';
  duration?: number;
  attendees?: number;
  eventType?: string;
  calendarProvider?: 'calcom' | 'google';
}

interface DemoStats {
  totalScheduled: number;
  totalCompleted: number;
  totalNoShows: number;
  showRate: number;
  avgDuration: number;
  totalRevenue: number;
}

export default function EnhancedDemosPage() {
  const [demos, setDemos] = useState<Demo[]>([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showScheduler, setShowScheduler] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState<Demo | null>(null);
  const [stats, setStats] = useState<DemoStats>({
    totalScheduled: 0,
    totalCompleted: 0,
    totalNoShows: 0,
    showRate: 0,
    avgDuration: 0,
    totalRevenue: 0
  });

  useEffect(() => {
    loadDemos();
  }, []);

  const loadDemos = async () => {
    try {
      // Load from multiple sources
      const [calcomRes, googleRes] = await Promise.all([
        fetch('/api/cal-com/events'),
        fetch('/api/calendar/events')
      ]);

      const calcomData = calcomRes.ok ? await calcomRes.json() : { data: [] };
      const googleData = googleRes.ok ? await googleRes.json() : { data: [] };

      // Combine and format demo data
      const combinedDemos = [
        ...(calcomData.data || []).map((event: any) => ({
          id: `calcom-${event.id}`,
          accountName: event.title || 'Unknown Account',
          scheduledAt: event.startTime,
          attended: event.status === 'completed',
          notes: event.notes,
          recordingUrl: event.recordingUrl,
          status: event.status || 'scheduled',
          duration: event.duration,
          attendees: event.attendees?.length || 0,
          eventType: event.eventType,
          calendarProvider: 'calcom' as const
        })),
        ...(googleData.data || []).map((event: any) => ({
          id: `google-${event.id}`,
          accountName: event.summary || 'Unknown Account',
          scheduledAt: event.start?.dateTime || event.start?.date,
          attended: event.status === 'confirmed',
          notes: event.description,
          recordingUrl: event.hangoutLink,
          status: event.status || 'scheduled',
          duration: event.duration,
          attendees: event.attendees?.length || 0,
          eventType: event.eventType,
          calendarProvider: 'google' as const
        }))
      ];

      setDemos(combinedDemos);
      calculateStats(combinedDemos);
    } catch (error) {
      console.error('Failed to load demos:', error);
      // Fallback to mock data
      const mockDemos: Demo[] = [
        {
          id: '1',
          accountName: 'Advanced Foot & Ankle Associates',
          scheduledAt: '2024-10-18T14:00:00Z',
          attended: true,
          notes: 'Great demo, very interested in the Pro plan',
          recordingUrl: 'https://loom.com/demo1',
          status: 'completed',
          duration: 45,
          attendees: 3,
          eventType: 'Product Demo',
          calendarProvider: 'calcom'
        },
        {
          id: '2',
          accountName: 'Affordable Dentist Near Me',
          scheduledAt: '2024-10-19T10:00:00Z',
          attended: false,
          status: 'scheduled',
          duration: 30,
          attendees: 2,
          eventType: 'Discovery Call',
          calendarProvider: 'google'
        },
        {
          id: '3',
          accountName: 'Bison Title',
          scheduledAt: '2024-10-17T15:30:00Z',
          attended: false,
          status: 'no-show',
          duration: 30,
          attendees: 1,
          eventType: 'Follow-up Demo',
          calendarProvider: 'calcom'
        }
      ];
      setDemos(mockDemos);
      calculateStats(mockDemos);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateStats = (demoList: Demo[]) => {
    const completed = demoList.filter(d => d.status === 'completed').length;
    const scheduled = demoList.filter(d => d.status === 'scheduled').length;
    const noShows = demoList.filter(d => d.status === 'no-show').length;
    const total = demoList.length;
    
    setStats({
      totalScheduled: scheduled,
      totalCompleted: completed,
      totalNoShows: noShows,
      showRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      avgDuration: completed > 0 ? Math.round(
        demoList.filter(d => d.status === 'completed')
          .reduce((sum, d) => sum + (d.duration || 0), 0) / completed
      ) : 0,
      totalRevenue: completed * 150 // Mock calculation
    });
  };

  const filteredDemos = demos.filter(demo => {
    const matchesFilter = filter === 'all' || demo.status === filter;
    const matchesSearch = searchTerm === '' || 
      demo.accountName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      demo.eventType?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-gradient-to-r from-blue-500 to-blue-600 text-white';
      case 'completed': return 'bg-gradient-to-r from-green-500 to-green-600 text-white';
      case 'no-show': return 'bg-gradient-to-r from-red-500 to-red-600 text-white';
      case 'cancelled': return 'bg-gradient-to-r from-gray-500 to-gray-600 text-white';
      default: return 'bg-gradient-to-r from-gray-500 to-gray-600 text-white';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'scheduled': return <Clock className="h-4 w-4" />;
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'no-show': return <XCircle className="h-4 w-4" />;
      case 'cancelled': return <XCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getProviderIcon = (provider?: string) => {
    switch (provider) {
      case 'calcom': return '📅';
      case 'google': return '🔗';
      default: return '📋';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Demo Management</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-muted rounded-lg animate-pulse" />
          ))}
        </div>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading demos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Demo Management</h1>
          <p className="text-muted-foreground">
            Schedule, track, and manage all your product demonstrations
          </p>
        </div>
        <div className="flex gap-3">
          <EnhancedButton 
            variant="outline" 
            size="sm"
            onClick={() => setShowScheduler(true)}
          >
            <Settings className="h-4 w-4 mr-2" />
            Configure
          </EnhancedButton>
          <EnhancedButton 
            variant="gold" 
            size="sm"
            onClick={() => setShowScheduler(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Schedule Demo
          </EnhancedButton>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <EnhancedCard variant="stats" className="border-l-4 border-l-blue-500">
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Scheduled</EnhancedCardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div className="text-2xl font-bold">{stats.totalScheduled}</div>
            <p className="text-xs text-muted-foreground">
              Upcoming demos
            </p>
          </EnhancedCardContent>
        </EnhancedCard>

        <EnhancedCard variant="stats" className="border-l-4 border-l-green-500">
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Completed</EnhancedCardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div className="text-2xl font-bold">{stats.totalCompleted}</div>
            <p className="text-xs text-muted-foreground">
              {stats.showRate}% show rate
            </p>
          </EnhancedCardContent>
        </EnhancedCard>

        <EnhancedCard variant="stats" className="border-l-4 border-l-red-500">
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">No Shows</EnhancedCardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div className="text-2xl font-bold">{stats.totalNoShows}</div>
            <p className="text-xs text-muted-foreground">
              Follow-up needed
            </p>
          </EnhancedCardContent>
        </EnhancedCard>

        <EnhancedCard variant="stats" className="border-l-4 border-l-gold">
          <EnhancedCardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <EnhancedCardTitle className="text-sm font-medium">Avg Duration</EnhancedCardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div className="text-2xl font-bold">{stats.avgDuration}m</div>
            <p className="text-xs text-muted-foreground">
              Demo length
            </p>
          </EnhancedCardContent>
        </EnhancedCard>
      </div>

      {/* Filters and Search */}
      <EnhancedCard variant="feature">
        <EnhancedCardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search demos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex gap-2">
              {['all', 'scheduled', 'completed', 'no-show', 'cancelled'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    filter === status
                      ? 'bg-primary text-primary-foreground shadow-md'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      {/* Demo Cards */}
      <div className="space-y-4">
        {filteredDemos.length === 0 ? (
          <EnhancedCard variant="feature">
            <EnhancedCardContent className="text-center py-12">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No demos found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm 
                  ? 'Try adjusting your search terms' 
                  : 'No demos match the current filter'
                }
              </p>
              <EnhancedButton onClick={() => setShowScheduler(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Schedule Your First Demo
              </EnhancedButton>
            </EnhancedCardContent>
          </EnhancedCard>
        ) : (
          filteredDemos.map((demo) => (
            <EnhancedCard 
              key={demo.id} 
              variant="feature" 
              className="group hover:scale-[1.01] transition-all duration-300"
            >
              <EnhancedCardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-2xl">{getProviderIcon(demo.calendarProvider)}</span>
                      <div>
                        <h3 className="text-lg font-semibold">{demo.accountName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {demo.eventType} • {demo.attendees} attendees
                        </p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(demo.status)}`}>
                        <div className="flex items-center gap-1">
                          {getStatusIcon(demo.status)}
                          <span className="capitalize">{demo.status}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6 text-sm text-muted-foreground mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(demo.scheduledAt)}</span>
                      </div>
                      
                      {demo.duration && (
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span>{demo.duration} minutes</span>
                        </div>
                      )}
                      
                      {demo.recordingUrl && (
                        <div className="flex items-center gap-2">
                          <Video className="h-4 w-4" />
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
                      <div className="bg-muted p-3 rounded-lg mb-4">
                        <p className="text-sm">{demo.notes}</p>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2 ml-4">
                    {demo.status === 'scheduled' && (
                      <EnhancedButton size="sm" variant="default">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Mark Attended
                      </EnhancedButton>
                    )}
                    
                    <EnhancedButton size="sm" variant="outline">
                      <RotateCcw className="h-4 w-4 mr-1" />
                      Reschedule
                    </EnhancedButton>
                    
                    <EnhancedButton size="sm" variant="outline">
                      <Eye className="h-4 w-4 mr-1" />
                      View Details
                    </EnhancedButton>
                    
                    {demo.status === 'completed' && (
                      <EnhancedButton size="sm" variant="gold">
                        <Bot className="h-4 w-4 mr-1" />
                        AI Follow-up
                      </EnhancedButton>
                    )}
                  </div>
                </div>
              </EnhancedCardContent>
            </EnhancedCard>
          ))
        )}
      </div>

      {/* Scheduler Modal */}
      {showScheduler && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Schedule New Demo</h2>
                <EnhancedButton
                  variant="outline"
                  size="sm"
                  onClick={() => setShowScheduler(false)}
                >
                  ×
                </EnhancedButton>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <EnhancedCard variant="feature" className="cursor-pointer hover:scale-105 transition-all">
                    <EnhancedCardContent className="text-center p-6">
                      <div className="text-4xl mb-2">📅</div>
                      <h3 className="font-semibold mb-2">Cal.com</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Advanced scheduling with event types and availability
                      </p>
                      <EnhancedButton variant="gold" size="sm" className="w-full">
                        Use Cal.com
                      </EnhancedButton>
                    </EnhancedCardContent>
                  </EnhancedCard>
                  
                  <EnhancedCard variant="feature" className="cursor-pointer hover:scale-105 transition-all">
                    <EnhancedCardContent className="text-center p-6">
                      <div className="text-4xl mb-2">🔗</div>
                      <h3 className="font-semibold mb-2">Google Calendar</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Simple scheduling with Google Calendar integration
                      </p>
                      <EnhancedButton variant="outline" size="sm" className="w-full">
                        Use Google
                      </EnhancedButton>
                    </EnhancedCardContent>
                  </EnhancedCard>
                </div>
                
                <div className="text-center text-sm text-muted-foreground">
                  Choose your preferred scheduling method
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

