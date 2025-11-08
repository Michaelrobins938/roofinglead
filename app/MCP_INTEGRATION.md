# MCP (Model Context Protocol) Integration for AI Profit Optimizer

## Overview

The MCP integration enhances the AI Profit Optimizer with real-time data access, advanced AI capabilities, and comprehensive system monitoring. This implementation provides a robust foundation for data-driven profit optimization.

### **Note: Internal vs External MCP Servers**

Our current implementation uses an **internal MCP-style architecture** that provides MCP-like functionality within the application. This is different from external MCP servers that use the official Model Context Protocol specification.

**Current Implementation:**
- Internal MCP manager for data access
- Direct API integration (Perplexity, OpenRouter, etc.)
- Application-level tool discovery

**Future: External MCP Server Support**
If you want to integrate external MCP servers (like the Perplexity MCP server or other protocol-compliant servers), you would need to:
1. Set up an MCP server that implements the protocol
2. Configure it in your Gemini CLI settings (if using Gemini CLI)
3. Or integrate it directly into the application

See [PERPLEXITY_MCP_INTEGRATION.md](./PERPLEXITY_MCP_INTEGRATION.md) for more information about Perplexity's MCP server capabilities.

## 🚀 Features

### **Real-Time Data Integration**
- **Database MCP**: Direct access to account, deal, and revenue data
- **AI MCP**: OpenRouter integration for intelligent analysis and recommendations
- **Analytics MCP**: Performance metrics and trend analysis
- **CRM MCP**: Sales pipeline and follow-up automation
- **External APIs MCP**: Market data and competitive intelligence

### **Advanced AI Capabilities**
- **Pricing Analysis**: AI-powered pricing optimization recommendations
- **Conversion Optimization**: Intelligent insights for improving conversion rates
- **Market Research**: AI-driven market analysis and trends
- **Predictive Analytics**: Deal closure and revenue predictions

### **System Monitoring**
- **Connection Health**: Real-time monitoring of all MCP connections
- **Performance Metrics**: Response times, uptime, and success rates
- **Health Scoring**: Comprehensive health assessment for each connection
- **Trend Analysis**: Historical performance tracking

## 📁 File Structure

```
app/src/
├── lib/
│   ├── mcp-integration.ts      # Core MCP manager and data fetching
│   └── mcp-config.ts          # MCP configuration and capabilities
├── components/features/
│   ├── MCPProfitOptimizer.tsx # MCP-enhanced profit optimizer
│   └── MCPStatusDashboard.tsx # MCP connection monitoring
├── app/api/mcp/
│   └── profit-optimizer/
│       └── route.ts           # MCP API endpoints
└── app/(dashboard)/profit-optimizer/
    └── page.tsx               # Main dashboard with MCP integration
```

## 🔧 Configuration

### **MCP Connections**

The system supports 5 main MCP connection types:

1. **Database MCP** (`database`)
   - **Purpose**: Access to Forsythe database
   - **Capabilities**: Accounts, deals, revenue metrics
   - **Priority**: 10 (highest)
   - **Rate Limit**: 100 requests/minute

2. **AI MCP** (`ai`)
   - **Purpose**: OpenRouter AI integration
   - **Capabilities**: Pricing analysis, conversion optimization, market research
   - **Priority**: 9
   - **Rate Limit**: 50 requests/minute

3. **Analytics MCP** (`analytics`)
   - **Purpose**: Performance metrics and trend analysis
   - **Capabilities**: KPI tracking, trend analysis, benchmarking
   - **Priority**: 8
   - **Rate Limit**: 200 requests/minute

4. **CRM MCP** (`crm`)
   - **Purpose**: Sales pipeline and automation
   - **Capabilities**: Lead tracking, pipeline management, follow-up automation
   - **Priority**: 7
   - **Rate Limit**: 150 requests/minute

