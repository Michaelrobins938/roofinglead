#!/usr/bin/env tsx
/**
 * Seed Power Tools data
 * Run: npm run seed:power-tools
 */

import { PrismaClient } from '@prisma/client';
import { startOfWeek, addDays } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
  console.log('🔥 Seeding Power Tools data...\n');

  // 1. Script Snippets (Soft-Sell)
  console.log('📝 Creating soft-sell script snippets...');

  const snippets = [
    {
      title: 'Quick one: Save 6 hrs/wk opener',
      category: 'OPENER',
      snippet: 'Quick one: we cut no-show rates for similar shops by 18% without adding headcount. Worth 5 minutes to see if that\'s replicable for you?',
      kpiImpact: 'Save 6 hrs/wk',
    },
    {
      title: 'Zero-maintenance setup (Self-Interest)',
      category: 'VALUE_PROP',
      snippet: 'I\'ll set this up so your team spends 0 minutes maintaining it. You keep authors on pages, not in spreadsheets.',
      kpiImpact: 'Zero admin overhead',
    },
    {
      title: 'Social proof + curiosity opener',
      category: 'OPENER',
      snippet: 'We just helped three dental practices in Dallas turn their no-show problem into a marketing asset. Mind if I show you the before/after?',
      kpiImpact: '+18% show rate',
    },
    {
      title: 'Price objection handler',
      category: 'OBJECTION_HANDLER',
      snippet: 'Totally fair. What if we broke this into the cost per patient who actually shows up? Most practices find it\'s under $2 per conversion.',
      kpiImpact: 'Reframe cost → value',
    },
    {
      title: 'Time objection handler',
      category: 'OBJECTION_HANDLER',
      snippet: 'I get it. That\'s exactly why we built the 15-minute onboarding. Your team won\'t touch it after day one—it runs itself.',
      kpiImpact: 'Remove friction',
    },
    {
      title: 'Soft close (urgency)',
      category: 'CLOSE',
      snippet: 'I\'ve got two slots left this week for implementation. Want me to hold one for you while you think it over?',
      kpiImpact: 'Create urgency',
    },
  ];

  for (const snippet of snippets) {
    await prisma.scriptSnippet.create({ data: snippet });
  }
  console.log(`✓ Created ${snippets.length} script snippets\n`);

  // 2. Content Schedule (Absence/Presence Cadence)
  console.log('📅 Creating content cadence schedule...');

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });

  const contentItems = [
    {
      scheduledAt: addDays(weekStart, 1), // Monday
      content: 'Launch: New AI Demo Flow (LinkedIn + Email)',
      contentType: 'POST',
      channel: 'LINKEDIN',
      visibility: 'EXTERNAL',
    },
    {
      scheduledAt: addDays(weekStart, 2), // Tuesday
      content: 'Quiet window: Internal build sprint',
      contentType: 'QUIET',
      channel: 'INTERNAL',
      visibility: 'INTERNAL',
    },
    {
      scheduledAt: addDays(weekStart, 3), // Wednesday
      content: 'Case study email: 18% no-show reduction',
      contentType: 'EMAIL',
      channel: 'EMAIL',
      visibility: 'EXTERNAL',
    },
    {
      scheduledAt: addDays(weekStart, 4), // Thursday
      content: 'Quiet window: Team planning session',
      contentType: 'QUIET',
      channel: 'INTERNAL',
      visibility: 'INTERNAL',
    },
    {
      scheduledAt: addDays(weekStart, 5), // Friday
      content: 'Call campaign: Q1 pipeline review',
      contentType: 'CALL_CAMPAIGN',
      channel: 'SMS',
      visibility: 'EXTERNAL',
    },
  ];

  for (const item of contentItems) {
    await prisma.contentSchedule.create({ data: item });
  }
  console.log(`✓ Created ${contentItems.length} content schedule items\n`);

  // 3. Roadmap Items (Rival Fogger)
  console.log('🗺️  Creating roadmap items...');

  const roadmapItems = [
    {
      title: 'Advanced AI Demo Capabilities',
      theme: 'AI-Powered Engagement',
      visibility: 'EXTERNAL',
      status: 'IN_PROGRESS',
      quarter: 'Q1 2025',
    },
    {
      title: 'Multi-Channel Attribution Engine',
      theme: 'Analytics & Insights',
      visibility: 'EXTERNAL',
      status: 'PLANNED',
      quarter: 'Q2 2025',
    },
    {
      title: 'Retell Voice Quality Optimization',
      theme: 'Platform Improvements',
      visibility: 'INTERNAL',
      jiraEpic: 'https://forsythe.atlassian.net/browse/ENG-123',
      status: 'IN_PROGRESS',
      quarter: 'Q1 2025',
    },
    {
      title: 'Automated Commission Reconciliation',
      theme: 'Operations Excellence',
      visibility: 'INTERNAL',
      jiraEpic: 'https://forsythe.atlassian.net/browse/OPS-456',
      status: 'PLANNED',
      quarter: 'Q1 2025',
    },
    {
      title: 'Self-Service Onboarding Flow',
      theme: 'Customer Experience',
      visibility: 'EXTERNAL',
      status: 'PLANNED',
      quarter: 'Q2 2025',
    },
    {
      title: 'Enterprise SSO Integration',
      theme: 'Security & Compliance',
      visibility: 'INTERNAL',
      jiraEpic: 'https://forsythe.atlassian.net/browse/SEC-789',
      status: 'PLANNED',
      quarter: 'Q3 2025',
    },
  ];

  for (const item of roadmapItems) {
    await prisma.roadmapItem.create({ data: item });
  }
  console.log(`✓ Created ${roadmapItems.length} roadmap items\n`);

  // 4. Sample Reputation Scores
  console.log('🏆 Creating sample reputation scores...');

  // Get first user for demo
  const firstUser = await prisma.user.findFirst();

  if (firstUser) {
    const thisWeek = startOfWeek(new Date(), { weekStartsOn: 1 });
    const lastWeek = addDays(thisWeek, -7);
    const twoWeeksAgo = addDays(thisWeek, -14);

    const reputationScores = [
      {
        userId: firstUser.id,
        weekOf: thisWeek,
        avgResponseMin: 12,
        promiseKeptRate: 94.5,
        npsScore: 72,
        publicWins: 3,
        totalInteractions: 47,
      },
      {
        userId: firstUser.id,
        weekOf: lastWeek,
        avgResponseMin: 18,
        promiseKeptRate: 88.2,
        npsScore: 65,
        publicWins: 2,
        totalInteractions: 52,
      },
      {
        userId: firstUser.id,
        weekOf: twoWeeksAgo,
        avgResponseMin: 25,
        promiseKeptRate: 91.0,
        npsScore: 68,
        publicWins: 1,
        totalInteractions: 39,
      },
    ];

    for (const score of reputationScores) {
      await prisma.reputationScore.create({ data: score });
    }
    console.log(`✓ Created ${reputationScores.length} reputation scores\n`);
  } else {
    console.log('⚠️  No users found - skipping reputation scores\n');
  }

  // 5. SMS Templates
  console.log('💬 Creating SMS quick response templates...');

  const smsTemplates = [
    {
      name: "Post-Call Follow-Up",
      category: "FOLLOW_UP",
      content: "Hi {firstName}, just tried calling you about {companyName}. When's a good time to connect? - {myName}",
      variables: ["firstName", "companyName", "myName"],
    },
    {
      name: "Demo Confirmation",
      category: "CONFIRMATION",
      content: "Hi {firstName}! Confirming our demo tomorrow at {time}. Looking forward to showing you how we can help {companyName}!",
      variables: ["firstName", "time", "companyName"],
    },
    {
      name: "Demo Reminder",
      category: "REMINDER",
      content: "Quick reminder: We're meeting in 1 hour at {time}. Calendar invite sent. See you soon!",
      variables: ["time"],
    },
    {
      name: "Running Late",
      category: "REMINDER",
      content: "Running 5 min late - joining shortly. Thanks for your patience!",
      variables: [],
    },
    {
      name: "Price Objection Response",
      category: "OBJECTION",
      content: "I understand budget is a concern. Most of our clients see 3-5x ROI within 60 days. Can we hop on a quick call to show you the numbers?",
      variables: [],
    },
  ];

  for (const template of smsTemplates) {
    await prisma.smsTemplate.create({ data: template });
  }
  console.log(`✓ Created ${smsTemplates.length} SMS templates\n`);

  // 6. Battle Cards
  console.log('⚔️  Creating battle cards...');

  const battleCards = [
    {
      title: "CallRail Comparison",
      cardType: "COMPETITOR",
      competitor: "CallRail",
      category: "FEATURE_COMPARISON",
      content: `## CallRail vs. Forsythe AI Voice Agents

### What CallRail Does:
- Call tracking & analytics
- Basic call routing
- Recording & transcription
- **BUT**: No AI calling, no auto-qualification, no booking

### What We Do Better:
- ✅ AI calls leads in 2-5 min (they don't call at all)
- ✅ 24/7 AI qualification & booking (they just track)
- ✅ 70% contact rate vs 35% manual
- ✅ Instant response prevents lead loss

### Positioning:
"CallRail tells you *what happened*. We *make it happen* by calling, qualifying, and booking while your competitors are still looking at reports."`,
      talkingPoints: ["CallRail = passive tracking. We = active conversion.", "2-5 min AI response vs waiting for staff to call back", "We close the loop: capture → call → qualify → book"],
    },
    {
      title: "Price Objection Handler",
      cardType: "OBJECTION",
      competitor: null,
      category: "PRICE",
      content: `## "It's too expensive"

### Acknowledge & Reframe:
"I totally understand. Let me put this in perspective..."

### ROI Math:
- Your current cost: **Lost leads from slow response**
- Example: 80 leads/mo, 35% contact rate = 28 connects
- With us: 80 leads, 70% contact rate = 56 connects
- That's **28 extra conversations** per month

### Close:
"If just ONE of those 28 extra conversations closes, does it cover the investment?"

(Spoiler: It does. Average deal value makes this a no-brainer.)`,
      talkingPoints: ["Not an expense - it's insurance against lost revenue", "One extra job typically covers the entire year", "Your competitors are losing the same leads. First to respond wins."],
    },
    {
      title: "Timing Objection Handler",
      cardType: "OBJECTION",
      competitor: null,
      category: "TIMING",
      content: `## "Not the right time" / "Call me next quarter"

### Uncover the Real Issue:
"I appreciate that. Can I ask - is it truly timing, or is there something else holding you back?"

### Loss Framing:
"I respect that. Just so you know - while you wait, every lead that comes in after-hours or weekends is going to voicemail. How many potential deals is that per month?"

### Urgency Creator:
"We're booking 2-week pilots right now. If timing shifts next month, we'll have a waitlist. Want me to reserve a spot just in case?"`,
      talkingPoints: ["Every day you wait is revenue left on the table", "Competitors are moving now - first mover advantage", "Pilot eliminates risk + proves value before commitment"],
    },
  ];

  for (const card of battleCards) {
    await prisma.battleCard.create({ data: card });
  }
  console.log(`✓ Created ${battleCards.length} battle cards\n`);

  // 7. Follow-Up Sequences
  console.log('🔄 Creating automated follow-up sequences...');

  const sequences = [
    {
      name: "No Answer Follow-Up",
      trigger: "NO_ANSWER",
      isActive: true,
      steps: [
        {
          delayMinutes: 0,
          channel: "SMS",
          content: "Hi {firstName}, just tried calling about {companyName}. When's a good time to connect?",
        },
        {
          delayMinutes: 120,
          channel: "SMS",
          content: "Still interested in learning how we can help {companyName}? Let me know!",
        },
        {
          delayMinutes: 1440,
          channel: "CALL",
          content: "Follow-up call attempt",
        },
      ],
    },
    {
      name: "Demo Booked Confirmation",
      trigger: "DEMO_BOOKED",
      isActive: true,
      steps: [
        {
          delayMinutes: 5,
          channel: "SMS",
          content: "Thanks for booking! Confirm you got the calendar invite for {demoTime}. See you then!",
        },
        {
          delayMinutes: 1440,
          channel: "SMS",
          content: "Quick reminder: We're meeting tomorrow at {demoTime}. Looking forward to it!",
        },
        {
          delayMinutes: 1500,
          channel: "SMS",
          content: "Meeting in 1 hour. Calendar link sent. See you soon!",
        },
      ],
    },
  ];

  for (const seq of sequences) {
    await prisma.followUpSequence.create({ data: seq });
  }
  console.log(`✓ Created ${sequences.length} follow-up sequences\n`);

  // 8. Lead Assignment Rules
  console.log('🎯 Creating smart lead assignment rules...');

  const rules = [
    {
      name: "High-Priority Leads",
      priority: 0,
      isActive: true,
      conditions: { priorityTier: "A+" },
      assignTo: "ROUND_ROBIN",
      maxLeadsPerDay: null,
    },
    {
      name: "Roofing Leads",
      priority: 1,
      isActive: true,
      conditions: { vertical: "Roofing" },
      assignTo: "ROUND_ROBIN",
      maxLeadsPerDay: 20,
    },
  ];

  for (const rule of rules) {
    await prisma.leadAssignmentRule.create({ data: rule });
  }
  console.log(`✓ Created ${rules.length} lead assignment rules\n`);

  console.log('✅ Power Tools seed completed!\n');
  console.log('Next steps:');
  console.log('1. Navigate to /dashboard to see the real-time leaderboard');
  console.log('2. Check /power-tools for battle cards & productivity features');
  console.log('3. Start making calls and watch AI coaching in action! 🔥\n');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding Power Tools:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
