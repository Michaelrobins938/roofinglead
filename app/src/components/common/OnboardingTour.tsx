"use client";

import { useState, useEffect } from 'react';
import { 
  X, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle, 
  Star,
  Zap,
  Brain,
  Calendar,
  MessageSquare,
  Bot,
  Settings,
  Phone,
  TrendingUp,
  Users,
  Target
} from 'lucide-react';
import { EnhancedButton, EnhancedCard, EnhancedCardContent } from '@/components/ui';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  page: string;
  action: string;
  completed?: boolean;
}

const onboardingSteps: OnboardingStep[] = [
  {
    id: 'dashboard',
    title: 'Dashboard Overview',
    description: 'Get familiar with your sales performance and key metrics at a glance.',
    icon: <TrendingUp className="h-6 w-6" />,
    page: '/dashboard',
    action: 'View Dashboard'
  },
  {
    id: 'call-queue',
    title: 'Call Queue',
    description: 'Start making calls with AI-powered assistance and integrated communication tools.',
    icon: <Phone className="h-6 w-6" />,
    page: '/call-queue',
    action: 'Start Calling'
  },
  {
    id: 'ai-advisor',
    title: 'AI Sales Advisor',
    description: 'Get personalized call scripts and strategies for each account.',
    icon: <Brain className="h-6 w-6" />,
    page: '/advisor',
    action: 'Try AI Advisor'
  },
  {
    id: 'demo-scheduling',
    title: 'Demo Scheduling',
    description: 'Schedule demos with Cal.com and Google Calendar integration.',
    icon: <Calendar className="h-6 w-6" />,
    page: '/demos',
    action: 'Schedule Demo'
  },
  {
    id: 'sms-integration',
    title: 'SMS Communication',
    description: 'Send SMS messages directly from the dashboard with Twilio.',
    icon: <MessageSquare className="h-6 w-6" />,
    page: '/call-queue',
    action: 'Send SMS'
  },
  {
    id: 'ai-demo-calls',
    title: 'AI Demo Calls',
    description: 'Make AI-powered demo calls with Retell AI integration.',
    icon: <Bot className="h-6 w-6" />,
    page: '/call-queue',
    action: 'Start AI Demo'
  },
  {
    id: 'resources',
    title: 'Resources & Tools',
    description: 'Access all your sales tools, scripts, and templates in one place.',
    icon: <Target className="h-6 w-6" />,
    page: '/resources',
    action: 'Browse Resources'
  },
  {
    id: 'settings',
    title: 'Configure Integrations',
    description: 'Set up your integrations and customize your experience.',
    icon: <Settings className="h-6 w-6" />,
    page: '/settings',
    action: 'Configure Settings'
  }
];

interface OnboardingTourProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

export function OnboardingTour({ isOpen, onClose, onComplete }: OnboardingTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  useEffect(() => {
    // Load completed steps from localStorage
    const saved = localStorage.getItem('onboarding-completed');
    if (saved) {
      setCompletedSteps(JSON.parse(saved));
    }
  }, []);

  const handleStepComplete = (stepId: string) => {
    const newCompleted = [...completedSteps, stepId];
    setCompletedSteps(newCompleted);
    localStorage.setItem('onboarding-completed', JSON.stringify(newCompleted));
    
    // Move to next step or complete tour
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const progress = ((currentStep + 1) / onboardingSteps.length) * 100;
  const currentStepData = onboardingSteps[currentStep];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold">Welcome to Forsythe Dashboard!</h2>
              <p className="text-muted-foreground">
                Let's get you set up with all the powerful features
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-sm text-muted-foreground mb-2">
              <span>Step {currentStep + 1} of {onboardingSteps.length}</span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Current Step */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary text-primary-foreground mb-4">
              {currentStepData.icon}
            </div>
            <h3 className="text-xl font-semibold mb-2">{currentStepData.title}</h3>
            <p className="text-muted-foreground mb-6">{currentStepData.description}</p>
            
            <EnhancedButton
              onClick={() => {
                window.location.href = currentStepData.page;
                handleStepComplete(currentStepData.id);
              }}
              className="mb-4"
            >
              {currentStepData.action}
              <ArrowRight className="ml-2 h-4 w-4" />
            </EnhancedButton>
          </div>

          {/* Step Navigation */}
          <div className="flex justify-between items-center">
            <EnhancedButton
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 0}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
            </EnhancedButton>

            <div className="flex gap-2">
              {onboardingSteps.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full ${
                    index === currentStep 
                      ? 'bg-primary' 
                      : index < currentStep 
                        ? 'bg-green-500' 
                        : 'bg-muted'
                  }`}
                />
              ))}
            </div>

            <div className="flex gap-2">
              <EnhancedButton variant="outline" onClick={handleSkip}>
                Skip Tour
              </EnhancedButton>
              <EnhancedButton onClick={handleNext}>
                {currentStep === onboardingSteps.length - 1 ? 'Complete' : 'Next'}
                {currentStep < onboardingSteps.length - 1 && (
                  <ArrowRight className="ml-2 h-4 w-4" />
                )}
              </EnhancedButton>
            </div>
          </div>

          {/* Completed Steps */}
          {completedSteps.length > 0 && (
            <div className="mt-6 p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2 flex items-center">
                <CheckCircle className="h-4 w-4 mr-2" />
                Completed Steps
              </h4>
              <div className="flex flex-wrap gap-2">
                {completedSteps.map((stepId) => {
                  const step = onboardingSteps.find(s => s.id === stepId);
                  return step ? (
                    <span
                      key={stepId}
                      className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full"
                    >
                      {step.title}
                    </span>
                  ) : null;
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Feature Discovery Component
export function FeatureDiscovery() {
  const [showTour, setShowTour] = useState(false);
  const [hasSeenTour, setHasSeenTour] = useState(false);

  useEffect(() => {
    const hasSeen = localStorage.getItem('onboarding-completed');
    setHasSeenTour(!!hasSeen);
  }, []);

  const startTour = () => {
    setShowTour(true);
  };

  const completeTour = () => {
    setShowTour(false);
    setHasSeenTour(true);
    localStorage.setItem('onboarding-seen', 'true');
  };

  if (hasSeenTour) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <EnhancedCard variant="feature" className="shadow-xl border-2 border-primary/20">
        <EnhancedCardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-primary text-primary-foreground">
              <Star className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-semibold">New to Forsythe?</h4>
              <p className="text-sm text-muted-foreground">
                Take a quick tour to discover all features
              </p>
            </div>
            <EnhancedButton size="sm" onClick={startTour} suppressHydrationWarning>
              Start Tour
            </EnhancedButton>
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      <OnboardingTour
        isOpen={showTour}
        onClose={() => setShowTour(false)}
        onComplete={completeTour}
      />
    </div>
  );
}
