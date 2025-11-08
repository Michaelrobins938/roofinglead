"use client";

import { useState, useEffect } from 'react';
import { 
  Calculator, 
  DollarSign, 
  Users, 
  Phone, 
  MessageSquare, 
  Calendar,
  TrendingUp,
  Target,
  Award,
  Zap,
  Info,
  Copy,
  Download,
  RefreshCw,
  Save,
  Share2,
  Eye,
  EyeOff,
  Settings,
  BarChart3,
  PieChart
} from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

interface PricingTier {
  id: string;
  name: string;
  basePrice: number;
  callVolume: number;
  features: string[];
  commission: number;
  color: string;
}

interface ClientProfile {
  id: string;
  name: string;
  industry: string;
  size: string;
  callVolume: number;
  features: string[];
}

interface PricingCalculation {
  basePrice: number;
  industryMultiplier: number;
  sizeMultiplier: number;
  volumeMultiplier: number;
  featureCost: number;
  totalMonthly: number;
  totalAnnual: number;
  commissionRate: number;
  profitMargin: number;
  breakEven: number;
}

const PRICING_TIERS: PricingTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    basePrice: 297,
    callVolume: 500,
    features: ['Basic AI Receptionist', 'Email Notifications', 'Basic Analytics'],
    commission: 0.15,
    color: 'bg-blue-500'
  },
  {
    id: 'professional',
    name: 'Professional',
    basePrice: 497,
    callVolume: 1500,
    features: ['Advanced AI Receptionist', 'SMS Notifications', 'Advanced Analytics', 'Calendar Integration'],
    commission: 0.20,
    color: 'bg-green-500'
  },
  {
    id: 'business',
    name: 'Business',
    basePrice: 797,
    callVolume: 3000,
    features: ['Premium AI Receptionist', 'Multi-channel Notifications', 'Custom Analytics', 'Full Integration', 'API Access'],
    commission: 0.25,
    color: 'bg-purple-500'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    basePrice: 1297,
    callVolume: 5000,
    features: ['Custom AI Receptionist', 'White-label Solution', 'Dedicated Support', 'Priority Support', 'Custom Analytics'],
    commission: 0.30,
    color: 'bg-gold'
  }
];

const INDUSTRY_MULTIPLIERS = {
  'restaurant': 1.2,
  'healthcare': 1.4,
  'legal': 1.6,
  'dental': 1.3,
  'veterinary': 1.1,
  'fitness': 0.9,
  'retail': 1.0,
  'professional-services': 1.5,
  'home-services': 1.1,
  'education': 0.7,
  'other': 1.0
};

