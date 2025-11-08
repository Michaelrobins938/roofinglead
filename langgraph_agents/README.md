# LangGraph ReAct Agents for Forsythe Dashboard

## Overview

This module implements **ReAct (Reasoning and Acting) agents** using LangGraph framework. ReAct agents combine LLM reasoning with tool execution, allowing them to iteratively think, use tools, and act on observations to achieve user goals.

## Architecture

### ReAct Pattern

The ReAct pattern enables agents to:
1. **Think** - Analyze the problem and decide what action to take
2. **Act** - Execute tools or actions
3. **Observe** - Process results and adjust strategy
4. **Iterate** - Continue until the goal is achieved

### Components

- **State**: `AgentState` - Tracks messages and step count
- **Nodes**: 
  - `llm` - Calls the Gemini model
  - `tools` - Executes tool calls
- **Edges**: Conditional logic to determine next step

## Installation

```bash
cd langgraph_agents
pip install -r requirements.txt
```

## Configuration

Set environment variables:

```bash
# Required
GEMINI_API_KEY="your-gemini-api-key"

# Optional
DASHBOARD_API_URL="http://localhost:3000"
LANGGRAPH_AGENT_PORT="8000"
```

## Usage

### Run Agent Directly (Python)

```python
from react_agent import run_agent

result = run_agent(
    query="What is the weather in Dallas, TX?",
    model_name="gemini-2.5-pro",
    max_steps=10
)

print(result["response"])
```

### Run API Server

```bash
python api_server.py
```

The server will start on `http://localhost:8000`

### Use from Next.js

```typescript
import { langGraphAgentClient } from '@/lib/langgraph-agent';

const result = await langGraphAgentClient.runAgent({
  query: "What is the weather in Dallas, TX?",
  model_name: "gemini-2.5-pro",
  max_steps: 10
});

console.log(result.response);
```

## Available Tools

### 1. `get_weather_forecast`
- **Purpose**: Get weather forecast for a location
- **Input**: `location` (city, state), `date` (yyyy-mm-dd)
- **Output**: Hourly temperature data

### 2. `search_business`
- **Purpose**: Search for business information
- **Input**: `business_name`, optional `location`
- **Output**: Business details with address and coordinates

### 3. `analyze_account`
- **Purpose**: Analyze Forsythe account data
- **Input**: `account_id`, `analysis_type`
- **Output**: Account analysis and insights

## API Endpoints

### POST `/agent/run`
Run the ReAct agent with a query.

**Request:**
```json
{
  "query": "What is the weather in Dallas, TX?",
  "model_name": "gemini-2.5-pro",
  "temperature": 0.7,
  "max_steps": 10
}
```

**Response:**
```json
{
  "success": true,
  "response": "The weather in Dallas, TX...",
  "steps_taken": 3,
  "messages": [...]
}
```

### GET `/agent/tools`
List all available tools.

### GET `/agent/graph`
Get graph visualization (Mermaid diagram).

### GET `/health`
Health check endpoint.

## Integration with Next.js

The Python service runs as a separate process and communicates with Next.js via HTTP.

### Development Setup

1. **Start the Python service:**
   ```bash
   cd langgraph_agents
   python api_server.py
   ```

2. **Configure Next.js:**
   Add to `.env.local`:
   ```env
   NEXT_PUBLIC_LANGGRAPH_AGENT_URL=http://localhost:8000
   ```

3. **Use in your components:**
   ```typescript
   import { langGraphAgentClient } from '@/lib/langgraph-agent';
   
   const result = await langGraphAgentClient.runAgent({
     query: userQuery
   });
   ```

## Example: Multi-Step Reasoning

The agent can handle complex, multi-step queries:

```python
# Agent can reason through multiple steps
query = """
1. Find the weather in Dallas, TX
2. Compare it to the weather in Austin, TX
3. Which city is warmer?
"""

result = run_agent(query, max_steps=15)
```

The agent will:
1. Call `get_weather_forecast` for Dallas
2. Call `get_weather_forecast` for Austin
3. Reason about the results and provide a comparison

## Adding Custom Tools

To add new tools:

```python
from langchain_core.tools import tool

@tool("my_custom_tool")
def my_custom_tool(param: str) -> str:
    """Tool description."""
    # Your tool logic
    return result

# Add to DEFAULT_TOOLS
DEFAULT_TOOLS.append(my_custom_tool)
```

## State Management

The agent maintains state across steps:
- **Messages**: Conversation history
- **Steps**: Number of steps taken
- **Max Steps**: Maximum steps allowed

## Error Handling

The agent handles:
- Tool execution errors
- Maximum step limits
- Invalid tool calls
- Network errors

## Performance

- **Typical Response Time**: 2-5 seconds for simple queries
- **Complex Queries**: 5-15 seconds for multi-step reasoning
- **Max Steps**: Configurable (default: 10)

## Best Practices

1. **Set appropriate max_steps** based on query complexity
2. **Provide context** through conversation_history for follow-ups
3. **Monitor step count** to avoid infinite loops
4. **Use appropriate models** - `gemini-2.5-pro` for complex reasoning, `gemini-2.5-flash` for speed

## Troubleshooting

### Agent Service Not Available
- Check if Python service is running: `python api_server.py`
- Verify `GEMINI_API_KEY` is set
- Check firewall/port settings

### Tool Execution Errors
- Verify tool dependencies are installed
- Check API keys for external services
- Review tool error messages in logs

### Timeout Issues
- Increase `max_steps` for complex queries
- Check network connectivity
- Verify API response times

## Resources

- [LangGraph Documentation](https://langchain-ai.github.io/langgraph/)
- [ReAct Paper](https://arxiv.org/abs/2210.03629)
- [Gemini API Docs](https://ai.google.dev/gemini-api/docs)

