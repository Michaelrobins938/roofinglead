// src/components/workflow/ActionSelector.tsx

'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Mail, 
  MessageCircle, 
  Phone, 
  Calendar, 
  User, 
  Target, 
  Tag,
  Plus,
  Settings
} from 'lucide-react';

interface ActionCategory {
  id: string;
  name: string;
  icon: React.ReactNode;
  actions: ActionType[];
}

interface ActionType {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: React.ReactNode;
  settingsSchema?: any;
}

interface ActionSelectorProps {
  onAddAction: (action: {
    type: 'action' | 'condition' | 'delay';
    title: string;
    description: string;
    config: any;
  }) => void;
}

export const ActionSelector: React.FC<ActionSelectorProps> = ({ onAddAction }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('communication');
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [actionConfig, setActionConfig] = useState<any>({});

  const actionCategories: ActionCategory[] = [
    {
      id: 'communication',
      name: 'Communication',
      icon: <MessageCircle className="h-4 w-4" />,
      actions: [
        {
          id: 'send_email',
          name: 'Send Email',
          description: 'Send an email to a contact',
          category: 'communication',
          icon: <Mail className="h-4 w-4" />,
          settingsSchema: {
            templateId: { type: 'string', required: true },
            subject: { type: 'string', required: true },
            body: { type: 'text', required: true }
          }
        },
        {
          id: 'send_sms',
          name: 'Send SMS',
          description: 'Send an SMS to a contact',
          category: 'communication',
          icon: <MessageCircle className="h-4 w-4" />,
          settingsSchema: {
            message: { type: 'text', required: true }
          }
        },
        {
          id: 'make_call',
          name: 'Make Call',
          description: 'Initiate a phone call',
          category: 'communication',
          icon: <Phone className="h-4 w-4" />,
          settingsSchema: {
            message: { type: 'text', required: true }
          }
        }
      ]
    },
    {
      id: 'crm',
      name: 'CRM Actions',
      icon: <User className="h-4 w-4" />,
      actions: [
        {
          id: 'update_contact',
          name: 'Update Contact',
          description: 'Update contact information',
          category: 'crm',
          icon: <User className="h-4 w-4" />,
          settingsSchema: {
            field: { type: 'string', required: true },
            value: { type: 'string', required: true }
          }
        },
        {
          id: 'update_lead_status',
          name: 'Update Lead Status',
          description: 'Change the status of a lead',
          category: 'crm',
          icon: <Target className="h-4 w-4" />,
          settingsSchema: {
            status: { type: 'string', required: true }
          }
        },
        {
          id: 'add_tag',
          name: 'Add Tag',
          description: 'Add a tag to a contact',
          category: 'crm',
          icon: <Tag className="h-4 w-4" />,
          settingsSchema: {
            tag: { type: 'string', required: true }
          }
        }
      ]
    },
    {
      id: 'scheduling',
      name: 'Scheduling',
      icon: <Calendar className="h-4 w-4" />,
      actions: [
        {
          id: 'schedule_meeting',
          name: 'Schedule Meeting',
          description: 'Schedule a meeting with a contact',
          category: 'scheduling',
          icon: <Calendar className="h-4 w-4" />,
          settingsSchema: {
            title: { type: 'string', required: true },
            duration: { type: 'number', required: true },
            calendarId: { type: 'string', required: true }
          }
        },
        {
          id: 'send_calendar_invite',
          name: 'Send Calendar Invite',
          description: 'Send a calendar invite to a contact',
          category: 'scheduling',
          icon: <Calendar className="h-4 w-4" />,
          settingsSchema: {
            eventTitle: { type: 'string', required: true },
            startTime: { type: 'datetime', required: true }
          }
        }
      ]
    }
  ];

  const selectedCategoryData = actionCategories.find(cat => cat.id === selectedCategory);
  const selectedActionData = selectedCategoryData?.actions.find(act => act.id === selectedAction);

  const handleAddToCanvas = () => {
    if (!selectedActionData) return;

    onAddAction({
      type: 'action',
      title: selectedActionData.name,
      description: selectedActionData.description,
      config: actionConfig
    });

    // Reset selection
    setSelectedAction(null);
    setActionConfig({});
  };

  const renderConfigForm = () => {
    if (!selectedActionData || !selectedActionData.settingsSchema) return null;

    return (
      <div className="space-y-3">
        {Object.entries(selectedActionData.settingsSchema).map(([field, config]: [string, any]) => (
          <div key={field}>
            <label className="text-sm font-medium capitalize">{field.replace(/([A-Z])/g, ' $1').trim()}</label>
            {config.type === 'text' ? (
              <Textarea
                value={actionConfig[field] || ''}
                onChange={(e) => setActionConfig(prev => ({ ...prev, [field]: e.target.value }))}
                placeholder={`Enter ${field.replace(/([A-Z])/g, ' $1').trim().toLowerCase()}...`}
              />
            ) : config.type === 'number' ? (
              <Input
                type="number"
                value={actionConfig[field] || ''}
                onChange={(e) => setActionConfig(prev => ({ ...prev, [field]: parseInt(e.target.value) || 0 }))}
                placeholder={`Enter ${field.replace(/([A-Z])/g, ' $1').trim().toLowerCase()}...`}
              />
            ) : (
              <Input
                value={actionConfig[field] || ''}
                onChange={(e) => setActionConfig(prev => ({ ...prev, [field]: e.target.value }))}
                placeholder={`Enter ${field.replace(/([A-Z])/g, ' $1').trim().toLowerCase()}...`}
              />
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {actionCategories.map((category) => (
          <Button
            key={category.id}
            variant={selectedCategory === category.id ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setSelectedCategory(category.id);
              setSelectedAction(null);
            }}
            className="whitespace-nowrap"
          >
            <span className="mr-1">{category.icon}</span>
            {category.name}
          </Button>
        ))}
      </div>

      {/* Actions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {selectedCategoryData?.actions.map((action) => (
          <Card 
            key={action.id} 
            className={`cursor-pointer transition-all ${
              selectedAction === action.id ? 'ring-2 ring-blue-500' : 'hover:bg-accent'
            }`}
            onClick={() => setSelectedAction(action.id)}
          >
            <CardContent className="p-3 flex items-center gap-2">
              <div className="p-2 rounded-md bg-blue-100 text-blue-600">
                {action.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{action.name}</div>
                <div className="text-xs text-muted-foreground truncate">{action.description}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Action Configuration Panel */}
      {selectedActionData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Configure {selectedActionData.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {renderConfigForm()}
            <div className="flex gap-2">
              <Button onClick={handleAddToCanvas} className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add to Canvas
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setSelectedAction(null);
                  setActionConfig({});
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};