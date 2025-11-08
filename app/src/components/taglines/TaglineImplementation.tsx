'use client';

import { useState } from 'react';
import { MessageSquare, Zap, Target, TrendingUp, Coffee, Bot, Heart } from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';

interface TaglineOption {
  id: string;
  text: string;
  description: string;
  icon: JSX.Element;
}

export const TaglineImplementation = () => {
  const [selectedTagline, setSelectedTagline] = useState<string>('main');
  const [showPreview, setShowPreview] = useState<boolean>(true);

  const taglineOptions: TaglineOption[] = [
    {
      id: 'main',
      text: 'Let AI win me the minute; I\'ll spend it making you remember me.',
      description: 'Main tagline emphasizing the balance between AI efficiency and human connection',
      icon: <Coffee className="h-5 w-5 text-amber-500" />
    },
    {
      id: 'hero',
      text: 'Automate width. Own depth.',
      description: 'Hero line for main headings and headers',
      icon: <Zap className="h-5 w-5 text-blue-500" />
    },
    {
      id: 'one-liner',
      text: 'AI wins the minute. We win the memory.',
      description: 'Concise one-liner for tight spaces',
      icon: <Heart className="h-5 w-5 text-red-500" />
    },
    {
      id: 'slide',
      text: 'Width by AI. Depth by us.',
      description: 'Sales slide friendly version',
      icon: <Target className="h-5 w-5 text-green-500" />
    },
    {
      id: 'footer',
      text: 'Speed from AI, loyalty from humans.',
      description: 'Footer or closing message',
      icon: <TrendingUp className="h-5 w-5 text-purple-500" />
    }
  ];

  const handleSave = () => {
    // In a real app, this would save to a database or state management system
    alert(`Tagline "${selectedTagline}" has been applied to the dashboard!`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-r from-rose-500 to-pink-600 rounded-lg">
            <MessageSquare className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold heading-luxury">Tagline Implementation</h3>
            <p className="text-sm text-muted-foreground font-elegant">
              Strategic messaging throughout your dashboard
            </p>
          </div>
        </div>
        <EnhancedButton onClick={handleSave} className="btn-luxury">
          Apply Taglines
        </EnhancedButton>
      </div>

      {/* Tagline Selection */}
      <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
        <EnhancedCardHeader>
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-rose-500" />
            <EnhancedCardTitle>Select Taglines</EnhancedCardTitle>
          </div>
          <p className="text-sm text-muted-foreground font-elegant">
            Choose which taglines to implement throughout the dashboard
          </p>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {taglineOptions.map((option) => (
              <div 
                key={option.id}
                className={`border border-[rgb(30,35,40)] rounded-lg p-4 cursor-pointer transition-all ${
                  selectedTagline === option.id 
                    ? 'border-rose-500/50 bg-rose-500/10 shadow-sm' 
                    : 'hover:bg-[rgb(30,35,40)]'
                }`}
                onClick={() => setSelectedTagline(option.id)}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    {option.icon}
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{option.text}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{option.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      {/* Preview Section */}
      <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
        <EnhancedCardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              <EnhancedCardTitle>Dashboard Preview</EnhancedCardTitle>
            </div>
            <EnhancedButton 
              onClick={() => setShowPreview(!showPreview)}
              className="btn-elegant text-sm"
            >
              {showPreview ? 'Hide' : 'Show'} Preview
            </EnhancedButton>
          </div>
        </EnhancedCardHeader>
        {showPreview && (
          <EnhancedCardContent>
            <div className="border border-[rgb(30,35,40)] rounded-lg p-6 bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold heading-luxury mb-2">
                  Forsythe Sales Dashboard
                </h2>
                <p className="text-xl text-muted-foreground font-elegant">
                  {taglineOptions.find(t => t.id === selectedTagline)?.text}
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="border border-[rgb(30,35,40)] rounded-lg p-4 text-center bg-[rgb(23,26,30)]">
                  <Bot className="h-8 w-8 mx-auto text-blue-400 mb-2" />
                  <h3 className="font-semibold text-foreground">AI Automations</h3>
                  <p className="text-sm text-muted-foreground">Handles routine tasks</p>
                </div>
                <div className="border border-[rgb(30,35,40)] rounded-lg p-4 text-center bg-[rgb(23,26,30)]">
                  <Heart className="h-8 w-8 mx-auto text-red-400 mb-2" />
                  <h3 className="font-semibold text-foreground">Human Connections</h3>
                  <p className="text-sm text-muted-foreground">Builds lasting relationships</p>
                </div>
                <div className="border border-[rgb(30,35,40)] rounded-lg p-4 text-center bg-[rgb(23,26,30)]">
                  <TrendingUp className="h-8 w-8 mx-auto text-green-400 mb-2" />
                  <h3 className="font-semibold text-foreground">Growth Engine</h3>
                  <p className="text-sm text-muted-foreground">Optimized outcomes</p>
                </div>
              </div>
              
              <div className="text-center">
                <EnhancedButton className="btn-luxury">
                  Start Building Your Moat
                </EnhancedButton>
              </div>
            </div>
          </EnhancedCardContent>
        )}
      </EnhancedCard>

      {/* Tagline Strategy */}
      <EnhancedCard variant="feature" className="bg-gradient-to-br from-[rgb(17,26,30)] to-[rgb(36,42,48)]/20 border-[rgb(30,35,40)]">
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-gold" />
            Strategic Implementation
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="space-y-4">
            <p className="font-elegant text-muted-foreground">
              These taglines reinforce your core value proposition: using AI to handle volume 
              (width) while focusing human effort on relationship building (depth). Each version 
              is tailored for different contexts within your application.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border-l-4 border-blue-500/50 pl-4">
                <h4 className="font-semibold flex items-center gap-2 text-foreground">
                  <Zap className="h-4 w-4 text-blue-400" />
                  Main Tagline
                </h4>
                <p className="text-sm text-muted-foreground mt-1">
                  "Let AI win me the minute; I'll spend it making you remember me." - Emphasizes 
                  the transformation of time saved into memorable human connections.
                </p>
              </div>
              
              <div className="border-l-4 border-green-500/50 pl-4">
                <h4 className="font-semibold flex items-center gap-2 text-foreground">
                  <Target className="h-4 w-4 text-green-400" />
                  Hero Line
                </h4>
                <p className="text-sm text-muted-foreground mt-1">
                  "Automate width. Own depth." - A clear, concise statement for headers and key sections.
                </p>
              </div>
            </div>
          </div>
        </EnhancedCardContent>
      </EnhancedCard>
    </div>
  );
};