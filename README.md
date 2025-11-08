# Forsythe Publishing & Marketing - Employee Workstation

A production-grade internal dashboard for setters/closers to manage call tracking, pipeline, conversions, follow-backs, metrics, and Retell "Test Agent" flows.

## Features

- **Call Queue**: Prioritized call list with A+/A/B+ tier filtering
- **Pipeline Management**: Kanban board with drag-and-drop deal stages
- **Client Management**: Account details with Retell integration
- **Demo Scheduling**: Track demo attendance and recordings
- **Deal Tracking**: Full sales pipeline with commission calculations
- **Lead Management**: Advanced lead scoring and prioritization for high-value prospects
- **Research & SEO**: AI-powered research of job postings and SEO keyword targeting
- **Payouts**: Automated commission calculations and payout tracking
- **Reports**: Analytics with charts and export functionality
- **Settings**: Commission plans, user management, and quick links

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Prisma ORM, SQLite (dev) / PostgreSQL (prod)
- **Authentication**: NextAuth.js with credentials provider
- **Charts**: Recharts for data visualization
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```

4. Update `.env.local` with your configuration:
   ```env
   DATABASE_URL="file:./dev.db"
   NEXTAUTH_SECRET="your-secret-key-here"
   NEXTAUTH_URL="http://localhost:3000"
   ```

5. Generate Prisma client and create database:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

6. Seed the database with sample data:
   ```bash
   npm run seed
   ```

7. Start the development server:
   ```bash
   npm run dev
   ```

8. Open [http://localhost:3000](http://localhost:3000) in your browser

## Default Login Credentials

- **Admin**: admin@forsythe.com / password123
- **Setter**: setter@forsythe.com / password123  
- **Closer**: closer@forsythe.com / password123

## Data Import

The application includes importers for:

- **Master Call List**: CSV files with account information
- **Retell Configs**: JSON configuration files for AI agents
- **Retell Agents**: CSV files with agent configurations

To import your data:

```bash
# Import all data
npm run seed

# Import specific data
npm run import                    # Master call list + Retell configs
npm run import:agents            # Retell agents CSV
```

### Retell Agents Import

1. Export your agents from Retell dashboard as CSV
2. Run: `npm run import:agents retell_agents_2025-10-18.csv`
3. Agents will be available in Settings → Retell Agents

## Commission Structure

Default commission rates:
- Demo Booked: $35
- Demo Attended: $25
- Starter Plan Closed: $150
- Pro Plan Closed: $200
- Elite Plan Closed: $250

## Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── (dashboard)/       # Protected dashboard routes
│   ├── api/               # API routes
│   └── login/             # Authentication
├── components/            # Reusable UI components
│   ├── dashboard/         # Dashboard-specific components
│   ├── layout/           # Layout components
│   └── ui/               # shadcn/ui components
├── lib/                  # Utility functions and configs
└── scripts/              # Database seed scripts
```

## Key Features

### Dashboard
- KPI tiles showing dials, connects, demos, and commissions
- Sales funnel visualization
- Today's tasks and callbacks

### Call Queue
- Prioritized account list (A+, A, B+, B tiers)
- One-click calling and logging
- Quick scripts and templates

### Pipeline
- Kanban board with drag-and-drop
- Deal stages from New to Won/Lost
- Revenue tracking and probability scoring

### Clients
- Account management with Retell integration
- Contact information and activity history
- Test agent functionality

### Demos
- Demo scheduling and tracking
- Attendance marking and recording links
- Show rate analytics

### Reports
- Daily activity trends
- User performance metrics
- Vertical performance analysis
- Export functionality

## 🚀 Deployment

### Quick Deploy (Vercel + Neon)

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Clone and setup
git clone <your-repo>
cd forsythe-dashboard
npm install

# 3. Deploy
./scripts/deploy.sh
```

### Manual Deploy

1. **Create Neon Database** (or your preferred PostgreSQL provider)
2. **Set Environment Variables**:
   ```bash
   vercel env add DATABASE_URL     # PostgreSQL connection string
   vercel env add NEXTAUTH_SECRET # Generate with: openssl rand -base64 32
   vercel env add NEXTAUTH_URL    # Your production domain
   vercel env add RETELL_API_KEY  # Your Retell API key
   vercel env add CRON_SECRET     # Secret for cron job security
   ```

3. **Deploy**:
   ```bash
   vercel deploy --prod
   vercel exec --prod "npx prisma migrate deploy && npx prisma generate && npx tsx scripts/seed.ts"
   ```

### Environment Variables

```env
# Core
DATABASE_URL="postgresql://username:password@host/database?sslmode=require"
NEXTAUTH_SECRET="your-generated-secret"
NEXTAUTH_URL="https://your-domain.com"

# AI Integration (Perplexity is PRIMARY - Supercharged with real-time web search)
PERPLEXITY_API_KEY="pplx-your-perplexity-key"
# Fallback AI providers (Optional)
OPENROUTER_API_KEY="sk-or-your-openrouter-key"
OPENAI_API_KEY="sk-your-openai-key"
GEMINI_API_KEY="your-gemini-key"

# Retell Integration
RETELL_API_KEY="your-retell-api-key"
RETELL_AGENT_ID="your-retell-agent-id"

# Security
CRON_SECRET="your-cron-secret"
BCRYPT_SALT_ROUNDS=12

# Optional Analytics
POSTHOG_KEY="your-posthog-key"
SENTRY_DSN="your-sentry-dsn"
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is proprietary software for Forsythe Publishing & Marketing.

## Support

For support and questions, contact the development team.
