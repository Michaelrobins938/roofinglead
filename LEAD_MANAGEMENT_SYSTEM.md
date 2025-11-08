# High-Value Lead Management System

This system manages a revolving door of new local leads based on high ticket and high conversion prospects for AI automation and agent/receptionist services.

## Overview

The lead management system includes:
- Lead scoring based on ticket value and conversion probability
- Automated rollover of low-performing leads to dormant status
- Priority management for high-value prospects
- Service type determination (AI Agent vs AI Receptionist)
- Automated follow-up sequences for different prospect types
- Online research and scraping of front desk/receptionist job postings
- SEO keyword targeting for AI automation services
- Integration with AI voice agent systems

## Key Features

### 1. Lead Scoring
- **Ticket Value**: Estimated deal size (e.g., $500, $1000, $2000+)
- **Conversion Probability**: Likelihood to convert (0-1)
- **Combined Score**: Weighted combination of both scores
- **Prospect Tier**: A+, A, B+, etc. based on combined score

### 2. Service Type Determination
- Automatically identifies whether prospects are more likely to be interested in AI Agent or AI Receptionist services
- Uses industry vertical and notes to make determinations
- Options: "AI Agent", "AI Receptionist", "Both"

### 3. Automated Rollover
- Moves low-performing leads to dormant status after 30+ days of inactivity
- Prioritizes high-value prospects (ticket value ≥ $1000 OR conversion probability ≥ 70%)
- Updates `lastRolloverDate` to track when leads were last processed

### 4. Follow-Up Sequences
- Tailored sequences for AI Agent prospects (sales-focused businesses)
- Tailored sequences for AI Receptionist prospects (service-focused businesses)
- Intensive sequences for high-value prospects

## Database Schema Changes

Added the following fields to the `Account` model:
- `ticketValue`: Estimated deal size (Int?)
- `conversionProbability`: Conversion likelihood score (Float?) 
- `prospectTier`: NEW, A+, A, B+, etc. (String?)
- `serviceType`: AI Agent, AI Receptionist, or both (String?)
- `lastRolloverDate`: Date when lead was moved to new prospects list (DateTime?)

## API Endpoints

### Lead Scoring
- `POST /api/leads/score` - Runs the lead scoring and rollover system
- `GET /api/leads/score` - Returns current lead statistics

### AI Automation
- `POST /api/leads/automation` - Runs the AI agent/receptionist automation workflow
- `GET /api/leads/automation` - Returns current automation statistics

### Research & SEO
- `POST /api/research/job-postings` - Runs job posting research and converts to leads
- `GET /api/research/job-postings` - Returns job posting research statistics
- `POST /api/research/automation` - Runs research-to-automation pipeline
- `GET /api/research/automation` - Returns research-to-automation statistics

## Service Functions

### Lead Processing Service
The `src/lib/lead-processing-service.ts` file provides:

- `processNewLead(accountId)`: Processes a single new lead, assigning scores and service type
- `processAllNewLeads()`: Processes all unprocessed leads in the system

These functions can be used in your import scripts to automatically process leads when they're added to the system.

## How to Use

### 1. Running the Scoring System
The scoring system can be run automatically via a cron job or manually:

```bash
# Run via API call (requires proper authentication)
curl -X POST http://localhost:3000/api/leads/score -H "Authorization: Bearer YOUR_SECRET"
```

Or run the script directly:
```bash
cd app
npx tsx scripts/lead-scoring-system.ts
```

### 2. Running the Automation System
```bash
# Run via API call (requires proper authentication)
curl -X POST http://localhost:3000/api/leads/automation -H "Authorization: Bearer YOUR_SECRET"
```

Or run the script directly:
```bash
cd app
npx tsx scripts/ai-automation-workflow.ts
```

### 3. Integrating with Lead Import
To automatically process new leads when importing:

```typescript
import { processNewLead } from '../lib/lead-processing-service';

// After importing a lead, process it
const newAccount = await prisma.account.create({ data: {...} });
await processNewLead(newAccount.id);
```

### 4. Setting Up Cron Jobs
For automated processing, set up cron jobs to run these periodically:

```bash
# Daily at 2 AM - Update lead scoring
0 2 * * * curl -X POST http://your-domain.com/api/leads/score -H "Authorization: Bearer YOUR_SECRET"

# Hourly - Process automation tasks
0 * * * * curl -X POST http://your-domain.com/api/leads/automation -H "Authorization: Bearer YOUR_SECRET"

# Daily at 3 AM - Research job postings and convert to leads
0 3 * * * curl -X POST http://your-domain.com/api/research/job-postings -H "Authorization: Bearer YOUR_SECRET"

# Daily at 4 AM - Connect research findings to AI automation
0 4 * * * curl -X POST http://your-domain.com/api/research/automation -H "Authorization: Bearer YOUR_SECRET"
```

### 5. Package Scripts
The following scripts are available for manual execution:

- `npm run research:job-postings` - Runs job posting research
- `npm run research:automation` - Runs research-to-automation pipeline
- `npm run research:full` - Runs full research and automation pipeline
```

## Configuration

The system behavior can be configured by modifying these constants:

- `TICKET_VALUE_WEIGHT` and `CONVERSION_PROBABILITY_WEIGHT` in `lead-scoring-system.ts`
- `HIGH_TICKET_THRESHOLD` and `HIGH_CONVERSION_THRESHOLD` in `lead-scoring-system.ts`
- Service type keywords in the `determineServiceType` function

## Adding New Follow-Up Sequences

To add new automation sequences, update the `ai-automation-workflow.ts` script to create new `FollowUpSequence` records with your desired triggers, steps, and timing.

## Monitoring

Monitor the system through:
- The new "Leads" section in the dashboard
- API endpoints that return statistics
- Prisma Studio for database inspection

## Troubleshooting

If you encounter issues:
1. Check the API response codes and error messages
2. Verify that your environment has the required secrets (like CRON_SECRET)
3. Review the server logs for error details
4. Use Prisma Studio to inspect the database directly