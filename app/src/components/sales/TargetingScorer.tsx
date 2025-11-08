"use client";

import { useState } from 'react';
import { Calculator, Star, AlertCircle, CheckCircle, Clock, Phone, Globe, MessageSquare } from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';

interface ScoringCriteria {
  id: string;
  name: string;
  description: string;
  weight: number;
  options: {
    value: number;
    label: string;
    description: string;
  }[];
}

const scoringCriteria: ScoringCriteria[] = [
  {
    id: 'reviews',
    name: 'Review Count',
    description: 'Number of Google reviews',
    weight: 3,
    options: [
      { value: 0, label: '< 20 reviews', description: 'Low review count - high opportunity' },
      { value: 1, label: '20-60 reviews', description: 'Medium review count' },
      { value: 2, label: '> 60 reviews', description: 'High review count - lower priority' }
    ]
  },
  {
    id: 'booking',
    name: 'Online Booking',
    description: 'Has online booking system',
    weight: 2,
    options: [
      { value: 0, label: 'No booking system', description: 'High opportunity - no online booking' },
      { value: 1, label: 'Contact form only', description: 'Medium opportunity - basic contact' },
      { value: 2, label: 'Full booking system', description: 'Low opportunity - already has booking' }
    ]
  },
  {
    id: 'social',
    name: 'Social Media Activity',
    description: 'Recent social media posts',
    weight: 1,
    options: [
      { value: 0, label: 'Inactive (>60 days)', description: 'Inactive social media' },
      { value: 1, label: 'Inconsistent posting', description: 'Some social activity' },
      { value: 2, label: 'Active posting', description: 'Regular social media activity' }
    ]
  },
  {
    id: 'calls',
    name: 'Missed Calls',
    description: 'Phone goes to voicemail during business hours',
    weight: 3,
    options: [
      { value: 0, label: 'Frequently missed', description: 'High opportunity - missing calls' },
      { value: 1, label: 'Sometimes missed', description: 'Medium opportunity' },
      { value: 2, label: 'Rarely missed', description: 'Low opportunity - good call handling' }
    ]
  }
];

interface LeadData {
  id: string;
  businessName: string;
  website: string;
  serviceType: string;
  serviceArea: string;
  scores: Record<string, number>;
  totalScore: number;
  rating: 'A' | 'B+' | 'B' | 'C';
  priority: 'High' | 'Medium' | 'Low';
}