export function PricingCalculator() {
  const [selectedTier, setSelectedTier] = useState<PricingTier>(PRICING_TIERS[0]);
  const [clientProfile, setClientProfile] = useState<ClientProfile>({
    id: '1',
    name: '',
    industry: 'other',
    size: 'small',
    callVolume: 500,
    features: []
  });
  const [customPricing, setCustomPricing] = useState<number | null>(null);
  const [calculation, setCalculation] = useState<PricingCalculation | null>(null);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculatePricing = () => {
    const industryMultiplier = INDUSTRY_MULTIPLIERS[clientProfile.industry as keyof typeof INDUSTRY_MULTIPLIERS] || 1.0;
    
    const sizeMultipliers = {
      'small': 1.0,
      'medium': 1.2,
      'large': 1.5,
      'enterprise': 2.0
    };
    const sizeMultiplier = sizeMultipliers[clientProfile.size as keyof typeof sizeMultipliers] || 1.0;
    
    const volumeMultiplier = Math.max(0.8, Math.min(1.5, clientProfile.callVolume / selectedTier.callVolume));
    const featureCost = clientProfile.features.length * 50;
    
    const basePrice = customPricing !== null ? customPricing : selectedTier.basePrice;
    const totalMonthly = Math.round((basePrice * industryMultiplier * sizeMultiplier * volumeMultiplier) + featureCost);
    const totalAnnual = Math.round(totalMonthly * 12 * 0.9); // 10% annual discount
    
    const breakEven = Math.round(totalMonthly * 0.3); // 30% cost assumption
    const profitMargin = Math.round(((totalMonthly - breakEven) / totalMonthly) * 100);
    
    setCalculation({
      basePrice,
      industryMultiplier,
      sizeMultiplier,
      volumeMultiplier,
      featureCost,
      totalMonthly,
      totalAnnual,
      commissionRate: selectedTier.commission * 100,
      profitMargin,
      breakEven
    });
  };

  useEffect(() => {
    calculatePricing();
  }, [selectedTier, clientProfile, customPricing]);

  const handleIndustryChange = (industry: string) => {
    setClientProfile(prev => ({ ...prev, industry }));
  };

  const handleSizeChange = (size: string) => {
    setClientProfile(prev => ({ ...prev, size }));
  };

  const handleCallVolumeChange = (value: number[]) => {
    setClientProfile(prev => ({ ...prev, callVolume: value[0] }));
  };

  const handleFeatureToggle = (feature: string, checked: boolean) => {
    setClientProfile(prev => ({
      ...prev,
      features: checked 
        ? [...prev.features, feature]
        : prev.features.filter(f => f !== feature)
    }));
  };

  const copyResults = async () => {
    if (!calculation) return;
    
    const results = `
Pricing Proposal for ${clientProfile.name}

Industry: ${clientProfile.industry}
Size: ${clientProfile.size}
Call Volume: ${clientProfile.callVolume}/month
Tier: ${selectedTier.name}

Monthly Price: ${formatCurrency(calculation.totalMonthly)}
Annual Price: ${formatCurrency(calculation.totalAnnual)}
Commission Rate: ${calculation.commissionRate}%
Profit Margin: ${calculation.profitMargin}%
Break-even Cost: ${formatCurrency(calculation.breakEven)}
    `.trim();
    
    try {
      await navigator.clipboard.writeText(results);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const allFeatures = [
    'Basic AI Receptionist',
    'Advanced AI Receptionist',
    'Premium AI Receptionist',
    'Custom AI Receptionist',
    'Email Notifications',
    'SMS Notifications',
    'Multi-channel Notifications',
    'Basic Analytics',
    'Advanced Analytics',
    'Custom Analytics',
    'Calendar Integration',
    'Full Integration',
    'API Access',
    'Priority Support',
    'Dedicated Support',
    'White-label Solution'
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="luxury-card">
        <div className="p-6">
          <h2 className="flex items-center text-xl font-semibold heading-luxury mb-2">
            <Calculator className="h-6 w-6 mr-2 text-gold" />
            Interactive Pricing Calculator
          </h2>
          <p className="text-muted-foreground font-elegant">
            Calculate optimal pricing for different client profiles and service tiers
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Input Panel */}
        <div className="space-y-6">
          {/* Client Profile */}
          <div className="luxury-card">
            <div className="p-6">
              <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
                <Users className="h-5 w-5 mr-2 text-gold" />
                Client Profile
              </h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="client-name">Client Name</Label>
                  <Input
                    id="client-name"
                    value={clientProfile.name}
                    onChange={(e) => setClientProfile(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter client name"
                    className="bg-surface border-gold/20 focus:border-gold/40"
                  />
                </div>

                <div>
                  <Label htmlFor="industry">Industry</Label>
                  <Select value={clientProfile.industry} onValueChange={handleIndustryChange}>
                    <SelectTrigger className="bg-surface border-gold/20 focus:border-gold/40">
                      <SelectValue placeholder="Select industry" />
                    </SelectTrigger>
                    <SelectContent className="bg-surface border-gold/20">
                      <SelectItem value="restaurant">Restaurant</SelectItem>
                      <SelectItem value="healthcare">Healthcare</SelectItem>
                      <SelectItem value="legal">Legal</SelectItem>
                      <SelectItem value="dental">Dental</SelectItem>
                      <SelectItem value="veterinary">Veterinary</SelectItem>
                      <SelectItem value="fitness">Fitness</SelectItem>
                      <SelectItem value="retail">Retail</SelectItem>
                      <SelectItem value="professional-services">Professional Services</SelectItem>
                      <SelectItem value="home-services">Home Services</SelectItem>
                      <SelectItem value="education">Education</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="size">Business Size</Label>
                  <Select value={clientProfile.size} onValueChange={handleSizeChange}>
                    <SelectTrigger className="bg-surface border-gold/20 focus:border-gold/40">
                      <SelectValue placeholder="Select size" />
                    </SelectTrigger>
                    <SelectContent className="bg-surface border-gold/20">
                      <SelectItem value="small">Small (1-10 employees)</SelectItem>
                      <SelectItem value="medium">Medium (11-50 employees)</SelectItem>
                      <SelectItem value="large">Large (51-200 employees)</SelectItem>
                      <SelectItem value="enterprise">Enterprise (200+ employees)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Monthly Call Volume: {clientProfile.callVolume}</Label>
                  <Slider
                    value={[clientProfile.callVolume]}
                    onValueChange={handleCallVolumeChange}
                    max={10000}
                    min={100}
                    step={100}
                    className="mt-2"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground mt-1">
                    <span>100</span>
                    <span>10,000</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pricing Tier Selection */}
          <div className="luxury-card">
            <div className="p-6">
              <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
                <Target className="h-5 w-5 mr-2 text-gold" />
                Pricing Tier
              </h3>
              <div className="grid gap-3">
                {PRICING_TIERS.map((tier) => (
                  <div
                    key={tier.id}
                    className={cn(
                      "p-4 rounded-lg border cursor-pointer transition-all",
                      selectedTier.id === tier.id
                        ? "border-gold bg-gold/10"
                        : "border-border hover:border-gold/50"
                    )}
                    onClick={() => setSelectedTier(tier)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className={cn("w-3 h-3 rounded-full", tier.color)} />
                        <h3 className="font-semibold">{tier.name}</h3>
                      </div>
                      <span className="font-bold">{formatCurrency(tier.basePrice)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      Up to {tier.callVolume.toLocaleString()} calls/month
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {tier.features.slice(0, 3).map((feature) => (
                        <span
                          key={feature}
                          className="text-xs bg-surface px-2 py-1 rounded"
                        >
                          {feature}
                        </span>
                      ))}
                      {tier.features.length > 3 && (
                        <span className="text-xs text-muted-foreground">
                          +{tier.features.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="luxury-card">
            <div className="p-6">
              <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
                <Zap className="h-5 w-5 mr-2 text-gold" />
                Additional Features
              </h3>
              <div className="grid gap-2">
                {allFeatures.map((feature) => (
                  <div key={feature} className="flex items-center space-x-2">
                    <Switch
                      id={feature}
                      checked={clientProfile.features.includes(feature)}
                      onCheckedChange={(checked) => handleFeatureToggle(feature, checked)}
                    />
                    <Label htmlFor={feature} className="text-sm">
                      {feature}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="space-y-6">
          {/* Pricing Results */}
          {calculation && (
            <div className="luxury-card bg-gradient-to-br from-gold/20 to-gold/10 border-gold/30">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="flex items-center text-lg font-semibold heading-luxury">
                    <DollarSign className="h-5 w-5 mr-2 text-gold" />
                    Pricing Results
                  </h3>
                  <button
                    onClick={copyResults}
                    className="btn-elegant text-sm px-3 py-1"
                  >
                    <Copy className="h-4 w-4 mr-1" />
                    Copy
                  </button>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-white/10 rounded-lg">
                      <div className="text-2xl font-bold">{formatCurrency(calculation.totalMonthly)}</div>
                      <div className="text-sm opacity-80">Monthly</div>
                    </div>
                    <div className="text-center p-4 bg-white/10 rounded-lg">
                      <div className="text-2xl font-bold">{formatCurrency(calculation.totalAnnual)}</div>
                      <div className="text-sm opacity-80">Annual</div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Commission Rate:</span>
                      <span className="font-semibold">{calculation.commissionRate}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Profit Margin:</span>
                      <span className="font-semibold">{calculation.profitMargin}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Break-even Cost:</span>
                      <span className="font-semibold">{formatCurrency(calculation.breakEven)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Custom Pricing Override */}
          <div className="luxury-card">
            <div className="p-6">
              <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
                <Settings className="h-5 w-5 mr-2 text-gold" />
                Custom Pricing Override
              </h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="custom-pricing"
                    checked={customPricing !== null}
                    onCheckedChange={(checked) => setCustomPricing(checked ? 0 : null)}
                  />
                  <Label htmlFor="custom-pricing">Override calculated pricing</Label>
                </div>
                
                {customPricing !== null && (
                  <div>
                    <Label htmlFor="custom-price">Custom Monthly Price</Label>
                    <Input
                      id="custom-price"
                      type="number"
                      value={customPricing}
                      onChange={(e) => setCustomPricing(Number(e.target.value))}
                      placeholder="Enter custom price"
                      className="bg-surface border-gold/20 focus:border-gold/40"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="luxury-card">
            <div className="p-6">
              <h3 className="flex items-center text-lg font-semibold heading-luxury mb-4">
                <BarChart3 className="h-5 w-5 mr-2 text-gold" />
                Proposal Summary
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Client:</span>
                  <span className="font-medium">{clientProfile.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Industry:</span>
                  <span className="font-medium capitalize">{clientProfile.industry}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Size:</span>
                  <span className="font-medium capitalize">{clientProfile.size}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Call Volume:</span>
                  <span className="font-medium">{clientProfile.callVolume.toLocaleString()}/month</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tier:</span>
                  <span className="font-medium">{selectedTier.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Features:</span>
                  <span className="font-medium">{clientProfile.features.length} selected</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}