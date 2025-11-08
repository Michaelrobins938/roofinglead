#!/usr/bin/env tsx
/**
 * Idempotent seed for Power Tools data
 * Run: npm run seed:power-tools
 */

import { PrismaClient } from '@prisma/client';
import { startOfWeek, addDays } from 'date-fns';

const prisma = new PrismaClient();

async function ensureScriptSnippets() {
  console.log('Creating soft-sell script snippets...');
  const items = [
    {
      title: 'Quick one: Save 6 hrs/wk opener',
      category: 'OPENER',
      snippet:
        "Quick one: we cut no-show rates for similar shops by 18% without adding headcount. Worth 5 minutes to see if that's replicable for you?",
      kpiImpact: 'Save 6 hrs/wk',
    },
    {
      title: 'Zero-maintenance setup (Self-Interest)',
      category: 'VALUE_PROP',
      snippet:
        "I'll set this up so your team spends 0 minutes maintaining it. You keep authors on pages, not in spreadsheets.",
      kpiImpact: 'Zero admin overhead',
    },
    {
      title: 'Social proof + curiosity opener',
      category: 'OPENER',
      snippet:
        'We just helped three dental practices in Dallas turn their no-show problem into a marketing asset. Mind if I show you the before/after?',
      kpiImpact: '+18% show rate',
    },
    {
      title: 'Price objection handler',
      category: 'OBJECTION_HANDLER',
      snippet:
        "Totally fair. What if we broke this into the cost per patient who actually shows up? Most practices find it's under $2 per conversion.",
      kpiImpact: 'Reframe cost + value',
    },
    {
      title: 'Time objection handler',
      category: 'OBJECTION_HANDLER',
      snippet:
        "I get it. That's exactly why we built the 15-minute onboarding. Your team won't touch it after day one — it runs itself.",
      kpiImpact: 'Remove friction',
    },
    {
      title: 'Soft close (urgency)',
      category: 'CLOSE',
      snippet:
        "I've got two slots left this week for implementation. Want me to hold one for you while you think it over?",
      kpiImpact: 'Create urgency',
    },
  ];

  for (const data of items) {
    const existing = await prisma.scriptSnippet.findFirst({ where: { title: data.title } });
    if (existing) {
      await prisma.scriptSnippet.update({ where: { id: existing.id }, data });
    } else {
      await prisma.scriptSnippet.create({ data });
    }
  }
  console.log(`Ensured ${items.length} script snippets`);
}

async function ensureContentSchedule() {
  console.log('Creating content cadence schedule...');
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const items = [
    {
      scheduledAt: addDays(weekStart, 1),
      content: 'Launch: New AI Demo Flow (LinkedIn + Email)',
      contentType: 'POST',
      channel: 'LINKEDIN',
      visibility: 'EXTERNAL',
    },
    {
      scheduledAt: addDays(weekStart, 2),
      content: 'Quiet window: Internal build sprint',
      contentType: 'QUIET',
      channel: 'INTERNAL',
      visibility: 'INTERNAL',
    },
    {
      scheduledAt: addDays(weekStart, 3),
      content: 'Case study email: 18% no-show reduction',
      contentType: 'EMAIL',
      channel: 'EMAIL',
      visibility: 'EXTERNAL',
    },
    {
      scheduledAt: addDays(weekStart, 4),
      content: 'Quiet window: Team planning session',
      contentType: 'QUIET',
      channel: 'INTERNAL',
      visibility: 'INTERNAL',
    },
    {
      scheduledAt: addDays(weekStart, 5),
      content: 'Call campaign: Q1 pipeline review',
      contentType: 'CALL_CAMPAIGN',
      channel: 'SMS',
      visibility: 'EXTERNAL',
    },
  ];

  for (const data of items) {
    const existing = await prisma.contentSchedule.findFirst({
      where: { scheduledAt: data.scheduledAt, content: data.content },
    });
    if (existing) {
      await prisma.contentSchedule.update({ where: { id: existing.id }, data });
    } else {
      await prisma.contentSchedule.create({ data });
    }
  }
  console.log(`Ensured ${items.length} content schedule items`);
}

