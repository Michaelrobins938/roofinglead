'use client';

import { useState, useEffect } from 'react';
import { Clock, User, Phone, MessageSquare, Calendar, TrendingUp, Zap, Target, Coffee } from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Progress } from '@/components/ui/progress';

interface TimeArbitrageStats {
  timeSavedToday: number; // in minutes
  timeSavedThisWeek: number; // in minutes
  timeSavedThisMonth: number; // in minutes
  percentageOfTimeReclaimed: number;
}

interface TimeActivity {
  id: string;
  name: string;
  timeSaved: number; // in minutes
  category: 'calls' | 'emails' | 'meetings' | 'data-entry' | 'followup';
}

interface HumanConnection {
  id: string;
  name: string;
  type: 'call' | 'meeting' | 'gift' | 'follow-up';
  timestamp: string;
  timeInvested: number; // in minutes
}

export const TimeArbitragePanel = () => {
  const [stats, setStats] = useState<TimeArbitrageStats>({
    timeSavedToday: 0,
    timeSavedThisWeek: 0,
    timeSavedThisMonth: 0,
    percentageOfTimeReclaimed: 0
  });
  
  const [activities, setActivities] = useState<TimeActivity[]>([]);
  const [connections, setConnections] = useState<HumanConnection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching time arbitrage stats
    const fetchData = async () => {
      setLoading(true);
      
      // Simulate API call
      setTimeout(() => {
        setStats({
          timeSavedToday: 78,
          timeSavedThisWeek: 420,
          timeSavedThisMonth: 1850,
          percentageOfTimeReclaimed: 34
        });
        
        setActivities([
          {
            id: '1',
            name: 'AI Call Automation',
            timeSaved: 1200,
            category: 'calls'
          },
          {
            id: '2',
            name: 'Email Follow-ups',
            timeSaved: 750,
            category: 'emails'
          },
          {
            id: '3',
            name: 'Meeting Scheduling',
            timeSaved: 320,
            category: 'meetings'
          },
          {
            id: '4',
            name: 'Data Entry',
            timeSaved: 450,
            category: 'data-entry'
          },
          {
            id: '5',
            name: 'Lead Follow-up',
            timeSaved: 890,
            category: 'followup'
          }
        ]);
        
        setConnections([
          {
            id: '1',
            name: 'Sarah Johnson',
            type: 'call',
            timestamp: '2023-05-15T10:30:00Z',
            timeInvested: 25
          },
          {
            id: '2',
            name: 'Michael Chen',
            type: 'gift',
            timestamp: '2023-05-14T14:15:00Z',
            timeInvested: 15
          },
          {
            id: '3',
            name: 'Acme Corp',
            type: 'follow-up',
            timestamp: '2023-05-14T09:00:00Z',
            timeInvested: 10
          },
          {
            id: '4',
            name: 'Global Industries',
            type: 'meeting',
            timestamp: '2023-05-13T16:45:00Z',
            timeInvested: 45
          }
        ]);
        
        setLoading(false);
      }, 800);
    };

    fetchData();
  }, []);

  const formatTime = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-r from-amber-500 to-orange-600 rounded-lg">
            <Clock className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold heading-luxury">Time Arbitrage Engine</h3>
            <p className="text-sm text-muted-foreground font-elegant">
              Offload the rote; reinvest those minutes into depth
            </p>
          </div>
        </div>
        <EnhancedButton className="btn-luxury">
          <Coffee className="h-4 w-4 mr-2" />
          Buy Back Time
        </EnhancedButton>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full mb-2 bg-amber-500/10">
              <Clock className="h-5 w-5 text-amber-400" />
            </div>
            <p className="text-sm text-muted-foreground">Today's Time Saved</p>
            <p className="text-xl font-bold heading-luxury">{formatTime(stats.timeSavedToday)}</p>
          </div>
        </EnhancedCard>

        <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full mb-2 bg-blue-500/10">
              <TrendingUp className="h-5 w-5 text-blue-400" />
            </div>
            <p className="text-sm text-muted-foreground">This Week</p>
            <p className="text-xl font-bold heading-luxury">{formatTime(stats.timeSavedThisWeek)}</p>
          </div>
        </EnhancedCard>

        <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full mb-2 bg-purple-500/10">
              <Target className="h-5 w-5 text-purple-400" />
            </div>
            <p className="text-sm text-muted-foreground">This Month</p>
            <p className="text-xl font-bold heading-luxury">{formatTime(stats.timeSavedThisMonth)}</p>
          </div>
        </EnhancedCard>

        <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full mb-2 bg-green-500/10">
              <Zap className="h-5 w-5 text-green-400" />
            </div>
            <p className="text-sm text-muted-foreground">Time Reclaimed</p>
            <p className="text-xl font-bold heading-luxury">{stats.percentageOfTimeReclaimed}%</p>
          </div>
        </EnhancedCard>
      </div>

      {/* Time Saved by Activity */}
      <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
        <EnhancedCardHeader>
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-orange-500" />
            <EnhancedCardTitle>Time Saved by Activity</EnhancedCardTitle>
          </div>
          <p className="text-sm text-muted-foreground font-elegant">
              Where AI is offloading your workload
          </p>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="space-y-2">
                <div className="flex justify-between">
                  <div className="flex items-center gap-2">
                    {activity.category === 'calls' && <Phone className="h-4 w-4 text-blue-400" />}
                    {activity.category === 'emails' && <MessageSquare className="h-4 w-4 text-green-400" />}
                    {activity.category === 'meetings' && <Calendar className="h-4 w-4 text-purple-400" />}
                    {activity.category === 'data-entry' && <Target className="h-4 w-4 text-amber-400" />}
                    {activity.category === 'followup' && <User className="h-4 w-4 text-red-400" />}
                    <span className="font-medium text-foreground">{activity.name}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{formatTime(activity.timeSaved)}</span>
                </div>
                <Progress 
                  value={(activity.timeSaved / 2000) * 100} 
                  max={100} 
                  className="w-full bg-[rgb(30,35,40)]" 
                />
              </div>
            ))}
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      {/* Human Connections Made */}
      <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
        <EnhancedCardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-green-500" />
              <EnhancedCardTitle>Human Connections Made</EnhancedCardTitle>
            </div>
            <EnhancedButton className="btn-elegant text-sm">
              Add Connection
            </EnhancedButton>
          </div>
          <p className="text-sm text-muted-foreground font-elegant">
            Time invested in depth after AI handled width
          </p>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="space-y-3">
            {connections.map((connection) => (
              <div key={connection.id} className="flex items-center justify-between p-3 border border-[rgb(30,35,40)] rounded-lg bg-[rgb(23,26,30)] hover:bg-[rgb(30,35,40)] transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${
                    connection.type === 'call' ? 'bg-blue-500/20' : 
                    connection.type === 'meeting' ? 'bg-purple-500/20' : 
                    connection.type === 'gift' ? 'bg-rose-500/20' : 'bg-emerald-500/20'
                  }`}>
                    {connection.type === 'call' && <Phone className="h-4 w-4 text-blue-400" />}
                    {connection.type === 'meeting' && <Calendar className="h-4 w-4 text-purple-400" />}
                    {connection.type === 'gift' && <Coffee className="h-4 w-4 text-rose-400" />}
                    {connection.type === 'follow-up' && <MessageSquare className="h-4 w-4 text-emerald-400" />}
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">{connection.name}</h4>
                    <p className="text-sm text-muted-foreground capitalize">
                      {connection.type} • {formatTime(connection.timeInvested)} invested
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">Today</p>
                  <p className="text-xs text-muted-foreground">Depth building</p>
                </div>
              </div>
            ))}
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      {/* Time Arbitrage Value Proposition */}
      <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <Coffee className="h-5 w-5 text-gold" />
            Time Arbitrage Strategy
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <p className="font-elegant text-muted-foreground">
            "Use AI to buy back time for humanity." Offload routine tasks to AI, then reinvest 
            those reclaimed minutes into meaningful human connections—calls, notes, gifts, and 
            personalized follow-ups that create lasting relationships and memorable experiences.
          </p>
        </EnhancedCardContent>
      </EnhancedCard>
    </div>
  );
};