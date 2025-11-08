'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Phone, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Calendar, 
  MessageSquare, 
  Target, 
  RefreshCw, 
  BarChart3, 
  Activity,
  Zap,
  Clock,
  ArrowDown,
  ArrowUp
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface KPIData {
  totalCalls: number;
  totalConnects: number;
  totalDemos: number;
  totalRevenue: number;
  todayCalls: number;
  todayConnects: number;
  conversionRate: number;
  avgDealValue: number;
}

interface KPICardProps {
  title: string;
  value: string | number;
  change: number;
  description: string;
  icon: React.ReactNode;
  onClick: () => void;
  isLoading?: boolean;
}

const KPICard = ({ title, value, change, description, icon, onClick, isLoading }: KPICardProps) => {
  const isPositive = change >= 0;
  
  return (
    <Card 
      className="cursor-pointer hover:ring-2 hover:ring-gold transition-all duration-200 transform hover:-translate-y-1"
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-text-muted">
          {title}
        </CardTitle>
        <div className="p-2 rounded-full bg-surface-2">
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-text">
          {isLoading ? (
            <div className="h-8 w-24 bg-muted rounded animate-pulse"></div>
          ) : (
            value
          )}
        </div>
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-text-muted">{description}</p>
          <div className="flex items-center text-xs">
            {isPositive ? (
              <ArrowUp className="h-3 w-3 text-success mr-1" />
            ) : (
              <ArrowDown className="h-3 w-3 text-danger mr-1" />
            )}
            <span className={isPositive ? 'text-success' : 'text-danger'}>
              {Math.abs(change)}%
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const KPIDashboard = () => {
  const [kpiData, setKpiData] = useState<KPIData>({
    totalCalls: 0,
    totalConnects: 0,
    totalDemos: 0,
    totalRevenue: 0,
    todayCalls: 0,
    todayConnects: 0,
    conversionRate: 0,
    avgDealValue: 0
  });
  
  const [loading, setLoading] = useState(true);
  const [activeDrilldown, setActiveDrilldown] = useState<string | null>(null);

  // Mock data initialization
  useEffect(() => {
    const loadData = async () => {
      // Simulate API call
      setTimeout(() => {
        setKpiData({
          totalCalls: 1247,
          totalConnects: 324,
          totalDemos: 89,
          totalRevenue: 42750,
          todayCalls: 42,
          todayConnects: 12,
          conversionRate: 26.0,
          avgDealValue: 1750
        });
        setLoading(false);
      }, 800);
    };

    loadData();
  }, []);

  const handleKpiClick = (kpiType: string) => {
    setActiveDrilldown(kpiType);
    // In a real implementation, this would open a detailed view for the specific KPI
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  // Calculate percentage changes based on previous values (mocked)
  const mockChanges = {
    totalCallsChange: 12,
    totalConnectsChange: 8,
    totalDemosChange: 15,
    totalRevenueChange: 18,
    conversionRateChange: 3.2,
    todayCallsChange: 5
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <KPICard
          title="Total Calls"
          value={formatNumber(kpiData.totalCalls)}
          change={mockChanges.totalCallsChange}
          description={`+${formatNumber(kpiData.todayCalls)} today`}
          icon={<Phone className="h-5 w-5 text-gold" />}
          onClick={() => handleKpiClick('calls')}
          isLoading={loading}
        />
        
        <KPICard
          title="Connects"
          value={formatNumber(kpiData.totalConnects)}
          change={mockChanges.totalConnectsChange}
          description={`${(kpiData.conversionRate).toFixed(1)}% connect rate`}
          icon={<Users className="h-5 w-5 text-gold" />}
          onClick={() => handleKpiClick('connects')}
          isLoading={loading}
        />
        
        <KPICard
          title="Demos Booked"
          value={formatNumber(kpiData.totalDemos)}
          change={mockChanges.totalDemosChange}
          description="Active demos scheduled"
          icon={<Calendar className="h-5 w-5 text-gold" />}
          onClick={() => handleKpiClick('demos')}
          isLoading={loading}
        />
        
        <KPICard
          title="Revenue"
          value={formatCurrency(kpiData.totalRevenue)}
          change={mockChanges.totalRevenueChange}
          description={`Avg: ${formatCurrency(kpiData.avgDealValue)}`}
          icon={<DollarSign className="h-5 w-5 text-gold" />}
          onClick={() => handleKpiClick('revenue')}
          isLoading={loading}
        />
      </div>

      {/* Drill-down Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text flex items-center gap-2">
            <Target className="h-5 w-5" />
            Detailed Analytics
          </h2>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setActiveDrilldown(null)}
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            View All Metrics
          </Button>
        </div>
        
        {activeDrilldown ? (
          <Card>
            <CardHeader>
              <CardTitle className="capitalize flex items-center gap-2">
                {activeDrilldown === 'calls' && <Phone className="h-5 w-5" />}
                {activeDrilldown === 'connects' && <Users className="h-5 w-5" />}
                {activeDrilldown === 'demos' && <Calendar className="h-5 w-5" />}
                {activeDrilldown === 'revenue' && <DollarSign className="h-5 w-5" />}
                {activeDrilldown.charAt(0).toUpperCase() + activeDrilldown.slice(1)} Performance
              </CardTitle>
              <p className="text-sm text-text-muted">
                Detailed breakdown for {activeDrilldown} metrics
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2 flex items-center gap-2">
                      <Activity className="h-4 w-4" />
                      Activity Trend
                    </h3>
                    <div className="h-40 flex items-center justify-center bg-surface-2 rounded">
                      <p className="text-text-muted">Trend visualization would appear here</p>
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2 flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      Performance Metrics
                    </h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-text-muted">Current Period</span>
                        <span className="font-medium">
                          {activeDrilldown === 'calls' && formatNumber(kpiData.totalCalls)}
                          {activeDrilldown === 'connects' && formatNumber(kpiData.totalConnects)}
                          {activeDrilldown === 'demos' && formatNumber(kpiData.totalDemos)}
                          {activeDrilldown === 'revenue' && formatCurrency(kpiData.totalRevenue)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-muted">Previous Period</span>
                        <span className="font-medium">
                          {activeDrilldown === 'calls' && formatNumber(kpiData.totalCalls * 0.88)}
                          {activeDrilldown === 'connects' && formatNumber(kpiData.totalConnects * 0.92)}
                          {activeDrilldown === 'demos' && formatNumber(kpiData.totalDemos * 0.85)}
                          {activeDrilldown === 'revenue' && formatCurrency(kpiData.totalRevenue * 0.82)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-muted">Growth</span>
                        <span className={`font-medium ${mockChanges[`${activeDrilldown}Change`] >= 0 ? 'text-success' : 'text-danger'}`}>
                          {mockChanges[`${activeDrilldown as keyof typeof mockChanges}Change` as keyof typeof mockChanges]}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <h3 className="font-medium mb-3 flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    AI Insights
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-3 bg-surface-2 rounded">
                      <h4 className="font-medium mb-1">Recommendation</h4>
                      <p className="text-sm text-text-muted">
                        {activeDrilldown === 'calls' && 'Increase calling volume by 15% during peak conversion hours'}
                        {activeDrilldown === 'connects' && 'Focus on leads with decision maker role for better conversion'}
                        {activeDrilldown === 'demos' && 'Extend demo duration by 5 minutes for higher conversion'}
                        {activeDrilldown === 'revenue' && 'Upsell advanced features to high-value leads'}
                      </p>
                    </div>
                    <div className="p-3 bg-surface-2 rounded">
                      <h4 className="font-medium mb-1">Anomaly Detected</h4>
                      <p className="text-sm text-text-muted">
                        {activeDrilldown === 'calls' && 'Unusually low response rate on Wednesdays'}
                        {activeDrilldown === 'connects' && 'Higher connection rate during 10-11 AM slot'}
                        {activeDrilldown === 'demos' && '70% of demos converted on 3rd touchpoint'}
                        {activeDrilldown === 'revenue' && 'Top 10% of leads generate 60% of revenue'}
                      </p>
                    </div>
                    <div className="p-3 bg-surface-2 rounded">
                      <h4 className="font-medium mb-1">Prediction</h4>
                      <p className="text-sm text-text-muted">
                        {activeDrilldown === 'calls' && 'Projected 15% increase with current trend'}
                        {activeDrilldown === 'connects' && 'Expected 8% improvement with new script'}
                        {activeDrilldown === 'demos' && 'Forecast 22% growth next quarter'}
                        {activeDrilldown === 'revenue' && 'Anticipated $45K in next 30 days'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Overall Performance
              </CardTitle>
              <p className="text-sm text-text-muted">
                Select a KPI card above to see detailed analytics
              </p>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center">
                <div className="text-center">
                  <Activity className="h-12 w-12 mx-auto mb-4 text-text-muted opacity-50" />
                  <p className="text-text-muted">Click on any KPI card to drill down</p>
                  <p className="text-sm text-text-muted mt-1">into detailed analytics and insights</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export { KPIDashboard };