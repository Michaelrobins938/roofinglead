// src/components/workflow/TriggerSelector.tsx

'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Trash2 } from 'lucide-react';

interface Trigger {
  type: string;
  config: any;
}

interface TriggerSelectorProps {
  triggers: Trigger[];
  onAddTrigger: (trigger: Trigger) => void;
  onRemoveTrigger: (index: number) => void;
}

export const TriggerSelector: React.FC<TriggerSelectorProps> = ({
  triggers,
  onAddTrigger,
  onRemoveTrigger
}) => {
  const [newTriggerType, setNewTriggerType] = useState('');

  const triggerOptions = [
    { value: 'NEW_LEAD', label: 'New Lead', description: 'When a new lead is added' },
    { value: 'STATUS_CHANGED', label: 'Status Changed', description: 'When lead status changes' },
    { value: 'DATE_REACHED', label: 'Date Reached', description: 'When a specific date is reached' },
    { value: 'CALL_CONNECTED', label: 'Call Connected', description: 'When a call is connected' },
    { value: 'DEMO_BOOKED', label: 'Demo Booked', description: 'When a demo is booked' },
    { value: 'EMAIL_OPENED', label: 'Email Opened', description: 'When an email is opened' },
    { value: 'SMS_REPLIED', label: 'SMS Replied', description: 'When an SMS is replied to' },
    { value: 'FORM_SUBMITTED', label: 'Form Submitted', description: 'When a form is submitted' },
    { value: 'WEBSITE_VISIT', label: 'Website Visit', description: 'When a website is visited' },
    { value: 'DEAL_STAGE_CHANGED', label: 'Deal Stage Changed', description: 'When deal stage changes' },
  ];

  const handleAddTrigger = () => {
    if (!newTriggerType) return;

    onAddTrigger({
      type: newTriggerType,
      config: {} // Default configuration
    });

    setNewTriggerType('');
  };

  const getTriggerIcon = (type: string) => {
    switch (type) {
      case 'NEW_LEAD':
        return '👤';
      case 'STATUS_CHANGED':
        return '🔄';
      case 'DATE_REACHED':
        return '📅';
      case 'CALL_CONNECTED':
        return '📞';
      case 'DEMO_BOOKED':
        return '🗓️';
      case 'EMAIL_OPENED':
        return '📧';
      case 'SMS_REPLIED':
        return '💬';
      case 'FORM_SUBMITTED':
        return '📝';
      case 'WEBSITE_VISIT':
        return '🌐';
      case 'DEAL_STAGE_CHANGED':
        return '💼';
      default:
        return '⚡';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Select value={newTriggerType} onValueChange={setNewTriggerType}>
          <SelectTrigger className="flex-1">
            <SelectValue placeholder="Select a trigger..." />
          </SelectTrigger>
          <SelectContent>
            {triggerOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                <div className="flex items-center gap-2">
                  <span>{getTriggerIcon(option.value)}</span>
                  <div>
                    <div className="font-medium">{option.label}</div>
                    <div className="text-xs text-muted-foreground">{option.description}</div>
                  </div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={handleAddTrigger} disabled={!newTriggerType}>
          Add
        </Button>
      </div>

      {triggers.length > 0 && (
        <div className="space-y-2">
          {triggers.map((trigger, index) => {
            const triggerOption = triggerOptions.find(opt => opt.value === trigger.type);
            return (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg bg-muted/30">
                <div className="flex items-center gap-2">
                  <span>{getTriggerIcon(trigger.type)}</span>
                  <div>
                    <div className="font-medium">{triggerOption?.label || trigger.type}</div>
                    <div className="text-xs text-muted-foreground">{triggerOption?.description}</div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemoveTrigger(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {triggers.length === 0 && (
        <div className="text-center py-4 text-muted-foreground">
          <p>No triggers added yet</p>
          <p className="text-sm">Add triggers to start your workflow</p>
        </div>
      )}
    </div>
  );
};