"use client";

import { useState } from 'react';
import { Phone, MessageSquare, Mail, Copy, Check, Zap, Target, DollarSign } from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';

interface Script {
  id: string;
  title: string;
  type: 'opener' | 'objection' | 'sms' | 'email' | 'voicemail';
  content: string;
  context: string;
}

const scripts: Script[] = [
  {
    id: 'opener-1',
    title: '15-Second Pattern Interrupt',
    type: 'opener',
    content: `Hey—did you say this is **[Business Name]**? Cool, you're still open, right? I looked at your site and spun up an **AI employee** that can book **4–5 estimates in the next few days**—free. Is that even worth a look?`,
    context: 'Cold call opener - gets attention and creates curiosity'
  },
  {
    id: 'opener-2',
    title: '30-Second Explanation',
    type: 'opener',
    content: `Two parts: (1) a site/chat widget + phone routing so the AI books directly to your calendar; (2) optional past-customer text reactivation. Zero ad spend. Try it free; keep it if it books.`,
    context: 'When they ask "how does it work?"'
  },
  {
    id: 'objection-price',
    title: 'Price Objection',
    type: 'objection',
    content: `Beta test is free. Ongoing is typically **$399–$1.2k/mo**, depends on call volume + add-ons. Try it first.`,
    context: 'When they ask about cost'
  },
  {
    id: 'objection-info',
    title: 'Send Info Objection',
    type: 'objection',
    content: `Totally. For speed, I can show it live in 10–15 mins so you see bookings, not bullet points. Today or tomorrow?`,
    context: 'When they want to "think about it"'
  },
  {
    id: 'objection-staff',
    title: 'Already Have Someone',
    type: 'objection',
    content: `Great—this just answers after-hours/missed calls and fills gaps. It's additive, not a replacement.`,
    context: 'When they say they already have staff'
  },
  {
    id: 'objection-ai',
    title: 'Don\'t Trust AI',
    type: 'objection',
    content: `It won't. It **qualifies + books** you/your estimator. Humans estimate; AI fills the calendar.`,
    context: 'When they don\'t trust AI to estimate'
  },
  {
    id: 'sms-1',
    title: 'First Touch SMS',
    type: 'sms',
    content: `Hey **[Name]**, quick one: I built an AI receptionist for **[Biz]** that can book **3–5 estimates in 5 days**. Want me to demo it live? – M.F.`,
    context: 'Initial SMS outreach'
  },
  {
    id: 'sms-2',
    title: 'Follow-up SMS',
    type: 'sms',
    content: `If you're slammed, I'll record a 90-sec clip showing it booking an estimate. Want the video?`,
    context: '2-day follow-up SMS'
  },
  {
    id: 'email-1',
    title: 'Cold Email',
    type: 'email',
    content: `Subject: **Free 5-day test: 3–5 estimates**

Looked at **[site]**, spun up an AI employee that books estimates to your calendar. 5-day free test, no ads. Want a 15-min live demo today/tomorrow?`,
    context: 'Plain text email outreach'
  },
  {
    id: 'voicemail-1',
    title: 'Voicemail Drop',
    type: 'voicemail',
    content: `We built an AI receptionist for **[Biz]** that books you 3–5 estimates in 5 days—free. I'll text you.`,
    context: 'Under 20 seconds, includes follow-up action'
  }
];

const offerTypes = [
  {
    id: 'ai-employee',
    name: 'AI Employee',
    description: 'Book 3–5 estimates in 5 days—free test.',
    price: '$399–$1.2k/mo'
  },
  {
    id: 'db-reactivation',
    name: 'DB Reactivation',
    description: '5 appointments in 5 days from past leads—free.',
    price: '$799/mo'
  },
  {
    id: 'reviews',
    name: 'Reviews',
    description: '+5 Google reviews in 5 days—free.',
    price: '$399/mo'
  },
  {
    id: 'website-in-day',
    name: 'Website-in-a-day',
    description: 'Live site that autobooks—want to see it?',
    price: '$1,200/mo'
  }
];

export function SalesScriptsWidget() {
  const [selectedType, setSelectedType] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredScripts = selectedType === 'all' 
    ? scripts 
    : scripts.filter(script => script.type === selectedType);

  const copyToClipboard = async (content: string, id: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'opener': return <Phone className="h-4 w-4" />;
      case 'objection': return <Target className="h-4 w-4" />;
      case 'sms': return <MessageSquare className="h-4 w-4" />;
      case 'email': return <Mail className="h-4 w-4" />;
      case 'voicemail': return <Phone className="h-4 w-4" />;
      default: return <Zap className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'opener': return 'bg-blue-100 text-blue-800';
      case 'objection': return 'bg-red-100 text-red-800';
      case 'sms': return 'bg-green-100 text-green-800';
      case 'email': return 'bg-purple-100 text-purple-800';
      case 'voicemail': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Offer Types */}
      <EnhancedCard>
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-gold" />
            Easy-Yes Offers
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {offerTypes.map((offer) => (
              <div key={offer.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-foreground">{offer.name}</h4>
                  <span className="text-sm font-medium text-gold">{offer.price}</span>
                </div>
                <p className="text-sm text-muted-foreground">{offer.description}</p>
              </div>
            ))}
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      {/* Scripts Filter */}
      <EnhancedCard>
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5 text-gold" />
            Sales Scripts & Objections
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="flex flex-wrap gap-2 mb-6">
            <button
              onClick={() => setSelectedType('all')}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                selectedType === 'all' 
                  ? 'bg-gold text-white' 
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              All Scripts
            </button>
            {['opener', 'objection', 'sms', 'email', 'voicemail'].map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors capitalize ${
                  selectedType === type 
                    ? 'bg-gold text-white' 
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {type}s
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filteredScripts.map((script) => (
              <div key={script.id} className="p-4 border rounded-lg hover:bg-muted/30 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {getTypeIcon(script.type)}
                    <h4 className="font-semibold text-foreground">{script.title}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(script.type)}`}>
                      {script.type}
                    </span>
                  </div>
                  <EnhancedButton
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(script.content, script.id)}
                    className="flex items-center gap-1"
                  >
                    {copiedId === script.id ? (
                      <>
                        <Check className="h-3 w-3" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </EnhancedButton>
                </div>
                <div className="bg-muted/50 p-3 rounded-md mb-2">
                  <p className="text-sm whitespace-pre-line">{script.content}</p>
                </div>
                <p className="text-xs text-muted-foreground italic">{script.context}</p>
              </div>
            ))}
          </div>
        </EnhancedCardContent>
      </EnhancedCard>
    </div>
  );
}

