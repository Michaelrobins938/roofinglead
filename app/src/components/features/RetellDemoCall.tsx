"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Phone, Bot, Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useGoogleAnalytics } from '@/lib/google-analytics';

interface RetellDemoCallProps {
  accountId?: string;
  accountName?: string;
  defaultPhoneNumber?: string;
  onCallInitiated?: (callId: string) => void;
}

export function RetellDemoCall({ 
  accountId, 
  accountName, 
  defaultPhoneNumber = '',
  onCallInitiated 
}: RetellDemoCallProps) {
  const [phoneNumber, setPhoneNumber] = useState(defaultPhoneNumber);
  const [customerName, setCustomerName] = useState(accountName || '');
  const [selectedAgent, setSelectedAgent] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastStatus, setLastStatus] = useState<{
    success: boolean;
    message: string;
    callId?: string;
  } | null>(null);

  const analytics = useGoogleAnalytics();

  const initiateDemoCall = async () => {
    if (!phoneNumber.trim()) {
      setLastStatus({
        success: false,
        message: 'Please enter a phone number'
      });
      return;
    }

    setIsLoading(true);
    setLastStatus(null);

    try {
      const response = await fetch('/api/retell/demo-call', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          accountId,
          customerPhoneNumber: phoneNumber,
          customerName,
          agentId: selectedAgent === 'default' ? undefined : selectedAgent || undefined,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setLastStatus({
          success: true,
          message: 'AI demo call initiated successfully!',
          callId: data.data.id
        });

        // Track analytics
        analytics.trackEvent({
          action: 'retell_demo_call_initiated',
          category: 'engagement',
          label: accountName,
          custom_parameters: {
            account_id: accountId,
            call_id: data.data.id,
          },
        });
        
        // Clear form
        setPhoneNumber('');
        setCustomerName('');
        
        // Call callback if provided
        if (onCallInitiated && data.data.id) {
          onCallInitiated(data.data.id);
        }
      } else {
        setLastStatus({
          success: false,
          message: data.error || 'Failed to initiate demo call'
        });
      }
    } catch (error) {
      setLastStatus({
        success: false,
        message: 'Network error. Please try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      initiateDemoCall();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-purple-500" />
          AI Demo Call
        </CardTitle>
        <p className="text-sm text-text-muted">
          Initiate an AI-powered demo call using Retell AI
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label htmlFor="phone" className="block text-sm font-medium mb-1">
            Phone Number *
          </label>
          <Input
            id="phone"
            type="tel"
            placeholder="+1234567890"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading}
          />
        </div>

        <div>
          <label htmlFor="customerName" className="block text-sm font-medium mb-1">
            Customer Name
          </label>
          <Input
            id="customerName"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading}
            placeholder="Customer name (optional)"
          />
        </div>

        <div>
          <label htmlFor="agent" className="block text-sm font-medium mb-1">
            AI Agent (Optional)
          </label>
          <Select value={selectedAgent} onValueChange={setSelectedAgent}>
            <SelectTrigger>
              <SelectValue placeholder="Select AI agent (uses default if not selected)" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default">Use Default Agent</SelectItem>
              <SelectItem value="demo-agent-1">Demo Agent 1</SelectItem>
              <SelectItem value="demo-agent-2">Demo Agent 2</SelectItem>
              <SelectItem value="sales-agent">Sales Agent</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {lastStatus && (
          <div className={`flex items-center gap-2 p-3 rounded-lg ${
            lastStatus.success 
              ? 'bg-green-500/10 text-green-600 border border-green-500/20' 
              : 'bg-red-500/10 text-red-600 border border-red-500/20'
          }`}>
            {lastStatus.success ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
            <span className="text-sm">{lastStatus.message}</span>
            {lastStatus.callId && (
              <span className="text-xs text-text-muted">
                Call ID: {lastStatus.callId}
              </span>
            )}
          </div>
        )}

        <Button 
          onClick={initiateDemoCall} 
          disabled={isLoading || !phoneNumber.trim()}
          className="w-full bg-purple-600 text-white hover:opacity-90"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Initiating Call...
            </>
          ) : (
            <>
              <Phone className="h-4 w-4 mr-2" />
              Start AI Demo Call
            </>
          )}
        </Button>

        <div className="text-xs text-text-muted text-center space-y-1">
          <div className="flex items-center justify-center gap-1">
            <Bot className="h-3 w-3" />
            Powered by Retell AI
          </div>
          <div>
            The AI will call the number and conduct a personalized demo
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
