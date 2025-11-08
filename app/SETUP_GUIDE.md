# Forsythe Dashboard - Complete Setup Guide

## 🚀 Quick Start

1. **Install Dependencies**
   ```bash
   cd app
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env.local
   ```
   
   Add these required variables:
   ```env
   # Database
   DATABASE_URL="file:./dev.db"
   
   # Authentication
   NEXTAUTH_SECRET="your-secret-key-here"
   NEXTAUTH_URL="http://localhost:3000"
   
   # AI Integration (Perplexity is PRIMARY - Supercharged with real-time web search)
   PERPLEXITY_API_KEY="pplx-your-perplexity-key"
   # Fallback AI providers (Optional)
   OPENROUTER_API_KEY="sk-or-your-openrouter-key"
   OPENAI_API_KEY="sk-your-openai-key"
   GEMINI_API_KEY="your-gemini-key"
   
   # Google Maps Grounding (Optional - for location-aware AI responses)
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="your-google-maps-api-key"
   
   # Twilio SMS (Optional)
   TWILIO_ACCOUNT_SID="your-twilio-sid"
   TWILIO_AUTH_TOKEN="your-twilio-token"
   TWILIO_PHONE_NUMBER="+1234567890"
   
   # Google Calendar (Optional)
   GOOGLE_CLIENT_ID="your-google-client-id"
   GOOGLE_CLIENT_SECRET="your-google-client-secret"
   
   # Cal.com (Optional)
   CALCOM_API_KEY="your-calcom-api-key"
   ```

3. **Database Setup**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run seed
   ```

4. **Start Development**
   ```bash
   npm run dev
   ```

## 📁 Project Structure

```
app/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (dashboard)/       # Protected dashboard pages
│   │   ├── api/               # API routes
│   │   └── login/             # Authentication
│   ├── components/            # Organized component library
│   │   ├── features/          # Business logic components
│   │   ├── forms/             # Form components
│   │   ├── common/            # Reusable UI elements
│   │   ├── layout/            # Layout components
│   │   ├── charts/            # Data visualization
│   │   └── ui/                # Base design system
│   ├── lib/                   # Utilities and configurations
│   └── scripts/               # Database and import scripts
├── prisma/                    # Database schema and migrations
└── public/                    # Static assets
```

## 🎯 Key Features

### Core Dashboard
- **Call Queue**: Prioritized account list with AI-powered scripts
- **Pipeline**: Kanban-style deal management
- **Client Management**: Account details and communication tools
- **Reports**: Analytics and performance tracking

### Integrations
- **AI Assistant**: Perplexity-powered (PRIMARY) with real-time web search, fallback to OpenAI/OpenRouter/Gemini
- **SMS**: Twilio integration for client communication
- **Calendar**: Google Calendar and Cal.com scheduling
- **Voice**: Retell AI for demo calls

### User Roles
- **Admin**: Full system access and configuration
- **Setter**: Call queue and demo booking
- **Closer**: Pipeline management and deal closing

## 🔧 Configuration

### Default Login Credentials
- **Admin**: admin@forsythe.com / password123
- **Setter**: setter@forsythe.com / password123
- **Closer**: closer@forsythe.com / password123

### Commission Structure
- Demo Booked: $35
- Demo Attended: $25
- Starter Plan Closed: $150
- Pro Plan Closed: $200
- Elite Plan Closed: $250

## 📊 Data Import

### Import Master Call List
```bash
npm run import
```

### Import Retell Agents
```bash
npm run import:agents retell_agents.csv
```

### Database Backup/Restore
```bash
npm run backup
npm run restore backup-file.json
```

## 🔌 Optional Integrations

### Perplexity AI (PRIMARY - Supercharged)
1. Get API key from https://www.perplexity.ai/settings/api
2. Add `PERPLEXITY_API_KEY` to `.env.local`
3. Perplexity provides real-time web search capabilities for enhanced AI responses
4. AI assistant will automatically use Perplexity for superior intelligence

### OpenAI AI Assistant (Fallback)
1. Get API key from https://platform.openai.com/api-keys
2. Add `OPENAI_API_KEY` to `.env.local`
3. Used as fallback if Perplexity is unavailable

### OpenRouter AI (Fallback)
1. Get API key from https://openrouter.ai/keys
2. Add `OPENROUTER_API_KEY` to `.env.local`
3. Provides access to multiple free AI models as fallback

### Google Maps Grounding (Optional)
1. Get Google Maps API key from https://console.cloud.google.com/apis/credentials
2. Enable Places API and Maps JavaScript API
3. Add `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` to `.env.local`
4. Add `GEMINI_API_KEY` for Gemini models (required for Maps Grounding)
5. Enables location-aware AI responses with Google Maps data

### LangGraph ReAct Agents (Optional - Advanced)
1. Install Python dependencies: `cd langgraph_agents && pip install -r requirements.txt`
2. Set `GEMINI_API_KEY` in environment (required)
3. Start the agent service: `python langgraph_agents/api_server.py`
4. Add `NEXT_PUBLIC_LANGGRAPH_AGENT_URL=http://localhost:8000` to `.env.local`
5. Enables multi-step reasoning agents for complex queries

### CrewAI Multi-Agent System (Optional - Advanced)
1. Install Python dependencies: `cd crewai_agents && pip install -r requirements.txt`
2. Set `GEMINI_API_KEY` in environment (required)
3. Start the crew service: `python crewai_agents/api_server.py`
4. Add `NEXT_PUBLIC_CREWAI_AGENT_URL=http://localhost:8001` to `.env.local`
5. Enables collaborative multi-agent systems for complex analysis and reports

### Twilio SMS
1. Create Twilio account and get credentials
2. Add Twilio variables to `.env.local`
3. SMS composer will be available in call queue

### Google Calendar
1. Create Google Cloud project and enable Calendar API
2. Add OAuth credentials to `.env.local`
3. Calendar scheduling will be available in demos

### Cal.com
1. Create Cal.com account and get API key
2. Add `CALCOM_API_KEY` to `.env.local`
3. Advanced scheduling features will be enabled

## 🚨 Troubleshooting

### Common Issues

**Database Connection Error**
- Ensure `DATABASE_URL` is set correctly
- Run `npx prisma db push` to sync schema

**Authentication Issues**
- Check `NEXTAUTH_SECRET` and `NEXTAUTH_URL`
- Ensure user exists in database

**API Integration Not Working**
- Verify API keys are correct and have credits
- Check network connectivity
- Review browser console for errors

**Import Scripts Failing**
- Ensure CSV files are in correct format
- Check file paths and permissions
- Review script logs for specific errors

### Performance Optimization

**Database**
- Regular cleanup of old logs and temporary data
- Index optimization for large datasets
- Backup strategy implementation

**Frontend**
- Component lazy loading for large pages
- Image optimization and caching
- Bundle size monitoring

## 📈 Monitoring & Maintenance

### Regular Tasks
- Database backups (weekly)
- Performance monitoring (daily)
- Security updates (monthly)
- User access reviews (quarterly)

### Logs and Analytics
- Application logs in browser console
- Database query performance monitoring
- User activity tracking (if enabled)
- Error reporting and alerting

## 🆘 Support

For technical issues:
1. Check this guide first
2. Review error logs
3. Test with minimal configuration
4. Contact development team with specific error details

For feature requests:
1. Document use case and requirements
2. Provide mockups or examples
3. Submit through proper channels
4. Include priority and timeline

---

**Last Updated**: October 2025
**Version**: 1.0.0

