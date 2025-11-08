# AI Voice Agent System Integration

## 🎯 Overview

This AI Voice Agent system integrates **Retell AI** and **Zoom** directly into your Forsythe dashboard, enabling automated outbound calls and demo booking. The system features two AI agents:

- **Forsythe Outbound (Ethan)**: Initial contact and qualification
- **Forsythe Follow-Up (Julia)**: Follow-up for unresponsive leads

## 🚀 Features

### Core Functionality
- ✅ **AI Voice Calls**: Automated outbound calls using Retell AI
- ✅ **Real-time Status**: Live call tracking and updates
- ✅ **Demo Booking**: Automatic Zoom meeting creation
- ✅ **Call Automation**: Rule-based call scheduling
- ✅ **Call Analytics**: Comprehensive call tracking and metrics
- ✅ **Webhook Integration**: Real-time call event processing

### AI Agents
- **Ethan (Outbound)**: Professional initial contact agent
- **Julia (Follow-up)**: Persistent follow-up specialist
- **Custom Voices**: Professional, natural-sounding AI voices
- **Smart Scripts**: Context-aware conversation flows

### Automation Rules
- **Priority-based calling**: A+ leads called immediately
- **Business hours**: Respects timezone and business hours
- **Retry logic**: Intelligent retry scheduling
- **Rate limiting**: Prevents spam and respects leads

## 📋 Prerequisites

### Required Environment Variables
```bash
# Retell AI Configuration
RETELL_API_KEY=your_retell_api_key
RETELL_PHONE_NUMBER=your_retell_phone_number

# Zoom Integration
ZOOM_CLIENT_ID=your_zoom_client_id
ZOOM_CLIENT_SECRET=your_zoom_client_secret
ZOOM_REDIRECT_URI=http://localhost:3000/api/zoom/callback
ZOOM_ACCESS_TOKEN=your_zoom_access_token

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
CRON_SECRET_TOKEN=your_cron_secret_token
```

