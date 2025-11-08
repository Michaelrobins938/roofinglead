# LangGraph ReAct Agents Integration

## Overview

LangGraph ReAct Agents have been integrated into your Forsythe dashboard! This enables sophisticated multi-step reasoning and tool usage for complex queries.

## 🚀 What is ReAct?

**ReAct (Reasoning and Acting)** is a pattern that combines:
- **Reasoning**: LLM thinks about the problem
- **Acting**: Executes tools to gather information
- **Observing**: Processes results and adjusts strategy

This creates agents that can handle complex, multi-step tasks that require both reasoning and action.

## 📁 Project Structure

```
langgraph_agents/
├── __init__.py              # Module exports
├── react_agent.py           # Core ReAct agent implementation
├── api_server.py            # FastAPI server for Next.js integration
├── requirements.txt         # Python dependencies
├── start_server.bat         # Windows startup script
├── start_server.sh          # Linux/Mac startup script
└── README.md                # Detailed documentation

app/src/
├── lib/
│   └── langgraph-agent.ts   # TypeScript client
└── app/api/
    └── langgraph-agent/
        └── run/
            └── route.ts     # Next.js API proxy
```

## 🔧 Setup

### 1. Install Python Dependencies

```bash
cd langgraph_agents
pip install -r requirements.txt
```

Or use the startup script:
```bash
# Windows
start_server.bat

# Linux/Mac
chmod +x start_server.sh
./start_server.sh
```

### 2. Environment Variables

Add to `.env.local` (or set in your environment):

```env
# Required for LangGraph agents
GEMINI_API_KEY="your-gemini-api-key"

# Optional - Agent service URL
LANGGRAPH_AGENT_URL="http://localhost:8000"
NEXT_PUBLIC_LANGGRAPH_AGENT_URL="http://localhost:8000"

# Optional - Dashboard API URL (for account analysis tool)
DASHBOARD_API_URL="http://localhost:3000"
```

### 3. Start the Agent Service

```bash
cd langgraph_agents
python api_server.py
```

The service will run on `http://localhost:8000`

## 🎯 Usage

### From TypeScript/Next.js

```typescript
import { langGraphAgentClient } from '@/lib/langgraph-agent';

// Simple query
const result = await langGraphAgentClient.runAgent({
  query: "What is the weather in Dallas, TX?",
  model_name: "gemini-2.5-pro",
  max_steps: 10
});

console.log(result.response);
```

### Complex Multi-Step Query

```typescript
const result = await langGraphAgentClient.runAgent({
  query: `
    1. Find the weather in Dallas, TX today
    2. Find the weather in Austin, TX today
    3. Compare them and tell me which city is warmer
  `,
  model_name: "gemini-2.5-pro",
  max_steps: 15
});
```

### With Conversation History

```typescript
const result = await langGraphAgentClient.runAgent({
  query: "What about tomorrow?",
  conversation_history: [
    { role: "user", content: "What is the weather in Dallas today?" },
    { role: "assistant", content: "The weather in Dallas today is..." }
  ]
});
```

### Via API Route

```typescript
const response = await fetch('/api/langgraph-agent/run', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: "What is the weather in Dallas, TX?",
    model_name: "gemini-2.5-pro",
    max_steps: 10
  })
});

const data = await response.json();
```

## 🛠️ Available Tools

### 1. Weather Forecast
```typescript
// Agent automatically uses this tool when asked about weather
query: "What is the weather in Dallas, TX on 2025-01-15?"
```

### 2. Business Search
```typescript
query: "Find information about ABC Roofing in Dallas, TX"
```

### 3. Account Analysis
```typescript
query: "Analyze account abc123 for pricing opportunities"
```

## 📊 How It Works

### Agent Flow

```
User Query
    ↓
[LLM Node] - Thinks about the query
    ↓
[Decision] - Does it need tools?
    ├─ Yes → [Tools Node] - Execute tools
    │          ↓
    │       [LLM Node] - Process results
    │          ↓
    └─ No → [END] - Return response
```

### Example Execution

