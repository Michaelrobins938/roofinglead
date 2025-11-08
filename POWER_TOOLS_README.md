# Power Tools - Strategic Moves for Forsythe Dashboard

**Power → Ops. No-fluff execution from Robert Greene principles.**

---

## What You Just Got

6 strategic tools wired directly into your Forsythe dashboard to turn power principles into operational moves:

### 1. **Talk:Listen Meter** 📞
- **What**: Real-time call analytics showing your talk:listen ratio
- **Why**: Ratio >60% = talk too much. Silence = leverage.
- **Where**: Tracks talk time, listen time, question count, pause count per call
- **Power Move**: Ask one sharp question → stop talking for 7 seconds

### 2. **Soft-Sell Script Blocks** ✨
- **What**: Reusable snippets that lead with KPIs, not features
- **Why**: Appeal to self-interest (save time, drive status, produce money)
- **Where**: Categories: Opener, Value Prop, Objection Handler, Close
- **Power Move**: One-click copy. Snippet tracks usage count.

### 3. **Absence/Presence Content Cadence** 📅
- **What**: Weekly scheduler with visibility controls (internal vs. external)
- **Why**: Alternate high-signal drops (presence) with quiet build (absence)
- **Where**: Calendar grid showing posts, emails, campaigns, quiet windows
- **Power Move**: 2-3 signals/week + intentional quiet = stay interesting

### 4. **Credit Router (Manage Up)** 🏆
- **What**: Post-mortem template that credits sponsors first, team second
- **Why**: Never outshine the master. Politics handled, momentum intact.
- **Where**: Deal reviews with sponsor credit, team credit, lessons learned
- **Power Move**: Do great work → let leaders own the room

### 5. **Reputation Scorecard** 🏅
- **What**: Weekly tracking of response time, promise-kept rate, NPS, public wins
- **Why**: Reputation is capital. Treat like ARR.
- **Where**: Graded metrics (A+/A/B/C) with historical trends
- **Power Move**: <15m response = leverage. >60m = invisible.

### 6. **Rival Fogger (Roadmap Visibility)** 🔒
- **What**: Roadmap with internal/external toggle
- **Why**: Transparency is internal. Mystery is external.
- **Where**: Internal = real Jira epics. External = themes only.
- **Power Move**: Keep rivals guessing. Formlessness wins.

---

## Installation & Setup

### 1. Update Database Schema
```bash
cd app
npx prisma db push
```

This creates the new tables:
- `CallMetrics`
- `ScriptSnippet`
- `ContentSchedule`
- `PostMortem`
- `ReputationScore`
- `RoadmapItem`

### 2. Seed Example Data
```bash
cd app
npx tsx scripts/seed-power-tools.ts
```

Seeds:
- 6 soft-sell script snippets
- 5 content cadence items for this week
- 6 roadmap items (3 internal, 3 external)
- 3 weeks of reputation scores

### 3. Navigate to Power Tools
Open your dashboard and click **Power Tools** in the sidebar (under "Tools" section).

---

## Executive Brief (Power → Ops)

### Core Principles

**Transparency is internal, mystery is external.**
Be crystal with your team; keep rivals guessing. Publish intents to staff, ship outcomes to market.

**Silence ≠ weakness; it's leverage.**
Talk less in meetings and on calls. When you speak, it lands. (Over-talking signals insecurity.)

**Formlessness wins.**
Adapt tactics fast; keep brand vision stable. Rigid = predictable = stale.

**Attention is currency.**
Alternate presence (launches, spikes) with absence (quiet build) to stay interesting.

**Reputation is capital.**
Guard it, invest in it, and spend it on bold moves that buy more attention.

**Never (usually) outshine the master.**
Manage up: do great work, let leaders own the room, keep your credit calibrated—not invisible.

**Despise the free lunch.**
Pay well; expect value. "Free" is the most expensive line item in morale.

**Appeal to self-interest, not mercy.**
Every ask must save time, drive status, or produce money for the other party.

**Seduction = soft sell.**
People don't want your thing. Lower defenses with social proof, curiosity, and lateral entry—not the hard pitch.

**Master outward focus.**
Less "my feelings," more "their incentives." Markets are psychology in a trench coat.

---

## Call & Copy Snippets (drop-in examples)

### Opener (Soft Sell)
```
"Quick one: we cut no-show rates for similar shops by 18% without adding headcount. Worth 5 minutes to see if that's replicable for you?"
```

