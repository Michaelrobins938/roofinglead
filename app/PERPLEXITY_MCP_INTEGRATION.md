# Perplexity MCP Integration Guide

## Overview

This application now uses **Perplexity AI** as the PRIMARY AI provider through the Model Context Protocol (MCP), leveraging Perplexity's powerful Sonar API with real-time web search capabilities.

### **Internal MCP Integration**

Our current implementation uses an **internal MCP-style architecture** where:
- The MCP manager (`mcp-integration.ts`) acts as a unified interface
- Perplexity is integrated as the primary AI provider
- All AI queries go through the MCP system for consistency

### **External MCP Server Option**

Perplexity also provides an [official MCP server](https://github.com/ppl-ai/modelcontextprotocol/tree/main) that can be used with Gemini CLI or other MCP-compatible tools. If you want to use the external Perplexity MCP server:

1. **Install the Perplexity MCP Server** (from their repository)
2. **Configure in Gemini CLI** (if using Gemini CLI):
   ```json
   {
     "mcpServers": {
       "perplexity": {
         "command": "npx",
         "args": ["-y", "@perplexity-ai/mcp-server"],
         "env": {
           "PERPLEXITY_API_KEY": "$PERPLEXITY_API_KEY"
         }
       }
     }
   }
   ```
3. **Or integrate directly** into the application using the MCP SDK

For now, our internal integration provides all the benefits without requiring external MCP server setup.

## 🚀 What is Perplexity MCP?

The **Perplexity Ask MCP Server** enables our AI assistant to perform real-time, web-wide research using Perplexity's search engine. This provides:

- **Real-time web search** for current information
- **Live intelligence** for market analysis
- **Up-to-date data** for competitive research
- **Citation-based responses** with source attribution

## 🔧 Configuration

### Environment Variables

Add to your `.env.local`:

```env
# Perplexity API Key (PRIMARY - Supercharged)
PERPLEXITY_API_KEY="pplx-your-api-key-here"

# Fallback AI providers (Optional)
OPENROUTER_API_KEY="sk-or-your-key"
OPENAI_API_KEY="sk-your-key"
GEMINI_API_KEY="your-key"
```

### MCP Connection Status

The AI MCP connection is automatically configured with:

- **Name**: Perplexity AI (Supercharged)
- **Type**: AI with real-time web search
- **Priority**: 9 (High)
- **Capabilities**:
  - Pricing analysis
  - Conversion optimization
  - Market research (with real-time web search)
  - Predictive analytics
  - Real-time web search
  - Live intelligence

## 📊 How It Works

### 1. MCP AI Data Fetching

When the MCP system requests AI insights, it automatically uses Perplexity with enhanced queries:

```typescript
// The system automatically builds queries that leverage Perplexity's web search
const aiData = await mcpManager.fetchData('ai', {
  type: 'market-research',
  industry: 'roofing',
  location: 'Dallas, TX'
});
```

### 2. Real-Time Web Search Integration

Perplexity models used:
- **Primary**: `llama-3.1-sonar-large-128k-online` (with web search)
- **Fallback**: `llama-3.1-sonar-small-128k-online`
- **Alternative**: `llama-3.1-sonar-huge-128k-online`

### 3. Enhanced Query Building

The system automatically enhances queries to leverage Perplexity's capabilities:

- **Market Research**: Includes requests for latest trends and competitor analysis
- **Pricing Analysis**: Requests current market rates and pricing strategies
- **Profit Optimization**: Includes real-time market intelligence

## 🎯 Usage Examples

### Market Research with Real-Time Data

```typescript
const marketData = await mcpManager.fetchData('ai', {
  type: 'market-research',
  industry: 'roofing',
  location: 'Dallas',
  timeframe: '30d'
});

// Returns:
// - Latest industry trends
// - Recent competitor analysis
// - Current customer sentiment
// - Emerging market opportunities
// - All with real-time web search results
```

### Pricing Analysis with Live Intelligence

```typescript
const pricingData = await mcpManager.fetchData('ai', {
  type: 'pricing-analysis',
  accountData: { vertical: 'roofing', size: 'medium' },
  marketData: { region: 'Texas' }
});

// Returns:
// - Current market rates
// - Competitive pricing strategies
// - Value-based pricing opportunities
// - Recent pricing trends
```

## 🔍 Key Features

### Real-Time Web Search

All AI queries automatically include real-time web search for:
- Current market conditions
- Latest industry trends
- Recent competitor activity
- Up-to-date pricing intelligence

### Source Attribution

Perplexity responses include citations:
- Numbered references `[1]`, `[2]`
- Source URLs
- Verification of claims

### Automatic Fallback

If Perplexity is unavailable:
1. Tries alternative Perplexity models
2. Falls back to OpenRouter
3. Falls back to OpenAI
4. Falls back to Gemini

## 📈 Benefits

### For Sales Intelligence

- **Current market data** for accurate pricing recommendations
- **Real-time competitor analysis** for competitive positioning
- **Live industry trends** for strategic planning

### For Business Research

- **Up-to-date business intelligence** for account analysis
- **Recent news and updates** for prospect research
- **Current customer sentiment** for market understanding

### For Profit Optimization

- **Latest pricing strategies** for revenue optimization
- **Current conversion benchmarks** for performance analysis
- **Real-time market conditions** for strategic decisions

## 🔗 Integration Points

### API Route (`/api/deepchat`)

The main AI API route automatically:
- Detects Perplexity API key
- Uses Perplexity as PRIMARY provider
- Falls back to other providers if needed

### MCP Manager (`mcp-integration.ts`)

The MCP integration:
- Uses Perplexity for all AI queries
- Builds enhanced queries for web search
- Extracts sources from responses
- Provides higher confidence scores

### MCP Config (`mcp-config.ts`)

Configuration includes:
- Perplexity as primary AI provider
- Real-time web search capabilities
- Live intelligence features

## 🛠️ Troubleshooting

### Perplexity Not Available

If you see errors:
1. Verify `PERPLEXITY_API_KEY` is set correctly
2. Check API key has sufficient credits
3. System will automatically fall back to other providers

### Low Confidence Scores

- Ensure queries are specific and include context
- Use appropriate query types (market-research, pricing-analysis, etc.)
- Check that web search is enabled (online models)

### Rate Limiting

Perplexity has rate limits:
- Monitor usage in Perplexity dashboard
- System will automatically fall back if rate limited
- Consider upgrading plan if needed frequently

## 🌐 Perplexity Crawlers & Web Access

### If Your Site Needs to Be Indexed by Perplexity

If you want Perplexity to be able to search and index your website (for better search results), you should allow Perplexity's crawlers:

#### robots.txt Configuration

Allow these user agents in your `robots.txt`:

```txt
User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /
```

#### Perplexity User Agents

1. **PerplexityBot** - For indexing and search results
   - User-Agent: `Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)`
   - IP Addresses: [https://www.perplexity.com/perplexitybot.json](https://www.perplexity.com/perplexitybot.json)

2. **Perplexity-User** - For user-initiated requests
   - User-Agent: `Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Perplexity-User/1.0; +https://perplexity.ai/perplexity-user)`
   - IP Addresses: [https://www.perplexity.com/perplexity-user.json](https://www.perplexity.com/perplexity-user.json)

#### WAF Configuration

If using Cloudflare or AWS WAF, whitelist:
- User-Agent strings containing `PerplexityBot` or `Perplexity-User`
- IP addresses from the official JSON endpoints above

**Note**: This is only needed if you want Perplexity to crawl your site. For API usage (what we're doing), this is optional.

## 📚 Additional Resources

- [Perplexity API Documentation](https://docs.perplexity.ai/)
- [Perplexity MCP Server](https://github.com/ppl-ai/modelcontextprotocol/tree/main)
- [Model Context Protocol](https://modelcontextprotocol.io/introduction)
- [Perplexity Crawlers Documentation](https://www.perplexity.ai/perplexitybot)

## 🖼️ Image Analysis Support

Perplexity integration also supports **image analysis** using Sonar models:

- ✅ Multi-modal conversations (text + images)
- ✅ Screenshot analysis and text extraction
- ✅ Document processing
- ✅ Competitor website analysis
- ✅ Product image analysis

See [PERPLEXITY_IMAGE_ANALYSIS.md](./PERPLEXITY_IMAGE_ANALYSIS.md) for complete documentation.

## 🎉 What's Next?

The integration is complete and active. Your AI assistant now:

✅ Uses Perplexity as PRIMARY provider  
✅ Performs real-time web searches  
✅ Provides current, cited information  
✅ Supports image analysis and multi-modal queries  
✅ Automatically falls back if needed  
✅ Integrates seamlessly with MCP system  

All existing AI features now benefit from Perplexity's supercharged intelligence!

