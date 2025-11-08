'use client';

import { useState, useEffect } from 'react';
import { MessageCircle, Phone, Headphones, Star, TrendingUp, Users, Clock, AlertCircle } from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Badge } from '@/components/ui/badge';

interface CXStats {
  satisfactionScore: number;
  responseTime: string; // in minutes
  resolutionRate: number;
  activeTickets: number;
}

interface SupportTicket {
  id: string;
  customer: string;
  issue: string;
  priority: 'high' | 'medium' | 'low';
  timestamp: string;
  status: 'open' | 'in-progress' | 'resolved';
}

export const CXEdgePanel = () => {
  const [stats, setStats] = useState<CXStats>({
    satisfactionScore: 0,
    responseTime: '0',
    resolutionRate: 0,
    activeTickets: 0
  });
  
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching CX stats
    const fetchData = async () => {
      setLoading(true);
      
      // Simulate API call
      setTimeout(() => {
        setStats({
          satisfactionScore: 94.2,
          responseTime: '2.4',
          resolutionRate: 96.7,
          activeTickets: 7
        });
        
        setTickets([
          {
            id: '1',
            customer: 'Acme Corp',
            issue: 'Billing discrepancy',
            priority: 'high',
            timestamp: '2023-05-15T10:30:00Z',
            status: 'in-progress'
          },
          {
            id: '2',
            customer: 'Globex Inc',
            issue: 'Feature request',
            priority: 'medium',
            timestamp: '2023-05-15T09:15:00Z',
            status: 'open'
          },
          {
            id: '3',
            customer: 'Wayne Enterprises',
            issue: 'Technical support',
            priority: 'high',
            timestamp: '2023-05-15T08:45:00Z',
            status: 'resolved'
          },
          {
            id: '4',
            customer: 'Stark Industries',
            issue: 'Account access',
            priority: 'low',
            timestamp: '2023-05-14T16:20:00Z',
            status: 'resolved'
          }
        ]);
        
        setLoading(false);
      }, 800);
    };

    fetchData();
  }, []);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-lg">
            <Headphones className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold heading-luxury">CX Edge Dashboard</h3>
            <p className="text-sm text-muted-foreground font-elegant">
              Customer service is the tip of the spear
            </p>
          </div>
        </div>
        <EnhancedButton className="btn-elegant">
          <MessageCircle className="h-4 w-4 mr-2" />
          New Ticket
        </EnhancedButton>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full mb-2 bg-emerald-500/10">
              <Star className="h-5 w-5 text-emerald-400" />
            </div>
            <p className="text-sm text-muted-foreground">Satisfaction</p>
            <p className="text-xl font-bold heading-luxury">{stats.satisfactionScore}%</p>
          </div>
        </EnhancedCard>

        <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full mb-2 bg-blue-500/10">
              <Clock className="h-5 w-5 text-blue-400" />
            </div>
            <p className="text-sm text-muted-foreground">Avg Response</p>
            <p className="text-xl font-bold heading-luxury">{stats.responseTime}m</p>
          </div>
        </EnhancedCard>

        <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full mb-2 bg-purple-500/10">
              <TrendingUp className="h-5 w-5 text-purple-400" />
            </div>
            <p className="text-sm text-muted-foreground">Resolution Rate</p>
            <p className="text-xl font-bold heading-luxury">{stats.resolutionRate}%</p>
          </div>
        </EnhancedCard>

        <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full mb-2 bg-orange-500/10">
              <AlertCircle className="h-5 w-5 text-orange-400" />
            </div>
            <p className="text-sm text-muted-foreground">Active Tickets</p>
            <p className="text-xl font-bold heading-luxury">{stats.activeTickets}</p>
          </div>
        </EnhancedCard>
      </div>

      {/* Customer Interaction Channels */}
      <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
        <EnhancedCardHeader>
          <div className="flex items-center gap-2">
            <Phone className="h-5 w-5 text-blue-500" />
            <EnhancedCardTitle>Customer Interaction Channels</EnhancedCardTitle>
          </div>
          <p className="text-sm text-muted-foreground font-elegant">
            Move now for an unfair advantage
          </p>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-[rgb(30,35,40)] rounded-lg p-4 text-center bg-[rgb(23,26,30)]">
              <div className="p-3 rounded-full w-12 h-12 mx-auto mb-3 bg-blue-500/10">
                <Phone className="h-6 w-6 text-blue-400 mx-auto" />
              </div>
              <h4 className="font-semibold text-foreground">Phone Support</h4>
              <p className="text-2xl font-bold mt-2">42</p>
              <p className="text-sm text-muted-foreground">Active calls</p>
            </div>
            <div className="border border-[rgb(30,35,40)] rounded-lg p-4 text-center bg-[rgb(23,26,30)]">
              <div className="p-3 rounded-full w-12 h-12 mx-auto mb-3 bg-green-500/10">
                <MessageCircle className="h-6 w-6 text-green-400 mx-auto" />
              </div>
              <h4 className="font-semibold text-foreground">Live Chat</h4>
              <p className="text-2xl font-bold mt-2">28</p>
              <p className="text-sm text-muted-foreground">Chat sessions</p>
            </div>
            <div className="border border-[rgb(30,35,40)] rounded-lg p-4 text-center bg-[rgb(23,26,30)]">
              <div className="p-3 rounded-full w-12 h-12 mx-auto mb-3 bg-purple-500/10">
                <Users className="h-6 w-6 text-purple-400 mx-auto" />
              </div>
              <h4 className="font-semibold text-foreground">Email</h4>
              <p className="text-2xl font-bold mt-2">56</p>
              <p className="text-sm text-muted-foreground">Pending emails</p>
            </div>
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      {/* Support Tickets */}
      <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
        <EnhancedCardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              <EnhancedCardTitle>Support Tickets</EnhancedCardTitle>
            </div>
            <EnhancedButton className="btn-elegant text-sm">
              View All
            </EnhancedButton>
          </div>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="space-y-3">
            {tickets.map((ticket) => (
              <div key={ticket.id} className="flex items-center justify-between p-3 border border-[rgb(30,35,40)] rounded-lg bg-[rgb(23,26,30)] hover:bg-[rgb(30,35,40)] transition-colors">
                <div className="flex items-center gap-3">
                  <div>
                    <h4 className="font-medium text-foreground">{ticket.customer}</h4>
                    <p className="text-sm text-muted-foreground">{ticket.issue}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getPriorityColor(ticket.priority)}>
                    {ticket.priority}
                  </Badge>
                  <Badge className={getStatusColor(ticket.status)}>
                    {ticket.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      {/* CX Value Proposition */}
      <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-gold" />
            CX Edge Strategy
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <p className="font-elegant text-muted-foreground">
            "CX feels AI's impact first." Customer service is where technology meets the customer. 
            By leveraging AI to enhance response times and resolution efficiency, we create an 
            unfair advantage in customer satisfaction and loyalty.
          </p>
        </EnhancedCardContent>
      </EnhancedCard>
    </div>
  );
};