5. **External APIs MCP** (`external-apis`)
   - **Purpose**: Market data and competitive intelligence
   - **Capabilities**: Market data, competitor analysis, industry trends
   - **Priority**: 6
   - **Rate Limit**: 30 requests/minute

### **Environment Variables**

```bash
# Required for AI MCP
OPENROUTER_API_KEY=your_openrouter_api_key

# Optional for external APIs
EXTERNAL_API_KEY=your_external_api_key

# Database connection (already configured)
DATABASE_URL=your_database_url
```

## 🎯 Usage

### **Basic MCP Data Fetching**

```typescript
import { mcpManager } from '@/lib/mcp-integration';

// Fetch data from database MCP
const dbData = await mcpManager.fetchData('database', {
  type: 'accounts',
  limit: 100
});

// Get AI insights
const aiInsights = await mcpManager.fetchData('ai', {
  type: 'profit-optimization',
  context: 'revenue-analysis'
});

// Check system health
const healthStatus = await mcpManager.healthCheck();
```

### **MCP Configuration Management**

```typescript
import { mcpConfigManager } from '@/lib/mcp-config';

// Get enabled connections
const connections = mcpConfigManager.getEnabledConnections();

// Get connection by type
const aiConnections = mcpConfigManager.getConnectionsByType('ai');

// Get system health
const systemHealth = mcpConfigManager.getSystemHealth();
```

### **API Endpoints**

#### **GET /api/mcp/profit-optimizer**
Fetch comprehensive MCP data for profit optimization.

**Query Parameters:**
- `timeframe`: Data timeframe (7d, 30d, 90d, 1y)
- `includeAI`: Include AI analysis (true/false)
- `includeExternal`: Include external data (true/false)

**Response:**
```json
{
  "success": true,
  "data": {
    "connections": {
      "status": { "database": true, "ai": true, ... },
      "details": [...]
    },
    "data": {
      "database": { "source": "database", "data": {...}, "confidence": 0.95 },
      "analytics": { "source": "analytics", "data": {...}, "confidence": 0.88 },
      "ai": { "source": "ai", "data": {...}, "confidence": 0.85 }
    },
    "metadata": {
      "timestamp": "2024-01-15T10:30:00Z",
      "timeframe": "30d",
      "sources": 5,
      "successful": 5
    }
  }
}
```

#### **POST /api/mcp/profit-optimizer**
Perform MCP operations.

**Request Body:**
```json
{
  "action": "fetch|health-check|clear-cache|get-connections|get-cached-data",
  "source": "database|ai|analytics|crm|external-apis",
  "query": { "type": "accounts", "limit": 100 },
  "options": { "maxAge": 300000 }
}
```

## 📊 Monitoring & Health

### **Health Scoring**

Each MCP connection receives a health score (0-100) based on:
- **Priority** (10-100 points)
- **Enabled Status** (20 points)
- **Capabilities Count** (5 points per capability)
- **Average Confidence** (30 points max)

### **System Health Levels**

- **Excellent** (80-100%): All systems optimal
- **Good** (60-79%): Minor issues, fully functional
- **Fair** (40-59%): Some degradation, monitoring needed
- **Poor** (0-39%): Critical issues, immediate attention required

### **Real-Time Monitoring**

The MCP Status Dashboard provides:
- **Connection Status**: Connected, Warning, Error, Disconnected
- **Response Times**: Average response time per connection
- **Uptime**: Percentage uptime over 24 hours
- **Success Rate**: Percentage of successful requests
- **Error Tracking**: Error count and types

## 🔄 Data Flow

```mermaid
graph TD
    A[User Request] --> B[MCP Manager]
    B --> C[Database MCP]
    B --> D[AI MCP]
    B --> E[Analytics MCP]
    B --> F[CRM MCP]
    B --> G[External APIs MCP]
    
    C --> H[Account Data]
    D --> I[AI Insights]
    E --> J[Performance Metrics]
    F --> K[Pipeline Data]
    G --> L[Market Data]
    
    H --> M[Data Aggregation]
    I --> M
    J --> M
    K --> M
    L --> M
    
    M --> N[Confidence Scoring]
    N --> O[Response to User]
```

