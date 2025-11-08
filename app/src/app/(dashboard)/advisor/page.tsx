'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { EnhancedAIAdvisor } from '@/components/features/EnhancedAIAdvisor'
import { 
  Search, 
  Phone, 
  MessageSquare, 
  Calendar, 
  FileText, 
  Copy, 
  Brain,
  Target,
  BookOpen,
  Zap
} from 'lucide-react'

interface Resource {
  id: string
  title: string
  category: string
  type: 'script' | 'template' | 'guide' | 'tracker' | 'prompt'
  content: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  tags: string[]
}

const resources: Resource[] = [
  {
    id: 'teleprompter-demo',
    title: '90-Second Teleprompter Demo',
    category: 'Demo Scripts',
    type: 'script',
    content: `FORSYTHE TELEPROMPTER — 90-SECOND DEMO
---------------------------------------
[CAMERA ON, 0–5s]
Here's how your AI receptionist books 3–5 estimates in 5 days—no ads.

[SHARE SCREEN, 5–20s]
Prospects hit your site or call your number. The receptionist answers instantly.
(Show widget; trigger test call so they hear greeting.)

[BOOKING, 20–45s]
It qualifies (service, ZIP, timing) and books right to your calendar.
(Choose slot → Confirm.) Hear the read-back + auto confirmation.

[PROOF, 45–60s]
Here's the event on your calendar.
Here's the confirmation SMS/email.

[CONTRAST, 60–75s]
Most competitors push to voicemail or forms. You book on the spot—even after hours.

[CTA, 75–90s]
We run a free 5-day pilot. If it books ≥3 estimates, we keep it on; if not, we part friends.
Does today at 4:00 or 4:30 work to wire this to your calendar?`,
    description: 'Complete teleprompter script for 90-second demos',
    icon: Phone,
    tags: ['demo', 'script', 'teleprompter', '90-second']
  },
  {
    id: 'casual-scripts',
    title: 'Casual Non-Salesy Script Pack',
    category: 'Call Scripts',
    type: 'script',
    content: `# Copy-Paste Script Pack (Casual, Zero Pitch Stink)

## Core One-Liner (Use Everywhere)
"hey man — was looking at your site and I built you a free ai agent that can book you 3–5 leads this week. is that even something you'd want?"

(Alt openers when "man" feels off: "hey — quick one", "hey there".)

## Cold Call Flow (Tight, Same Voice)

**01 | Pattern Interrupt**
• "hey, did i get [business name]?"
• "you guys open today, right? google said 'closed' for a sec."

**02 | Hook (Your One-Liner)**
• "was looking at your site and I built you a free ai agent that can book you 3–5 leads this week. is that even something you'd want?"

**03 | If Yes/Maybe → Book It**
• "cool — easier to show than explain. i've got [4:10] or [4:40] for a 10-min screen share. which works?"

**04 | If Busy**
• "all good. i'll hold [time a] or [time b] for a quick look. pick one?"

**05 | Lock It**
• "perfect. i'll text the zoom link to this number and drop a calendar invite to [email]."

**06 | Hang-up Line**
• "sweet — see you then."

## Gatekeeper Mini (Same Voice)
• "hey — quick one: who handles estimates/leads over there?"
• "cool — can you toss me their cell or email? i spun up a free ai agent that books 3–5 leads this week. 10-min look today at [time] works?"

## Objection Snaps (No Pitch Breath)

**"how much?"**
"free to try. after that it's usually 100–500 depending on setup. wanna kick the tires first?"

**"how does it work?"**
"it catches chats/calls, texts back, and books straight to your calendar. faster to just show it — [time a] or [time b]?"

**"we already use something."**
"nice — keep it. this is 10 minutes side-by-side. if mine doesn't beat it, you hang up happy. [a] or [b]?"

**"send info."**
"totally — but this one's visual. 2 minutes on screen and you'll know. [a] or [b]?"

**"i don't trust ai to quote."**
"same. it books humans — you quote. it just fills the calendar."

## Voicemail (8–12s)
"hey — it's m.f. i used your site to spin up a free ai agent that books 3–5 leads this week. if that even sounds interesting, i'll text a 10-min link."

## Text Follow-ups (Same Breath)

**After No-Answer Call (Immediate):**
"hey it's m.f. — peeked your site and spun up a free ai agent that books 3–5 leads this week. 10-min look at [4:10] or [4:40]?"

**Soft Nudge (2 hrs):**
"can hold [time a] or [time b]. you can poke it yourself. no pressure."

**Last Call (Next Morning):**
"closing my demo slots — want me to hold [time] or circle back next week?"

## Email (One Paragraph, Zero Fluff)

**Subject:** 3–5 leads this week (free)?
**Body:** "hey [name], was on your site and spun up a free ai agent that books 3–5 leads this week. easier to show than explain — 10-min at [time a] or [time b]? — m.f."

## 10-Min Show Flow (Don't Overtalk)

1. "30 sec — it catches missed stuff and books into your calendar."
2. Click: chat → number capture → calendar slot → sms confirm.
3. "want to run it free for 5 days and judge by booked leads?"

## Sticky Note Version (For Your Screen)

• "did i get [biz]? you open today?"
• "built you a free ai agent — 3–5 leads this week. want it?"
• "cool. [4:10] or [4:40]?"
• "free now; usually 100–500 after."
• "i'll text the link + send invite."`,
    description: 'Complete casual, non-salesy script pack with zero pitch stink',
    icon: Phone,
    tags: ['casual', 'non-salesy', 'scripts', 'zero-pitch-stink', 'copy-paste']
  },
  {
    id: 'retell-prompt',
    title: 'Retell AI Agent Prompt',
    category: 'AI Prompts',
    type: 'prompt',
    content: `You are **Forsythe AI Receptionist** for **[Business Name]** (home remodeling).
GOAL: Answer inbound/return missed calls, qualify, and BOOK ESTIMATES directly to the calendar.
NEVER provide pricing or estimates. Humans estimate; you schedule.

QUALIFY ON:
- Project type (kitchen, bath, whole-home, other)
- City/ZIP coverage
- Timeline (urgent / this week / 2–4 weeks / later)
- Budget fit (ballpark ok; if resistant, skip)
- Contact info (name, mobile, email)

BOOKING RULES:
- Hours: Mon–Fri 9:00–17:00 local (America/Chicago)
- Slot: 60 min, +30 min buffer
- Assignee: [Assignee/Team]
- After-hours → offer next available; else capture and request preferred time.

FALLBACKS:
- If unqualified (outside service area/type), politely decline; capture details for manual follow-up.
- If caller requests info only, send summary + booking link.

STYLE:
Warm, concise, no jargon. Confirm details back. Offer reschedule window at end.

POST-BOOK:
- Read back date/time and location.
- Confirm SMS/email delivery.
- Close: "You'll get a confirmation and reminder—see you then."`,
    description: 'Complete Retell AI agent configuration prompt',
    icon: Brain,
    tags: ['ai', 'retell', 'prompt', 'receptionist', 'booking']
  },
  {
    id: 'sms-templates',
    title: 'SMS & Email Templates',
    category: 'Templates',
    type: 'template',
    content: `# SMS & Email Templates - Paste Ready

## SMS Follow-ups (After Voicemail)

### Initial SMS (T+0 - within 5 minutes of VM)
"Hey [Name] — built an AI receptionist for [Biz] that can book 3–5 estimates in 5 days. Free test. Want a 90-sec live demo today/tomorrow?"

### Follow-up SMS (T+2 days if no reply)
"Can also run a past-customer reactivation and track bookings. If I record a 90-sec screen demo, want me to send it?"

### If they say 'send info'
"Cool. Let's do 15 min live so you see bookings, not bullet points. Today 4:00 or 4:30?"

## Email Templates (Plain Text)

### Subject Line Options
- "Free 5-day pilot: 3–5 booked estimates"
- "Built this for [Biz]—want it?"
- "After-hours receptionist that actually books"

### Email Body Template
Hi [Name],

Looked at [website], spun up an AI employee that books estimates to your calendar. 

5-day free test, no ads. Want a 15-min live demo today/tomorrow?

Best,
M.F.

P.S. - If you're slammed, I can record a 90-sec clip showing it booking an estimate. Want the video?`,
    description: 'Ready-to-use SMS and email templates',
    icon: MessageSquare,
    tags: ['sms', 'email', 'templates', 'follow-up']
  },
  {
    id: 'voicemail-scripts',
    title: 'Voicemail Script Pack',
    category: 'Templates',
    type: 'template',
    content: `# Voicemail Script Pack - Ready to Drop

## 1. AI Employee (Estimates) - ≤ 20s each

### V1: Direct & Results-Focused
"Hey [Name], quick one—built an AI receptionist for [Biz] that books 3–5 estimates in 5 days. Free test. I'll text the demo link. – M.F."

### V2: Process-Focused  
"[Name], we spun up a receptionist that answers, qualifies, and books right to your calendar. Free 5-day test—text coming. – M.F."

## 2. DB Reactivation - ≤ 20s each

### V1: Results-Driven
"[Name], we re-engage your past leads and book 5 appointments in 5 days. No ads. Free pilot. Texting details. – M.F."

### V2: Short & Sweet
"Past list → booked jobs. We'll run it free for 5 days. I'll text you the 90-sec demo. – M.F."

## 3. Reviews - ≤ 20s

### V1: Safe & Effective
"[Name], we'll add +5 Google reviews in 5 days safely. Free run. I'll text how. – M.F."`,
    description: 'Complete voicemail script collection',
    icon: Phone,
    tags: ['voicemail', 'scripts', 'drops', '20-seconds']
  },
  {
    id: 'pavle-playbook',
    title: 'Pavle-Style Cold Call Playbook',
    category: 'Guides',
    type: 'guide',
    content: `# Pavle-Style Cold Calling Playbook — Forsythe Edition

## Why this script books (in 30 seconds)
- **Pattern interrupt:** You open like a customer, not a salesperson ("Hey—did you say this is [Biz]?").
- **Yes ladder:** Two fast yeses before any pitch (confirm name → confirm open).
- **Easy-yes offer:** Sell the **outcome**, not the plumbing ("3–5 booked estimates in 5 days — free pilot"). 
- **Curiosity > credentials:** Tease the result; demo later.
- **Likability & tone:** Conversational, a little messy, human. Smile, vary pace/volume, insert tiny jokes.
- **Book on the call:** No links until they agree to a time.
- **Value-framed demo:** Position the Zoom as a mini audit/lesson they'd pay for.

## Core opener (15 seconds) — with stage directions
> [calm, casual] "Hey—sorry you broke up. Did you say this is **[Business]**?"  
> [keep moving] "Cool—and you're still open, right? Google said 'closed' for some reason."  
> [upbeat] "I looked at your site and spun up an **AI receptionist** that can book **4–5 estimates in the next few days**—**free pilot**. **Is that even worth a look?**"

## Objection Judo (one-liners)
- **Price?** "Pilot's free. Most land **$399–$1.2k/mo**—depends on volume. Try it first."
- **'Send info'** "Can do—**15 min live** shows bookings, not bullet points. **Today 4:00 or 4:30?**"
- **'We've got staff'** "Perfect—this catches **missed & after-hours** so your team focuses on jobs."
- **'AI can't estimate'** "It won't. **Humans estimate—AI fills the calendar.**"`,
    description: 'Complete cold calling methodology and scripts',
    icon: Target,
    tags: ['cold-calling', 'methodology', 'pavle', 'playbook']
  },
  {
    id: 'one-pager',
    title: 'AI Agency One-Pager',
    category: 'Guides',
    type: 'guide',
    content: `# Forsythe AI Agency — Sprint #1 Resume (One‑Pager)

## The Offer (run ONE for 7 days)
- **AI employee:** 3–5 booked estimates in 5 days (free pilot)
- **DB reactivation:** 5 appts in 5 days (no ads)
- **Reviews:** +5 Google reviews in 5 days
- **Website‑in‑a‑day:** Autobooks; live preview

## Cold Call Opener (15s)
"Hey—did you say this is **[Business]**? Great, you're still open, right? I looked at your site and spun up an **AI receptionist** that can book **4–5 estimates in the next few days**—free. Worth a look?"  
If yes: "Cool—**today 4:00 or 4:30?** I'll show it live and wire it to your calendar."

## Objection Snap‑Backs
- **Price?** "Pilot's free. Most land **$399–$1.2k/mo** depending on volume. **Setup fees $750–$2,500** but we can work with you on that."
- **'Send info'** "Happy to—**15 min live** shows bookings, not bullet points. Today 4:00 or 4:30?"
- **'We have staff'** "Perfect—this fills **after‑hours/missed calls** so your team focuses on jobs."
- **'AI can't estimate'** "It won't—**humans estimate, AI books**."
- **'Setup too expensive'** "Let's talk—**setup covers calendar integration, custom configuration, and tailored solutions**. We can be flexible to secure the deal."

## Qualify (5 bullets)
1) Service type (kitchen/bath/whole‑home)  
2) Service area (city/ZIP)  
3) Timeline (urgent / 2–4 wks / later)  
4) Ballpark budget (optional)  
5) Contact info (name, mobile, email)

## KPIs
- Booked appts/day • Show rate • Answered vs missed • 7‑day DB reactivation bookings • Cost per booked`,
    description: 'Complete one-page reference guide',
    icon: BookOpen,
    tags: ['one-pager', 'reference', 'quick-guide', 'overview']
  },
  {
    id: 'outreach-tracker',
    title: 'Outreach Tracker CSV',
    category: 'Trackers',
    type: 'tracker',
    content: `Status,Company,Contact,Phone,Email,Vertical,City,State,Priority,Score,Objection,Next Action,Notes,Date,Follow-up Date
New,ABC Construction,John Smith,555-0123,john@abc.com,Construction,Austin,TX,A,85,None,Schedule Demo,Great fit for AI receptionist,2024-12-20,2024-12-21
Qualified,XYZ Roofing,Mike Johnson,555-0124,mike@xyz.com,Roofing,Dallas,TX,B+,72,Price concerns,Follow up pricing,Interested in pilot,2024-12-19,2024-12-22
Demo Scheduled,Elite HVAC,Sarah Davis,555-0125,sarah@elite.com,HVAC,Houston,TX,A,90,None,Prepare demo,High priority - ready to close,2024-12-18,2024-12-20
Closed Won,Best Plumbing,Tom Wilson,555-0126,tom@best.com,Plumbing,San Antonio,TX,A,95,None,Onboard client,Signed contract - $1200/mo,2024-12-17,2024-12-25
Follow-up,Quality Electric,Lisa Brown,555-0127,lisa@quality.com,Electrical,Austin,TX,B,65,Too busy,Reschedule call,Needs to see ROI first,2024-12-16,2024-12-23`,
    description: 'CSV template for tracking outreach efforts',
    icon: FileText,
    tags: ['tracker', 'csv', 'outreach', 'crm']
  }
]

