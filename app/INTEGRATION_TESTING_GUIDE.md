# Integration Testing & Data Import Guide

## 🔧 **1. Testing API Integrations**

### **Required Environment Variables**
Create/update your `.env.local` file with these keys:

```bash
# Database
DATABASE_URL="file:./prisma/dev.db"

# NextAuth
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# OpenAI
OPENAI_API_KEY="sk-..."

# Retell AI
RETELL_API_KEY="your-retell-api-key"
RETELL_AGENT_ID="your-agent-id"

# Twilio
TWILIO_ACCOUNT_SID="AC..."
TWILIO_AUTH_TOKEN="your-auth-token"
TWILIO_PHONE_NUMBER="+1234567890"

# Cal.com
CALCOM_API_KEY="cal_..."
CALCOM_BASE_URL="https://api.cal.com/v1"

# Google Calendar (Optional)
GOOGLE_CALENDAR_CLIENT_ID="your-client-id"
GOOGLE_CALENDAR_CLIENT_SECRET="your-client-secret"

# Google Analytics (Optional)
GOOGLE_ANALYTICS_ID="GA-..."

# CRON Security
CRON_SECRET="your-cron-secret"
```

### **Integration Test Script**
Run this to test all integrations:

```bash
# Test database connection
npm run db:dev

# Test API endpoints
curl http://localhost:3000/api/accounts
curl http://localhost:3000/api/deals
curl http://localhost:3000/api/payouts

# Test Retell AI
curl -X POST http://localhost:3000/api/retell/demo-call \
  -H "Content-Type: application/json" \
  -d '{"accountId": "test", "phoneNumber": "+1234567890"}'

# Test Cal.com
curl http://localhost:3000/api/cal-com/event-types

# Test Twilio SMS
curl -X POST http://localhost:3000/api/sms/send \
  -H "Content-Type: application/json" \
  -d '{"to": "+1234567890", "message": "Test message"}'
```

## 📊 **2. Adding Real Data**

### **Import Scripts Available**
```bash
# Import all data (recommended first run)
npm run import

# Import specific data types
npm run import:accounts    # Master CSV with accounts
npm run import:retell      # Retell AI configurations
npm run import:pipeline    # Pipeline templates
npm run import:payouts     # Commission payouts

# Import power tools
npm run seed:power-tools

# Score and process leads
npm run leads:score
npm run leads:automation
```

### **Data Import Order**
1. **Accounts** - `npm run import:accounts`
2. **Retell Configs** - `npm run import:retell`
3. **Pipeline Template** - `npm run import:pipeline`
4. **Power Tools** - `npm run seed:power-tools`
5. **Payouts** - `npm run import:payouts`

### **Verify Data Import**
```bash
# Check database
npx prisma studio

# Or check via API
curl http://localhost:3000/api/accounts | jq '.data | length'
curl http://localhost:3000/api/deals | jq '.data | length'
```

## 🎨 **3. UI Fine-Tuning**

### **Quick UX Improvements**
1. **Loading States** - Add skeleton loaders
2. **Error Handling** - Better error messages
3. **Mobile Responsiveness** - Test on mobile
4. **Performance** - Optimize large lists

### **Testing Checklist**
- [ ] All pages load without errors
- [ ] Navigation works smoothly
- [ ] Forms submit correctly
- [ ] Data displays properly
- [ ] Mobile view is responsive
- [ ] API calls work as expected

## 🚀 **Quick Start Commands**

```bash
# 1. Start the development server
npm run dev

# 2. Import real data
npm run import

# 3. Test integrations
npm run test

# 4. Check database
npx prisma studio
```

## 🔍 **Troubleshooting**

### **Common Issues**
1. **Database Connection** - Check DATABASE_URL
2. **API Keys** - Verify all keys are set
3. **CORS Issues** - Check NEXTAUTH_URL
4. **Import Failures** - Check CSV format

### **Debug Commands**
```bash
# Check environment variables
npm run check

# View logs
npm run dev 2>&1 | tee debug.log

# Reset database
npx prisma migrate reset
```




