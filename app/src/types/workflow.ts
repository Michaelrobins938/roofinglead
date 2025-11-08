// src/types/workflow.ts

export interface WorkflowStep {
  id: string;
  type: 'trigger' | 'action' | 'condition' | 'delay';
  title: string;
  description: string;
  config: any;
  position: { x: number; y: number };
}

export interface WorkflowTrigger {
  type: string;
  config: any;
}

export interface WorkflowCondition {
  field: string;
  operator: string;
  value: any;
}

export interface WorkflowAction {
  id: string;
  name: string;
  description: string;
  category: string;
  icon?: string;
  settingsSchema?: any;
  isSystem: boolean;
  isActive: boolean;
}