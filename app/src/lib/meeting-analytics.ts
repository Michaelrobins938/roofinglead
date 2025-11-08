// src/lib/meeting-analytics.ts

import { serverPrisma as prisma } from './server-prisma-tenant';
import { MeetingStatus, AttendanceStatus, MeetingProvider } from '@prisma/client';

export interface MeetingAnalyticsData {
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

export interface MeetingPerformanceData {
  meetingsCreated: number;
  meetingsAttended: number;
  meetingsMissed: number;
  totalDuration: number; // in minutes
  attendanceRate: number;
  averageRating: number | null;
}

export class MeetingAnalyticsService {
  /**
   * Get overall meeting analytics
   */
  static async getMeetingAnalytics(
    tenantId: string,
    startDate?: Date,
    endDate?: Date,
    userId?: string
  ): Promise<MeetingAnalyticsData> {
    try {
      const whereClause: any = { tenantId };
      if (startDate) whereClause.startTime = { ...whereClause.startTime, gte: startDate };
      if (endDate) whereClause.startTime = { ...whereClause.startTime, lte: endDate };
      if (userId) whereClause.userId = userId;

      // Get all meetings with their attendance
      const meetings = await prisma.meeting.findMany({
        where: whereClause,
        include: {
          meetingAttendances: true
        }
      });

      // Calculate basic metrics
      const totalMeetings = meetings.length;
      const completedMeetings = meetings.filter(m => m.status === 'COMPLETED').length;
      const scheduledMeetings = meetings.filter(m => m.status === 'SCHEDULED').length;
      const cancelledMeetings = meetings.filter(m => m.status === 'CANCELLED').length;
      
      const totalDuration = meetings.reduce((sum, meeting) => sum + meeting.duration, 0);
      const averageDuration = totalMeetings > 0 ? totalDuration / totalMeetings : 0;

      // Calculate attendance rate
      let attendedCount = 0;
      let totalCount = 0;
      
      for (const meeting of meetings) {
        for (const attendance of meeting.meetingAttendances) {
          totalCount++;
          if (attendance.status === 'JOINED' || attendance.status === 'LEFT') {
            attendedCount++;
          }
        }
      }
      
      const attendanceRate = totalCount > 0 ? (attendedCount / totalCount) * 100 : 0;

      // Calculate provider distribution
      const providerDistribution: Record<string, number> = {};
      meetings.forEach(meeting => {
        const provider = meeting.meetingProvider;
        providerDistribution[provider] = (providerDistribution[provider] || 0) + 1;
      });

      // Calculate monthly trend
      const monthlyMap = new Map<string, { count: number; completed: number; duration: number; meetings: number }>();
      
      for (const meeting of meetings) {
        const month = meeting.startTime.toISOString().slice(0, 7); // YYYY-MM
        
        if (!monthlyMap.has(month)) {
          monthlyMap.set(month, { count: 0, completed: 0, duration: 0, meetings: 0 });
        }
        
        const monthData = monthlyMap.get(month)!;
        monthData.count++;
        monthData.duration += meeting.duration;
        monthData.meetings++;
        
        if (meeting.status === 'COMPLETED') {
          monthData.completed++;
        }
      }
      
      const monthlyTrend = Array.from(monthlyMap.entries()).map(([month, data]) => ({
        month,
        count: data.count,
        completed: data.completed,
        averageDuration: data.meetings > 0 ? data.duration / data.meetings : 0
      })).sort((a, b) => a.month.localeCompare(b.month));

      // Calculate top attendees
      const attendanceCount: Record<string, { name: string; email: string; count: number; attended: number }> = {};
      
      for (const meeting of meetings) {
        for (const attendance of meeting.meetingAttendances) {
          const key = attendance.email;
          if (!attendanceCount[key]) {
            attendanceCount[key] = {
              name: attendance.name,
              email: attendance.email,
              count: 0,
              attended: 0
            };
          }
          
          attendanceCount[key].count++;
          if (attendance.status === 'JOINED' || attendance.status === 'LEFT') {
            attendanceCount[key].attended++;
          }
        }
      }
      
      const topAttendees = Object.values(attendanceCount)
        .map(att => ({
          name: att.name,
          email: att.email,
          meetingCount: att.count,
          attendanceRate: att.count > 0 ? (att.attended / att.count) * 100 : 0
        }))
        .sort((a, b) => b.meetingCount - a.meetingCount)
        .slice(0, 10); // Top 10 attendees

      return {
        totalMeetings,
        completedMeetings,
        scheduledMeetings,
        cancelledMeetings,
        averageDuration,
        attendanceRate,
        providerDistribution,
        monthlyTrend,
        topAttendees
      };
    } catch (error) {
      console.error('Error getting meeting analytics:', error);
      throw error;
    }
  }

