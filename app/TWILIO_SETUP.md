# 🎯 Twilio Two-Leg Bridge Setup Guide

This guide will help you set up the two-leg bridge calling system that rings your iPhone first, then connects you to customers.

## 📋 Prerequisites

1. **Twilio Account** - Sign up at [twilio.com](https://twilio.com)
2. **iPhone with Phone Link** - For Windows audio routing
3. **Headset** - For comfortable calling

## 🔧 Step 1: Twilio Account Setup

### 1.1 Create Twilio Account
1. Go to [console.twilio.com](https://console.twilio.com)
2. Sign up for a free trial account
3. Verify your phone number during signup

### 1.2 Get Your Credentials
1. In Twilio Console, go to **Dashboard**
2. Copy your **Account SID** and **Auth Token**
3. These look like:
   ```
   Account SID: AC_your_actual_account_sid_here
   Auth Token: your_actual_auth_token_here
   ```

### 1.3 Verify Your iPhone Number
1. Go to **Phone Numbers → Manage → Verified Caller IDs**
2. Click **Add a new number**
3. Enter your iPhone number (e.g., `+15551234567`)
4. Twilio will call you with a verification code
5. Enter the code to verify

## 🔧 Step 2: Environment Configuration

### 2.1 Update .env.local
Open `app/.env.local` and add your Twilio credentials:

```env
# Twilio Configuration
TWILIO_ACCOUNT_SID=AC_your_actual_account_sid_here
TWILIO_AUTH_TOKEN=your_actual_auth_token_here
APP_BASE_URL=http://localhost:3001

# Your Phone Numbers
PERSONAL_CALLER_ID=+1_your_phone_number_here  # Your iPhone number (what customers see)
MY_IPHONE=+1_your_phone_number_here           # Your iPhone number (where calls ring first)
```

### 2.2 Replace Placeholder Values
- Replace `AC_your_actual_account_sid_here` with your actual Account SID
- Replace `your_actual_auth_token_here` with your actual Auth Token
- Replace `+15551234567` with your actual iPhone number (in E.164 format)

## 🎧 Step 3: Audio Setup (Windows + iPhone)

### 3.1 Install Phone Link
1. Download **Phone Link** from Microsoft Store
2. Pair your iPhone with Phone Link
3. Enable **Calls** in Phone Link settings

### 3.2 Configure Windows Audio
1. **Windows Settings → System → Sound**
   - Set your headset as **Default communications device**

2. **Windows Settings → System → Sound → App volume & device preferences**
   - Find **Phone Link** in the list
   - Set both **Input** and **Output** to your headset
   - This ensures call audio routes to your headset

### 3.3 Test Audio Setup
1. Make a test call using the dashboard
2. Answer on your iPhone via Phone Link
3. Verify audio comes through your headset

## 🚀 Step 4: Test the System

### 4.1 Start the Development Server
```bash
cd app
npm run dev
```

### 4.2 Test the Call Flow
1. Go to `http://localhost:3001/call-queue`
2. Click **"Call via My Phone"** for any account
3. Your iPhone should ring first
4. Answer the call
5. The customer should ring second
6. They will see your personal iPhone number as caller ID

## 📊 Step 5: Call Logging & Monitoring

### 5.1 Call Events
All calls are automatically logged in the database:
- **CallEvent** table logs technical details
- **CallLog** table logs business outcomes

### 5.2 Call Outcomes
After each call, you can log the outcome:
- `CONNECTED` - Successfully spoke with customer
- `NO_ANSWER` - Customer didn't answer
- `VOICEMAIL` - Left a voicemail
- `QUALIFIED` - Customer is qualified
- `DEMO_SET` - Demo scheduled
- `DO_NOT_CALL` - Customer requested no calls

## 🔍 Troubleshooting

### Common Issues

**"Missing env config" Error**
- Check that all environment variables are set in `.env.local`
- Restart the development server after changing environment variables

**"Failed to initiate call" Error**
- Verify your Twilio credentials are correct
- Check that your iPhone number is verified in Twilio Console
- Ensure you have sufficient Twilio credits

**No Audio Through Headset**
- Verify Phone Link is configured to use your headset
- Check Windows audio settings for Phone Link app
- Try unplugging and reconnecting your headset

**Customer Sees Wrong Number**
- Ensure `PERSONAL_CALLER_ID` is set to your verified iPhone number
- Verify the number in Twilio Console → Verified Caller IDs

### Getting Help
- Check the browser console for error messages
- Review the server logs in your terminal
- Verify Twilio Console for call logs and status

## 💰 Cost Information

### Twilio Pricing
- **Free Trial**: $15 credit included
- **Voice Calls**: ~$0.013 per minute (varies by country)
- **Two-leg calls**: You pay for both legs (your iPhone + customer)

### Example Costs
- 100 calls/month × 5 minutes average = ~$13/month
- Light usage (20 calls/month) = ~$2.60/month

## 🎯 Next Steps

Once setup is complete:
1. **Train your team** on the calling workflow
2. **Monitor call logs** in the dashboard
3. **Adjust rate limits** if needed
4. **Scale up** to SIP softphone for high volume

---

**Need help?** Check the troubleshooting section or contact your system administrator.