export function TargetingScorer() {
  const [currentScores, setCurrentScores] = useState<Record<string, number>>({});
  const [leads, setLeads] = useState<LeadData[]>([]);
  const [newLead, setNewLead] = useState({
    businessName: '',
    website: '',
    serviceType: '',
    serviceArea: ''
  });

  const calculateScore = (scores: Record<string, number>) => {
    return Object.entries(scores).reduce((total, [key, value]) => {
      const criteria = scoringCriteria.find(c => c.id === key);
      return total + (value * (criteria?.weight || 0));
    }, 0);
  };

  const getRating = (score: number): 'A' | 'B+' | 'B' | 'C' => {
    if (score >= 12) return 'A';
    if (score >= 8) return 'B+';
    if (score >= 4) return 'B';
    return 'C';
  };

  const getPriority = (rating: 'A' | 'B+' | 'B' | 'C'): 'High' | 'Medium' | 'Low' => {
    if (rating === 'A') return 'High';
    if (rating === 'B+') return 'Medium';
    return 'Low';
  };

  const handleScoreChange = (criteriaId: string, value: number) => {
    setCurrentScores(prev => ({
      ...prev,
      [criteriaId]: value
    }));
  };

  const addLead = () => {
    if (!newLead.businessName || !newLead.website) return;

    const totalScore = calculateScore(currentScores);
    const rating = getRating(totalScore);
    const priority = getPriority(rating);

    const lead: LeadData = {
      id: Date.now().toString(),
      ...newLead,
      scores: { ...currentScores },
      totalScore,
      rating,
      priority
    };

    setLeads(prev => [lead, ...prev].sort((a, b) => b.totalScore - a.totalScore));
    setNewLead({ businessName: '', website: '', serviceType: '', serviceArea: '' });
    setCurrentScores({});
  };

  const getRatingColor = (rating: string) => {
    switch (rating) {
      case 'A': return 'text-green-600 bg-green-100';
      case 'B+': return 'text-blue-600 bg-blue-100';
      case 'B': return 'text-yellow-600 bg-yellow-100';
      case 'C': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-red-600 bg-red-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const currentTotalScore = calculateScore(currentScores);
  const currentRating = getRating(currentTotalScore);
  const currentPriority = getPriority(currentRating);

  return (
    <div className="space-y-6">
      {/* Scoring Interface */}
      <EnhancedCard>
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-gold" />
            Lead Scoring Calculator
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Scoring Criteria */}
            <div className="space-y-4">
              {scoringCriteria.map((criteria) => (
                <div key={criteria.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-foreground">{criteria.name}</h4>
                    <span className="text-xs text-muted-foreground">Weight: {criteria.weight}x</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{criteria.description}</p>
                  <div className="space-y-1">
                    {criteria.options.map((option) => (
                      <label key={option.value} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          name={criteria.id}
                          value={option.value}
                          checked={currentScores[criteria.id] === option.value}
                          onChange={() => handleScoreChange(criteria.id, option.value)}
                          className="text-gold focus:ring-gold"
                        />
                        <div className="flex-1">
                          <span className="text-sm font-medium">{option.label}</span>
                          <p className="text-xs text-muted-foreground">{option.description}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Lead Info & Results */}
            <div className="space-y-4">
              <div className="space-y-3">
                <h4 className="font-medium text-foreground">Lead Information</h4>
                <input
                  type="text"
                  placeholder="Business Name"
                  value={newLead.businessName}
                  onChange={(e) => setNewLead(prev => ({ ...prev, businessName: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-gold focus:border-transparent"
                />
                <input
                  type="text"
                  placeholder="Website"
                  value={newLead.website}
                  onChange={(e) => setNewLead(prev => ({ ...prev, website: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-gold focus:border-transparent"
                />
                <input
                  type="text"
                  placeholder="Service Type (e.g., Kitchen/Bath)"
                  value={newLead.serviceType}
                  onChange={(e) => setNewLead(prev => ({ ...prev, serviceType: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-gold focus:border-transparent"
                />
                <input
                  type="text"
                  placeholder="Service Area (e.g., 5-mile radius)"
                  value={newLead.serviceArea}
                  onChange={(e) => setNewLead(prev => ({ ...prev, serviceArea: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-gold focus:border-transparent"
                />
              </div>

              {/* Current Score Display */}
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Current Score</span>
                  <span className="text-2xl font-bold text-gold">{currentTotalScore}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRatingColor(currentRating)}`}>
                    {currentRating}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(currentPriority)}`}>
                    {currentPriority} Priority
                  </span>
                </div>
              </div>

              <EnhancedButton 
                onClick={addLead}
                disabled={!newLead.businessName || !newLead.website}
                className="w-full"
              >
                Add Lead to List
              </EnhancedButton>
            </div>
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      {/* Leads List */}
      {leads.length > 0 && (
        <EnhancedCard>
          <EnhancedCardHeader>
            <EnhancedCardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-gold" />
              Prioritized Lead List ({leads.length})
            </EnhancedCardTitle>
          </EnhancedCardHeader>
          <EnhancedCardContent>
            <div className="space-y-3">
              {leads.map((lead) => (
                <div key={lead.id} className="p-4 border rounded-lg hover:bg-muted/30 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <h4 className="font-semibold text-foreground">{lead.businessName}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRatingColor(lead.rating)}`}>
                        {lead.rating}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(lead.priority)}`}>
                        {lead.priority}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gold">Score: {lead.totalScore}</span>
                      {lead.priority === 'High' && <AlertCircle className="h-4 w-4 text-red-500" />}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Globe className="h-3 w-3" />
                      <span>{lead.website}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" />
                      <span>{lead.serviceType}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{lead.serviceArea}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      <span>Ready to call</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </EnhancedCardContent>
        </EnhancedCard>
      )}

      {/* Scoring Guide */}
      <EnhancedCard>
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-gold" />
            Scoring Guide
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">A Rating (12+ points)</h4>
              <p className="text-sm text-green-700">High priority - Call first. Low reviews, no booking, inactive social, missed calls.</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">B+ Rating (8-11 points)</h4>
              <p className="text-sm text-blue-700">Medium priority - Good opportunity. Some gaps in online presence.</p>
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg">
              <h4 className="font-semibold text-yellow-800 mb-2">B Rating (4-7 points)</h4>
              <p className="text-sm text-yellow-700">Lower priority - Decent online presence but may have after-hours gaps.</p>
            </div>
          </div>
        </EnhancedCardContent>
      </EnhancedCard>
    </div>
  );
}

