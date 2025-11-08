'use client';

import { useState, useEffect } from 'react';
import { Network, Users, MessageCircle, Heart, Trophy, Target, TrendingUp, Globe, Zap } from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Progress } from '@/components/ui/progress';

interface BrandMoatStats {
  communitySize: number;
  trustScore: number;
  narrativeReach: number;
  distributionChannels: number;
}

interface DistributionChannel {
  id: string;
  name: string;
  reach: number;
  growth: number;
  active: boolean;
}

interface CommunityMetric {
  id: string;
  name: string;
  value: number;
  trend: 'up' | 'down';
}

export const BrandMoatPanel = () => {
  const [stats, setStats] = useState<BrandMoatStats>({
    communitySize: 0,
    trustScore: 0,
    narrativeReach: 0,
    distributionChannels: 0
  });
  
  const [channels, setChannels] = useState<DistributionChannel[]>([]);
  const [communityMetrics, setCommunityMetrics] = useState<CommunityMetric[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching brand moat stats
    const fetchData = async () => {
      setLoading(true);
      
      // Simulate API call
      setTimeout(() => {
        setStats({
          communitySize: 12400,
          trustScore: 94.2,
          narrativeReach: 870000,
          distributionChannels: 12
        });
        
        setChannels([
          {
            id: '1',
            name: 'Email Newsletter',
            reach: 85000,
            growth: 12.5,
            active: true
          },
          {
            id: '2',
            name: 'Social Media',
            reach: 320000,
            growth: 8.3,
            active: true
          },
          {
            id: '3',
            name: 'Webinars',
            reach: 15000,
            growth: 22.1,
            active: true
          },
          {
            id: '4',
            name: 'Partnerships',
            reach: 450000,
            growth: 15.7,
            active: true
          }
        ]);
        
        setCommunityMetrics([
          {
            id: '1',
            name: 'Engagement Rate',
            value: 8.4,
            trend: 'up'
          },
          {
            id: '2',
            name: 'Net Promoter Score',
            value: 72,
            trend: 'up'
          },
          {
            id: '3',
            name: 'Community Retention',
            value: 92.3,
            trend: 'up'
          },
          {
            id: '4',
            name: 'Brand Recognition',
            value: 78.9,
            trend: 'up'
          }
        ]);
        
        setLoading(false);
      }, 800);
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-lg">
            <Trophy className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold heading-luxury">Brand Moat Builder</h3>
            <p className="text-sm text-muted-foreground font-elegant">
              Distribution, community, narrative, and trust outrun features
            </p>
          </div>
        </div>
        <EnhancedButton className="btn-luxury">
          <Zap className="h-4 w-4 mr-2" />
          Strengthen Moat
        </EnhancedButton>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full mb-2 bg-purple-500/10">
              <Users className="h-5 w-5 text-purple-400" />
            </div>
            <p className="text-sm text-muted-foreground">Community Size</p>
            <p className="text-xl font-bold heading-luxury">{(stats.communitySize / 1000).toFixed(1)}k</p>
          </div>
        </EnhancedCard>

        <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full mb-2 bg-blue-500/10">
              <Heart className="h-5 w-5 text-blue-400" />
            </div>
            <p className="text-sm text-muted-foreground">Trust Score</p>
            <p className="text-xl font-bold heading-luxury">{stats.trustScore}%</p>
          </div>
        </EnhancedCard>

        <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full mb-2 bg-green-500/10">
              <Globe className="h-5 w-5 text-green-400" />
            </div>
            <p className="text-sm text-muted-foreground">Narrative Reach</p>
            <p className="text-xl font-bold heading-luxury">{(stats.narrativeReach / 1000).toFixed(0)}k</p>
          </div>
        </EnhancedCard>

        <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full mb-2 bg-yellow-500/10">
              <Network className="h-5 w-5 text-yellow-400" />
            </div>
            <p className="text-sm text-muted-foreground">Distribution</p>
            <p className="text-xl font-bold heading-luxury">{stats.distributionChannels}</p>
          </div>
        </EnhancedCard>
      </div>

      {/* Distribution Channels */}
      <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
        <EnhancedCardHeader>
          <div className="flex items-center gap-2">
            <Network className="h-5 w-5 text-indigo-500" />
            <EnhancedCardTitle>Distribution Channels</EnhancedCardTitle>
          </div>
          <p className="text-sm text-muted-foreground font-elegant">
            Expand your reach across multiple touchpoints
          </p>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="space-y-4">
            {channels.map((channel) => (
              <div key={channel.id} className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium text-foreground">{channel.name}</span>
                  <span className="text-sm text-muted-foreground">{channel.reach.toLocaleString()}</span>
                </div>
                <Progress value={channel.reach / 5000} max={100} className="w-full bg-[rgb(30,35,40)]" />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Growth: {channel.growth}%</span>
                  <span className={`font-medium ${channel.growth > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {channel.growth > 0 ? '↑' : '↓'} {Math.abs(channel.growth)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      {/* Community Metrics */}
      <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
        <EnhancedCardHeader>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-purple-500" />
            <EnhancedCardTitle>Community Engagement</EnhancedCardTitle>
          </div>
          <p className="text-sm text-muted-foreground font-elegant">
            Measures for your loyal following
          </p>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {communityMetrics.map((metric) => (
              <div key={metric.id} className="border border-[rgb(30,35,40)] rounded-lg p-4 text-center bg-[rgb(23,26,30)]">
                <div className="flex justify-center mb-2">
                  {metric.trend === 'up' ? (
                    <TrendingUp className="h-5 w-5 text-green-400" />
                  ) : (
                    <TrendingUp className="h-5 w-5 text-red-400 rotate-180" />
                  )}
                </div>
                <h4 className="text-sm font-medium text-foreground">{metric.name}</h4>
                <p className="text-lg font-bold mt-1">{metric.value}{metric.name.includes('Rate') || metric.name.includes('Score') ? '%' : ''}</p>
                <p className={`text-xs mt-1 ${metric.trend === 'up' ? 'text-green-400' : 'text-red-400'}`}>
                  {metric.trend === 'up' ? '↗ Increasing' : '↘ Decreasing'}
                </p>
              </div>
            ))}
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      {/* Brand Moat Value Proposition */}
      <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-gold" />
            Moat Building Strategy
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <p className="font-elegant text-muted-foreground">
            "As software commoditizes, brand becomes the moat." Focus on building deep relationships 
            through authentic community engagement, compelling narrative, trusted distribution channels, 
            and genuine value creation rather than just features.
          </p>
        </EnhancedCardContent>
      </EnhancedCard>
    </div>
  );
};