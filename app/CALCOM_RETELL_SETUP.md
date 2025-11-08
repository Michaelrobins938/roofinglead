# 🎯 Cal.com + Retell AI Integration Setup Guide

This guide will help you set up Cal.com scheduling with Retell AI integration for your Forsythe application.

## 📋 Prerequisites

1. **Cal.com Account** - Sign up at [cal.com](https://cal.com)
2. **Retell AI Account** - Sign up at [retellai.com](https://retellai.com)
3. **Google Calendar** (optional) - For enhanced scheduling

## 🔧 Step 1: Cal.com Setup

### 1.1 Create Cal.com Account
1. Go to [cal.com](https://cal.com) and sign up
2. Complete your profile setup
3. Verify your email address

### 1.2 Configure Event Types
1. Go to **Event Types** in your Cal.com dashboard
2. Create a new event type:
   - **Name**: "Forsythe Demo Call"
   - **Duration**: 60 minutes
   - **Description**: "AI-powered demo call with Forsythe"
   - **Location**: Google Meet (if using Google Calendar integration)
3. Note down the **Event Type ID** for API integration

### 1.3 Get API Credentials
1. Go to **Settings** → **Developer** → **API Keys**
2. Create a new API key
3. Copy the API key for environment configuration

### 1.4 Setup Webhooks (Optional)
1. Go to **Settings** → **Webhooks**
2. Add webhook URL: `https://your-domain.com/api/cal-com/webhook`
3. Select events: `booking.created`, `booking.cancelled`, `booking.rescheduled`

## 🔧 Step 2: Retell AI Setup

### 2.1 Create Retell AI Account
1. Go to [retellai.com](https://retellai.com) and sign up
2. Complete your profile setup
3. Verify your account

### 2.2 Create AI Agent
1. Go to **Agents** in your Retell AI dashboard
2. Create a new agent:
   - **Name**: "Forsythe Demo Agent"
   - **Voice**: Choose a professional voice
   - **Language**: English (US)
   - **System Prompt**: Customize for Forsythe demos
   - **Greeting Message**: Professional greeting for demos
3. Note down the **Agent ID** for API integration

### 2.3 Get API Credentials
1. Go to **Settings** → **API Keys**
2. Generate a new API key
3. Copy the API key for environment configuration

### 2.4 Setup Webhooks (Optional)
1. Go to **Settings** → **Webhooks**
2. Add webhook URL: `https://your-domain.com/api/retell/webhook`
3. Select events: `call.started`, `call.ended`, `call.analyzed`

## 🔧 Step 3: Environment Configuration

### 3.1 Update .env.local
Add the following to your `app/.env.local` file:

```env
# Cal.com Configuration
CALCOM_API_KEY=your_calcom_api_key_here
CALCOM_BASE_URL=https://api.cal.com/v1
CALCOM_WEBHOOK_SECRET=your_webhook_secret_here

# Retell AI Configuration
RETELL_API_KEY=your_retell_api_key_here
RETELL_BASE_URL=https://api.retellai.com
RETELL_WEBHOOK_SECRET=your_webhook_secret_here

# Google Analytics (if using)
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX

# Existing configuration
TWILIO_ACCOUNT_SID=AC_your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_SMS_FROM=+1_your_twilio_phone_number_here
```

### 3.2 Replace Placeholder Values
- Replace `your_calcom_api_key_here` with your actual Cal.com API key
- Replace `your_retell_api_key_here` with your actual Retell AI API key
- Replace `your_webhook_secret_here` with your actual webhook secrets
- Replace `G-XXXXXXXXXX` with your actual Google Analytics measurement ID

## 🚀 Step 4: Database Migration

Run the following commands to update your database schema:

```bash
# Navigate to the app directory
cd app

# Generate Prisma client
npx prisma generate

# Create and apply migration
npx prisma migrate dev --name add-calcom-retell-integration
```

## 🧪 Step 5: Testing

### 5.1 Test Cal.com Integration
1. Start your application: `npm run dev`
2. Navigate to the Call Queue page
3. Click the "Schedule" button on any account
4. Try creating a booking with Cal.com

### 5.2 Test Retell AI Integration
1. Click the "AI Demo" button on any account
2. Enter a test phone number
3. Click "Start AI Demo Call"
4. Verify the call is initiated

### 5.3 Test Webhooks (Optional)
1. Create a booking in Cal.com
2. Check your application logs for webhook events
3. Verify database updates are happening

## 📊 Features Included

- ✅ Cal.com scheduling integration
- ✅ Retell AI demo call initiation
- ✅ Google Calendar integration (optional)
- ✅ SMS functionality with Twilio
- ✅ Webhook handling for both services
- ✅ Analytics tracking for all interactions
- ✅ Modal-based UI for seamless experience
- ✅ Error handling and status feedback
- ✅ Database logging for all activities

## 🔒 Security Notes

- Never commit your `.env.local` file to version control
- Keep your API keys secure and rotate them regularly
- Use webhook signatures to verify requests
- Consider using environment-specific configurations for production

## 🆘 Troubleshooting

### Common Issues:

1. **"Cal.com API error"** - Check your API key and base URL
2. **"Retell AI API error"** - Verify your API key and agent configuration
3. **"Webhook signature invalid"** - Check your webhook secret configuration
4. **"No event types found"** - Ensure you've created event types in Cal.com
5. **"No agents found"** - Verify you've created agents in Retell AI

### Support:
- Check Cal.com documentation: [docs.cal.com](https://docs.cal.com)
- Check Retell AI documentation: [docs.retellai.com](https://docs.retellai.com)
- Review application console for detailed error logs
- Ensure all environment variables are properly set

## 🎯 Next Steps

1. **Customize AI Agents**: Create industry-specific agents for different verticals
2. **Advanced Scheduling**: Set up custom availability and time zones
3. **Analytics Dashboard**: Build custom analytics for booking and call metrics
4. **Automated Follow-ups**: Implement automated SMS and email sequences
5. **Integration Enhancements**: Add more calendar providers and CRM integrations

---

*This integration provides a complete scheduling and AI calling solution for your Forsythe application, combining the best of Cal.com's scheduling capabilities with Retell AI's conversational AI technology.*

