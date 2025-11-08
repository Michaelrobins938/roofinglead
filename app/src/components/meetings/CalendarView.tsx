// src/components/meetings/CalendarView.tsx

'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addDays } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';

interface Meeting {
  id: string;
  topic: string;
  startTime: string;
  status: 'SCHEDULED' | 'STARTED' | 'COMPLETED' | 'CANCELLED' | 'MISSED' | 'RESCHEDULED';
  provider: 'ZOOM' | 'GOOGLE_MEET';
}

interface CalendarViewProps {
  meetings: Meeting[];
  onDateSelect?: (date: Date) => void;
  onAddMeeting?: () => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ meetings, onDateSelect, onAddMeeting }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const goToPreviousMonth = () => {
    setCurrentDate(prev => subMonths(prev, 1));
  };
  
  const goToNextMonth = () => {
    setCurrentDate(prev => addMonths(prev, 1));
  };
  
  const goToToday = () => {
    setCurrentDate(new Date());
  };
  
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  // Add leading days from previous month
  const startDayOfWeek = monthStart.getDay();
  const leadingDays = Array.from({ length: startDayOfWeek }, (_, i) => 
    addDays(monthStart, -startDayOfWeek + i)
  );
  
  // Add trailing days from next month
  const remaining = 42 - (leadingDays.length + daysInMonth.length); // 6 weeks
  const trailingDays = Array.from({ length: remaining }, (_, i) => 
    addDays(endOfMonth(currentDate), i + 1)
  );
  
  const allDays = [...leadingDays, ...daysInMonth, ...trailingDays];
  
  // Group meetings by date
  const meetingsByDate: Record<string, Meeting[]> = {};
  meetings.forEach(meeting => {
    const date = format(new Date(meeting.startTime), 'yyyy-MM-dd');
    if (!meetingsByDate[date]) {
      meetingsByDate[date] = [];
    }
    meetingsByDate[date].push(meeting);
  });
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SCHEDULED': return 'bg-blue-500';
      case 'STARTED': return 'bg-green-500';
      case 'COMPLETED': return 'bg-purple-500';
      case 'CANCELLED': return 'bg-gray-500';
      case 'MISSED': return 'bg-red-500';
      case 'RESCHEDULED': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };
  
  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div className="flex items-center gap-4">
          <CardTitle className="text-lg">
            {format(currentDate, 'MMMM yyyy')}
          </CardTitle>
          <Button variant="outline" size="sm" onClick={goToToday}>
            Today
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={goToPreviousMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={goToNextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          {onAddMeeting && (
            <Button size="sm" onClick={onAddMeeting}>
              <Plus className="h-4 w-4 mr-1" />
              Add
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
              {day}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 gap-1">
          {allDays.map((day, index) => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const dayMeetings = meetingsByDate[dateStr] || [];
            const isCurrentMonth = isSameMonth(day, currentDate);
            const isToday = isSameDay(day, new Date());
            
            return (
              <div 
                key={index}
                className={`min-h-24 p-1 border rounded ${
                  isCurrentMonth ? 'bg-background' : 'bg-muted/30 text-muted-foreground'
                } ${isToday ? 'border-blue-500' : 'border-transparent'}`}
                onClick={() => onDateSelect?.(day)}
              >
                <div className={`text-right text-sm ${
                  isToday ? 'bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center ml-auto' : ''
                }`}>
                  {format(day, 'd')}
                </div>
                
                <div className="mt-1 space-y-1 max-h-20 overflow-y-auto">
                  {dayMeetings.slice(0, 3).map((meeting, idx) => (
                    <div 
                      key={idx} 
                      className="text-xs p-1 rounded truncate bg-muted flex items-center gap-1"
                    >
                      <div className={`w-2 h-2 rounded-full ${getStatusColor(meeting.status)}`}></div>
                      <span className="truncate">{meeting.topic}</span>
                    </div>
                  ))}
                  {dayMeetings.length > 3 && (
                    <div className="text-xs text-muted-foreground">
                      +{dayMeetings.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};