'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Calendar, 
  MessageCircle, 
  Mail, 
  Phone, 
  TrendingUp,
  Users,
  DollarSign,
  Activity
} from 'lucide-react';
import { toast } from 'sonner';

interface Lead {
  id: string;
  company: string;
  website?: string;
  city?: string;
  status: string;
  score: number | null;
  priorityTier?: string;
  createdAt: string;
}

interface AgentStatus {
  status: string;
  stats: {
    leadsProcessed: number;
    totalLeads: number;
    repliesReceived: number;
    demosScheduled: number;
  };
}

const AIAgentWidget = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [agentStatus, setAgentStatus] = useState<AgentStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Fetch leads and agent status when component mounts
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Fetch leads
      const leadsResponse = await fetch('/api/ai-revenue-engine/leads?status=ACTIVE');
      if (leadsResponse.ok) {
        const leadsData = await leadsResponse.json();
        setLeads(leadsData.leads || []);
      }
      
      // Fetch agent status
      const statusResponse = await fetch('/api/ai-revenue-engine/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'get-status' })
      });
      if (statusResponse.ok) {
        const statusData = await statusResponse.json();
        setAgentStatus(statusData);
        setIsRunning(statusData.status === 'ACTIVE');
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const refreshData = async () => {
    try {
      setIsRefreshing(true);
      await loadDashboardData();
      toast.success('Dashboard data refreshed');
    } catch (error) {
      console.error('Error refreshing data:', error);
      toast.error('Failed to refresh data');
    } finally {
      setIsRefreshing(false);
    }
  };

  const startAgent = async () => {
    try {
      const response = await fetch('/api/ai-revenue-engine/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'run-agent' })
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        const message = errorBody?.error || 'Failed to start AI Revenue Agent';
        toast.error(message);
        return;
      }

      toast.success('AI Revenue Agent started');
      setIsRunning(true);
      // Refresh data after starting
      setTimeout(() => loadDashboardData(), 1000);
    } catch (error) {
      console.error('Error starting agent:', error);
      toast.error('Failed to start AI Revenue Agent');
    }
  };

  const pauseAgent = async () => {
    try {
      const response = await fetch('/api/ai-revenue-engine/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'pause-agent' })
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        const message = errorBody?.error || 'Failed to pause AI Revenue Agent';
        toast.error(message);
        return;
      }

      toast.success('AI Revenue Agent paused');
      setIsRunning(false);
      loadDashboardData();
    } catch (error) {
      console.error('Error pausing agent:', error);
      toast.error('Failed to pause AI Revenue Agent');
    }
  };

  const runSingleLead = async (leadId: string) => {
    try {
      const response = await fetch('/api/ai-revenue-engine/outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          leadId, 
          channels: ['email', 'sms'] 
        })
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        const message = errorBody?.error || 'Failed to initiate outreach for lead';
        toast.error(message);
        return;
      }

      toast.success('Outreach initiated for lead');
      // Refresh data after action
      setTimeout(() => loadDashboardData(), 1000);
    } catch (error) {
      console.error('Error initiating outreach:', error);
      toast.error('Failed to initiate outreach for lead');
    }
  };

  // Calculate progress for leads processed
  const progressPercentage = agentStatus?.stats.totalLeads 
    ? (agentStatus.stats.leadsProcessed / agentStatus.stats.totalLeads) * 100
    : 0;

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">AI Revenue Engine</CardTitle>
            <CardDescription>
              Auto-contact leads and book demos
            </CardDescription>
          </div>
          <div className="flex space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={refreshData}
              disabled={isLoading || isRefreshing}
            >
              <RotateCcw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </Button>
            <Button
              size="sm"
              onClick={isRunning ? pauseAgent : startAgent}
              disabled={isLoading}
            >
              {isRunning ? (
                <>
                  <Pause className="h-4 w-4 mr-2" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Start
                </>
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        {/* Stats Overview */}
        {agentStatus && (
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-full bg-blue-100 text-blue-800">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Active Leads</p>
                <p className="font-medium">{agentStatus.stats.totalLeads}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-full bg-green-100 text-green-800">
                <DollarSign className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Demos Scheduled</p>
                <p className="font-medium">{agentStatus.stats.demosScheduled}</p>
              </div>
            </div>
          </div>
        )}

        {/* Progress Bar */}
        {agentStatus && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Processing Progress</span>
              <span>{agentStatus.stats.leadsProcessed}/{agentStatus.stats.totalLeads}</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>
        )}

        {/* Recent Leads */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium">Recent Leads</h3>
            <Badge variant="secondary" className="text-xs">
              {leads.length} total
            </Badge>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center space-x-3 p-2 rounded-md bg-muted/50 animate-pulse">
                  <div className="h-10 w-10 rounded-full bg-muted"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : leads.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Activity className="h-10 w-10 mx-auto mb-2 opacity-50" />
              <p>No active leads to process</p>
              <p className="text-sm">Add leads to the system to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {leads.slice(0, 5).map((lead) => (
                <div key={lead.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex items-start space-x-3">
                    <div className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
                      {lead.company.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-medium text-sm">{lead.company}</h4>
                      <div className="flex items-center mt-1 space-x-2">
                        {lead.priorityTier && (
                          <Badge variant="outline" className="text-xs">
                            {lead.priorityTier}
                          </Badge>
                        )}
                        {lead.score !== null && (
                          <Badge variant="secondary" className="text-xs">
                            Score: {Math.round(lead.score || 0)}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => runSingleLead(lead.id)}
                    disabled={isRunning}
                  >
                    <MessageCircle className="h-4 w-4 mr-1" />
                    Contact
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Status Indicator */}
        <div className="mt-4 pt-4 border-t">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Status</span>
            <div className="flex items-center">
              <div className={`h-2 w-2 rounded-full mr-2 ${isRunning ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></div>
              <span className="text-sm font-medium">
                {isRunning ? 'Running' : 'Paused'}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AIAgentWidget;