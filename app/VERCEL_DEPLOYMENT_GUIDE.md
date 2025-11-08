# Vercel Deployment Guide

## 🚀 **Quick Deployment Steps**

### **1. Install Vercel CLI**
```bash
npm install -g vercel
```

### **2. Login to Vercel**
```bash
vercel login
```

### **3. Deploy from App Directory**
```bash
cd app
vercel
```

### **4. Follow the Prompts**
- **Set up and deploy?** → Yes
- **Which scope?** → Your personal account or team
- **Link to existing project?** → No (for first deployment)
- **Project name** → `forsythe-dashboard` (or your preferred name)
- **Directory** → `./` (current directory)
- **Override settings?** → No

## 🔧 **Environment Variables Setup**

### **Required Variables in Vercel Dashboard**
After deployment, go to your project settings and add these environment variables:

```bash
# Database (use Vercel Postgres or external DB)
DATABASE_URL=postgresql://username:password@host:port/database

# NextAuth
NEXTAUTH_SECRET=your-production-secret-key
NEXTAUTH_URL=https://your-app.vercel.app

# OpenAI
OPENAI_API_KEY=sk-your-openai-key

# Retell AI (Optional)
RETELL_API_KEY=your-retell-key
RETELL_AGENT_ID=your-agent-id

# Twilio
TWILIO_ACCOUNT_SID=AC-your-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+1234567890

# Cal.com
CALCOM_API_KEY=cal_your-key
CALCOM_BASE_URL=https://api.cal.com/v1

# CRON Security
CRON_SECRET=your-cron-secret

# Google Calendar (Optional)
GOOGLE_CALENDAR_CLIENT_ID=your-client-id
GOOGLE_CALENDAR_CLIENT_SECRET=your-client-secret

# Google Analytics (Optional)
GOOGLE_ANALYTICS_ID=GA-your-id
```

## 📊 **Database Setup Options**

### **Option 1: Vercel Postgres (Recommended)**
```bash
# Install Vercel Postgres
vercel storage create postgres

# Connect to your project
vercel storage link postgres
```

### **Option 2: External Database**
- **Supabase**: Free PostgreSQL with good performance
- **PlanetScale**: MySQL-compatible, serverless
- **Railway**: Simple PostgreSQL hosting

## 🔄 **Migration and Seeding**

### **Run Migrations on Production**
```bash
# After deployment, run migrations
vercel env pull .env.local
npx prisma migrate deploy
npx prisma generate
```

### **Seed Production Data**
```bash
# Import your data to production
npm run import
```

## 🎯 **Production Configuration**

### **Update vercel.json**
```json
{
  "crons": [
    {
      "path": "/api/cron/recalculate-commissions",
      "schedule": "0 3 * * *"
    }
  ],
  "env": {
    "DATABASE_URL": "@database_url",
    "NEXTAUTH_SECRET": "@nextauth_secret",
    "NEXTAUTH_URL": "@nextauth_url",
    "OPENAI_API_KEY": "@openai_api_key",
    "RETELL_API_KEY": "@retell_api_key",
    "TWILIO_ACCOUNT_SID": "@twilio_account_sid",
    "TWILIO_AUTH_TOKEN": "@twilio_auth_token",
    "TWILIO_PHONE_NUMBER": "@twilio_phone_number",
    "CALCOM_API_KEY": "@calcom_api_key",
    "CALCOM_BASE_URL": "@calcom_base_url",
    "CRON_SECRET": "@cron_secret"
  },
  "build": {
    "env": {
      "DATABASE_URL": "@database_url"
    }
  },
  "functions": {
    "app/src/app/api/**/*.ts": {
      "maxDuration": 30
    }
  }
}
```

## 🚨 **Important Notes**

### **Before Deployment**
1. **Remove sensitive data** from any hardcoded values
2. **Update CORS settings** for production domains
3. **Set up proper error handling** for production
4. **Configure webhook URLs** for external services

### **After Deployment**
1. **Test all integrations** with production environment
2. **Verify database connections**
3. **Test API endpoints**
4. **Import production data**
5. **Set up monitoring and alerts**

## 🔍 **Troubleshooting**

### **Common Issues**
1. **Build Failures**: Check environment variables
2. **Database Errors**: Verify DATABASE_URL format
3. **API Errors**: Check API keys and CORS settings
4. **Authentication Issues**: Verify NEXTAUTH_URL

### **Debug Commands**
```bash
# Check deployment logs
vercel logs

# Test production build locally
npm run build
npm run start

# Check environment variables
vercel env ls
```

## 🎉 **Deployment Checklist**

- [ ] Install Vercel CLI
- [ ] Login to Vercel account
- [ ] Run `vercel` command
- [ ] Set up environment variables
- [ ] Configure database
- [ ] Run migrations
- [ ] Import production data
- [ ] Test all features
- [ ] Set up monitoring

**Your Forsythe dashboard will be live at: https://your-app.vercel.app** 🚀




