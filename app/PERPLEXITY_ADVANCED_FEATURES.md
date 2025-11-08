# Perplexity Advanced Features Guide

## Overview

Your Forsythe dashboard now supports advanced Perplexity features including intelligent model selection, web search options, and optimized configurations.

## 🤖 Model Selection

Perplexity automatically selects the best model based on your query, but you can also specify manually:

### Available Models

1. **`sonar`** - Standard model for general queries
   - Best for: Quick factual questions, general information
   - Fast response times
   - Good for: "What is X?", "Tell me about Y"

2. **`sonar-pro`** - Pro model for complex queries and images
   - Best for: Complex analysis, image analysis, detailed research
   - Supports: Image analysis, multi-modal queries
   - Good for: "Analyze this competitor's strategy", image uploads

3. **`sonar-reasoning`** - For complex analytical tasks
   - Best for: Step-by-step reasoning, problem-solving, analytical tasks
   - Good for: "Solve this problem step by step", "Analyze the implications"

4. **`sonar-deep-research`** - For deep research (async only)
   - Best for: Comprehensive research, long-form analysis
   - Note: Async only - use for batch processing

5. **`llama-3.1-sonar-large-128k-online`** - Online model with web search
   - Best for: Real-time web search queries
   - Good for: Current events, latest information

### Automatic Model Selection

The system automatically selects models based on query content:

```typescript
// Automatically uses 'sonar-reasoning' for analytical queries
await client.sendMessage(
  "Analyze the economic implications step by step",
  { modelName: 'auto' } // or omit for auto-selection
);

// Automatically uses 'sonar-pro' for images
await client.sendMessage(
  "What does this image show?",
  undefined,
  undefined,
  [imageBase64] // Automatically uses sonar-pro
);
```

## 🔍 Web Search Options

Control how Perplexity searches and uses web information:

### Search Recency Filter

Focus on recent information:

```typescript
await client.sendMessage(
  "What are the latest developments in AI?",
  {
    webSearchOptions: {
      search_recency_filter: 'week' // 'day' | 'week' | 'month' | 'year'
    }
  }
);
```

### Domain Filtering

Limit searches to trusted sources:

```typescript
await client.sendMessage(
  "What are current renewable energy trends?",
  {
    webSearchOptions: {
      search_domain_filter: ['energy.gov', 'iea.org', 'irena.org'],
      search_recency_filter: 'month'
    }
  }
);
```

### Search Results Control

```typescript
await client.sendMessage(
  "Research competitor pricing strategies",
  {
    webSearchOptions: {
      max_search_results: 10,
      return_images: true,
      return_related_questions: true
    }
  }
);
```

## 🎛️ Response Customization

### Temperature Control

Control creativity vs accuracy:

```typescript
// For factual queries (low creativity)
await client.sendMessage(
  "What is the current inflation rate?",
  {
    temperature: 0.1,  // Low = more accurate, less creative
    search_recency_filter: 'month'
  }
);

// For creative content (higher creativity)
await client.sendMessage(
  "Write a creative sales pitch",
  {
    temperature: 0.8,  // High = more creative, less factual
    presence_penalty: 0.1,
    frequency_penalty: 0.1
  }
);
```

### Penalty Parameters

Reduce repetition:

```typescript
await client.sendMessage(
  "Write a detailed analysis",
  {
    temperature: 0.7,
    top_p: 0.9,
    presence_penalty: 0.1,   // Reduce repetition of topics
    frequency_penalty: 0.1   // Reduce repetition of words
  }
);
```

## 📊 Use Case Examples

### Competitor Analysis

```typescript
const response = await client.sendMessage(
  "Analyze competitor pricing and features from their website",
  {
    modelName: 'sonar-pro',
    webSearchOptions: {
      search_recency_filter: 'week',
      max_search_results: 15,
      return_related_questions: true
    },
    temperature: 0.3  // Low for accuracy
  },
  undefined,
  [competitorScreenshotBase64]
);
```

### Market Research

