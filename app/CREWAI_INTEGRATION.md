# CrewAI Multi-Agent System Integration

## Overview

CrewAI has been integrated into your Forsythe dashboard! This enables sophisticated multi-agent systems where specialized AI agents collaborate to achieve complex goals.

## 🚀 What is CrewAI?

**CrewAI** is a framework for orchestrating autonomous AI agents that work together. Unlike single-agent systems, CrewAI uses:
- **Multiple specialized agents** - Each with specific roles and expertise
- **Collaborative tasks** - Agents build on each other's work
- **Structured workflows** - Sequential or hierarchical execution

## 📁 Project Structure

```
crewai_agents/
├── __init__.py              # Module exports
├── crew_setup.py           # Gemini LLM configuration
├── forsythe_crews.py       # Forsythe-specific crews
├── api_server.py           # FastAPI server
├── requirements.txt        # Python dependencies
├── start_server.bat        # Windows startup script
└── README.md               # Detailed documentation

app/src/
├── lib/
│   └── crewai-client.ts    # TypeScript client
└── app/api/
    └── crewai/
        └── run/
            └── route.ts    # Next.js API proxy
```

## 🔧 Setup

### 1. Install Python Dependencies

```bash
cd crewai_agents
pip install -r requirements.txt
```

Or use the startup script:
```bash
# Windows
start_server.bat
```

### 2. Environment Variables

Add to `.env.local`:

```env
# Required for CrewAI
GEMINI_API_KEY="your-gemini-api-key"

# Optional - Crew service URL
CREWAI_AGENT_URL="http://localhost:8001"
NEXT_PUBLIC_CREWAI_AGENT_URL="http://localhost:8001"

# Optional - Dashboard API URL (for account analysis)
DASHBOARD_API_URL="http://localhost:3000"
```

### 3. Start the Crew Service

```bash
cd crewai_agents
python api_server.py
```

The service will run on `http://localhost:8001`

## 🎯 Available Crews

### 1. Customer Support Analysis Crew

Analyzes customer support data and proposes improvements.

```typescript
const result = await crewAIClient.runCrew({
  crew_type: "support_analysis",
  inputs: {
    data_query: "last quarter support data"
  }
});
```

**Agents:**
- **Data Analyst** - Analyzes support tickets and feedback
- **Process Optimizer** - Identifies bottlenecks and improvements
- **Report Writer** - Creates executive report for COO

### 2. Sales Performance Analysis Crew

Analyzes sales data and develops improvement strategies.

```typescript
const result = await crewAIClient.runCrew({
  crew_type: "sales_analysis",
  inputs: {
    account_id: "abc123"
  }
});
```

**Agents:**
- **Sales Analyst** - Analyzes sales metrics and performance
- **Strategy Advisor** - Develops actionable improvement plans
- **Report Writer** - Creates executive sales report

### 3. Account Research & Strategy Crew

Researches accounts and creates engagement strategies.

```typescript
const result = await crewAIClient.runCrew({
  crew_type: "account_research",
  inputs: {
    account_name: "ABC Roofing",
    industry: "Roofing",
    location: "Dallas, TX"
  }
});
```

**Agents:**
- **Market Researcher** - Gathers market and industry information
- **Account Strategist** - Develops targeted engagement strategies
- **Proposal Writer** - Creates compelling account proposals

## 💻 Usage

### From TypeScript/Next.js

```typescript
import { crewAIClient } from '@/lib/crewai-client';

// Run a crew
const result = await crewAIClient.runCrew({
  crew_type: "sales_analysis",
  inputs: {
    account_id: "account_123"
  }
});

console.log(result.result);
```

### List Available Crews

```typescript
const crews = await crewAIClient.listCrews();
crews.forEach(crew => {
  console.log(`${crew.name}: ${crew.description}`);
});
```

### Get Crew Information

```typescript
const crewInfo = await crewAIClient.getCrewInfo("sales_analysis");
console.log(`Inputs needed: ${crewInfo.inputs.join(', ')}`);
```

### Via API Route

```typescript
const response = await fetch('/api/crewai/run', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    crew_type: "support_analysis",
    inputs: { data_query: "last quarter" }
  })
});

const data = await response.json();
```

## 🎨 UI Components

### Example: Crew Runner Component