```
Query: "What is the weather in Dallas, TX?"

Step 1: LLM thinks - "I need to get weather data"
Step 2: Calls get_weather_forecast tool
Step 3: LLM receives weather data
Step 4: LLM formulates response
Step 5: Returns final answer
```

## 🔄 Integration with Existing AI System

The LangGraph agent works alongside your existing AI system:

- **Perplexity** - Primary for web search and general queries
- **LangGraph ReAct** - For complex multi-step reasoning tasks
- **Gemini** - Used by ReAct agent for reasoning

You can route queries to the appropriate system:

```typescript
// Simple query → Perplexity
if (isSimpleQuery(query)) {
  return await deepchatClient.sendMessage(query);
}

// Complex multi-step → LangGraph ReAct
if (requiresMultiStepReasoning(query)) {
  return await langGraphAgentClient.runAgent({ query });
}
```

## 🎨 UI Components

Create a React component to use the agent:

```typescript
'use client';

import { useState } from 'react';
import { langGraphAgentClient } from '@/lib/langgraph-agent';

export function ReActAgentChat() {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [steps, setSteps] = useState(0);

  const handleQuery = async () => {
    setLoading(true);
    try {
      const result = await langGraphAgentClient.runAgent({
        query,
        model_name: 'gemini-2.5-pro',
        max_steps: 10
      });
      
      setResponse(result.response);
      setSteps(result.steps_taken || 0);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <input 
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Ask a complex question..."
      />
      <button onClick={handleQuery} disabled={loading}>
        {loading ? 'Thinking...' : 'Ask'}
      </button>
      
      {response && (
        <div>
          <p>{response}</p>
          <p className="text-sm text-gray-500">
            Completed in {steps} steps
          </p>
        </div>
      )}
    </div>
  );
}
```

## 🔍 Use Cases for Forsythe

### 1. Account Research
```typescript
"Research ABC Roofing in Dallas, analyze their business, and recommend which Forsythe service would be best for them"
```

### 2. Market Analysis
```typescript
"Compare the roofing market in Dallas vs Fort Worth, including weather patterns and business opportunities"
```

### 3. Competitive Intelligence
```typescript
"Find all roofing companies in Dallas, analyze their reviews, and identify gaps where Forsythe could help"
```

### 4. Multi-Step Analysis
```typescript
"1. Get weather data for Dallas
 2. Find roofing companies in the area
 3. Analyze which ones would benefit most from our services
 4. Create a prioritized list"
```

## ⚙️ Configuration

### Model Selection

```typescript
// For complex reasoning
model_name: "gemini-2.5-pro"

// For faster responses
model_name: "gemini-2.5-flash"
```

### Step Limits

```typescript
// Simple queries
max_steps: 5

// Complex multi-step queries
max_steps: 15

// Very complex analysis
max_steps: 20
```

## 🚨 Troubleshooting

### Service Not Available

1. Check if Python service is running:
   ```bash
   curl http://localhost:8000/health
   ```

2. Verify `GEMINI_API_KEY` is set

3. Check firewall/port settings

### Tool Execution Errors

- Verify tool dependencies are installed
- Check API keys for external services (weather, geocoding)
- Review error messages in server logs

### Timeout Issues

- Increase `max_steps` for complex queries
- Check network connectivity
- Verify API response times

## 📈 Performance

- **Simple queries**: 2-5 seconds
- **Complex queries**: 5-15 seconds
- **Very complex**: 15-30 seconds

## 🎯 Best Practices

1. **Use for complex queries** that require multiple steps
2. **Set appropriate max_steps** based on complexity
3. **Provide context** through conversation_history
4. **Monitor step count** to optimize performance

## 🔗 Resources

- [LangGraph Documentation](https://langchain-ai.github.io/langgraph/)
- [ReAct Paper](https://arxiv.org/abs/2210.03629)
- [Gemini API Docs](https://ai.google.dev/gemini-api/docs)

---

**Status**: ✅ **READY** - LangGraph ReAct Agents are integrated and ready to use!

