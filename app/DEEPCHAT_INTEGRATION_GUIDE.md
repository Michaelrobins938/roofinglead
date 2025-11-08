# AI Assistant Integration Guide for Forsythe Application

## Overview

This guide explains how to set up AI-powered assistance in your Forsythe Publishing & Marketing employee dashboard for call scripts, SMS generation, and sales insights using OpenAI and other AI providers.

## What This Integration Provides

The AI Assistant integration offers:
- AI-powered call script generation
- Personalized SMS message creation
- Sales analysis and insights
- Real-time chat with AI models
- Support for multiple AI providers (OpenAI, Google Gemini, etc.)

## Setup Options

### Option 1: OpenAI Integration (Recommended)

1. **Get OpenAI API Key**
   - Go to https://platform.openai.com/api-keys
   - Create a new API key
   - Copy the key (starts with `sk-`)

2. **Add API Key to Environment**
   ```bash
   # In your .env file
   OPENAI_API_KEY=sk-your-api-key-here
   ```

3. **Use the AI Assistant**
   - Available in the Call Queue page when an account is selected
   - Provides AI-powered call scripts, SMS generation, and insights

### Option 2: Google Gemini Integration

1. **Get Google API Key**
   - Go to https://makersuite.google.com/app/apikey
   - Create a new API key

2. **Add API Key to Environment**
   ```bash
   # In your .env file
   GOOGLE_API_KEY=your-google-api-key-here
   ```

3. **Configure for Gemini**
   - The integration will automatically use Gemini when configured

## Features Available

### 1. AI-Powered Call Scripts
- Generate personalized call scripts for specific accounts
- Industry-specific messaging and approaches
- Professional and engaging tone

### 2. SMS Message Generation
- Follow-up messages
- Demo reminders
- Thank you messages
- Character count optimization (under 160 chars)

### 3. Sales Analysis
- Analyze call outcomes
- Provide follow-up recommendations
- Identify next best actions
- Address potential objections

### 4. Real-time Chat
- Interactive conversation with AI
- Context-aware responses
- Multiple AI model support

## Component Usage

### DeepChatAssistant Component

```tsx
import { DeepChatAssistant } from '@/components/DeepChatAssistant';

<DeepChatAssistant 
  accountId="account-123"
  accountName="Acme Plumbing"
  vertical="home-services"
  onScriptGenerated={(script) => {
    // Handle generated script
    console.log('Generated script:', script);
  }}
/>
```

### DeepChatIntegration Service

```tsx
import { DeepChatIntegration } from '@/lib/deepchat-integration';

const deepChat = new DeepChatIntegration();

// Generate call script
const script = await deepChat.generateCallScript(
  'Acme Plumbing',
  'home-services',
  'Local plumbing business in Dallas'
);

// Generate SMS
const sms = await deepChat.generateSMSMessage(
  'Acme Plumbing',
  'home-services',
  'follow-up'
);
```

## Configuration

### Environment Variables

```bash
# DeepChat API URL (if running as service)
DEEPCHAT_URL=http://localhost:3000

# AI Model Configuration
OPENAI_API_KEY=your_openai_key
GOOGLE_API_KEY=your_google_key
```

### Model Providers

The integration supports multiple AI providers:
- OpenAI (GPT-4, GPT-3.5)
- Google Gemini
- Anthropic Claude
- Local models via Ollama
- And many more...

## Troubleshooting

### DeepChat Not Connected

If you see "DeepChat Not Connected":
1. Ensure DeepChat is installed and running
2. Check that the API server is enabled on port 3000
3. Verify your API keys are configured in DeepChat

### API Errors

Common issues:
- **503 Service Unavailable**: DeepChat service not running
- **401 Unauthorized**: Missing or invalid API keys
- **Timeout**: Network connectivity issues

### Performance Tips

1. **Use appropriate models**: GPT-4 for complex tasks, GPT-3.5 for simple ones
2. **Optimize prompts**: Be specific about your requirements
3. **Cache responses**: Store generated scripts for reuse
4. **Rate limiting**: Respect API rate limits

## Security Considerations

1. **API Keys**: Store securely in environment variables
2. **Data Privacy**: Ensure compliance with data protection regulations
3. **Access Control**: Limit AI access to authorized users only
4. **Audit Logs**: Track AI interactions for compliance

## Future Enhancements

Potential improvements:
- Custom AI models trained on Forsythe data
- Voice integration for hands-free operation
- Advanced analytics and reporting
- Multi-language support
- Integration with CRM systems

## Support

For issues with:
- **DeepChat**: Check the [DeepChat GitHub repository](https://github.com/ThinkInAIXYZ/deepchat)
- **Integration**: Review this guide and component documentation
- **API Keys**: Contact your AI provider support

## Example Workflow

1. **Select Account**: Choose an account from the call queue
2. **Open AI Assistant**: DeepChatAssistant component appears
3. **Generate Script**: Click "Call Script" for personalized script
4. **Review Output**: Copy and use the generated script
5. **Track Results**: Log call outcomes for future improvements

This integration enhances your sales team's effectiveness by providing AI-powered assistance for every step of the sales process.
