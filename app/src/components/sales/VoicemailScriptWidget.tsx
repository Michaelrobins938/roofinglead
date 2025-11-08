"use client";

import { useState } from 'react';
import { Phone, Copy, Check, Play, Pause, RotateCcw, Clock, MessageSquare } from 'lucide-react';
import { EnhancedCard, EnhancedCardContent, EnhancedCardHeader, EnhancedCardTitle } from '@/components/ui/enhanced-card';
import { EnhancedButton } from '@/components/ui/enhanced-button';

interface VoicemailScript {
  id: string;
  title: string;
  offer: string;
  content: string;
  duration: string;
  variant: string;
  useCase: string;
}

const voicemailScripts: VoicemailScript[] = [
  {
    id: 'ai-employee-v1',
    title: 'AI Employee - Direct Results',
    offer: 'AI Employee',
    content: "Hey [Name], quick one—built an AI receptionist for [Biz] that books 3–5 estimates in 5 days. Free test. I'll text the demo link. – M.F.",
    duration: '18s',
    variant: 'V1',
    useCase: 'Direct & results-focused approach'
  },
  {
    id: 'ai-employee-v2',
    title: 'AI Employee - Process Focused',
    offer: 'AI Employee',
    content: "[Name], we spun up a receptionist that answers, qualifies, and books right to your calendar. Free 5-day test—text coming. – M.F.",
    duration: '19s',
    variant: 'V2',
    useCase: 'Process-focused explanation'
  },
  {
    id: 'db-reactivation-v1',
    title: 'DB Reactivation - Results Driven',
    offer: 'DB Reactivation',
    content: "[Name], we re-engage your past leads and book 5 appointments in 5 days. No ads. Free pilot. Texting details. – M.F.",
    duration: '17s',
    variant: 'V1',
    useCase: 'Results-driven messaging'
  },
  {
    id: 'db-reactivation-v2',
    title: 'DB Reactivation - Short & Sweet',
    offer: 'DB Reactivation',
    content: "Past list → booked jobs. We'll run it free for 5 days. I'll text you the 90-sec demo. – M.F.",
    duration: '15s',
    variant: 'V2',
    useCase: 'Short and punchy'
  },
  {
    id: 'reviews-v1',
    title: 'Reviews - Safe & Effective',
    offer: 'Reviews',
    content: "[Name], we'll add +5 Google reviews in 5 days safely. Free run. I'll text how. – M.F.",
    duration: '16s',
    variant: 'V1',
    useCase: 'Safe review building approach'
  },
  {
    id: 'website-v1',
    title: 'Website-in-a-Day - Visual Appeal',
    offer: 'Website-in-a-Day',
    content: "We built a fast site that auto-books. Want to see it live? I'll text a 60-sec preview. – M.F.",
    duration: '14s',
    variant: 'V1',
    useCase: 'Visual demonstration focus'
  },
  {
    id: 'social-v1',
    title: 'Social 30 - Content Focused',
    offer: 'Social 30',
    content: "30 days of on-brand posts ready to go for [Biz]. Want the preview? I'll text you the reel. – M.F.",
    duration: '16s',
    variant: 'V1',
    useCase: 'Content marketing focus'
  }
];

const smsTemplates = [
  {
    id: 'initial-sms',
    title: 'Initial SMS (T+0)',
    timing: 'Within 5 minutes of VM',
    content: "Hey [Name] — built an AI receptionist for [Biz] that can book 3–5 estimates in 5 days. Free test. Want a 90-sec live demo today/tomorrow?"
  },
  {
    id: 'follow-up-sms',
    title: 'Follow-up SMS (T+2 days)',
    timing: 'If no reply after 2 days',
    content: "Can also run a past-customer reactivation and track bookings. If I record a 90-sec screen demo, want me to send it?"
  },
  {
    id: 'info-request-response',
    title: 'Info Request Response',
    timing: 'When they say "send info"',
    content: "Cool. Let's do 15 min live so you see bookings, not bullet points. Today 4:00 or 4:30?"
  }
];

