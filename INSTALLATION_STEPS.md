# Installation Steps - Power Tools

## Quick Start (3 commands)

```bash
# 1. Install dependencies
cd app
npm install sonner date-fns

# 2. Update database schema
npx prisma db push

# 3. Seed example data
npx tsx scripts/seed-power-tools.ts
```

Then navigate to **http://localhost:3000/power-tools** in your dashboard.

---

## What Just Happened

### ✅ Created

**6 New Database Models** (in `prisma/schema.prisma`):
- `CallMetrics` - Talk:listen ratio tracking
- `ScriptSnippet` - Soft-sell script blocks
- `ContentSchedule` - Absence/presence cadence
- `PostMortem` - Credit router (manage up)
- `ReputationScore` - Weekly reputation tracking
- `RoadmapItem` - Rival fogger (internal/external visibility)

**6 Strategic Components** (in `src/components/features/`):
- `TalkListenMeter.tsx` - Call analytics widget
- `SoftSellSnippets.tsx` - Script snippet library
- `ContentCadence.tsx` - Weekly content scheduler
- `CreditRouter.tsx` - Post-mortem template
- `ReputationScorecard.tsx` - Reputation tracker
- `RivalFogger.tsx` - Roadmap visibility system

**7 API Endpoints** (in `src/app/api/`):
- `/api/call-metrics` - GET/POST call metrics
- `/api/script-snippets` - GET/POST snippets
- `/api/script-snippets/[id]/use` - POST increment usage
- `/api/content-schedule` - GET/POST content items
- `/api/post-mortems` - GET/POST deal reviews
- `/api/reputation-scores` - GET/POST reputation data
- `/api/roadmap-items` - GET/POST/PATCH/DELETE roadmap

**1 Dashboard Page** (`src/app/(dashboard)/power-tools/page.tsx`):
- Unified view of all 6 power tools
- Executive brief from Robert Greene principles
- Guardrails section

**Navigation Update** (`src/lib/navigation.ts`):
- Added "Power Tools" to sidebar under "Tools" category

**Seed Script** (`scripts/seed-power-tools.ts`):
- 6 soft-sell script snippets
- 5 content cadence items (this week)
- 6 roadmap items (mix of internal/external)
- 3 weeks of reputation scores

---

## Dependencies to Install

```bash
npm install sonner date-fns
```

**sonner** - Toast notifications for copy actions and updates
**date-fns** - Date utilities for calendar/schedule features

---

## Database Schema Changes

Run this to apply:
```bash
npx prisma db push
```

This will create 6 new tables in your database. Safe to run—no data loss.

---

## Verify Installation

1. Start dev server:
   ```bash
   npm run dev
   ```

2. Navigate to: **http://localhost:3000/power-tools**

3. You should see:
   - Executive brief card (gold gradient)
   - Talk:Listen Meter (left)
   - Soft-Sell Snippets (right)
   - Content Cadence calendar
   - Credit Router (left)
   - Reputation Scorecard (right)
   - Rival Fogger roadmap
   - Guardrails (red border)

---

## Troubleshooting

### "Module not found: Can't resolve 'sonner'"
```bash
npm install sonner
```

### "Module not found: Can't resolve 'date-fns'"
```bash
npm install date-fns
```

### "Table does not exist"
```bash
npx prisma db push
npx tsx scripts/seed-power-tools.ts
```

### Power Tools not in sidebar
Clear cache and restart dev server:
```bash
# Stop server (Ctrl+C)
rm -rf .next
npm run dev
```

---

## Optional: Add npm script

Add to `package.json` scripts:
```json
{
  "scripts": {
    "seed:power-tools": "tsx scripts/seed-power-tools.ts"
  }
}
```

Then run:
```bash
npm run seed:power-tools
```

---

## Next Steps

1. **Customize snippets**: Edit seed script or add via UI (coming soon)
2. **Wire call logging**: Connect Talk:Listen Meter to Retell call events
3. **Auto-calculate reputation**: Integrate with CRM activity data
4. **Public roadmap**: Create `/roadmap` page for external visibility only

---

## Architecture

```
Power Tools Page
├── Executive Brief (static card)
├── Talk:Listen Meter → /api/call-metrics
├── Soft-Sell Snippets → /api/script-snippets
├── Content Cadence → /api/content-schedule
├── Credit Router → /api/post-mortems
├── Reputation Scorecard → /api/reputation-scores
├── Rival Fogger → /api/roadmap-items
└── Guardrails (static card)
```

All data persists to Prisma database (SQLite dev, PostgreSQL prod).

---

**Need help? Check POWER_TOOLS_README.md for full docs.**
