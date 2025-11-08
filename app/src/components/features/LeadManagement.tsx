// src/components/features/LeadManagement.tsx

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Users, 
  Target, 
  Clock, 
  Phone, 
  Mail, 
  MessageSquare,
  Plus,
  Upload,
  Download
} from 'lucide-react';

export const LeadManagement = () => {
  const [leads] = useState([
    { id: '1', name: 'John Smith', company: 'Tech Solutions', status: 'new' },
    { id: '2', name: 'Sarah Johnson', company: 'Marketing Pros', status: 'contacted' },
    { id: '3', name: 'Michael Brown', company: 'Retail Dynamics', status: 'qualified' },
  ]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Lead Management
            </CardTitle>
            <CardDescription>
              Manage and organize your leads from all sources
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Lead
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <Input placeholder="Search leads..." />
            <Button variant="outline">Filter</Button>
          </div>
          
          <div className="space-y-3">
            {leads.map(lead => (
              <div key={lead.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50">
                <div>
                  <p className="font-medium">{lead.name}</p>
                  <p className="text-sm text-muted-foreground">{lead.company}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={lead.status === 'new' ? 'default' : lead.status === 'contacted' ? 'secondary' : 'outline'}>
                    {lead.status}
                  </Badge>
                  <Button variant="ghost" size="sm">
                    <Phone className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Mail className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <MessageSquare className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};