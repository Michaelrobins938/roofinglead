# External MCP Server Integration Guide

## Overview

This guide explains how to integrate external Model Context Protocol (MCP) servers with the Forsythe dashboard, should you want to use official MCP-compliant servers alongside or instead of our internal MCP system.

## Current Architecture

### Internal MCP System (Current)

Our current implementation uses an **internal MCP-style architecture**:

- ✅ **MCP Manager** (`mcp-integration.ts`) - Unified interface for data access
- ✅ **Perplexity Integration** - Direct API integration with MCP-like abstraction
- ✅ **Database Access** - Internal MCP connections to database
- ✅ **Analytics & CRM** - Internal MCP connections for metrics

**Benefits:**
- No external dependencies
- Faster response times
- Simplified configuration
- Direct control over data flow

### External MCP Servers (Optional)

External MCP servers follow the [official MCP specification](https://modelcontextprotocol.io/) and can be used with:

- Gemini CLI
- Other MCP-compatible tools
- Custom MCP client implementations

**Benefits:**
- Standard protocol compliance
- Reusable across different tools
- Community-supported servers
- Tool discovery and execution

## Perplexity MCP Server

Perplexity provides an official MCP server that can be integrated:

### Setup with Gemini CLI

If you're using Gemini CLI, you can configure the Perplexity MCP server:

```json
{
  "mcpServers": {
    "perplexity": {
      "command": "npx",
      "args": ["-y", "@perplexity-ai/mcp-server"],
      "env": {
        "PERPLEXITY_API_KEY": "$PERPLEXITY_API_KEY"
      },
      "trust": true,
      "timeout": 60000
    }
  }
}
```

### Available Tools

The Perplexity MCP server exposes tools like:

- `perplexity_search` - Perform web searches
- `perplexity_chat` - Chat with Perplexity AI
- `perplexity_analyze` - Analyze content with web context

### Integration Options

#### Option 1: Use with Gemini CLI

```bash
# Install Gemini CLI
npm install -g @google/generative-ai-cli

# Configure in settings.json
# Add Perplexity MCP server configuration

# Use in CLI
gemini "What are the latest AI trends?" --use-tool perplexity_search
```

#### Option 2: Direct Integration

You can integrate the Perplexity MCP server directly into the application:

```typescript
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

// Create MCP client
const transport = new StdioClientTransport({
  command: 'npx',
  args: ['-y', '@perplexity-ai/mcp-server'],
  env: {
    PERPLEXITY_API_KEY: process.env.PERPLEXITY_API_KEY
  }
});

const client = new Client({
  name: 'forsythe-dashboard',
  version: '1.0.0'
}, {
  capabilities: {}
});

await client.connect(transport);

// List available tools
const tools = await client.listTools();
console.log('Available tools:', tools.tools);

// Call a tool
const result = await client.callTool({
  name: 'perplexity_search',
  arguments: {
    query: 'latest roofing industry trends'
  }
});
```

## Other MCP Servers

### Database MCP Server

For database access, you could use a database MCP server:

```json
{
  "mcpServers": {
    "database": {
      "command": "node",
      "args": ["database-mcp-server.js"],
      "env": {
        "DATABASE_URL": "$DATABASE_URL"
      }
    }
  }
}
```

### File System MCP Server

For file operations:

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/allowed/directory"]
    }
  }
}
```

### GitHub MCP Server

For GitHub integration:

```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "$GITHUB_TOKEN"
      }
    }
  }
}
```

## Integration Architecture

### Hybrid Approach

You can use both internal and external MCP systems:

```
┌─────────────────────────────────────┐
│     Forsythe Dashboard              │
├─────────────────────────────────────┤
│                                     │
│  ┌──────────────┐  ┌──────────────┐ │
│  │ Internal MCP │  │ External MCP │ │
│  │   Manager    │  │   Client     │ │
│  └──────────────┘  └──────────────┘ │
│         │                 │         │
│         ▼                 ▼         │
│  ┌──────────────┐  ┌──────────────┐ │
│  │   Database   │  │ Perplexity   │ │
│  │   Internal   │  │   MCP Server │ │
│  └──────────────┘  └──────────────┘ │
│                                     │
└─────────────────────────────────────┘
```

## Configuration Examples

### Full MCP Setup

```json
{
  "mcpServers": {
    "perplexity": {
      "command": "npx",
      "args": ["-y", "@perplexity-ai/mcp-server"],
      "env": {
        "PERPLEXITY_API_KEY": "$PERPLEXITY_API_KEY"
      },
      "trust": true
    },
    "database": {
      "command": "node",
      "args": ["./mcp-servers/database-server.js"],
      "env": {
        "DATABASE_URL": "$DATABASE_URL"
      }
    },
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "./data"],
      "includeTools": ["read_file", "write_file"]
    }
  },
  "mcp": {
    "allowed": ["perplexity", "database"],
    "excluded": ["experimental-server"]
  }
}
```

### HTTP-Based MCP Server

```json
{
  "mcpServers": {
    "remoteApi": {
      "httpUrl": "https://api.example.com/mcp",
      "headers": {
        "Authorization": "Bearer $API_TOKEN"
      },
      "timeout": 30000
    }
  }
}
```

### SSE-Based MCP Server

```json
{
  "mcpServers": {
    "sseServer": {
      "url": "https://api.example.com/sse",
      "headers": {
        "X-API-Key": "$API_KEY"
      }
    }
  }
}
```

## Security Considerations

### Trust Settings

```json
{
  "mcpServers": {
    "trustedServer": {
      "command": "trusted-command",
      "trust": true  // Bypasses all confirmations
    },
    "untrustedServer": {
      "command": "untrusted-command",
      "trust": false  // Requires confirmation for each tool call
    }
  }
}
```

### Tool Filtering

```json
{
  "mcpServers": {
    "filteredServer": {
      "command": "server-command",
      "includeTools": ["safe_tool", "read_only_tool"],
      "excludeTools": ["dangerous_tool", "write_tool"]
    }
  }
}
```

### OAuth Authentication

For remote servers requiring OAuth:

```json
{
  "mcpServers": {
    "oauthServer": {
      "url": "https://api.example.com/sse",
      "oauth": {
        "clientId": "your-client-id",
        "scopes": ["read", "write"],
        "authorizationUrl": "https://api.example.com/oauth/authorize",
        "tokenUrl": "https://api.example.com/oauth/token"
      }
    }
  }
}
```

## Best Practices

### 1. Start Small

Begin with a single MCP server before adding more:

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

### 2. Use Tool Filtering

Only expose tools you need:

```json
{
  "includeTools": ["safe_tool_1", "safe_tool_2"],
  "excludeTools": ["dangerous_tool"]
}
```

### 3. Set Appropriate Timeouts

```json
{
  "timeout": 30000  // 30 seconds for most operations
}
```

### 4. Monitor Server Status

Use the `/mcp` command (in Gemini CLI) or implement status monitoring:

```typescript
// Check server status
const status = await client.getServerStatus();
console.log('Server status:', status);
```

### 5. Handle Errors Gracefully

```typescript
try {
  const result = await client.callTool({
    name: 'tool_name',
    arguments: { ... }
  });
} catch (error) {
  // Fallback to internal MCP or show error
  console.error('MCP tool failed:', error);
}
```

## Migration Path

### From Internal to External MCP

If you want to migrate from internal MCP to external MCP servers:

1. **Keep Internal MCP** for critical operations
2. **Add External MCP** for additional capabilities
3. **Gradually migrate** less critical operations
4. **Monitor performance** and reliability
5. **Full migration** once confident

### Example Migration

```typescript
// Before: Internal MCP only
const data = await mcpManager.fetchData('ai', { query: '...' });

// After: Try external, fallback to internal
try {
  const result = await externalMcpClient.callTool({
    name: 'perplexity_search',
    arguments: { query: '...' }
  });
} catch (error) {
  // Fallback to internal
  const data = await mcpManager.fetchData('ai', { query: '...' });
}
```

## Resources

- [MCP Specification](https://modelcontextprotocol.io/)
- [Perplexity MCP Server](https://github.com/ppl-ai/modelcontextprotocol/tree/main)
- [MCP Server Examples](https://github.com/modelcontextprotocol/servers)
- [Gemini CLI Documentation](https://ai.google.dev/gemini/docs/cli)

## Current Status

✅ **Internal MCP System** - Fully operational  
⏳ **External MCP Servers** - Optional, can be added as needed  
📚 **Documentation** - This guide provides setup instructions  

Your current internal MCP system is working well and provides all necessary functionality. External MCP servers are an optional enhancement for future expansion.