  /**
   * Get user-specific meeting performance
   */
  static async getUserMeetingPerformance(
    userId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<MeetingPerformanceData> {
    try {
      const whereClause: any = { userId };
      if (startDate) whereClause.startTime = { ...whereClause.startTime, gte: startDate };
      if (endDate) whereClause.startTime = { ...whereClause.startTime, lte: endDate };

      const meetings = await prisma.meeting.findMany({
        where: whereClause
      });

      // Calculate user performance metrics
      const meetingsCreated = meetings.length;
      const meetingsAttended = meetings.filter(m => m.status === 'COMPLETED').length;
      const meetingsMissed = meetings.filter(m => m.status === 'MISSED').length;
      const totalDuration = meetings.reduce((sum, meeting) => sum + meeting.duration, 0);
      const attendanceRate = meetingsCreated > 0 ? (meetingsAttended / meetingsCreated) * 100 : 0;
      
      // For average rating, we'd need to implement a rating system
      // For now, we'll return null
      const averageRating = null;

      return {
        meetingsCreated,
        meetingsAttended,
        meetingsMissed,
        totalDuration,
        attendanceRate,
        averageRating
      };
    } catch (error) {
      console.error('Error getting user meeting performance:', error);
      throw error;
    }
  }

  /**
   * Track meeting engagement metrics
   */
  static async getMeetingEngagementMetrics(
    tenantId: string,
    meetingId?: string,
    startDate?: Date,
    endDate?: Date
  ) {
    try {
      let meetings;
      
      if (meetingId) {
        meetings = await prisma.meeting.findMany({
          where: { id: meetingId, tenantId }
        });
      } else {
        const whereClause: any = { tenantId };
        if (startDate) whereClause.startTime = { ...whereClause.startTime, gte: startDate };
        if (endDate) whereClause.startTime = { ...whereClause.startTime, lte: endDate };

        meetings = await prisma.meeting.findMany({
          where: whereClause,
          include: { meetingAttendances: true }
        });
      }

      // Calculate engagement metrics
      let totalAttendees = 0;
      let totalAttendeeMinutes = 0; // Total minutes all attendees spent in meetings
      let totalRecordings = 0;
      let totalRecordingHours = 0;

      for (const meeting of meetings) {
        totalAttendees += meeting.meetingAttendances.length;

        // Calculate average time spent per attendee (if join/leave times are available)
        for (const attendance of meeting.meetingAttendances) {
          if (attendance.joinTime && attendance.leaveTime) {
            const durationMs = attendance.leaveTime.getTime() - attendance.joinTime.getTime();
            const durationMinutes = durationMs / (1000 * 60);
            totalAttendeeMinutes += durationMinutes;
          }
        }

        // Count recordings
        if (meeting.recordingUrl) {
          totalRecordings++;
          // Approximate recording duration based on meeting duration
          totalRecordingHours += meeting.duration / 60;
        }
      }

      const averageAttendeeMinutes = totalAttendees > 0 ? totalAttendeeMinutes / totalAttendees : 0;
      const averageRecordingHours = totalRecordings > 0 ? totalRecordingHours / totalRecordings : 0;

      return {
        totalMeetings: meetings.length,
        totalAttendees,
        averageAttendeeMinutes,
        totalRecordings,
        averageRecordingHours,
        meetingsWithRecordings: totalRecordings
      };
    } catch (error) {
      console.error('Error getting meeting engagement metrics:', error);
      throw error;
    }
  }

  /**
   * Get meeting provider comparison analytics
   */
  static async getProviderComparison(tenantId: string, startDate?: Date, endDate?: Date) {
    try {
      const whereClause: any = { tenantId };
      if (startDate) whereClause.startTime = { ...whereClause.startTime, gte: startDate };
      if (endDate) whereClause.startTime = { ...whereClause.startTime, lte: endDate };

      const meetings = await prisma.meeting.findMany({
        where: whereClause,
        include: {
          meetingAttendances: true
        }
      });

      const providerStats: Record<string, {
        count: number;
        completed: number;
        avgDuration: number;
        avgAttendance: number;
        totalDuration: number;
        attendees: number;
      }> = {};

      for (const meeting of meetings) {
        const provider = meeting.meetingProvider;
        
        if (!providerStats[provider]) {
          providerStats[provider] = {
            count: 0,
            completed: 0,
            avgDuration: 0,
            avgAttendance: 0,
            totalDuration: 0,
            attendees: 0
          };
        }

        const stats = providerStats[provider];
        stats.count++;
        stats.totalDuration += meeting.duration;
        
        if (meeting.status === 'COMPLETED') {
          stats.completed++;
        }

        stats.attendees += meeting.meetingAttendances.length;
      }

      // Calculate averages
      for (const provider in providerStats) {
        const stats = providerStats[provider];
        stats.avgDuration = stats.count > 0 ? stats.totalDuration / stats.count : 0;
        stats.avgAttendance = stats.count > 0 ? stats.attendees / stats.count : 0;
      }

      return providerStats;
    } catch (error) {
      console.error('Error getting provider comparison:', error);
      throw error;
    }
  }

  /**
   * Generate meeting summary report
   */
  static async generateMeetingSummary(
    tenantId: string,
    userId?: string,
    startDate?: Date,
    endDate?: Date,
    groupBy: 'day' | 'week' | 'month' = 'month'
  ) {
    try {
      const whereClause: any = { tenantId };
      if (startDate) whereClause.startTime = { ...whereClause.startTime, gte: startDate };
      if (endDate) whereClause.startTime = { ...whereClause.startTime, lte: endDate };
      if (userId) whereClause.userId = userId;

      const meetings = await prisma.meeting.findMany({
        where: whereClause,
        include: {
          meetingAttendances: true
        },
        orderBy: { startTime: 'asc' }
      });

      // Group meetings by the specified period
      const groupedMeetings: Record<string, typeof meetings> = {};
      
      for (const meeting of meetings) {
        let groupKey = '';
        
        switch (groupBy) {
          case 'day':
            groupKey = meeting.startTime.toISOString().split('T')[0]; // YYYY-MM-DD
            break;
          case 'week':
            const weekStart = new Date(meeting.startTime);
            weekStart.setDate(weekStart.getDate() - weekStart.getDay()); // Start of week
            groupKey = weekStart.toISOString().split('T')[0];
            break;
          case 'month':
          default:
            groupKey = meeting.startTime.toISOString().slice(0, 7); // YYYY-MM
            break;
        }
        
        if (!groupedMeetings[groupKey]) {
          groupedMeetings[groupKey] = [];
        }
        groupedMeetings[groupKey].push(meeting);
      }

      // Calculate summary for each group
      const summary = Object.entries(groupedMeetings).map(([period, periodMeetings]) => {
        const completed = periodMeetings.filter(m => m.status === 'COMPLETED').length;
        const totalDuration = periodMeetings.reduce((sum, m) => sum + m.duration, 0);
        const avgDuration = periodMeetings.length > 0 ? totalDuration / periodMeetings.length : 0;
        
        // Calculate attendee stats
        let totalAttendees = 0;
        for (const meeting of periodMeetings) {
          totalAttendees += meeting.meetingAttendances.length;
        }
        const avgAttendees = periodMeetings.length > 0 ? totalAttendees / periodMeetings.length : 0;

        return {
          period,
          meetingCount: periodMeetings.length,
          completedCount: completed,
          completionRate: periodMeetings.length > 0 ? (completed / periodMeetings.length) * 100 : 0,
          totalDuration,
          averageDuration: avgDuration,
          averageAttendees: avgAttendees,
          meetings: periodMeetings.map(m => ({
            id: m.id,
            topic: m.topic,
            startTime: m.startTime,
            duration: m.duration,
            status: m.status,
            attendeeCount: m.meetingAttendances.length
          }))
        };
      }).sort((a, b) => a.period.localeCompare(b.period));

      return summary;
    } catch (error) {
      console.error('Error generating meeting summary:', error);
      throw error;
    }
  }
}