async function ensureReputationScores() {
  console.log('Creating sample reputation scores...');
  const firstUser = await prisma.user.findFirst();
  if (!firstUser) {
    console.log('No users found - skipping reputation scores');
    return;
  }

  const thisWeek = startOfWeek(new Date(), { weekStartsOn: 1 });
  const lastWeek = addDays(thisWeek, -7);
  const twoWeeksAgo = addDays(thisWeek, -14);

  const items = [
    { userId: firstUser.id, weekOf: thisWeek, avgResponseMin: 12, promiseKeptRate: 94.5, npsScore: 72, publicWins: 3, totalInteractions: 47 },
    { userId: firstUser.id, weekOf: lastWeek, avgResponseMin: 18, promiseKeptRate: 88.2, npsScore: 65, publicWins: 2, totalInteractions: 52 },
    { userId: firstUser.id, weekOf: twoWeeksAgo, avgResponseMin: 25, promiseKeptRate: 91.0, npsScore: 68, publicWins: 1, totalInteractions: 39 },
  ];

  for (const data of items) {
    await prisma.reputationScore.upsert({
      where: { userId_weekOf: { userId: data.userId, weekOf: data.weekOf } },
      update: {
        avgResponseMin: data.avgResponseMin,
        promiseKeptRate: data.promiseKeptRate,
        npsScore: data.npsScore,
        publicWins: data.publicWins,
        totalInteractions: data.totalInteractions,
      },
      create: data,
    });
  }
  console.log(`Ensured ${items.length} reputation scores`);
}

async function ensureSmsTemplates() {
  console.log('Creating SMS quick response templates...');
  const items = [
    {
      name: 'Post-Call Follow-Up',
      category: 'FOLLOW_UP',
      content:
        "Hi {firstName}, just tried calling you about {companyName}. When's a good time to connect? - {myName}",
      variables: ['firstName', 'companyName', 'myName'],
    },
    {
      name: 'Demo Confirmation',
      category: 'CONFIRMATION',
      content:
        "Hi {firstName}! Confirming our demo tomorrow at {time}. Looking forward to showing you how we can help {companyName}!",
      variables: ['firstName', 'time', 'companyName'],
    },
    {
      name: 'Demo Reminder',
      category: 'REMINDER',
      content: "Quick reminder: We're meeting in 1 hour at {time}. Calendar invite sent. See you soon!",
      variables: ['time'],
    },
    {
      name: 'Running Late',
      category: 'REMINDER',
      content: 'Running 5 min late - joining shortly. Thanks for your patience!',
      variables: [],
    },
    {
      name: 'Price Objection Response',
      category: 'OBJECTION',
      content:
        "I understand budget is a concern. Most of our clients see 3-5x ROI within 60 days. Can we hop on a quick call to show you the numbers?",
      variables: [],
    },
  ];

  for (const data of items) {
    const existing = await prisma.smsTemplate.findFirst({ where: { name: data.name } });
    if (existing) {
      await prisma.smsTemplate.update({ where: { id: existing.id }, data });
    } else {
      await prisma.smsTemplate.create({ data });
    }
  }
  console.log(`Ensured ${items.length} SMS templates`);
}

async function ensureBattleCards() {
  console.log('Creating battle cards...');
  const items = [
    {
      title: 'CallRail Comparison',
      cardType: 'COMPETITOR',
      competitor: 'CallRail',
      category: 'FEATURE_COMPARISON',
      content: `## CallRail vs. Forsythe AI Voice Agents

### What CallRail Does:
- Call tracking & analytics
- Basic call routing
- Recording & transcription
- BUT: No AI calling, no auto-qualification, no booking

### What We Do Better:
- AI calls leads in 2-5 min (they don't call at all)
- 24/7 AI qualification & booking (they just track)
- 70% contact rate vs 35% manual
- Instant response prevents lead loss

### Positioning:
"CallRail tells you what happened. We make it happen by calling, qualifying, and booking while your competitors are still looking at reports."`,
      talkingPoints: [
        'CallRail = passive tracking. We = active conversion.',
        '2-5 min AI response vs waiting for staff to call back',
        'We close the loop: capture + call + qualify + book',
      ],
    },
    {
      title: 'Price Objection Handler',
      cardType: 'OBJECTION',
      competitor: null,
      category: 'PRICE',
      content: `## "It's too expensive"

### Acknowledge & Reframe:
"I totally understand. Let me put this in perspective..."

### ROI Math:
- Your current cost: Lost leads from slow response
- Example: 80 leads/mo, 35% contact rate = 28 connects
- With us: 80 leads, 70% contact rate = 56 connects
- That's 28 extra conversations per month

### Close:
"If just ONE of those 28 extra conversations closes, does it cover the investment?"

(Spoiler: It does. Average deal value makes this a no-brainer.)`,
      talkingPoints: [
        "Not an expense - it's insurance against lost revenue",
        'One extra job typically covers the entire year',
        'Your competitors are losing the same leads. First to respond wins.',
      ],
    },
    {
      title: 'Timing Objection Handler',
      cardType: 'OBJECTION',
      competitor: null,
      category: 'TIMING',
      content: `## "Not the right time" / "Call me next quarter"

### Uncover the Real Issue:
"I appreciate that. Can I ask - is it truly timing, or is there something else holding you back?"

### Loss Framing:
"I respect that. Just so you know - while you wait, every lead that comes in after-hours or weekends is going to voicemail. How many potential deals is that per month?"

### Urgency Creator:
"We're booking 2-week pilots right now. If timing shifts next month, we'll have a waitlist. Want me to reserve a spot just in case?"`,
      talkingPoints: [
        'Every day you wait is revenue left on the table',
        'Competitors are moving now - first mover advantage',
        'Pilot eliminates risk + proves value before commitment',
      ],
    },
  ];

  for (const data of items) {
    const existing = await prisma.battleCard.findFirst({ where: { title: data.title } });
    if (existing) {
      await prisma.battleCard.update({ where: { id: existing.id }, data });
    } else {
      await prisma.battleCard.create({ data });
    }
  }
  console.log(`Ensured ${items.length} battle cards`);
}

