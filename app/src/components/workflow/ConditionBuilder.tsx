// src/components/workflow/ConditionBuilder.tsx

'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trash2, Plus } from 'lucide-react';

interface Condition {
  id: string;
  field: string;
  operator: string;
  value: string;
}

interface ConditionBuilderProps {
  conditions: Condition[];
  onAddCondition: (condition: Condition) => void;
  onRemoveCondition: (id: string) => void;
}

export const ConditionBuilder: React.FC<ConditionBuilderProps> = ({
  conditions,
  onAddCondition,
  onRemoveCondition
}) => {
  const [newCondition, setNewCondition] = useState<Omit<Condition, 'id'>>({
    field: '',
    operator: '',
    value: ''
  });

  const fieldOptions = [
    { value: 'lead_score', label: 'Lead Score', type: 'number' },
    { value: 'prospect_tier', label: 'Prospect Tier', type: 'string' },
    { value: 'priority_tier', label: 'Priority Tier', type: 'string' },
    { value: 'status', label: 'Status', type: 'string' },
    { value: 'deal_stage', label: 'Deal Stage', type: 'string' },
    { value: 'last_contacted', label: 'Last Contacted', type: 'date' },
    { value: 'source', label: 'Source', type: 'string' },
    { value: 'vertical', label: 'Vertical', type: 'string' }
  ];

  const operatorOptions: Record<string, Array<{ value: string; label: string }>> = {
    string: [
      { value: 'equals', label: 'Equals' },
      { value: 'not_equals', label: 'Does not equal' },
      { value: 'contains', label: 'Contains' },
      { value: 'not_contains', label: 'Does not contain' },
      { value: 'starts_with', label: 'Starts with' },
      { value: 'ends_with', label: 'Ends with' }
    ],
    number: [
      { value: 'equals', label: 'Equals' },
      { value: 'not_equals', label: 'Does not equal' },
      { value: 'greater_than', label: 'Greater than' },
      { value: 'less_than', label: 'Less than' },
      { value: 'greater_than_equal', label: 'Greater than or equal' },
      { value: 'less_than_equal', label: 'Less than or equal' }
    ],
    date: [
      { value: 'equals', label: 'Is' },
      { value: 'not_equals', label: 'Is not' },
      { value: 'before', label: 'Is before' },
      { value: 'after', label: 'Is after' },
      { value: 'between', label: 'Is between' }
    ]
  };

  const handleAddCondition = () => {
    if (!newCondition.field || !newCondition.operator || newCondition.value === '') return;

    const condition: Condition = {
      id: `condition-${Date.now()}`,
      ...newCondition
    };

    onAddCondition(condition);

    // Reset form
    setNewCondition({
      field: '',
      operator: '',
      value: ''
    });
  };

  const getFieldType = (field: string) => {
    const fieldOption = fieldOptions.find(f => f.value === field);
    return fieldOption?.type || 'string';
  };

  const getFieldLabel = (field: string) => {
    const fieldOption = fieldOptions.find(f => f.value === field);
    return fieldOption?.label || field;
  };

  const getOperatorLabel = (operator: string) => {
    // Find in all operator types
    for (const operators of Object.values(operatorOptions)) {
      const op = operators.find(o => o.value === operator);
      if (op) return op.label;
    }
    return operator;
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-12 gap-2">
        <div className="col-span-5">
          <Select 
            value={newCondition.field} 
            onValueChange={(value) => setNewCondition(prev => ({ 
              ...prev, 
              field: value,
              operator: '',
              value: ''
            }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select field" />
            </SelectTrigger>
            <SelectContent>
              {fieldOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="col-span-3">
          <Select 
            value={newCondition.operator} 
            onValueChange={(value) => setNewCondition(prev => ({ ...prev, operator: value }))}
            disabled={!newCondition.field}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select operator" />
            </SelectTrigger>
            <SelectContent>
              {newCondition.field && operatorOptions[getFieldType(newCondition.field)]?.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="col-span-3">
          <Input
            value={newCondition.value}
            onChange={(e) => setNewCondition(prev => ({ ...prev, value: e.target.value }))}
            placeholder="Value"
            disabled={!newCondition.field || !newCondition.operator}
          />
        </div>
        
        <div className="col-span-1">
          <Button 
            onClick={handleAddCondition} 
            disabled={!newCondition.field || !newCondition.operator || newCondition.value === ''}
            size="sm"
            className="w-full h-9"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {conditions.length > 0 && (
        <div className="space-y-2">
          {conditions.map((condition) => (
            <Card key={condition.id}>
              <CardContent className="p-3 flex items-center justify-between">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium">{getFieldLabel(condition.field)}</span>
                  <span className="text-muted-foreground">{getOperatorLabel(condition.operator)}</span>
                  <span className="font-medium">"{condition.value}"</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemoveCondition(condition.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {conditions.length === 0 && (
        <div className="text-center py-4 text-muted-foreground">
          <p>No conditions added yet</p>
          <p className="text-sm">Add conditions to filter your workflow</p>
        </div>
      )}
    </div>
  );
};