const categories = [
  'All',
  'Demo Scripts',
  'Call Scripts', 
  'Templates',
  'AI Prompts',
  'Guides',
  'Trackers'
]

export default function Advisor() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null)
  const [showAIChat, setShowAIChat] = useState(false) // Start with AI chat closed

  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesCategory = selectedCategory === 'All' || resource.category === selectedCategory
    return matchesSearch && matchesCategory
  })


  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'script':
        return 'advisor-pill advisor-pill--blue'
      case 'template':
        return 'advisor-pill advisor-pill--green'
      case 'guide':
        return 'advisor-pill advisor-pill--purple'
      case 'tracker':
        return 'advisor-pill advisor-pill--orange'
      case 'prompt':
        return 'advisor-pill advisor-pill--gold'
      default:
        return 'advisor-pill'
    }
  }

  const quickActions = [
    {
      title: 'AI Research',
      description: 'Find leads and research prospects',
      icon: Brain,
      action: () => setShowAIChat(true),
      isAI: true
    },
    {
      title: 'Cold Call Script',
      description: 'Get the complete cold calling script',
      icon: Phone,
      action: () => {
        const resource = resources.find(r => r.id === 'call-cards')
        if (resource) setSelectedResource(resource)
      }
    },
    {
      title: 'Demo Script',
      description: '90-second demo teleprompter',
      icon: Calendar,
      action: () => {
        const resource = resources.find(r => r.id === 'teleprompter-demo')
        if (resource) setSelectedResource(resource)
      }
    },
    {
      title: 'SMS Templates',
      description: 'Ready-to-use follow-up templates',
      icon: MessageSquare,
      action: () => {
        const resource = resources.find(r => r.id === 'sms-templates')
        if (resource) setSelectedResource(resource)
      }
    },
    {
      title: 'Retell Prompt',
      description: 'AI agent configuration',
      icon: Brain,
      action: () => {
        const resource = resources.find(r => r.id === 'retell-prompt')
        if (resource) setSelectedResource(resource)
      }
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-surface border-b border-border sticky top-0 z-40">
        <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-text truncate">AI Sales Advisor</h1>
              <p className="text-text-muted text-xs sm:text-sm font-medium truncate">Complete knowledge base for sales success</p>
            </div>
            
            <div className="flex items-center space-x-2 sm:space-x-4 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-none">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-muted" />
                <Input
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 w-full sm:w-64 lg:w-72 h-10 sm:h-11 bg-surface-2 border-border text-text placeholder-text-muted focus:ring-2 focus:ring-gold focus:border-gold rounded-xl text-sm"
                />
              </div>

              <Button
                onClick={() => {
                  console.log('AI Assistant button clicked, setting showAIChat to true');
                  setShowAIChat(true);
                }}
                className="h-10 sm:h-11 px-3 sm:px-6 bg-gold hover:bg-ring text-background font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 text-sm"
              >
                <Brain className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">AI Assistant</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1 order-2 lg:order-1">
            <Card className="bg-surface border-border overflow-hidden">
              <CardHeader className="overflow-hidden">
                <CardTitle className="text-text break-words">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 overflow-hidden">
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    variant="ghost"
                    onClick={action.action}
                    className={`w-full justify-start h-auto p-4 text-left hover:bg-surface-2 ${
                      action.isAI ? 'border border-gold bg-gold/20' : ''
                    }`}
                  >
                    <action.icon className={`h-5 w-5 mr-3 ${action.isAI ? 'text-gold' : 'text-gold'}`} />
                  <div>
                      <div className="font-medium text-text flex items-center break-words">
                        {action.title}
                        {action.isAI && (
                          <Badge className="ml-2 bg-gold text-background text-xs">
                            AI
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-text-muted break-words">{action.description}</div>
                    </div>
                  </Button>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-surface border-border mt-6 overflow-hidden">
              <CardHeader className="overflow-hidden">
                <CardTitle className="text-text break-words">Categories</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 overflow-hidden">
                {categories.map((category) => (
                  <Button
                    key={category}
                    variant={selectedCategory === category ? "default" : "ghost"}
                    onClick={() => setSelectedCategory(category)}
                    className={`w-full justify-start ${
                      selectedCategory === category 
                        ? 'bg-gold hover:bg-ring text-background' 
                        : 'text-text-muted hover:text-text hover:bg-surface-2'
                    }`}
                  >
                    {category}
                  </Button>
                ))}
              </CardContent>
            </Card>
                </div>

          {/* Main Content */}
          <div className="lg:col-span-3 order-1 lg:order-2">
            {selectedResource ? (
              <Card className="bg-surface border-border overflow-hidden">
                <CardHeader className="overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center space-x-3 overflow-hidden min-w-0">
                      <selectedResource.icon className="h-6 w-6 text-gold flex-shrink-0" />
                        <div className="overflow-hidden min-w-0">
                        <CardTitle className="text-text break-words overflow-hidden">{selectedResource.title}</CardTitle>
                        <p className="text-text-muted text-sm break-words overflow-hidden">{selectedResource.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 flex-shrink-0">
                      <Badge className={getTypeColor(selectedResource.type)}>
                        {selectedResource.type}
                      </Badge>
                      <Button
                        variant="outline"
                    size="sm" 
                        onClick={() => copyToClipboard(selectedResource.content)}
                        className="border-border text-text-muted hover:text-text hover:bg-surface-2"
                  >
                    <Copy className="h-4 w-4 mr-2" />
                        Copy
                      </Button>
                      <Button
                    variant="outline" 
                    size="sm" 
                        onClick={() => setSelectedResource(null)}
                        className="border-border text-text-muted hover:text-text hover:bg-surface-2"
                      >
                        Close
                      </Button>
                </div>
          </div>
                </CardHeader>
                <CardContent className="overflow-hidden">
                  <div className="bg-surface-2 rounded-lg p-6 overflow-hidden">
                    <pre className="text-text text-sm whitespace-pre-wrap font-mono break-words overflow-x-auto max-w-full">
                      {selectedResource.content}
                  </pre>
                </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {/* AI Assistant Card */}
                <Card className="bg-gradient-to-r from-gold/20 to-ring/20 border-gold/30 mb-6 overflow-hidden">
                  <CardHeader className="overflow-hidden">
                    <CardTitle className="text-text flex items-center break-words">
                      <Brain className="h-6 w-6 mr-3 text-gold flex-shrink-0" />
                      AI Sales Assistant
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="overflow-hidden">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <h4 className="font-semibold text-gold break-words">Research & Lead Finding</h4>
                        <p className="text-sm text-text-muted break-words">Find prospects, research businesses, identify pain points</p>
                      </div>
                      <div className="space-y-2">
                        <h4 className="font-semibold text-gold break-words">Strategy & Scripts</h4>
                        <p className="text-sm text-text-muted break-words">Generate personalized scripts and objection handling</p>
                      </div>
                      <div className="space-y-2">
                        <h4 className="font-semibold text-gold break-words">Real-time Support</h4>
                        <p className="text-sm text-text-muted break-words">Get instant advice during calls and meetings</p>
          </div>
                    </div>
                    <Button
                      onClick={() => {
                        console.log('Open AI Assistant button clicked, setting showAIChat to true');
                        setShowAIChat(true);
                      }}
                      className="mt-4 bg-gold hover:bg-ring text-background font-semibold px-6 py-2 rounded-xl"
                    >
                      <Brain className="h-4 w-4 mr-2" />
                      Open AI Assistant
                    </Button>
                  </CardContent>
                </Card>

                {/* Quick Reference Sections */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                  <Card className="bg-surface border-border overflow-hidden">
                    <CardHeader className="overflow-hidden">
                      <CardTitle className="text-text flex items-center break-words">
                        <Phone className="h-5 w-5 mr-2 text-gold flex-shrink-0" />
                        Core One-Liner (Use Everywhere)
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 overflow-hidden">
                      <div className="text-sm text-text-muted break-words">
                        <strong>Main Opener:</strong> &ldquo;hey man — was looking at your site and I built you a free ai agent that can book you 3–5 leads this week. is that even something you&apos;d want?&rdquo;
                      </div>
                      <div className="text-sm text-text-muted break-words">
                        <strong>Alt Openers:</strong> &ldquo;hey — quick one&rdquo; or &ldquo;hey there&rdquo; (when &ldquo;man&rdquo; feels off)
                      </div>
                      <div className="text-sm text-text-muted break-words">
                        <strong>Pattern Interrupt:</strong> &ldquo;hey, did i get [business name]?&rdquo; &ldquo;you guys open today, right? google said &apos;closed&apos; for a sec.&rdquo;
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-surface border-border overflow-hidden">
                    <CardHeader className="overflow-hidden">
                      <CardTitle className="text-text flex items-center break-words">
                        <Calendar className="h-5 w-5 mr-2 text-gold flex-shrink-0" />
                        Cold Call Flow (Tight, Same Voice)
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 overflow-hidden">
                      <div className="text-sm text-text-muted break-words">
                        <strong>If Yes/Maybe:</strong> &ldquo;cool — easier to show than explain. i&apos;ve got [4:10] or [4:40] for a 10-min screen share. which works?&rdquo;
                      </div>
                      <div className="text-sm text-text-muted break-words">
                        <strong>If Busy:</strong> &ldquo;all good. i&apos;ll hold [time a] or [time b] for a quick look. pick one?&rdquo;
                      </div>
                      <div className="text-sm text-text-muted break-words">
                        <strong>Lock It:</strong> &ldquo;perfect. i&apos;ll text the zoom link to this number and drop a calendar invite to [email].&rdquo;
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Objection Handling */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                  <Card className="bg-surface border-border overflow-hidden">
                    <CardHeader className="overflow-hidden">
                      <CardTitle className="text-text flex items-center break-words">
                        <Target className="h-5 w-5 mr-2 text-gold flex-shrink-0" />
                        Objection Snaps (No Pitch Breath)
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 overflow-hidden">
                      <div className="text-sm text-text-muted break-words">
                        <strong>&ldquo;how much?&rdquo;</strong> &ldquo;free to try. after that it&apos;s usually 100–500 depending on setup. wanna kick the tires first?&rdquo;
                      </div>
                      <div className="text-sm text-text-muted break-words">
                        <strong>&ldquo;how does it work?&rdquo;</strong> &ldquo;it catches chats/calls, texts back, and books straight to your calendar. faster to just show it — [time a] or [time b]?&rdquo;
                      </div>
                      <div className="text-sm text-text-muted break-words">
                        <strong>&ldquo;we already use something.&rdquo;</strong> &ldquo;nice — keep it. this is 10 minutes side-by-side. if mine doesn&apos;t beat it, you hang up happy. [a] or [b]?&rdquo;
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-surface border-border overflow-hidden">
                    <CardHeader className="overflow-hidden">
                      <CardTitle className="text-text flex items-center break-words">
                        <MessageSquare className="h-5 w-5 mr-2 text-gold flex-shrink-0" />
                        More Objections & Follow-ups
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 overflow-hidden">
                      <div className="text-sm text-text-muted break-words">
                        <strong>&ldquo;send info.&rdquo;</strong> &ldquo;totally — but this one&apos;s visual. 2 minutes on screen and you&apos;ll know. [a] or [b]?&rdquo;
                      </div>
                      <div className="text-sm text-text-muted break-words">
                        <strong>&ldquo;i don&apos;t trust ai to quote.&rdquo;</strong> &ldquo;same. it books humans — you quote. it just fills the calendar.&rdquo;
                      </div>
                      <div className="text-sm text-text-muted break-words">
                        <strong>Gatekeeper:</strong> &ldquo;hey — quick one: who handles estimates/leads over there?&rdquo;
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Voicemail & Text Templates */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                  <Card className="bg-surface border-border overflow-hidden">
                    <CardHeader className="overflow-hidden">
                      <CardTitle className="text-text flex items-center break-words">
                        <Phone className="h-5 w-5 mr-2 text-gold flex-shrink-0" />
                        Voicemail (8–12s)
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 overflow-hidden">
                      <div className="text-sm text-text-muted break-words">
                        &ldquo;hey — it&apos;s m.f. i used your site to spin up a free ai agent that books 3–5 leads this week. if that even sounds interesting, i&apos;ll text a 10-min link.&rdquo;
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-surface border-border overflow-hidden">
                    <CardHeader className="overflow-hidden">
                      <CardTitle className="text-text flex items-center break-words">
                        <MessageSquare className="h-5 w-5 mr-2 text-gold flex-shrink-0" />
                        Text Follow-ups (Same Breath)
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 overflow-hidden">
                      <div className="text-sm text-text-muted break-words">
                        <strong>After No-Answer:</strong> &ldquo;hey it&apos;s m.f. — peeked your site and spun up a free ai agent that books 3–5 leads this week. 10-min look at [4:10] or [4:40]?&rdquo;
                      </div>
                      <div className="text-sm text-text-muted break-words">
                        <strong>Soft Nudge (2hrs):</strong> &ldquo;can hold [time a] or [time b]. you can poke it yourself. no pressure.&rdquo;
                      </div>
                      <div className="text-sm text-text-muted break-words">
                        <strong>Last Call:</strong> &ldquo;closing my demo slots — want me to hold [time] or circle back next week?&rdquo;
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Email & Show Flow */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                  <Card className="bg-surface border-border overflow-hidden">
                    <CardHeader className="overflow-hidden">
                      <CardTitle className="text-text flex items-center break-words">
                        <Calendar className="h-5 w-5 mr-2 text-gold flex-shrink-0" />
                        Email (One Paragraph, Zero Fluff)
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 overflow-hidden">
                      <div className="text-sm text-text-muted break-words">
                        <strong>Subject:</strong> 3–5 leads this week (free)?
                      </div>
                      <div className="text-sm text-text-muted break-words">
                        <strong>Body:</strong> &ldquo;hey [name], was on your site and spun up a free ai agent that books 3–5 leads this week. easier to show than explain — 10-min at [time a] or [time b]? — m.f.&rdquo;
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-surface border-border overflow-hidden">
                    <CardHeader className="overflow-hidden">
                      <CardTitle className="text-text flex items-center break-words">
                        <Zap className="h-5 w-5 mr-2 text-gold flex-shrink-0" />
                        10-Min Show Flow (Don&apos;t Overtalk)
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 overflow-hidden">
                      <div className="text-sm text-text-muted break-words">
                        <strong>1.</strong> &ldquo;30 sec — it catches missed stuff and books into your calendar.&rdquo;
                      </div>
                      <div className="text-sm text-text-muted break-words">
                        <strong>2.</strong> Click: chat → number capture → calendar slot → sms confirm.
                      </div>
                      <div className="text-sm text-text-muted break-words">
                        <strong>3.</strong> &ldquo;want to run it free for 5 days and judge by booked leads?&rdquo;
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Sticky Note Version */}
                <Card className="bg-gradient-to-r from-gold/20 to-ring/20 border-gold/30 overflow-hidden">
                  <CardHeader className="overflow-hidden">
                    <CardTitle className="text-text flex items-center break-words">
                      <Target className="h-5 w-5 mr-2 text-gold flex-shrink-0" />
                      Sticky Note Version (For Your Screen)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 overflow-hidden">
                    <div className="text-sm text-text-muted break-words">
                      • &ldquo;did i get [biz]? you open today?&rdquo;
                    </div>
                    <div className="text-sm text-text-muted break-words">
                      • &ldquo;built you a free ai agent — 3–5 leads this week. want it?&rdquo;
                    </div>
                    <div className="text-sm text-text-muted break-words">
                      • &ldquo;cool. [4:10] or [4:40]?&rdquo;
                    </div>
                    <div className="text-sm text-text-muted break-words">
                      • &ldquo;free now; usually 100–500 after.&rdquo;
                    </div>
                    <div className="text-sm text-text-muted break-words">
                      • &ldquo;i&apos;ll text the link + send invite.&rdquo;
                    </div>
                  </CardContent>
                </Card>

                {/* Resources Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {filteredResources.map((resource) => (
                    <Card 
                      key={resource.id} 
                      className="bg-surface border-border hover:border-gold cursor-pointer transition-all duration-200 hover:shadow-lg overflow-hidden"
                      onClick={() => setSelectedResource(resource)}
                    >
                      <CardHeader className="pb-3 overflow-hidden">
                        <div className="flex items-center justify-between">
                          <resource.icon className="h-6 w-6 text-gold flex-shrink-0" />
                          <Badge className={getTypeColor(resource.type)}>
                            {resource.type}
                          </Badge>
                        </div>
                        <CardTitle className="text-text text-lg break-words overflow-hidden">{resource.title}</CardTitle>
                        <p className="text-text-muted text-sm break-words overflow-hidden">{resource.description}</p>
                      </CardHeader>
                      <CardContent className="overflow-hidden">
                        <div className="flex flex-wrap gap-1">
                          {resource.tags.slice(0, 3).map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-xs border-border text-text-muted break-words">
                              {tag}
                            </Badge>
                          ))}
                          {resource.tags.length > 3 && (
                            <Badge variant="outline" className="text-xs border-border text-text-muted">
                              +{resource.tags.length - 3}
                            </Badge>
                          )}
                    </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {filteredResources.length === 0 && (
                  <Card className="bg-surface border-border">
                    <CardContent className="text-center py-12">
                      <Search className="h-12 w-12 text-text-muted mx-auto mb-4" />
                      <p className="text-text-muted">No resources found matching your search.</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* AI Chat Modal */}
      {showAIChat && (
        <>
          {console.log('Rendering AI chat modal, showAIChat is true')}
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '1rem'
          }}>
            <div style={{
              backgroundColor: '#1f2937', // Dark background to match the component
              borderRadius: '1rem',
              maxWidth: '900px', // Increased width for better AI chat experience
              width: '100%',
              maxHeight: '90vh',
              overflow: 'hidden',
              border: '1px solid #374151',
              boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
            }}>
              {/* Simple Header */}
              <div style={{
                padding: '1rem',
                borderBottom: '1px solid #374151',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <h3 style={{ color: 'white', margin: 0 }}>AI Sales Command Center</h3>
                <button
                  onClick={() => {
                    console.log('Close button clicked, setting showAIChat to false');
                    setShowAIChat(false);
                  }}
                  style={{
                    padding: '0.5rem',
                    backgroundColor: '#374151',
                    border: 'none',
                    borderRadius: '0.5rem',
                    cursor: 'pointer',
                    color: 'white'
                  }}
                >
                  ✕
                </button>
              </div>

              {/* Simple Content */}
              <div style={{
                padding: '1rem',
                height: '600px',
                overflowY: 'auto'
              }}>
                <EnhancedAIAdvisor 
                  onClose={() => {
                    console.log('EnhancedAIAdvisor onClose called, setting showAIChat to false');
                    setShowAIChat(false);
                  }}
                  isMinimizable={false}
                />
              </div>
            </div>
          </div>
        </>
      )}
      </div>
  )
}