// src/app/(dashboard)/meetings/page.tsx

'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, isToday, isTomorrow } from 'date-fns';
import { 
  Calendar, 
  Clock, 
  Video, 
  Search, 
  Plus, 
  MoreVertical, 
  MapPin,
  User,
  Settings,
  Copy,
  Trash2,
  Edit
} from 'lucide-react';
import { toast } from 'sonner';

interface Meeting {
  id: string;
  topic: string;
  startTime: string;
  endTime: string;
  duration: number;
  status: 'SCHEDULED' | 'STARTED' | 'COMPLETED' | 'CANCELLED' | 'MISSED' | 'RESCHEDULED';
  provider: 'ZOOM' | 'GOOGLE_MEET';
  meetingUrl: string;
  attendeeCount: number;
  accountId?: string;
  accountName?: string;
  contactName?: string;
  agenda?: string;
}

export default function MeetingsPage() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [filteredMeetings, setFilteredMeetings] = useState<Meeting[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('upcoming');
  const [isLoading, setIsLoading] = useState(true);

  // Mock data for initial implementation
  useEffect(() => {
    const mockMeetings: Meeting[] = [
      {
        id: '1',
        topic: 'Weekly Strategy Call',
        startTime: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
        endTime: new Date(Date.now() + 86400000 + 3600000).toISOString(), // 1 hour later
        duration: 60,
        status: 'SCHEDULED',
        provider: 'ZOOM',
        meetingUrl: 'https://zoom.us/j/123456789',
        attendeeCount: 5,
        accountName: 'Acme Corp',
        contactName: 'John Smith',
        agenda: 'Discuss quarterly strategy and upcoming projects'
      },
      {
        id: '2',
        topic: 'Product Demo for Client',
        startTime: new Date(Date.now() + 172800000).toISOString(), // In 2 days
        endTime: new Date(Date.now() + 172800000 + 3600000).toISOString(),
        duration: 60,
        status: 'SCHEDULED',
        provider: 'GOOGLE_MEET',
        meetingUrl: 'https://meet.google.com/abc-defg-hij',
        attendeeCount: 3,
        accountName: 'Tech Solutions Inc',
        contactName: 'Jane Doe',
        agenda: 'Demo new product features and gather feedback'
      },
      {
        id: '3',
        topic: 'Team Standup',
        startTime: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
        endTime: new Date(Date.now() - 3000000).toISOString(), // 30 mins ago
        duration: 30,
        status: 'COMPLETED',
        provider: 'ZOOM',
        meetingUrl: 'https://zoom.us/j/987654321',
        attendeeCount: 8,
        accountName: 'Internal Team',
        contactName: 'Team Members',
        agenda: 'Daily standup and project updates'
      },
      {
        id: '4',
        topic: 'Sales Discovery Call',
        startTime: new Date(Date.now() - 86400000).toISOString(), // Yesterday
        endTime: new Date(Date.now() - 82800000).toISOString(), // 10 hours ago
        duration: 45,
        status: 'COMPLETED',
        provider: 'GOOGLE_MEET',
        meetingUrl: 'https://meet.google.com/xyz-uvw-abc',
        attendeeCount: 2,
        accountName: 'Global Enterprises',
        contactName: 'Robert Johnson',
        agenda: 'Discovery call for potential partnership'
      },
      {
        id: '5',
        topic: 'Project Kickoff',
        startTime: new Date(Date.now() + 259200000).toISOString(), // In 3 days
        endTime: new Date(Date.now() + 259200000 + 5400000).toISOString(), // 1.5 hours later
        duration: 90,
        status: 'SCHEDULED',
        provider: 'ZOOM',
        meetingUrl: 'https://zoom.us/j/456789123',
        attendeeCount: 6,
        accountName: 'Innovate Co',
        contactName: 'Sarah Williams',
        agenda: 'Kickoff meeting for new project'
      }
    ];

    setMeetings(mockMeetings);
    setFilteredMeetings(mockMeetings);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    let result = meetings;

    // Apply search filter
    if (searchTerm) {
      result = result.filter(meeting => 
        meeting.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (meeting.accountName && meeting.accountName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (meeting.contactName && meeting.contactName.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      result = result.filter(meeting => meeting.status.toLowerCase() === statusFilter);
    }

    // Apply date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      switch (dateFilter) {
        case 'today':
          result = result.filter(meeting => {
            const meetingDate = new Date(meeting.startTime);
            return meetingDate.toDateString() === today.toDateString();
          });
          break;
        case 'tomorrow':
          const tomorrow = new Date(today);
          tomorrow.setDate(tomorrow.getDate() + 1);
          result = result.filter(meeting => {
            const meetingDate = new Date(meeting.startTime);
            return meetingDate.toDateString() === tomorrow.toDateString();
          });
          break;
        case 'this-week':
          const oneWeekFromNow = new Date(today);
          oneWeekFromNow.setDate(oneWeekFromNow.getDate() + 7);
          result = result.filter(meeting => {
            const meetingDate = new Date(meeting.startTime);
            return meetingDate >= today && meetingDate <= oneWeekFromNow;
          });
          break;
        case 'upcoming':
          result = result.filter(meeting => new Date(meeting.startTime) >= now);
          break;
      }
    }

    setFilteredMeetings(result);
  }, [searchTerm, statusFilter, dateFilter, meetings]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SCHEDULED': return 'bg-blue-100 text-blue-800';
      case 'STARTED': return 'bg-green-100 text-green-800';
      case 'COMPLETED': return 'bg-purple-100 text-purple-800';
      case 'CANCELLED': return 'bg-gray-100 text-gray-800';
      case 'MISSED': return 'bg-red-100 text-red-800';
      case 'RESCHEDULED': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getProviderIcon = (provider: string) => {
    switch (provider) {
      case 'ZOOM': return '🟢';
      case 'GOOGLE_MEET': return '🔴';
      default: return '🔵';
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, 'h:mm a');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    
    if (isToday(date)) {
      return 'Today';
    } else if (isTomorrow(date)) {
      return 'Tomorrow';
    } else {
      return format(date, 'MMM d, yyyy');
    }
  };

  const copyMeetingLink = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success('Meeting link copied to clipboard!');
  };

  const cancelMeeting = (id: string) => {
    toast.info('Meeting cancelled successfully');
    // In a real implementation, this would call the API to cancel the meeting
    setMeetings(prev => prev.filter(m => m.id !== id));
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Video className="h-8 w-8 text-blue-500" />
            Meetings
          </h1>
          <p className="text-muted-foreground">
            Schedule, manage, and track your meetings
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Schedule Meeting
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Meetings</p>
              <p className="text-2xl font-bold">{meetings.length}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100 text-green-600">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Upcoming</p>
              <p className="text-2xl font-bold">{meetings.filter(m => m.status === 'SCHEDULED' && new Date(m.startTime) > new Date()).length}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-100 text-purple-600">
              <Video className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Completed</p>
              <p className="text-2xl font-bold">{meetings.filter(m => m.status === 'COMPLETED').length}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-yellow-100 text-yellow-600">
              <User className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Avg. Attendees</p>
              <p className="text-2xl font-bold">
                {meetings.length > 0 
                  ? (meetings.reduce((sum, m) => sum + m.attendeeCount, 0) / meetings.length).toFixed(1) 
                  : '0'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search meetings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
        </div>
        <div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="started">Started</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="missed">Missed</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Date" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Dates</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="tomorrow">Tomorrow</SelectItem>
              <SelectItem value="this-week">This Week</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Meetings List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
            <p>Loading meetings...</p>
          </div>
        </div>
      ) : filteredMeetings.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Video className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No meetings found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || statusFilter !== 'all' || dateFilter !== 'all'
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'Get started by scheduling your first meeting.'}
            </p>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Schedule Meeting
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredMeetings.map((meeting) => (
            <Card key={meeting.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg">{meeting.topic}</CardTitle>
                      <Badge className={getStatusColor(meeting.status)}>
                        {meeting.status}
                      </Badge>
                    </div>
                    {meeting.accountName && (
                      <CardDescription className="mt-1">
                        {meeting.accountName} • {meeting.contactName}
                      </CardDescription>
                    )}
                  </div>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                  <div className="flex items-center gap-1">
                    {getProviderIcon(meeting.provider)}
                    <span>{meeting.provider.replace('_', ' ')}</span>
                  </div>
                  <div className="mx-2">•</div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{formatDate(meeting.startTime)}, {formatTime(meeting.startTime)} - {formatTime(meeting.endTime)}</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                  <div>
                    <div className="text-muted-foreground">Attendees</div>
                    <div className="font-medium">{meeting.attendeeCount}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Duration</div>
                    <div className="font-medium">{meeting.duration} min</div>
                  </div>
                </div>
                
                {meeting.agenda && (
                  <div className="mb-4">
                    <div className="text-sm text-muted-foreground">Agenda</div>
                    <div className="text-sm">{meeting.agenda}</div>
                  </div>
                )}
                
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => copyMeetingLink(meeting.meetingUrl)}
                  >
                    <Copy className="h-4 w-4 mr-1" />
                    Copy Link
                  </Button>
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => cancelMeeting(meeting.id)}
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}