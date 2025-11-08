# 📱 SMS Setup Guide

This guide will help you configure SMS functionality using Twilio in your Forsythe application.

## 📋 Prerequisites

1. **Twilio Account** - Sign up at [twilio.com](https://twilio.com)
2. **Twilio Phone Number** - Purchase a phone number for sending SMS

## 🔧 Step 1: Twilio Account Setup

### 1.1 Get Your Credentials
1. In Twilio Console, go to **Dashboard**
2. Copy your **Account SID** and **Auth Token**
3. These look like:
   ```
   Account SID: AC_your_actual_account_sid_here
   Auth Token: your_actual_auth_token_here
   ```

### 1.2 Purchase a Phone Number for SMS
1. Go to **Phone Numbers → Manage → Buy a number**
2. Choose a number with SMS capabilities
3. Note the phone number (e.g., `+15551234567`)

## 🔧 Step 2: Environment Configuration

### 2.1 Update .env.local
Open `app/.env.local` and add your Twilio SMS credentials:

```env
# Twilio Configuration (existing)
TWILIO_ACCOUNT_SID=AC_your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here

# SMS Configuration
TWILIO_SMS_FROM=+1_your_twilio_phone_number_here

# Existing configuration
PERSONAL_CALLER_ID=+1_your_personal_number_here
MY_IPHONE=+1_your_iphone_number_here
APP_BASE_URL=http://localhost:3002
```

### 2.2 Replace Placeholder Values
- Replace `AC_your_account_sid_here` with your actual Account SID
- Replace `your_auth_token_here` with your actual Auth Token
- Replace `+1_your_twilio_phone_number_here` with your actual SMS-enabled phone number

## 🚀 Step 3: Database Migration

Run the following commands to set up the SMS logging database:

```bash
# Navigate to the app directory
cd app

# Generate Prisma client
npx prisma generate

# Create and apply migration
npx prisma migrate dev --name add-sms-logging
```

## 📱 Step 4: SMS Webhook Configuration (Optional)

To receive SMS delivery status updates:

1. In Twilio Console, go to **Phone Numbers → Manage → Active numbers**
2. Click on your SMS phone number
3. In the **Messaging** section, set the webhook URL to:
   ```
   https://your-domain.com/api/sms/webhook
   ```
4. Set HTTP method to **POST**
5. Save the configuration

## 🧪 Step 5: Testing

### 5.1 Test SMS Sending
1. Start your application: `npm run dev`
2. Navigate to the Call Queue page
3. Click the "SMS" button on any account
4. Enter a test phone number and message
5. Click "Send SMS"

### 5.2 Test with Your Credentials
You can test the SMS functionality with your provided credentials:

```javascript
const accountSid = 'AC_your_account_sid_here';
const authToken = 'your_auth_token_here';
const client = require('twilio')(accountSid, authToken);

client.messages
  .create({
    from: '+1_your_twilio_number_here',
    to: '+1_your_recipient_number_here',
    body: 'Hello from Forsythe SMS!'
  })
  .then(message => console.log(message.sid));
```

## 🔒 Security Notes

- Never commit your `.env.local` file to version control
- Keep your Twilio credentials secure
- Consider using environment-specific configurations for production
- Implement rate limiting for SMS sending (already included in the API)

## 📊 Features Included

- ✅ SMS sending from Call Queue page
- ✅ SMS history logging
- ✅ Rate limiting (1 SMS per minute per user/number)
- ✅ Error handling and status tracking
- ✅ Phone number validation
- ✅ Integration with existing account/contact system
- ✅ Webhook support for delivery status

## 🆘 Troubleshooting

### Common Issues:

1. **"SMS service not configured"** - Check your `.env.local` file
2. **"Invalid phone number format"** - Ensure numbers are in E.164 format (+1234567890)
3. **"Rate limit exceeded"** - Wait 1 minute before sending another SMS
4. **"SMS service not authorized"** - Verify your Twilio number has SMS capabilities

### Support:
- Check Twilio Console for detailed error logs
- Review application console for API errors
- Ensure your Twilio account has sufficient balance for SMS

