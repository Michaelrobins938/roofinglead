// src/components/workflow/WorkflowCanvas.tsx

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Zap, 
  Mail, 
  MessageCircle, 
  Clock, 
  Target, 
  Phone, 
  Calendar,
  Settings,
  Plus,
  Trash2
} from 'lucide-react';
import { WorkflowStep } from '@/types/workflow';

interface WorkflowCanvasProps {
  steps: WorkflowStep[];
  onAddStep: (step: WorkflowStep) => void;
  onRemoveStep: (stepId: string) => void;
}

interface CanvasStep {
  id: string;
  type: 'trigger' | 'action' | 'condition' | 'delay';
  title: string;
  description: string;
  config: any;
  position: { x: number; y: number };
  connectedTo?: string; // ID of the next step
}

export const WorkflowCanvas: React.FC<WorkflowCanvasProps> = ({ 
  steps: initialSteps, 
  onAddStep,
  onRemoveStep 
}) => {
  const [steps, setSteps] = useState<CanvasStep[]>([]);
  const [draggedStep, setDraggedStep] = useState<CanvasStep | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Convert initial steps to canvas format
    const canvasSteps = initialSteps.map(step => ({
      ...step,
      connectedTo: undefined
    }));
    setSteps(canvasSteps);
  }, [initialSteps]);

  const handleMouseDown = (e: React.MouseEvent, step: CanvasStep) => {
    if (!canvasRef.current) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    setDraggedStep(step);
    setDragOffset({
      x: e.clientX - rect.left - step.position.x,
      y: e.clientY - rect.top - step.position.y
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggedStep || !canvasRef.current) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const newX = e.clientX - rect.left - dragOffset.x;
    const newY = e.clientY - rect.top - dragOffset.y;
    
    setSteps(prevSteps => 
      prevSteps.map(step => 
        step.id === draggedStep.id 
          ? { ...step, position: { x: newX, y: newY } } 
          : step
      )
    );
  };

  const handleMouseUp = () => {
    setDraggedStep(null);
  };

  const getStepIcon = (type: string) => {
    switch (type) {
      case 'trigger':
        return <Zap className="h-4 w-4" />;
      case 'action':
        return <Settings className="h-4 w-4" />;
      case 'condition':
        return <Target className="h-4 w-4" />;
      case 'delay':
        return <Clock className="h-4 w-4" />;
      default:
        return <Settings className="h-4 w-4" />;
    }
  };

  const getStepColor = (type: string) => {
    switch (type) {
      case 'trigger':
        return 'border-blue-500 bg-blue-50';
      case 'action':
        return 'border-green-500 bg-green-50';
      case 'condition':
        return 'border-purple-500 bg-purple-50';
      case 'delay':
        return 'border-yellow-500 bg-yellow-50';
      default:
        return 'border-gray-500 bg-gray-50';
    }
  };

  const addStepToCanvas = (type: 'action' | 'condition' | 'delay') => {
    const newStep: CanvasStep = {
      id: `step-${Date.now()}`,
      type,
      title: `${type.charAt(0).toUpperCase() + type.slice(1)} Action`,
      description: 'Configure this step',
      config: {},
      position: { x: 100, y: 100 + (steps.length * 60) }
    };
    
    setSteps([...steps, newStep]);
    onAddStep(newStep);
  };

  return (
    <div className="relative">
      <div 
        ref={canvasRef}
        className="relative w-full h-[500px] border-2 border-dashed border-gray-200 rounded-lg bg-background overflow-hidden"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Connection lines between steps */}
        {steps.slice(0, -1).map((step, index) => {
          const nextStep = steps[index + 1];
          if (!nextStep) return null;
          
          return (
            <svg 
              key={`line-${step.id}`} 
              className="absolute top-0 left-0 w-full h-full pointer-events-none"
              style={{ zIndex: 0 }}
            >
              <line
                x1={step.position.x + 100}
                y1={step.position.y + 30}
                x2={nextStep.position.x}
                y2={nextStep.position.y + 30}
                stroke="#94a3b8"
                strokeWidth="2"
                markerEnd="url(#arrowhead)"
              />
              <defs>
                <marker 
                  id="arrowhead" 
                  markerWidth="10" 
                  markerHeight="7" 
                  refX="9" 
                  refY="3.5" 
                  orient="auto"
                >
                  <polygon 
                    points="0 0, 10 3.5, 0 7" 
                    fill="#94a3b8" 
                  />
                </marker>
              </defs>
            </svg>
          );
        })}

        {/* Steps */}
        {steps.map((step) => (
          <Card 
            key={step.id}
            className={`absolute w-64 cursor-move ${getStepColor(step.type)} transition-all`}
            style={{ 
              left: step.position.x, 
              top: step.position.y,
              zIndex: step.id === draggedStep?.id ? 10 : 1
            }}
            onMouseDown={(e) => handleMouseDown(e, step)}
          >
            <CardContent className="p-3">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <div className={`p-1 rounded ${getStepColor(step.type).replace('border', 'bg').replace('bg-gray-50', 'bg-gray-100').replace('bg-blue-50', 'bg-blue-100').replace('bg-green-50', 'bg-green-100').replace('bg-purple-50', 'bg-purple-100').replace('bg-yellow-50', 'bg-yellow-100')}`}>
                    {getStepIcon(step.type)}
                  </div>
                  <h3 className="font-medium text-sm">{step.title}</h3>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={() => onRemoveStep(step.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">{step.description}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {step.type === 'action' && (
                  <>
                    <Badge variant="secondary" className="text-xs">Action</Badge>
                    <Badge variant="outline" className="text-xs">Configurable</Badge>
                  </>
                )}
                {step.type === 'condition' && (
                  <Badge variant="secondary" className="text-xs">Condition</Badge>
                )}
                {step.type === 'delay' && (
                  <Badge variant="outline" className="text-xs">Delay</Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Add new step buttons */}
        <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-20">
          <Button size="sm" variant="outline" onClick={() => addStepToCanvas('action')}>
            <Plus className="h-4 w-4 mr-1" />
            Action
          </Button>
          <Button size="sm" variant="outline" onClick={() => addStepToCanvas('condition')}>
            <Plus className="h-4 w-4 mr-1" />
            Condition
          </Button>
          <Button size="sm" variant="outline" onClick={() => addStepToCanvas('delay')}>
            <Plus className="h-4 w-4 mr-1" />
            Delay
          </Button>
        </div>
      </div>
    </div>
  );
};