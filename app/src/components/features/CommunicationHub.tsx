'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Phone, 
  Mail, 
  MessageSquare, 
  Calendar,
  Send,
  Search,
  Filter,
  Clock,
  Check,
  X,
  ExternalLink
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

interface Communication {
  id: string;
  accountId: string;
  contactId?: string;
  type: 'SMS' | 'EMAIL' | 'CALL' | 'VOICEMAIL' | 'SOCIAL_MEDIA' | 'WHATSAPP' | 'MESSENGER';
  direction: 'INBOUND' | 'OUTBOUND';
  subject?: string;
  content: string;
  status: 'DRAFT' | 'SCHEDULED' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';
  sentAt?: string;
  deliveredAt?: string;
  readAt?: string;
  errorReason?: string;
}

interface Contact {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role?: string;
}

const CommunicationHub = () => {
  const [communications, setCommunications] = useState<Communication[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filteredCommunications, setFilteredCommunications] = useState<Communication[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedDirection, setSelectedDirection] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'inbox' | 'compose'>('inbox');
  const [newMessage, setNewMessage] = useState({
    type: 'SMS' as 'SMS' | 'EMAIL' | 'CALL',
    to: '',
    subject: '',
    content: ''
  });

  // Mock data initialization
  useEffect(() => {
    const mockCommunications: Communication[] = [
      {
        id: '1',
        accountId: 'acc-1',
        contactId: 'cont-1',
        type: 'SMS',
        direction: 'OUTBOUND',
        content: 'Hi John, following up on our discussion about AI solutions. Are you available for a quick demo this week?',
        status: 'SENT',
        sentAt: '2024-10-15T14:30:00Z'
      },
      {
        id: '2',
        accountId: 'acc-2',
        contactId: 'cont-2',
        type: 'EMAIL',
        direction: 'INBOUND',
        subject: 'Re: AI Solutions Inquiry',
        content: 'Thanks for the information. We\'re interested in scheduling a demo to see how this could benefit our business.',
        status: 'READ',
        sentAt: '2024-10-15T10:15:00Z',
        readAt: '2024-10-15T11:20:00Z'
      },
      {
        id: '3',
        accountId: 'acc-3',
        type: 'CALL',
        direction: 'OUTBOUND',
        content: 'Outbound call to discuss lead management solutions',
        status: 'DELIVERED',
        sentAt: '2024-10-14T16:45:00Z'
      },
      {
        id: '4',
        accountId: 'acc-1',
        contactId: 'cont-1',
        type: 'SMS',
        direction: 'INBOUND',
        content: 'Yes, I\'m interested in seeing the demo. How about Thursday at 2pm?',
        status: 'READ',
        sentAt: '2024-10-15T15:20:00Z',
        readAt: '2024-10-15T15:22:00Z'
      }
    ];
    setCommunications(mockCommunications);
    setFilteredCommunications(mockCommunications);

    const mockContacts: Contact[] = [
      { id: 'cont-1', name: 'John Smith', email: 'john@company.com', phone: '(555) 123-4567', role: 'Decision Maker' },
      { id: 'cont-2', name: 'Sarah Johnson', email: 'sarah@business.com', phone: '(555) 987-6543', role: 'Marketing Director' },
      { id: 'cont-3', name: 'Mike Davis', email: 'mike@enterprise.com', phone: '(555) 456-7890', role: 'Operations' }
    ];
    setContacts(mockContacts);
  }, []);

  // Filter communications based on selected filters
  useEffect(() => {
    let result = communications;

    // Search filter
    if (searchTerm) {
      result = result.filter(comm => 
        comm.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (comm.subject && comm.subject.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Type filter
    if (selectedType !== 'all') {
      result = result.filter(comm => comm.type === selectedType);
    }

    // Status filter
    if (selectedStatus !== 'all') {
      result = result.filter(comm => comm.status === selectedStatus);
    }

    // Direction filter
    if (selectedDirection !== 'all') {
      result = result.filter(comm => comm.direction === selectedDirection);
    }

    setFilteredCommunications(result);
  }, [searchTerm, selectedType, selectedStatus, selectedDirection, communications]);

  const handleSendMessage = () => {
    if (newMessage.content.trim()) {
      const newComm: Communication = {
        id: `comm-${Date.now()}`,
        accountId: 'temp', // Would be replaced with actual account
        type: newMessage.type,
        direction: 'OUTBOUND',
        content: newMessage.content,
        status: 'SENT',
        sentAt: new Date().toISOString()
      };

      setCommunications([newComm, ...communications]);
      setFilteredCommunications([newComm, ...filteredCommunications]);
      
      // Reset form
      setNewMessage({
        type: 'SMS',
        to: '',
        subject: '',
        content: ''
      });
      
      setActiveTab('inbox');
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'SMS': return <MessageSquare className="h-4 w-4" />;
      case 'EMAIL': return <Mail className="h-4 w-4" />;
      case 'CALL': return <Phone className="h-4 w-4" />;
      case 'VOICEMAIL': return <Phone className="h-4 w-4" />;
      case 'SOCIAL_MEDIA': return <ExternalLink className="h-4 w-4" />;
      case 'WHATSAPP': return <MessageSquare className="h-4 w-4" />;
      case 'MESSENGER': return <MessageSquare className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'bg-gray-100 text-gray-800';
      case 'SCHEDULED': return 'bg-blue-100 text-blue-800';
      case 'SENT': return 'bg-yellow-100 text-yellow-800';
      case 'DELIVERED': return 'bg-green-100 text-green-800';
      case 'READ': return 'bg-emerald-100 text-emerald-800';
      case 'FAILED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Communication Hub
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Unified communication across all channels
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant={activeTab === 'inbox' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => setActiveTab('inbox')}
            >
              Inbox
            </Button>
            <Button 
              variant={activeTab === 'compose' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => setActiveTab('compose')}
            >
              Compose
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {activeTab === 'compose' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Contact</label>
                <select
                  value={newMessage.to}
                  onChange={(e) => setNewMessage({...newMessage, to: e.target.value})}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Select contact...</option>
                  {contacts.map(contact => (
                    <option key={contact.id} value={contact.id}>
                      {contact.name} - {contact.phone || contact.email}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Channel</label>
                <select
                  value={newMessage.type}
                  onChange={(e) => setNewMessage({...newMessage, type: e.target.value as any})}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="SMS">SMS</option>
                  <option value="EMAIL">Email</option>
                  <option value="CALL">Call</option>
                </select>
              </div>
            </div>
            
            {newMessage.type === 'EMAIL' && (
              <div>
                <label className="text-sm font-medium mb-1 block">Subject</label>
                <Input
                  value={newMessage.subject}
                  onChange={(e) => setNewMessage({...newMessage, subject: e.target.value})}
                  placeholder="Email subject..."
                />
              </div>
            )}
            
            <div>
              <label className="text-sm font-medium mb-1 block">
                {newMessage.type === 'CALL' ? 'Call Notes' : 'Message'}
              </label>
              <Textarea
                value={newMessage.content}
                onChange={(e) => setNewMessage({...newMessage, content: e.target.value})}
                placeholder={`Enter your ${newMessage.type === 'CALL' ? 'call notes' : 'message'}...`}
                rows={5}
              />
            </div>
            
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setActiveTab('inbox')}>Cancel</Button>
              <Button onClick={handleSendMessage}>
                <Send className="h-4 w-4 mr-2" />
                Send
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Search and Filter Bar */}
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search communications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="all">All Types</option>
                  <option value="SMS">SMS</option>
                  <option value="EMAIL">Email</option>
                  <option value="CALL">Call</option>
                  <option value="VOICEMAIL">Voicemail</option>
                </select>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="all">All Statuses</option>
                  <option value="SENT">Sent</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="READ">Read</option>
                  <option value="FAILED">Failed</option>
                </select>
                <select
                  value={selectedDirection}
                  onChange={(e) => setSelectedDirection(e.target.value)}
                  className="rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="all">All Directions</option>
                  <option value="INBOUND">Inbound</option>
                  <option value="OUTBOUND">Outbound</option>
                </select>
              </div>
            </div>

            {/* Communications List */}
            <div className="space-y-4">
              {filteredCommunications.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No communications found</p>
                </div>
              ) : (
                filteredCommunications.map(comm => {
                  const contact = contacts.find(c => c.id === comm.contactId);
                  const date = comm.sentAt ? new Date(comm.sentAt).toLocaleString() : 'N/A';
                  
                  return (
                    <div key={comm.id} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                      <div className="flex justify-between items-start">
                        <div className="flex items-start gap-3 flex-1">
                          <div className="p-2 rounded-full bg-muted">
                            {getTypeIcon(comm.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <Badge variant="outline" className="text-xs">
                                {comm.type}
                              </Badge>
                              <Badge className={getStatusColor(comm.status)} variant="outline" className="text-xs">
                                {comm.status}
                              </Badge>
                              <Badge variant="secondary" className="text-xs">
                                {comm.direction === 'INBOUND' ? 'From' : 'To'} {contact?.name || 'Unknown'}
                              </Badge>
                            </div>
                            
                            {comm.subject && (
                              <h4 className="font-medium">{comm.subject}</h4>
                            )}
                            
                            <p className="text-sm mt-1 line-clamp-2">{comm.content}</p>
                            
                            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                <span>{date}</span>
                              </div>
                              {comm.readAt && (
                                <div className="flex items-center gap-1">
                                  <Check className="h-3 w-3 text-green-500" />
                                  <span>Read</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <Button size="sm" variant="ghost">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export { CommunicationHub };