## 🛠️ Development

### **Adding New MCP Connections**

1. **Update Configuration** (`mcp-config.ts`):
```typescript
{
  id: 'new-connection',
  name: 'New Service',
  type: 'api',
  endpoint: '/api/new-service',
  capabilities: [
    {
      id: 'new-capability',
      name: 'New Capability',
      description: 'Description of capability',
      type: 'read',
      parameters: ['param1', 'param2'],
      output: 'OutputType',
      confidence: 0.85
    }
  ],
  // ... other config
}
```

2. **Implement Data Fetching** (`mcp-integration.ts`):
```typescript
case 'new-connection':
  data = await this.fetchNewConnectionData(query);
  break;
```

3. **Add to Dashboard** (`MCPStatusDashboard.tsx`):
```typescript
case 'new-type': return <NewIcon className="h-4 w-4" />;
```

### **Testing MCP Connections**

```typescript
// Test individual connection
const healthStatus = await mcpManager.healthCheck();
console.log('Database:', healthStatus.database);
console.log('AI:', healthStatus.ai);

// Test data fetching
try {
  const data = await mcpManager.fetchData('database', { test: true });
  console.log('Database connection successful');
} catch (error) {
  console.error('Database connection failed:', error);
}
```

## 🚨 Troubleshooting

### **Common Issues**

1. **Connection Timeout**
   - Check network connectivity
   - Verify endpoint URLs
   - Increase timeout values in config

2. **Authentication Errors**
   - Verify API keys in environment variables
   - Check authentication configuration
   - Ensure proper permissions

3. **Data Quality Issues**
   - Monitor confidence scores
   - Check data validation
   - Review error logs

4. **Performance Issues**
   - Monitor response times
   - Check rate limits
   - Optimize queries

### **Debug Mode**

Enable debug logging by setting:
```bash
DEBUG_MCP=true
```

This will log all MCP operations, response times, and errors.

## 📈 Performance Optimization

### **Caching Strategy**
- **Data Cache**: 5-minute default cache for frequently accessed data
- **Connection Cache**: Persistent connection status caching
- **AI Cache**: Intelligent caching of AI responses

### **Rate Limiting**
- **Per-Connection Limits**: Configurable rate limits per MCP connection
- **Global Throttling**: System-wide rate limiting to prevent overload
- **Priority Queuing**: High-priority connections get preference

### **Error Handling**
- **Retry Logic**: Automatic retry with exponential backoff
- **Circuit Breaker**: Temporary disable of failing connections
- **Graceful Degradation**: Continue operation with reduced functionality

## 🔮 Future Enhancements

### **Planned Features**
- **Real-Time Streaming**: WebSocket connections for live data
- **Advanced Analytics**: Machine learning for predictive insights
- **Custom MCPs**: User-defined MCP connections
- **Performance Optimization**: Advanced caching and optimization
- **Security Enhancements**: Enhanced authentication and encryption

### **Integration Opportunities**
- **Third-Party Services**: CRM, marketing automation, analytics platforms
- **IoT Devices**: Real-time device data integration
- **Blockchain**: Decentralized data sources
- **Edge Computing**: Distributed MCP processing

## 📚 Resources

- [MCP Specification](https://modelcontextprotocol.io/)
- [OpenRouter API Documentation](https://openrouter.ai/docs)
- [Next.js API Routes](https://nextjs.org/docs/api-routes/introduction)
- [TypeScript Best Practices](https://typescript-eslint.io/rules/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Implement MCP enhancements
4. Add tests and documentation
5. Submit a pull request

## 📄 License

This MCP integration is part of the Forsythe Publishing & Marketing AI Profit Optimizer system.

