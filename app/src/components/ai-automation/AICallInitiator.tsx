/**
 * AI Call Initiator Component
 * Component for initiating AI voice calls from the call queue
 */

'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Phone, 
  PhoneCall, 
  Mic, 
  Clock,
  Users,
  Building,
  MapPin
} from 'lucide-react';

interface Account {
  id: string;
  name: string;
  city?: string;
  phone?: string;
  vertical?: string;
  priorityTier?: string;
  score?: number;
  contacts: Array<{
    id: string;
    name?: string;
    phone?: string;
    email?: string;
    role?: string;
  }>;
}

interface AICallInitiatorProps {
  account: Account;
  onCallStarted?: (callId: string) => void;
}

export default function AICallInitiator({ account, onCallStarted }: AICallInitiatorProps) {
  const [selectedContact, setSelectedContact] = useState<string>('');
  const [selectedAgent, setSelectedAgent] = useState<string>('FORSYTHE_OUTBOUND');
  const [isCalling, setIsCalling] = useState(false);
  const [callStatus, setCallStatus] = useState<string>('');

  const agentOptions = [
    { value: 'FORSYTHE_OUTBOUND', label: 'Forsythe Outbound (Ethan)', description: 'Initial contact and qualification' },
    { value: 'FORSYTHE_FOLLOWUP', label: 'Forsythe Follow-Up (Julia)', description: 'Follow-up for unresponsive leads' },
  ];

  const getPriorityColor = (tier?: string) => {
    switch (tier) {
      case 'A+': return 'bg-emerald-100 text-emerald-800';
      case 'A': return 'bg-green-100 text-green-800';
      case 'B+': return 'bg-blue-100 text-blue-800';
      case 'B': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getScoreColor = (score?: number) => {
    if (!score) return 'bg-gray-100 text-gray-800';
    if (score >= 80) return 'bg-emerald-100 text-emerald-800';
    if (score >= 60) return 'bg-green-100 text-green-800';
    if (score >= 40) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const startCall = async () => {
    if (!selectedContact && !account.phone) {
      alert('Please select a contact or ensure the account has a phone number');
      return;
    }

    setIsCalling(true);
    setCallStatus('Initiating call...');

    try {
      const contact = selectedContact ? 
        account.contacts.find(c => c.id === selectedContact) : 
        null;

      const phoneNumber = contact?.phone || account.phone;
      if (!phoneNumber) {
        throw new Error('No phone number available');
      }

      const response = await fetch('/api/ai-calls/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accountId: account.id,
          contactId: selectedContact || null,
          phoneNumber,
          agentType: selectedAgent,
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setCallStatus('Call started successfully!');
        onCallStarted?.(data.callId);
        
        // Reset form after successful call
        setTimeout(() => {
          setIsCalling(false);
          setCallStatus('');
          setSelectedContact('');
        }, 2000);
      } else {
        throw new Error(data.error || 'Failed to start call');
      }
    } catch (error) {
      console.error('Error starting call:', error);
      setCallStatus(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setIsCalling(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Building className="h-5 w-5" />
              <span>{account.name}</span>
            </CardTitle>
            <CardDescription className="flex items-center space-x-4 mt-1">
              {account.city && (
                <span className="flex items-center space-x-1">
                  <MapPin className="h-3 w-3" />
                  <span>{account.city}</span>
                </span>
              )}
              {account.vertical && (
                <span>{account.vertical}</span>
              )}
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            {account.priorityTier && (
              <Badge className={getPriorityColor(account.priorityTier)}>
                {account.priorityTier}
              </Badge>
            )}
            {account.score && (
              <Badge className={getScoreColor(account.score)}>
                Score: {account.score}
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Contact Selection */}
        <div>
          <label className="text-sm font-medium mb-2 block">Select Contact</label>
          <Select value={selectedContact} onValueChange={setSelectedContact}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a contact or use account phone" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">
                <div className="flex items-center space-x-2">
                  <Phone className="h-4 w-4" />
                  <span>Account Phone: {account.phone || 'N/A'}</span>
                </div>
              </SelectItem>
              {account.contacts.map((contact) => (
                <SelectItem key={contact.id} value={contact.id}>
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4" />
                    <div>
                      <div className="font-medium">{contact.name || 'Unnamed Contact'}</div>
                      <div className="text-sm text-muted-foreground">
                        {contact.phone} • {contact.role || 'No role'}
                      </div>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Agent Selection */}
        <div>
          <label className="text-sm font-medium mb-2 block">AI Agent</label>
          <Select value={selectedAgent} onValueChange={setSelectedAgent}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {agentOptions.map((agent) => (
                <SelectItem key={agent.value} value={agent.value}>
                  <div>
                    <div className="font-medium">{agent.label}</div>
                    <div className="text-sm text-muted-foreground">{agent.description}</div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Call Status */}
        {callStatus && (
          <div className="p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-blue-600" />
              <span className="text-sm text-blue-800">{callStatus}</span>
            </div>
          </div>
        )}

        {/* Call Button */}
        <Button 
          onClick={startCall} 
          disabled={isCalling || (!selectedContact && !account.phone)}
          className="w-full"
          size="lg"
        >
          {isCalling ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Starting Call...
            </>
          ) : (
            <>
              <PhoneCall className="h-4 w-4 mr-2" />
              Start AI Voice Call
            </>
          )}
        </Button>

        {/* Account Info */}
        <div className="pt-4 border-t">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Account Phone</p>
              <p className="font-medium">{account.phone || 'N/A'}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Contacts</p>
              <p className="font-medium">{account.contacts.length}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

