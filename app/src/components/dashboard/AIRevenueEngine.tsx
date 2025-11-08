// src/components/dashboard/AIRevenueEngine.tsx

import { useState, useEffect } from 'react';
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

interface AIRevenueEngineProps {
  className?: string;
}

export const AIRevenueEngine = ({ className }: AIRevenueEngineProps) => {
  const [isRunning, setIsRunning] = useState(false);
  const [leadsProcessed, setLeadsProcessed] = useState(1247);
  const [totalLeads, setTotalLeads] = useState(1500);
  const [repliesReceived, setRepliesReceived] = useState(89);
  const [demosScheduled, setDemosScheduled] = useState(23);
  const [isLoading, setIsLoading] = useState(false);

  const progressPercentage = totalLeads > 0 ? (leadsProcessed / totalLeads) * 100 : 0;

  const startAgent = async () => {
    try {
      setIsLoading(true);
      // Simulate API call to start AI Revenue Engine
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIsRunning(true);
      setIsLoading(false);
      toast.success('AI Revenue Agent started successfully');
    } catch (error) {
      console.error('Error starting AI agent:', error);
      toast.error('Failed to start AI Revenue Agent');
      setIsLoading(false);
    }
  };

  const pauseAgent = async () => {
    try {
      setIsLoading(true);
      // Simulate API call to pause AI Revenue Engine
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIsRunning(false);
      setIsLoading(false);
      toast.success('AI Revenue Agent paused');
    } catch (error) {
      console.error('Error pausing AI agent:', error);
      toast.error('Failed to pause AI Revenue Agent');
      setIsLoading(false);
    }
  };

  const runSingleLead = async (leadId: string) => {
    try {
      setIsLoading(true);
      // Simulate processing a single lead
      await new Promise(resolve => setTimeout(resolve, 1500));
      setIsLoading(false);
      toast.success('Single lead processed');
    } catch (error) {
      console.error('Error processing lead:', error);
      toast.error('Failed to process lead');
      setIsLoading(false);
    }
  };

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-500" />
              AI Revenue Engine
            </CardTitle>
            <CardDescription>
              Auto-process leads and book demos
            </CardDescription>
          </div>
          <div className="flex space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                // Refresh data
                toast.info('Data refreshed');
              }}
              disabled={isLoading}
            >
              <RotateCcw className="h-4 w-4" />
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
      <CardContent className="space-y-4">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-full bg-blue-100 text-blue-800">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Leads Processed</p>
              <p className="font-medium">{leadsProcessed}/{totalLeads}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-full bg-green-100 text-green-800">
              <DollarSign className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Demos Scheduled</p>
              <p className="font-medium">{demosScheduled}</p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Processing Progress</span>
            <span>{leadsProcessed}/{totalLeads}</span>
          </div>
          <Progress value={progressPercentage} className="h-2" />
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