async function ensureFollowUpSequences() {
  console.log('Creating automated follow-up sequences...');
  const items = [
    {
      name: 'No Answer Follow-Up',
      trigger: 'NO_ANSWER',
      isActive: true,
      steps: [
        { delayMinutes: 0, channel: 'SMS', content: "Hi {firstName}, just tried calling about {companyName}. When's a good time to connect?" },
        { delayMinutes: 120, channel: 'SMS', content: 'Still interested in learning how we can help {companyName}? Let me know!' },
        { delayMinutes: 1440, channel: 'CALL', content: 'Follow-up call attempt' },
      ],
    },
    {
      name: 'Demo Booked Confirmation',
      trigger: 'DEMO_BOOKED',
      isActive: true,
      steps: [
        { delayMinutes: 5, channel: 'SMS', content: 'Thanks for booking! Confirm you got the calendar invite for {demoTime}. See you then!' },
        { delayMinutes: 1440, channel: 'SMS', content: "Quick reminder: We're meeting tomorrow at {demoTime}. Looking forward to it!" },
        { delayMinutes: 1500, channel: 'SMS', content: 'Meeting in 1 hour. Calendar link sent. See you soon!' },
      ],
    },
  ];

  for (const data of items) {
    const existing = await prisma.followUpSequence.findFirst({ where: { name: data.name } });
    if (existing) {
      await prisma.followUpSequence.update({ where: { id: existing.id }, data });
    } else {
      await prisma.followUpSequence.create({ data });
    }
  }
  console.log(`Ensured ${items.length} follow-up sequences`);
}

async function ensureLeadAssignmentRules() {
  console.log('Creating smart lead assignment rules...');
  const items = [
    { name: 'High-Priority Leads', priority: 0, isActive: true, conditions: { priorityTier: 'A+' }, assignTo: 'ROUND_ROBIN', maxLeadsPerDay: null },
    { name: 'Roofing Leads', priority: 1, isActive: true, conditions: { vertical: 'Roofing' }, assignTo: 'ROUND_ROBIN', maxLeadsPerDay: 20 },
  ];

  for (const data of items) {
    const existing = await prisma.leadAssignmentRule.findFirst({ where: { name: data.name } });
    if (existing) {
      await prisma.leadAssignmentRule.update({ where: { id: existing.id }, data });
    } else {
      await prisma.leadAssignmentRule.create({ data });
    }
  }
  console.log(`Ensured ${items.length} lead assignment rules`);
}

async function main() {
  console.log('Seeding Power Tools data...\n');
  await ensureScriptSnippets();
  await ensureContentSchedule();
  await ensureReputationScores();
  await ensureSmsTemplates();
  await ensureBattleCards();
  await ensureFollowUpSequences();
  await ensureLeadAssignmentRules();

  console.log('\nPower Tools seed completed!');
  console.log('Next steps:');
  console.log('1. Navigate to /dashboard to see the real-time leaderboard');
  console.log('2. Check /power-tools for battle cards & productivity features');
  console.log('3. Start making calls and watch AI coaching in action!');
}

main()
  .catch((e) => {
    console.error('Error seeding Power Tools:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

