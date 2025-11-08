// src/components/features/BulkLeadOperations.tsx

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Send,
  Phone,
  Mail,
  MessageSquare,
  Target,
  Calendar,
  Download,
  Upload,
  Users,
  Check,
  X,
  RotateCcw,
  Trash2,
  Copy
} from 'lucide-react';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';

interface BulkLeadOperation {
  id: string;
  name: string;
  email: string;
  company: string;
  selected: boolean;
}

interface BulkLeadOperationsProps {
  leads: BulkLeadOperation[];
  selectedLeadIds: string[];
  setSelectedLeadIds: (ids: string[]) => void;
}

export const BulkLeadOperations = ({ leads, selectedLeadIds, setSelectedLeadIds }: BulkLeadOperationsProps) => {
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [bulkAction, setBulkAction] = useState('');

  const handleSelectAll = () => {
    if (selectedLeadIds.length === leads.length) {
      setSelectedLeadIds([]);
    } else {
      setSelectedLeadIds(leads.map(lead => lead.id));
    }
  };

  const handleSelectLead = (id: string) => {
    if (selectedLeadIds.includes(id)) {
      setSelectedLeadIds(selectedLeadIds.filter(leadId => leadId !== id));
    } else {
      setSelectedLeadIds([...selectedLeadIds, id]);
    }
  };

  const performBulkAction = () => {
    if (selectedLeadIds.length === 0) return;
    
    // Here you would perform the actual bulk operation based on the action
    console.log(`Performing ${bulkAction} on ${selectedLeadIds.length} leads`);
    
    // Reset selections after action
    setSelectedLeadIds([]);
    setShowBulkActions(false);
    setBulkAction('');
  };

  return (
    <div className="space-y-4">
      {/* Bulk Selection Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Checkbox
                id="select-all"
                checked={selectedLeadIds.length > 0 && selectedLeadIds.length === leads.length}
                onCheckedChange={handleSelectAll}
              />
              <label htmlFor="select-all" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Select all {leads.length} leads
              </label>
              {selectedLeadIds.length > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {selectedLeadIds.length} selected
                </Badge>
              )}
            </div>
            
            <div className="flex flex-wrap gap-2">
              <Dialog open={showBulkActions} onOpenChange={setShowBulkActions}>
                <DialogTrigger asChild>
                  <Button variant="outline" disabled={selectedLeadIds.length === 0}>
                    <Target className="h-4 w-4 mr-2" />
                    Bulk Actions
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Bulk Operations</DialogTitle>
                    <DialogDescription>
                      Perform actions on {selectedLeadIds.length} selected leads
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="grid grid-cols-2 gap-3 py-4">
                    <Button 
                      variant="outline" 
                      onClick={() => setBulkAction('call')}
                      className={bulkAction === 'call' ? 'ring-2 ring-primary' : ''}
                    >
                      <Phone className="h-4 w-4 mr-2" />
                      Call
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setBulkAction('email')}
                      className={bulkAction === 'email' ? 'ring-2 ring-primary' : ''}
                    >
                      <Mail className="h-4 w-4 mr-2" />
                      Email
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setBulkAction('text')}
                      className={bulkAction === 'text' ? 'ring-2 ring-primary' : ''}
                    >
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Text
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setBulkAction('schedule')}
                      className={bulkAction === 'schedule' ? 'ring-2 ring-primary' : ''}
                    >
                      <Calendar className="h-4 w-4 mr-2" />
                      Schedule Demo
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setBulkAction('update-status')}
                      className={bulkAction === 'update-status' ? 'ring-2 ring-primary' : ''}
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Update Status
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setBulkAction('export')}
                      className={bulkAction === 'export' ? 'ring-2 ring-primary' : ''}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export
                    </Button>
                  </div>
                  
                  <div className="flex justify-end gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setBulkAction('');
                        setShowBulkActions(false);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={performBulkAction} 
                      disabled={!bulkAction}
                    >
                      Confirm Action
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
              
              <Button variant="outline" disabled={selectedLeadIds.length === 0}>
                <Upload className="h-4 w-4 mr-2" />
                Export Selected
              </Button>
              
              <Button variant="outline" disabled={selectedLeadIds.length === 0}>
                <Copy className="h-4 w-4 mr-2" />
                Duplicate
              </Button>
              
              <Button variant="outline" disabled={selectedLeadIds.length === 0} className="text-red-600 hover:text-red-700">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Selected Leads Preview */}
      {selectedLeadIds.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Selected Leads ({selectedLeadIds.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {leads
                .filter(lead => selectedLeadIds.includes(lead.id))
                .slice(0, 6) // Show first 6 selected leads
                .map(lead => (
                  <div key={lead.id} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <p className="font-medium text-sm">{lead.name}</p>
                      <p className="text-xs text-muted-foreground">{lead.company}</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleSelectLead(lead.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              {selectedLeadIds.length > 6 && (
                <div className="p-2 border rounded text-center text-sm text-muted-foreground">
                  +{selectedLeadIds.length - 6} more
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};