```typescript
const response = await client.sendMessage(
  "What are the latest trends in the roofing industry?",
  {
    modelName: 'sonar',
    webSearchOptions: {
      search_recency_filter: 'month',
      search_domain_filter: ['roofing.org', 'contractor.com', 'homeadvisor.com']
    }
  }
);
```

### Complex Problem Solving

```typescript
const response = await client.sendMessage(
  "Solve this step by step: How do we optimize our sales pipeline conversion rate?",
  {
    modelName: 'sonar-reasoning',
    temperature: 0.5,
    maxTokens: 3000
  }
);
```

### Real-Time Information

```typescript
const response = await client.sendMessage(
  "What happened in the stock market today?",
  {
    modelName: 'sonar',
    webSearchOptions: {
      search_recency_filter: 'day',
      max_search_results: 20
    }
  }
);
```

## 🔧 Configuration Best Practices

### For Sales Intelligence

```typescript
const salesConfig = {
  modelName: 'sonar-pro',
  temperature: 0.3,  // Accuracy over creativity
  webSearchOptions: {
    search_recency_filter: 'month',
    max_search_results: 10
  }
};
```

### For Market Research

```typescript
const researchConfig = {
  modelName: 'sonar',
  temperature: 0.2,
  webSearchOptions: {
    search_recency_filter: 'week',
    search_domain_filter: ['trusted-source1.com', 'trusted-source2.com'],
    return_related_questions: true
  }
};
```

### For Creative Content

```typescript
const creativeConfig = {
  modelName: 'sonar-pro',
  temperature: 0.8,
  top_p: 0.95,
  presence_penalty: 0.1,
  frequency_penalty: 0.1
};
```

## 🚀 Advanced Patterns

### Multi-Step Analysis

```typescript
// Step 1: Gather information
const research = await client.sendMessage(
  "Research current roofing market trends",
  {
    modelName: 'sonar',
    webSearchOptions: { search_recency_filter: 'month' }
  }
);

// Step 2: Analyze with reasoning
const analysis = await client.sendMessage(
  `Based on this research: ${research.message}, analyze the implications for our pricing strategy`,
  {
    modelName: 'sonar-reasoning',
    temperature: 0.5
  }
);
```

### Domain-Specific Queries

```typescript
const domainConfig = {
  webSearchOptions: {
    search_domain_filter: [
      'forsythe.com',
      'industry-news.com',
      'competitor-site.com'
    ],
    search_recency_filter: 'week'
  }
};
```

## 📝 API Integration

### Direct API Usage

```typescript
const response = await fetch('/api/deepchat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: "Your query",
    config: {
      modelName: 'sonar-pro',
      temperature: 0.7,
      maxTokens: 2000,
      webSearchOptions: {
        search_recency_filter: 'week',
        search_domain_filter: ['trusted-domain.com'],
        max_search_results: 10,
        return_related_questions: true
      }
    }
  })
});
```

## ⚡ Performance Tips

1. **Use `sonar` for quick queries** - Faster response times
2. **Use `sonar-pro` for complex analysis** - Better quality
3. **Use `sonar-reasoning` for step-by-step** - Better reasoning
4. **Set appropriate temperature** - Lower for facts, higher for creativity
5. **Limit search results** - Faster responses with fewer results
6. **Use domain filters** - More focused, faster searches

## 🎯 Model Selection Guide

| Query Type | Recommended Model | Temperature | Web Search |
|------------|------------------|-------------|------------|
| Quick facts | `sonar` | 0.1-0.3 | day/week |
| Complex analysis | `sonar-pro` | 0.3-0.5 | month |
| Step-by-step reasoning | `sonar-reasoning` | 0.5 | week |
| Image analysis | `sonar-pro` | 0.3-0.5 | N/A |
| Current events | `sonar` | 0.2 | day |
| Creative content | `sonar-pro` | 0.7-0.9 | month |

## 🔗 Resources

- [Perplexity API Docs](https://docs.perplexity.ai/)
- [Chat Completions Guide](./PERPLEXITY_MCP_INTEGRATION.md)
- [Image Analysis Guide](./PERPLEXITY_IMAGE_ANALYSIS.md)

---

**Status**: ✅ **READY** - All advanced features are integrated and ready to use!