### Appeal to Self-Interest (Email)
```
"I'll set this up so your team spends 0 minutes maintaining it. You keep authors on pages, not in spreadsheets."
```

### Meeting Silence Play
Ask one sharp question → stop talking for 7 seconds. People fill silence; you learn leverage.

---

## Guardrails

**Don't "mystery" your own people.**
Confusion isn't charisma.

**"Controversy" must be non-fatal (tasteful edge), or it's just self-harm.**

**Free favors create hidden ledgers.**
Pay cleanly; demand cleanly.

**Never outshine the master (usually).**
Manage up with calibration, not invisibility.

---

## API Endpoints (for custom integrations)

All endpoints require authentication.

### Call Metrics
- `GET /api/call-metrics?userId={id}&limit={n}` - Fetch call metrics
- `POST /api/call-metrics` - Log new call metric
  ```json
  {
    "callLogId": "abc123",
    "talkTimeMs": 120000,
    "listenTimeMs": 180000,
    "questionCount": 8,
    "pauseCount": 12
  }
  ```

### Script Snippets
- `GET /api/script-snippets?category={OPENER|VALUE_PROP|OBJECTION_HANDLER|CLOSE}` - Fetch snippets
- `POST /api/script-snippets` - Create snippet
- `POST /api/script-snippets/{id}/use` - Increment usage count

### Content Schedule
- `GET /api/content-schedule?weekStart={ISO date}` - Fetch week schedule
- `POST /api/content-schedule` - Create content item

### Post-Mortems
- `GET /api/post-mortems?limit={n}` - Fetch post-mortems
- `POST /api/post-mortems` - Create post-mortem

### Reputation Scores
- `GET /api/reputation-scores?userId={id}&limit={n}` - Fetch scores
- `POST /api/reputation-scores` - Create/update score (upsert by userId + weekOf)

### Roadmap Items
- `GET /api/roadmap-items?visibility={INTERNAL|EXTERNAL}` - Fetch items
- `POST /api/roadmap-items` - Create item
- `PATCH /api/roadmap-items/{id}` - Update item (e.g., toggle visibility)
- `DELETE /api/roadmap-items/{id}` - Delete item

---

## File Structure

```
app/
├── src/
│   ├── app/
│   │   ├── (dashboard)/
│   │   │   └── power-tools/page.tsx          # Main Power Tools page
│   │   └── api/
│   │       ├── call-metrics/route.ts
│   │       ├── script-snippets/
│   │       │   ├── route.ts
│   │       │   └── [id]/use/route.ts
│   │       ├── content-schedule/route.ts
│   │       ├── post-mortems/route.ts
│   │       ├── reputation-scores/route.ts
│   │       └── roadmap-items/
│   │           ├── route.ts
│   │           └── [id]/route.ts
│   ├── components/
│   │   └── features/
│   │       ├── TalkListenMeter.tsx
│   │       ├── SoftSellSnippets.tsx
│   │       ├── ContentCadence.tsx
│   │       ├── CreditRouter.tsx
│   │       ├── ReputationScorecard.tsx
│   │       └── RivalFogger.tsx
│   └── lib/
│       └── navigation.ts                     # Added Power Tools to nav
├── prisma/
│   └── schema.prisma                         # Added 6 new models
└── scripts/
    └── seed-power-tools.ts                   # Seed example data
```

---

## Tech Stack

- **Framework**: Next.js 15.5.6 (App Router)
- **Database**: Prisma 6.1.0 (SQLite dev / PostgreSQL prod)
- **UI**: Tailwind CSS + shadcn/ui + Enhanced Components
- **State**: React hooks (useState, useEffect)
- **Date Utils**: date-fns
- **Notifications**: Sonner (toast)

---

## Roadmap (Internal)

- [ ] Call recording parser to auto-populate Talk:Listen Meter
- [ ] AI snippet generator (feed it a KPI → get 3 soft-sell variants)
- [ ] Slack/Teams integration for content cadence notifications
- [ ] Post-mortem auto-trigger on deal stage change (WON/LOST)
- [ ] Reputation score auto-calc from call logs + CRM data
- [ ] Public roadmap page (external view only, no auth required)

---

## Credits

**Built for**: Forsythe Publishing & Marketing
**Framework**: Robert Greene's *48 Laws of Power* + *Art of Seduction*
**Translated to ops by**: Claude Code
**Philosophy**: Power → Ops. Ship outcomes, not wallpaper.

---

**Questions? Check the guardrails. Then ship it.** 🔥