```typescript
'use client';

import { useState } from 'react';
import { crewAIClient } from '@/lib/crewai-client';

export function CrewRunner() {
  const [crewType, setCrewType] = useState('sales_analysis');
  const [inputs, setInputs] = useState({ account_id: '' });
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    try {
      const response = await crewAIClient.runCrew({
        crew_type: crewType,
        inputs
      });
      setResult(response.result || '');
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <select value={crewType} onChange={(e) => setCrewType(e.target.value)}>
        <option value="sales_analysis">Sales Analysis</option>
        <option value="support_analysis">Support Analysis</option>
        <option value="account_research">Account Research</option>
      </select>
      
      <input
        value={inputs.account_id}
        onChange={(e) => setInputs({ account_id: e.target.value })}
        placeholder="Account ID"
      />
      
      <button onClick={handleRun} disabled={loading}>
        {loading ? 'Running Crew...' : 'Run Crew'}
      </button>
      
      {result && (
        <div className="result">
          <pre>{result}</pre>
        </div>
      )}
    </div>
  );
}
```

## 🔄 How CrewAI Works

### Sequential Process

```
Task 1 (Agent 1) → Task 2 (Agent 2) → Task 3 (Agent 3) → Result
```

Each agent:
1. Receives context from previous tasks
2. Performs their specialized work
3. Passes results to the next agent

### Example: Sales Analysis Crew

```
1. Sales Analyst
   ├─ Fetches account data
   ├─ Analyzes sales metrics
   └─ Identifies trends

2. Strategy Advisor
   ├─ Reviews analysis
   ├─ Develops strategies
   └─ Proposes improvements

3. Report Writer
   ├─ Compiles findings
   ├─ Structures report
   └─ Creates executive summary
```

## 🎯 Use Cases for Forsythe

### 1. Account Performance Review

```typescript
"Analyze account abc123 and create a performance review with recommendations"
```

### 2. Market Opportunity Analysis

```typescript
"Research the roofing market in Dallas and identify top opportunities"
```

### 3. Customer Support Optimization

```typescript
"Analyze last quarter's support tickets and propose process improvements"
```

### 4. Sales Strategy Development

```typescript
"Analyze sales performance and create a strategic improvement plan"
```

## 🔍 Comparison: CrewAI vs LangGraph

| Feature | CrewAI | LangGraph |
|----------|--------|-----------|
| **Pattern** | Multi-agent collaboration | ReAct (single agent) |
| **Use Case** | Complex multi-step analysis | Tool-based reasoning |
| **Agents** | Multiple specialized agents | Single reasoning agent |
| **Workflow** | Sequential/hierarchical | Conditional loops |
| **Best For** | Reports, analysis, research | Dynamic tool usage |

## ⚙️ Configuration

### Model Selection

```python
# In crew_setup.py
gemini_llm = get_gemini_llm(
    temperature=0.0,  # Lower for consistent results
    model="gemini/gemini-2.5-pro"  # Use Pro for quality
)
```

### Agent Configuration

```python
agent = Agent(
    role='Sales Analyst',
    goal='Analyze sales data',
    backstory='Expert in sales metrics...',
    verbose=True,  # See agent thinking
    allow_delegation=False,  # Focus on own task
    tools=[tool1, tool2],
    llm=gemini_llm
)
```

## 🚨 Troubleshooting

### Service Not Available

1. Check if Python service is running:
   ```bash
   curl http://localhost:8001/health
   ```

2. Verify `GEMINI_API_KEY` is set

3. Check firewall/port settings

### Crew Execution Errors

- Verify all required inputs are provided
- Check tool dependencies
- Review agent error messages in logs

### Long Execution Times

- Multi-agent crews take 30-90 seconds
- This is normal for complex analysis
- Consider breaking into smaller crews

## 📈 Performance

- **Simple crews**: 30-60 seconds
- **Complex crews**: 60-120 seconds
- **Multi-agent collaboration**: Adds time but improves quality

## 🎯 Best Practices

1. **Use appropriate crews** for your use case
2. **Provide complete inputs** for better results
3. **Monitor execution** with verbose=True
4. **Use specialized agents** for complex tasks
5. **Structure tasks clearly** with expected outputs

## 🔗 Resources

- [CrewAI Documentation](https://docs.crewai.com/)
- [Gemini API Docs](https://ai.google.dev/gemini-api/docs)
- [CrewAI Examples](https://github.com/joaomdmoura/crewAI-examples)

---

**Status**: ✅ **READY** - CrewAI Multi-Agent System is integrated and ready to use!

