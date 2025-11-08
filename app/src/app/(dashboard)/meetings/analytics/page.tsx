// src/app/(dashboard)/meetings/analytics/page.tsx

'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { format, subDays, subMonths } from 'date-fns';
import { Calendar, TrendingUp, Clock, Users, Video, BarChart3, Calendar as CalendarIcon } from 'lucide-react';
import { toast } from 'sonner';

// Mock data interfaces
interface MeetingAnalyticsData {
  totalMeetings: number;
  completedMeetings: number;
  scheduledMeetings: number;
  cancelledMeetings: number;
  averageDuration: number;
  attendanceRate: number;
  providerDistribution: Record<string, number>;
  monthlyTrend: Array<{
    month: string;
    count: number;
    completed: number;
    averageDuration: number;
  }>;
  topAttendees: Array<{
    name: string;
    email: string;
    meetingCount: number;
    attendanceRate: number;
  }>;
}

export default function MeetingAnalyticsPage() {
  const [analytics, setAnalytics] = useState<MeetingAnalyticsData | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedUser, setSelectedUser] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [engagementData, setEngagementData] = useState<any>(null);
  const [providerComparison, setProviderComparison] = useState<any>(null);

  // Mock data for initial implementation
  useEffect(() => {
    const loadAnalytics = async () => {
      setIsLoading(true);
      
      // Simulate API call with mock data
      setTimeout(() => {
        const mockAnalytics: MeetingAnalyticsData = {
          totalMeetings: 142,
          completedMeetings: 120,
          scheduledMeetings: 18,
          cancelledMeetings: 4,
          averageDuration: 45.5,
          attendanceRate: 87.2,
          providerDistribution: {
            ZOOM: 89,
            'GOOGLE_MEET': 53
          },
          monthlyTrend: [
            { month: '2025-08', count: 32, completed: 28, averageDuration: 42 },
            { month: '2025-09', count: 45, completed: 40, averageDuration: 48 },
            { month: '2025-10', count: 51, completed: 45, averageDuration: 52 },
            { month: '2025-11', count: 14, completed: 7, averageDuration: 42 }
          ],
          topAttendees: [
            { name: 'John Smith', email: 'john@acmecorp.com', meetingCount: 24, attendanceRate: 91.7 },
            { name: 'Jane Doe', email: 'jane@techsolutions.com', meetingCount: 18, attendanceRate: 88.9 },
            { name: 'Robert Johnson', email: 'robert@global.com', meetingCount: 15, attendanceRate: 93.3 },
            { name: 'Sarah Williams', email: 'sarah@innovateco.com', meetingCount: 12, attendanceRate: 85.7 },
            { name: 'Michael Brown', email: 'michael@enterprises.com', meetingCount: 9, attendanceRate: 88.9 }
          ]
        };

        const mockEngagementData = {
          totalMeetings: 142,
          totalAttendees: 312,
          averageAttendeeMinutes: 38.5,
          totalRecordings: 78,
          averageRecordingHours: 0.85,
          meetingsWithRecordings: 78
        };

        const mockProviderComparison = {
          ZOOM: {
            count: 89,
            completed: 78,
            avgDuration: 47.2,
            avgAttendance: 2.8,
            totalDuration: 4200
          },
          'GOOGLE_MEET': {
            count: 53,
            completed: 42,
            avgDuration: 42.8,
            avgAttendance: 2.3,
            totalDuration: 2270
          }
        };

        setAnalytics(mockAnalytics);
        setEngagementData(mockEngagementData);
        setProviderComparison(mockProviderComparison);
        setIsLoading(false);
      }, 1000);
    };

    loadAnalytics();
  }, []);

  // Prepare data for charts
  const monthlyData = analytics?.monthlyTrend.map(item => ({
    name: format(new Date(item.month + '-01'), 'MMM yyyy'),
    Meetings: item.count,
    Completed: item.completed,
    'Avg Duration': item.averageDuration
  })) || [];

  const providerData = analytics ? Object.entries(analytics.providerDistribution).map(([name, value]) => ({
    name,
    value
  })) : [];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p>Loading meeting analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <BarChart3 className="h-8 w-8 text-blue-500" />
            Meeting Analytics
          </h1>
          <p className="text-muted-foreground">
            Track and analyze your meeting performance
          </p>
        </div>
        <div className="flex gap-3">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Last Week</SelectItem>
              <SelectItem value="month">Last Month</SelectItem>
              <SelectItem value="quarter">Last Quarter</SelectItem>
              <SelectItem value="year">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedUser} onValueChange={setSelectedUser}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Users</SelectItem>
              <SelectItem value="1">Current User</SelectItem>
              <SelectItem value="2">User 2</SelectItem>
              <SelectItem value="3">User 3</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
              <Video className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Meetings</p>
              <p className="text-2xl font-bold">{analytics?.totalMeetings || 0}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100 text-green-600">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Completed</p>
              <p className="text-2xl font-bold">{analytics?.completedMeetings || 0}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-100 text-purple-600">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Avg. Duration</p>
              <p className="text-2xl font-bold">{analytics?.averageDuration ? `${analytics.averageDuration} min` : '0 min'}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-100 text-orange-600">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Attendance Rate</p>
              <p className="text-2xl font-bold">{analytics?.attendanceRate ? `${analytics.attendanceRate}%` : '0%'}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Monthly Meeting Trend
            </CardTitle>
            <CardDescription>
              Meetings scheduled and completed over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="Meetings" fill="#8884d8" />
                  <Bar dataKey="Completed" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Provider Distribution Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              Provider Distribution
            </CardTitle>
            <CardDescription>
              Distribution of meetings by provider
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={providerData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {providerData.map((entry, index) => (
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

      {/* Engagement Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6 text-center">
            <div className="mx-auto p-3 rounded-full bg-blue-100 text-blue-600 inline-block mb-3">
              <Video className="h-6 w-6" />
            </div>
            <h3 className="font-medium mb-1">Total Meetings</h3>
            <p className="text-2xl font-bold">{engagementData?.totalMeetings || 0}</p>
            <p className="text-sm text-muted-foreground">All meetings in period</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 text-center">
            <div className="mx-auto p-3 rounded-full bg-green-100 text-green-600 inline-block mb-3">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="font-medium mb-1">Total Attendees</h3>
            <p className="text-2xl font-bold">{engagementData?.totalAttendees || 0}</p>
            <p className="text-sm text-muted-foreground">Unique attendees</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 text-center">
            <div className="mx-auto p-3 rounded-full bg-purple-100 text-purple-600 inline-block mb-3">
              <Clock className="h-6 w-6" />
            </div>
            <h3 className="font-medium mb-1">Avg. Attendee Time</h3>
            <p className="text-2xl font-bold">{engagementData?.averageAttendeeMinutes || 0} min</p>
            <p className="text-sm text-muted-foreground">Per meeting</p>
          </CardContent>
        </Card>
      </div>

      {/* Provider Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Provider Comparison</CardTitle>
          <CardDescription>
            Performance metrics by meeting provider
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Provider</th>
                  <th className="text-right py-2">Total Meetings</th>
                  <th className="text-right py-2">Completion Rate</th>
                  <th className="text-right py-2">Avg. Duration</th>
                  <th className="text-right py-2">Avg. Attendees</th>
                </tr>
              </thead>
              <tbody>
                {providerComparison && Object.entries(providerComparison).map(([provider, data]: [string, any]) => (
                  <tr key={provider} className="border-b">
                    <td className="py-3 font-medium">{provider.replace('_', ' ')}</td>
                    <td className="py-3 text-right">{data.count}</td>
                    <td className="py-3 text-right">{data.completed ? `${Math.round((data.completed / data.count) * 100)}%` : '0%'}</td>
                    <td className="py-3 text-right">{data.avgDuration ? `${data.avgDuration} min` : '0 min'}</td>
                    <td className="py-3 text-right">{data.avgAttendance ? data.avgAttendance.toFixed(1) : '0'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Top Attendees */}
      <Card>
        <CardHeader>
          <CardTitle>Top Meeting Attendees</CardTitle>
          <CardDescription>
            Most active participants in your meetings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics?.topAttendees.map((attendee, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="font-medium text-blue-600">
                      {attendee.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium">{attendee.name}</div>
                    <div className="text-sm text-muted-foreground">{attendee.email}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">{attendee.meetingCount} meetings</div>
                  <div className="text-sm text-muted-foreground">{attendee.attendanceRate.toFixed(1)}% attendance</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}