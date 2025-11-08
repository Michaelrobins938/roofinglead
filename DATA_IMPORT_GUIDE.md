# Data Import Guide

## Overview

All CSV data files have been successfully imported into the Forsythe Publishing & Marketing Employee Dashboard. This guide explains what was imported, how to re-import data, and how to verify the import.

## Import Summary

### Data Imported

| Data Type | Records | Source Files |
|-----------|---------|--------------|
| **Accounts** | 72 | 6 CSV files |
| **Retell AI Configs** | 55 | 2 index files |
| **Deals** | 2 | Pipeline template |
| **Contacts** | 2 | Pipeline template |
| **Payouts** | 1 | Commission template |
| **Activities/Notes** | 62 | Various sources |

### Source Files Processed

#### Call Lists & Account Data
- ✅ `dfw_prioritized_targets.csv` → 42 accounts
- ✅ `dfw_front_desk_targets.csv` → 28 accounts
- ✅ `dfw_from_indeed_targets.csv` → 14 accounts
- ✅ `dfw_call_list_batch_automotive_medical_mix_2025-10-18.csv` → 14 accounts
- ✅ `forsythe_call_list_batch_03.csv` → 16 accounts
- ✅ `forsythe_indeed_lead_list_template.csv` → 0 (empty template)

#### Retell AI Configurations
- ✅ `retell_configs_a_plus_index.csv` → Linked configs
- ✅ `retell_configs_all_index.csv` → Linked configs

#### CRM Pipeline Data
- ✅ `forsythe_crm_pipeline_template.csv` → 2 deals with contacts

#### Commission Data
- ✅ `forsythe_commission_payouts_template.csv` → 1 payout record

## Account Distribution

### By Priority Tier
- **A+ Tier**: 23 accounts (highest priority)
- **B+ Tier**: 11 accounts
- **A Tier**: 5 accounts
- **Priority 5**: 6 accounts
- **Priority 4**: 3 accounts
- **Priority 3**: 2 accounts
- **Priority 2**: 3 accounts
- **C Tier**: 2 accounts
- **B Tier**: 1 account
- **No Tier**: 16 accounts

### Top Verticals
1. Auto Dealership: 3 accounts
2. Dental: 4 accounts
3. Auto repair: 2 accounts
4. Hotel: Multiple accounts
5. Veterinary: Multiple accounts
6. MedSpa/Healthcare: Multiple accounts
7. Home Services: Multiple accounts

## Import Commands

### Full Import (Recommended)
```bash
cd app
npm run import
```

This runs all import scripts in the correct order:
1. Accounts from all CSV files
2. Retell AI configurations
3. CRM pipeline/deals
4. Commission payouts

### Selective Imports

Import only specific data types:

```bash
# Import accounts only
npm run import:accounts

# Import Retell configs only
npm run import:retell

# Import pipeline/deals only
npm run import:pipeline

# Import payouts only
npm run import:payouts
```

### Check Import Status

```bash
npm run check
```

This displays:
- Total records by type
- Accounts by priority tier
- Accounts by vertical
- Sample account details
- Total payout amounts

## Database Access

### Prisma Studio (Visual Database Browser)
```bash
cd app
npx prisma studio
```
Then open http://localhost:5555 in your browser to view and edit data.

### Direct Database Access
The SQLite database is located at:
```
app/dev.db
```

## Data Mapping

The import scripts intelligently map various CSV column names to database fields:

### Account Fields
| CSV Columns | Database Field |
|-------------|----------------|
| Company, CompanyName, Account, Name | `account.name` |
| City | `account.city` |
| Phone, CompanyPhone, Phone Number | `account.phone` |
| Website, CompanyWebsite, Site | `account.website` |
| Vertical, VerticalDetected, Category, Industry | `account.vertical` |
| Source, LeadSource | `account.source` |
| PriorityTier, Priority, Tier, Lead Priority (1-5) | `account.priorityTier` |
| Score | `account.score` |
| Hook, Hook Angle, Why fit (short), Notes | Saved as Activity |

### Contact Fields
| CSV Columns | Database Field |
|-------------|----------------|
| ContactName | `contact.name` |
| Role | `contact.role` |
| Email | `contact.email` |
| Phone | `contact.phone` |

### Deal Fields
| CSV Columns | Database Field |
|-------------|----------------|
| Stage | `deal.stage` |
| Owner | `deal.ownerId` |
| LastContactedAt, AttemptCount, NextAction | Saved as Activity metadata |

## Upsert Logic

All import scripts use **upsert** logic, meaning:
- ✅ You can run imports multiple times safely
- ✅ Existing records will be updated, not duplicated
- ✅ New records will be created
- ✅ No data loss on re-import

## Troubleshooting

### "No CSV files found"
- Ensure CSV files are in the root directory (not in the `app` folder)
- Check file names match the expected patterns

### "No account match for: [Company Name]"
- This is normal for Retell configs if the company wasn't in the account CSV files
- The config is skipped but doesn't affect other imports

### Import Errors
1. Check the CSV file format (UTF-8, proper headers)
2. Look for malformed rows in the console output
3. Re-run the specific import script
4. Check database schema with `npx prisma studio`

## Viewing Data in the Dashboard

After import, your data is visible in:

1. **Dashboard** (http://localhost:3001/dashboard)
   - KPI tiles showing metrics
   - Sales funnel visualization
   - Recent activities

2. **Call Queue** (http://localhost:3001/call-queue)
   - All 72 accounts prioritized by tier
   - Filter by A+, A, B+ tiers
   - One-click calling

3. **Clients** (http://localhost:3001/clients)
   - Full account directory
   - Search and filter
   - Retell AI integration for 55 accounts

4. **Pipeline** (http://localhost:3001/pipeline)
   - Kanban board with 2 deals
   - Drag-and-drop stages
   - Deal tracking

5. **Reports** (http://localhost:3001/reports)
   - Analytics on imported data
   - Export functionality

## Adding New Data

### Adding New Accounts
1. Create or update a CSV file in the root directory
2. Use any of these column headers:
   - Company, City, Phone, Website, Vertical, PriorityTier, Score
3. Run: `npm run import:accounts`

### Adding New Pipeline Data
1. Update `forsythe_crm_pipeline_template.csv`
2. Add rows with: CompanyName, ContactName, Role, Phone, Email, Stage, Owner
3. Run: `npm run import:pipeline`

### Adding New Payouts
1. Update `forsythe_commission_payouts_template.csv`
2. Add rows with rep info, metrics, and payout details
3. Run: `npm run import:payouts`

## Database Reset

If you need to start fresh:

```bash
cd app
# Delete the database
rm prisma/dev.db

# Recreate schema
npx prisma db push

# Re-import all data
npm run import
```

## Notes

- **Duplicates**: The import handles duplicates by matching company name + city
- **Performance**: Imports ~100 accounts in under 30 seconds
- **Validation**: Invalid rows are skipped with warnings in console
- **Timestamps**: All records have `createdAt` and `updatedAt` timestamps

## Support

For issues or questions about data import:
1. Check console output for specific error messages
2. Run `npm run check` to verify what's in the database
3. Open Prisma Studio to inspect individual records
4. Re-run specific import scripts if needed

---

**Last Updated**: October 18, 2025
**Database**: SQLite (dev.db)
**Records**: 72 accounts, 55 Retell configs, 2 deals, 1 payout