### Required Services
1. **Retell AI Account**: Sign up at [retellai.com](https://retellai.com)
2. **Zoom Developer Account**: Create app at [marketplace.zoom.us](https://marketplace.zoom.us)
3. **Phone Number**: Dedicated Retell AI phone number

## 🛠️ Installation

### 1. Database Setup
```bash
# Run database migrations
npx prisma migrate dev --name ai-voice-agents
npx prisma generate
```

### 2. Initialize System
```bash
# Run the setup script
npx tsx scripts/setup-ai-voice-agents.ts
```

### 3. Configure Cron Job
Set up a cron job to run every 5 minutes:
```bash
# Add to your crontab
*/5 * * * * curl -X POST -H "Authorization: Bearer YOUR_CRON_SECRET_TOKEN" https://your-domain.com/api/cron/ai-calls
```

## 📱 Usage

### Starting a Call
```typescript
// Via API
const response = await fetch('/api/ai-calls/start', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    accountId: 'account-id',
    contactId: 'contact-id', // optional
    agentType: 'FORSYTHE_OUTBOUND',
    phoneNumber: '+1234567890'
  })
});
```

### Booking a Demo
```typescript
// Via API
const response = await fetch('/api/ai-calls/book-demo', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    callId: 'call-id',
    attendeeName: 'John Doe',
    attendeeEmail: 'john@example.com'
  })
});
```

### Real-time Updates
```typescript
// Using the hook
import { useCallUpdates } from '@/hooks/useCallUpdates';

function CallDashboard() {
  const { calls, updates, isConnected } = useCallUpdates({
    interval: 2000 // Poll every 2 seconds
  });
  
  return (
    <div>
      {calls.map(call => (
        <CallCard key={call.id} call={call} />
      ))}
    </div>
  );
}
```

## 🎛️ Dashboard Components

### AI Calls Dashboard (`/ai-calls`)
- **Active Calls**: Real-time call status
- **Call History**: Completed and failed calls
- **Call Details**: Transcripts and outcomes
- **Demo Management**: Zoom meeting links

### Call Queue Integration
- **AI Call Initiator**: Start calls from account cards
- **Agent Selection**: Choose between Ethan and Julia
- **Contact Selection**: Pick specific contacts or use account phone

## 🔧 Configuration

### Automation Rules
Create custom automation rules in the database:

```typescript
await prisma.aICallAutomationRule.create({
  data: {
    name: 'High Priority Leads',
    priority: 100,
    conditions: {
      priorityTier: 'A+',
      scoreMin: 80
    },
    agentType: 'FORSYTHE_OUTBOUND',
    delayMinutes: 0,
    maxRetries: 3,
    retryDelayHours: 4,
    businessHoursOnly: true,
    timezone: 'America/Chicago'
  }
});
```

### Agent Customization
Modify agent prompts in `retell-ai-service.ts`:

```typescript
const systemPrompt = `You are Ethan, a professional AI voice agent for Forsythe AI Agency.
Your role is to make initial contact with potential clients and qualify them for a 15-minute demo.

Key responsibilities:
1. Introduce yourself as Ethan from Forsythe AI Agency
2. Explain that you're calling about AI solutions for their business
3. Qualify the lead by asking about their current challenges
4. If interested, book a 15-minute Zoom demo
5. Be professional, friendly, and concise

Keep calls under 3 minutes. If they're not interested, thank them and end the call professionally.`;
```

## 📊 Monitoring

### Call Statistics
```typescript
const stats = await automatedCallScheduler.getCallStatistics();
console.log({
  totalCalls: stats.totalCalls,
  successRate: stats.successRate,
  demoBookingRate: stats.demoBookingRate
});
```

### Real-time Events
Monitor call events via webhooks:
- `CALL_STARTED`: Call initiated
- `CALL_ANSWERED`: Lead answered
- `CALL_ENDED`: Call completed
- `DEMO_BOOKED`: Demo meeting created
- `TRANSCRIPT_UPDATED`: Real-time transcript

## 🔒 Security

### Webhook Security
```typescript
// Verify webhook authenticity
const signature = request.headers.get('x-retell-signature');
const isValid = verifyRetellSignature(payload, signature);
```

### API Authentication
```typescript
// Protect API routes
const authHeader = request.headers.get('authorization');
if (authHeader !== `Bearer ${process.env.CRON_SECRET_TOKEN}`) {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}
```

## 🚨 Troubleshooting

### Common Issues

1. **Calls not starting**
   - Check Retell API key and phone number
   - Verify webhook URL is accessible
   - Check account phone numbers exist

2. **Demo booking failing**
   - Verify Zoom OAuth credentials
   - Check Zoom app permissions
   - Ensure meeting creation scope

3. **Real-time updates not working**
   - Check WebSocket connection
   - Verify polling interval
   - Check browser console for errors

### Debug Mode
Enable debug logging:
```bash
DEBUG=ai-voice-agents npm run dev
```

## 📈 Performance

### Optimization Tips
- **Batch Processing**: Process calls in batches of 10-20
- **Rate Limiting**: Respect Retell AI rate limits
- **Caching**: Cache agent configurations
- **Database Indexing**: Index frequently queried fields

### Monitoring
- **Call Success Rate**: Target >70%
- **Demo Booking Rate**: Target >15%
- **Response Time**: <2 seconds for API calls
- **Uptime**: Monitor webhook endpoint availability

## 🔄 Updates

### Version History
- **v1.0**: Initial AI voice agent integration
- **v1.1**: Added Zoom meeting integration
- **v1.2**: Implemented real-time updates
- **v1.3**: Added automation rules engine

### Migration Guide
When updating, run:
```bash
npx prisma migrate dev --name update-ai-agents
npx tsx scripts/setup-ai-voice-agents.ts
```

## 📞 Support

### Documentation
- [Retell AI Docs](https://docs.retellai.com)
- [Zoom API Docs](https://marketplace.zoom.us/docs/api-reference)
- [Prisma Docs](https://www.prisma.io/docs)

### Contact
For issues or questions:
- Create an issue in the repository
- Contact the development team
- Check the troubleshooting section

---

## 🎉 Success Criteria

When deployed, you can:
1. ✅ Click "Call Now" in the dashboard and see the AI agent calling the lead
2. ✅ Watch status update live with real-time events
3. ✅ Auto-receive Zoom demo booking when a lead confirms
4. ✅ View transcript + outcome in dashboard
5. ✅ Monitor automated call scheduling and retry logic
6. ✅ Track comprehensive call analytics and success rates

The system is now fully integrated and ready for production use! 🚀

