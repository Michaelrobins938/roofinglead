import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

function roleForVertical(vertical?: string | null) {
  const v = (vertical || "").toLowerCase();
  if (/dental|orthodont|dermat|clinic|medical/.test(v)) return ["Office Manager", "Front Desk Lead", "Practice Manager"];
  if (/vet|animal/.test(v)) return ["Front Desk Lead", "Practice Manager"];
  if (/auto|collision|repair/.test(v)) return ["Service Manager", "Front Desk"];
  if (/property|real\s*estate|title/.test(v)) return ["Office Manager", "GM"];
  if (/home|plumbing|electric|hvac|roof/.test(v)) return ["Dispatcher", "Service Manager"];
  return ["Owner/GM", "Operations"];
}

function approachForVertical(vertical?: string | null) {
  const v = (vertical || "").toLowerCase();
  if (/dental/.test(v)) return "Lead with new-patient intake, insurance, and after-hours coverage. Emphasize no added front-desk load and booked consults.";
  if (/vet|animal/.test(v)) return "Stress surge handling, triage (ER vs routine), and immediate pickup to reduce voicemail and walkaways.";
  if (/auto|collision|repair/.test(v)) return "Focus on answering every inbound, qualifying jobs, collecting VIN/issue, and scheduling estimates fast.";
  if (/property|real\s*estate|title/.test(v)) return "Highlight immediate pickup, routing to the right team, and consistent client updates.";
  if (/home|plumbing|electric|hvac|roof/.test(v)) return "Pitch 24/7 answering, job qualification, and calendar windows for dispatch efficiency.";
  return "Open with 24/7 immediate pickup, intelligent routing, and appointment booking to eliminate missed opportunities.";
}

function pitfallsForVertical(vertical?: string | null) {
  const v = (vertical || "").toLowerCase();
  if (/dental/.test(v)) return [
    "Don’t overpromise insurance verification turnaround.",
    "Confirm emergency escalation path before claiming 24/7 triage.",
  ];
  if (/vet|animal/.test(v)) return [
    "Avoid medical advice claims; focus on triage + routing.",
    "Clarify on-call vs routine after-hours flow.",
  ];
  if (/auto|collision|repair/.test(v)) return [
    "Don’t commit to parts/repair timelines; focus on scheduling.",
    "Confirm after-hours message handling if no booking windows.",
  ];
  if (/home|plumbing|electric|hvac|roof/.test(v)) return [
    "Avoid quoting prices; book estimate windows instead.",
    "Confirm emergency escalation numbers before promising dispatch.",
  ];
  return [
    "Avoid guarantees on SLAs not yet configured.",
    "Confirm transfer numbers and calendar rules first.",
  ];
}

function scriptForVertical(vertical?: string | null) {
  const v = (vertical || "").toLowerCase();
  if (/dental/.test(v)) return `Intro: Hi, this is [Your Name] with Forsythe - we help dental offices answer every call and book consults without adding front-desk load.
Discovery: When do you see the most missed calls - mornings or late afternoons?
Value: Our AI receptionist answers 24/7 in your tone, captures intake, and books new patients.
Close: Can we do a 10-minute demo tailored to your front-desk flow, later today or tomorrow?`;
  if (/vet|animal/.test(v)) return `Intro: Hi, this is [Your Name] with Forsythe - we help clinics handle surge volume and triage urgent vs routine calls.
Discovery: Do call spikes around lunch or 4pm lead to voicemail?
Value: We answer immediately, triage EMERGENCY vs ROUTINE, and route per your rules.
Close: Open to a quick 10-minute walkthrough this week?`;
  if (/auto|collision|repair/.test(v)) return `Intro: Hi, this is [Your Name] with Forsythe - we help auto shops qualify jobs and schedule estimates fast.
Discovery: Are you missing calls when techs are with customers?
Value: We answer 24/7, capture job details, and book estimates.
Close: Does tomorrow morning or afternoon work for a quick demo?`;
  if (/home|plumbing|electric|hvac|roof/.test(v)) return `Intro: Hi, this is [Your Name] with Forsythe - we help home service teams answer every call and book dispatch windows.
Discovery: What's your after-hours process today?
Value: Our dispatcher answers 24/7, qualifies jobs, and books time windows.
Close: Can we do a 10-minute fit check this week?`;
  return `Intro: Hi, this is [Your Name] with Forsythe - we make sure every inbound call is answered and routed 24/7.
Discovery: Where do missed calls or voicemails create the most friction today?
Value: Our AI receptionist follows your script, books appointments, and logs every interaction.
Close: Would a quick 10-minute demo this week be useful?`;
}

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    const account = await prisma.account.findUnique({
      where: { id },
      include: { contacts: true, deals: true },
    });
    
    // If account doesn't exist, return default advisor data
    if (!account) {
      console.log(`Account ${id} not found, returning default advisor data`);
      return NextResponse.json({
        success: true,
        data: {
          account: {
            id,
            name: "Unknown Account",
            city: null,
            vertical: "general",
            priorityTier: "C",
            website: null,
          },
          whoToSpeakTo: [{ name: "Owner/Decision Maker", role: "Owner/Decision Maker" }],
          suggestedApproach: "General approach for unknown accounts - focus on value proposition and ROI demonstration.",
          script: `Intro: Hi, this is [Your Name] with Forsythe - we help businesses like yours optimize their sales and customer acquisition processes.
Discovery: What are your biggest challenges right now with lead generation and customer acquisition?
Value: We provide AI-powered tools that can help streamline your processes and improve results.
Close: Would you be open to a quick 10-minute overview of how we could help your business?`,
          hints: [
            "Start with discovery questions to understand their needs",
            "Focus on value and ROI rather than features",
            "Ask for a specific time to follow up if they're not ready to talk now"
          ],
          pitfalls: [
            "Don't assume you know their industry - ask questions",
            "Avoid technical jargon without context",
            "Don't push too hard if they're not interested"
          ]
        }
      });
    }

    const recommendedRoles = roleForVertical(account.vertical);
    const keyContacts = (account.contacts || []).filter((c) =>
      (c.role || "").toLowerCase().includes("owner") ||
      recommendedRoles.some((r) => (c.role || "").toLowerCase().includes(r.toLowerCase()))
    ).slice(0, 3);

    const advisor = {
      account: {
        id: account.id,
        name: account.name,
        city: account.city,
        vertical: account.vertical,
        priorityTier: account.priorityTier,
        website: account.website,
      },
      whoToSpeakTo: keyContacts.length > 0 ? keyContacts : recommendedRoles.map((r) => ({ name: r, role: r })),
      suggestedApproach: approachForVertical(account.vertical),
      script: scriptForVertical(account.vertical),
      hints: [
        "Mirror the practice's tone — formal for medical, friendly for retail.",
        "Lead with outcomes (answered calls, booked appointments), then configurables.",
      ],
      pitfalls: pitfallsForVertical(account.vertical),
    };

    return NextResponse.json({ success: true, data: advisor });
  } catch (error) {
    console.error("Advisor error:", error);
    return NextResponse.json({ error: "Failed to build advisor" }, { status: 500 });
  }
}