export function VoicemailScriptWidget() {
  const [selectedOffer, setSelectedOffer] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const filteredScripts = selectedOffer === 'all' 
    ? voicemailScripts 
    : voicemailScripts.filter(script => script.offer === selectedOffer);

  const offers = Array.from(new Set(voicemailScripts.map(script => script.offer)));

  const copyToClipboard = async (content: string, id: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const simulatePlayback = (id: string) => {
    setPlayingId(id);
    // Simulate playback duration
    setTimeout(() => setPlayingId(null), 2000);
  };

  const getOfferColor = (offer: string) => {
    switch (offer) {
      case 'AI Employee': return 'bg-blue-100 text-blue-800';
      case 'DB Reactivation': return 'bg-green-100 text-green-800';
      case 'Reviews': return 'bg-purple-100 text-purple-800';
      case 'Website-in-a-Day': return 'bg-orange-100 text-orange-800';
      case 'Social 30': return 'bg-pink-100 text-pink-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Voicemail Scripts */}
      <EnhancedCard>
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5 text-gold" />
            Voicemail Script Pack (≤ 20s each)
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="flex flex-wrap gap-2 mb-6">
            <button
              onClick={() => setSelectedOffer('all')}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                selectedOffer === 'all' 
                  ? 'bg-gold text-white' 
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              All Scripts
            </button>
            {offers.map((offer) => (
              <button
                key={offer}
                onClick={() => setSelectedOffer(offer)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  selectedOffer === offer 
                    ? 'bg-gold text-white' 
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {offer}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filteredScripts.map((script) => (
              <div key={script.id} className="p-4 border rounded-lg hover:bg-muted/30 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    <h4 className="font-semibold text-foreground">{script.title}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getOfferColor(script.offer)}`}>
                      {script.offer}
                    </span>
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      {script.variant}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {script.duration}
                    </div>
                    <EnhancedButton
                      size="sm"
                      variant="outline"
                      onClick={() => simulatePlayback(script.id)}
                      disabled={playingId === script.id}
                    >
                      {playingId === script.id ? (
                        <Pause className="h-3 w-3" />
                      ) : (
                        <Play className="h-3 w-3" />
                      )}
                    </EnhancedButton>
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
                </div>
                <div className="bg-muted/50 p-3 rounded-md mb-2">
                  <p className="text-sm whitespace-pre-line">{script.content}</p>
                </div>
                <p className="text-xs text-muted-foreground italic">{script.useCase}</p>
              </div>
            ))}
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      {/* SMS Follow-ups */}
      <EnhancedCard>
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-gold" />
            SMS Follow-up Templates
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="space-y-4">
            {smsTemplates.map((template) => (
              <div key={template.id} className="p-4 border rounded-lg hover:bg-muted/30 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-foreground">{template.title}</h4>
                    <p className="text-sm text-muted-foreground">{template.timing}</p>
                  </div>
                  <EnhancedButton
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(template.content, template.id)}
                    className="flex items-center gap-1"
                  >
                    {copiedId === template.id ? (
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
                <div className="bg-muted/50 p-3 rounded-md">
                  <p className="text-sm whitespace-pre-line">{template.content}</p>
                </div>
              </div>
            ))}
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      {/* Usage Instructions */}
      <EnhancedCard>
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <RotateCcw className="h-5 w-5 text-gold" />
            Usage Instructions
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-foreground mb-3">Voicemail Best Practices</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Rotate variants to avoid sounding repetitive</li>
                <li>• Keep under 20 seconds for maximum impact</li>
                <li>• Always end with action (texting demo/details)</li>
                <li>• Use for Kixie/HighLevel drops or manual voicemail</li>
                <li>• Personalize [Name] and [Biz] for each call</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-3">Timing & Follow-up</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Best times: Tuesday-Thursday 10-11:30 AM, 2-4 PM, 6-8 PM</li>
                <li>• Avoid: Monday mornings, Friday afternoons, lunch hours</li>
                <li>• Follow up with SMS within 5 minutes of voicemail</li>
                <li>• Send follow-up SMS after 2 days if no response</li>
                <li>• Push for live demo when they ask for info</li>
              </ul>
            </div>
          </div>
        </EnhancedCardContent>
      </EnhancedCard>
    </div>
  );
}

