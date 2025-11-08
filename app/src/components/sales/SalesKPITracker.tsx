"use client";

import { useState, useEffect } from 'react';
import { 
  Phone, 
  Calendar, 
  CheckCircle, 
  XCircle, 
  DollarSign, 
  TrendingUp,
  Clock,
  Target,
  BarChart3,
  RefreshCw
} from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';

interface KPIData {
  speedToAnswer: number; // seconds
  bookedAppointments: number; // per day
  answeredVsMissed: number; // ratio
  showRate: number; // percentage
  dbReactivationBookings: number; // 7-day
  costPerBooking: number; // dollars
}

interface KPITargets {
  speedToAnswer: number;
  bookedAppointments: number;
  answeredVsMissed: number;
  showRate: number;
  dbReactivationBookings: number;
  costPerBooking: number;
}

const defaultTargets: KPITargets = {
  speedToAnswer: 1, // 1 second
  bookedAppointments: 5, // 5 per day
  answeredVsMissed: 0.8, // 80% answered
  showRate: 0.7, // 70% show rate
  dbReactivationBookings: 3, // 3 per week
  costPerBooking: 50 // $50 per booking
};

export function SalesKPITracker() {
  const [kpiData, setKpiData] = useState<KPIData>({
    speedToAnswer: 0.8,
    bookedAppointments: 4.2,
    answeredVsMissed: 0.75,
    showRate: 0.68,
    dbReactivationBookings: 2.8,
    costPerBooking: 45
  });

  const [targets, setTargets] = useState<KPITargets>(defaultTargets);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchKPIData = async () => {
    setLoading(true);
    try {
      // Simulate API call - replace with actual API endpoints
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data - replace with real API data
      setKpiData({
        speedToAnswer: Math.random() * 0.5 + 0.5, // 0.5-1.0 seconds
        bookedAppointments: Math.random() * 3 + 3, // 3-6 per day
        answeredVsMissed: Math.random() * 0.3 + 0.6, // 60-90%
        showRate: Math.random() * 0.2 + 0.6, // 60-80%
        dbReactivationBookings: Math.random() * 2 + 2, // 2-4 per week
        costPerBooking: Math.random() * 20 + 30 // $30-50
      });
      
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching KPI data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKPIData();
  }, []);

  const getPerformanceColor = (current: number, target: number, higherIsBetter: boolean = true) => {
    const ratio = higherIsBetter ? current / target : target / current;
    if (ratio >= 1) return 'text-green-600';
    if (ratio >= 0.8) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getPerformanceIcon = (current: number, target: number, higherIsBetter: boolean = true) => {
    const ratio = higherIsBetter ? current / target : target / current;
    if (ratio >= 1) return <CheckCircle className="h-4 w-4 text-green-600" />;
    if (ratio >= 0.8) return <Clock className="h-4 w-4 text-yellow-600" />;
    return <XCircle className="h-4 w-4 text-red-600" />;
  };

  const kpiItems = [
    {
      id: 'speed-to-answer',
      title: 'Speed to Answer (AI)',
      current: kpiData.speedToAnswer,
      target: targets.speedToAnswer,
      unit: 'seconds',
      higherIsBetter: false,
      icon: <Clock className="h-5 w-5" />,
      description: 'Average time for AI to answer calls'
    },
    {
      id: 'booked-appointments',
      title: 'Booked Appointments/Day',
      current: kpiData.bookedAppointments,
      target: targets.bookedAppointments,
      unit: 'per day',
      higherIsBetter: true,
      icon: <Calendar className="h-5 w-5" />,
      description: 'Daily appointment bookings'
    },
    {
      id: 'answered-vs-missed',
      title: 'Answered vs Missed Calls',
      current: kpiData.answeredVsMissed,
      target: targets.answeredVsMissed,
      unit: 'ratio',
      higherIsBetter: true,
      icon: <Phone className="h-5 w-5" />,
      description: 'Percentage of calls answered'
    },
    {
      id: 'show-rate',
      title: 'Show Rate',
      current: kpiData.showRate,
      target: targets.showRate,
      unit: '%',
      higherIsBetter: true,
      icon: <CheckCircle className="h-5 w-5" />,
      description: 'Percentage of appointments that show up'
    },
    {
      id: 'db-reactivation',
      title: '7-Day DB Reactivation',
      current: kpiData.dbReactivationBookings,
      target: targets.dbReactivationBookings,
      unit: 'bookings',
      higherIsBetter: true,
      icon: <Target className="h-5 w-5" />,
      description: 'Bookings from database reactivation'
    },
    {
      id: 'cost-per-booking',
      title: 'Cost per Booking',
      current: kpiData.costPerBooking,
      target: targets.costPerBooking,
      unit: '$',
      higherIsBetter: false,
      icon: <DollarSign className="h-5 w-5" />,
      description: 'Total cost divided by bookings'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold heading-luxury flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-gold" />
            Sales KPIs
          </h3>
          <p className="text-sm text-muted-foreground">
            Key performance indicators for your sales funnel
            {lastUpdated && (
              <span className="ml-2">
                • Updated {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </p>
        </div>
        <EnhancedButton
          onClick={fetchKPIData}
          disabled={loading}
          size="sm"
          variant="outline"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </EnhancedButton>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {kpiItems.map((kpi) => (
          <EnhancedCard key={kpi.id} className="hover:shadow-lg transition-shadow">
            <EnhancedCardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  {kpi.icon}
                  <h4 className="font-semibold text-foreground">{kpi.title}</h4>
                </div>
                {getPerformanceIcon(kpi.current, kpi.target, kpi.higherIsBetter)}
              </div>
              
              <div className="space-y-3">
                <div className="flex items-baseline gap-2">
                  <span className={`text-2xl font-bold ${getPerformanceColor(kpi.current, kpi.target, kpi.higherIsBetter)}`}>
                    {kpi.unit === '%' ? `${(kpi.current * 100).toFixed(1)}%` : 
                     kpi.unit === 'ratio' ? `${(kpi.current * 100).toFixed(0)}%` :
                     kpi.unit === '$' ? `$${kpi.current.toFixed(0)}` :
                     kpi.current.toFixed(1)}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    / {kpi.unit === '%' ? `${(kpi.target * 100).toFixed(0)}%` : 
                        kpi.unit === 'ratio' ? `${(kpi.target * 100).toFixed(0)}%` :
                        kpi.unit === '$' ? `$${kpi.target.toFixed(0)}` :
                        kpi.target.toFixed(0)} {kpi.unit}
                  </span>
                </div>
                
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500 ${
                      getPerformanceColor(kpi.current, kpi.target, kpi.higherIsBetter).replace('text-', 'bg-')
                    }`}
                    style={{ 
                      width: `${Math.min(100, (kpi.higherIsBetter ? kpi.current / kpi.target : kpi.target / kpi.current) * 100)}%` 
                    }}
                  />
                </div>
                
                <p className="text-xs text-muted-foreground">{kpi.description}</p>
              </div>
            </EnhancedCardContent>
          </EnhancedCard>
        ))}
      </div>

      {/* Performance Summary */}
      <EnhancedCard>
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-gold" />
            Performance Summary
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 mb-1">
                {kpiItems.filter(kpi => {
                  const ratio = kpi.higherIsBetter ? kpi.current / kpi.target : kpi.target / kpi.current;
                  return ratio >= 1;
                }).length}
              </div>
              <div className="text-sm text-muted-foreground">KPIs Meeting Target</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600 mb-1">
                {kpiItems.filter(kpi => {
                  const ratio = kpi.higherIsBetter ? kpi.current / kpi.target : kpi.target / kpi.current;
                  return ratio >= 0.8 && ratio < 1;
                }).length}
              </div>
              <div className="text-sm text-muted-foreground">KPIs Close to Target</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600 mb-1">
                {kpiItems.filter(kpi => {
                  const ratio = kpi.higherIsBetter ? kpi.current / kpi.target : kpi.target / kpi.current;
                  return ratio < 0.8;
                }).length}
              </div>
              <div className="text-sm text-muted-foreground">KPIs Need Attention</div>
            </div>
          </div>
        </EnhancedCardContent>
      </EnhancedCard>
    </div>
  );
}

