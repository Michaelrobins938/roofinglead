# Google Maps Grounding Integration

## Overview

Google Maps Grounding connects Gemini models with Google Maps data to provide accurate, location-aware responses. This feature enables your Forsythe dashboard to answer geographical queries with real-time, factually accurate information from Google Maps.

## Features

- ✅ **Accurate, location-aware responses** - Leverage Google Maps' extensive database
- ✅ **Enhanced personalization** - Tailor recommendations based on user location
- ✅ **Interactive Maps widgets** - Display contextual Google Maps widgets
- ✅ **Source citations** - Automatic attribution to Google Maps sources
- ✅ **Automatic detection** - Detects geographical queries automatically

## How It Works

1. **User Query** - User submits a query with geographical context
2. **Context Detection** - System detects geographical intent
3. **Maps Grounding** - Gemini model invokes Google Maps tool
4. **Data Retrieval** - Google Maps provides relevant place information
5. **Grounded Response** - Model generates response with Maps data
6. **Widget Display** - Optional interactive Maps widget rendered

## Configuration

### Environment Variables

Add to your `.env.local`:

```env
# Required for Google Maps Grounding
GEMINI_API_KEY="your-gemini-api-key"

# Optional: For rendering Maps widgets (if using client-side)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="your-google-maps-api-key"
```

### Supported Models

Google Maps Grounding works with these Gemini models:

- ✅ **Gemini 2.5 Pro**
- ✅ **Gemini 2.5 Flash**
- ✅ **Gemini 2.5 Flash-Lite**
- ✅ **Gemini 2.0 Flash**

**Note:** Gemini 2.0 Flash Lite does NOT support Maps Grounding.

## Usage

### Basic Usage

The system automatically detects geographical queries and enables Maps Grounding:

```typescript
import { DeepChatIntegration } from '@/lib/deepchat-integration';

const client = new DeepChatIntegration();

// Automatic geographical detection
const response = await client.sendMessage(
  "What are the best Italian restaurants within a 15-minute walk from here?",
  {
    modelName: 'gemini-2.5-flash'
  },
  {
    location: {
      latitude: 34.050481,
      longitude: -118.248526
    }
  }
);

// Response includes Google Maps sources
console.log(response.message);
if (response.googleMapsGrounding?.groundingChunks) {
  response.googleMapsGrounding.groundingChunks.forEach(chunk => {
    if (chunk.maps) {
      console.log(`- ${chunk.maps.title}: ${chunk.maps.uri}`);
    }
  });
}
```

### With Maps Widget

Enable the interactive Maps widget:

```typescript
const response = await client.sendMessage(
  "Plan a day in San Francisco for me. I want to see the Golden Gate Bridge, visit a museum, and have a nice dinner.",
  {
    modelName: 'gemini-2.5-flash',
    googleMapsGrounding: {
      enabled: true,
      enableWidget: true,
      location: {
        latitude: 37.78193,
        longitude: -122.40476
      }
    }
  }
);

// Render widget if token is provided
if (response.googleMapsGrounding?.googleMapsWidgetContextToken) {
  // Use GoogleMapsWidget component
  <GoogleMapsWidget 
    contextToken={response.googleMapsGrounding.googleMapsWidgetContextToken} 
  />
}
```

### API Route Usage

Call the API directly:

```typescript
const response = await fetch('/api/deepchat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: "What are the best coffee shops near me?",
    config: {
      modelName: 'gemini-2.5-flash',
      googleMapsGrounding: {
        enabled: true,
        enableWidget: true,
        location: {
          latitude: 34.050481,
          longitude: -118.248526
        }
      }
    },
    location: {
      latitude: 34.050481,
      longitude: -118.248526
    }
  })
});

const data = await response.json();
```

## Use Cases

### 1. Place-Specific Questions

```typescript
const response = await client.sendMessage(
  "Is there a cafe near the corner of 1st and Main that has outdoor seating?",
  {
    modelName: 'gemini-2.5-flash',
    googleMapsGrounding: {
      enabled: true,
      location: {
        latitude: 34.050481,
        longitude: -118.248526
      }
    }
  }
);
```

### 2. Location-Based Recommendations

```typescript
const response = await client.sendMessage(
  "Which family-friendly restaurants near here have the best playground reviews?",
  {
    modelName: 'gemini-2.5-flash',
    googleMapsGrounding: {
      enabled: true,
      location: {
        latitude: 30.2672,
        longitude: -97.7431
      }
    }
  }
);
```

### 3. Itinerary Planning

```typescript
const response = await client.sendMessage(
  "Plan a day in San Francisco for me. I want to see the Golden Gate Bridge, visit a museum, and have a nice dinner.",
  {
    modelName: 'gemini-2.5-flash',
    googleMapsGrounding: {
      enabled: true,
      enableWidget: true,
      location: {
        latitude: 37.78193,
        longitude: -122.40476
      }
    }
  }
);
```

## Displaying Sources

### Required Attribution

According to Google's requirements, you must:

1. **Display sources immediately** after the generated content
2. **Make sources viewable** within one user interaction
3. **Attribute to Google Maps** following the [attribution guidelines](#attribution-guidelines)

### Example Implementation

```typescript
function MapsGroundedResponse({ response }: { response: DeepChatResponse }) {
  const grounding = response.googleMapsGrounding;
  
  return (
    <div>
      <div>{response.message}</div>
      
      {grounding?.groundingChunks && (
        <div className="mt-4 border-t pt-4">
          <h4 className="font-semibold mb-2">Sources:</h4>
          <ul className="space-y-2">
            {grounding.groundingChunks.map((chunk, index) => {
              if (!chunk.maps) return null;
              return (
                <li key={index}>
                  <a 
                    href={chunk.maps.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {chunk.maps.title}
                  </a>
                  <span className="text-sm text-gray-500 ml-2" translate="no">
                    - Google Maps
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      
      {grounding?.googleMapsWidgetContextToken && (
        <GoogleMapsWidget 
          contextToken={grounding.googleMapsWidgetContextToken}
          className="mt-4"
        />
      )}
    </div>
  );
}
```

## Attribution Guidelines

### Text Attribution Requirements

When displaying "Google Maps" text:

- ✅ **Don't modify** the text "Google Maps" in any way
- ✅ **Don't change capitalization** - always "Google Maps"
- ✅ **Don't wrap** onto multiple lines
- ✅ **Don't localize** into other languages
- ✅ **Prevent translation** using `translate="no"` HTML attribute

### Typography

Use Roboto font (or fallback sans-serif):

```css
.gmp-attribution {
  font-family: Roboto, Sans-Serif;
  font-style: normal;
  font-weight: 400;
  font-size: 12px; /* Minimum 12sp, Maximum 16sp */
  letter-spacing: normal;
  white-space: nowrap;
  color: #5e5e5e; /* or #1F1F1F or white with 4.5:1 contrast */
}
```

## Component Usage

### GoogleMapsWidget Component

```tsx
import { GoogleMapsWidget } from '@/components/features/GoogleMapsWidget';

function MyComponent() {
  const [widgetToken, setWidgetToken] = useState<string | null>(null);
  
  // After getting response with googleMapsWidgetContextToken
  return (
    <>
      <div>{response.message}</div>
      {widgetToken && (
        <GoogleMapsWidget contextToken={widgetToken} />
      )}
    </>
  );
}
```

## Geographical Context Detection

The system automatically detects geographical context by looking for:

- **Location keywords**: "near me", "nearby", "close to", "restaurant", "cafe", "shop"
- **Location patterns**: City names, addresses, ZIP codes
- **Travel keywords**: "itinerary", "plan", "visit", "travel", "directions"

You can also manually enable Maps Grounding:

```typescript
config: {
  googleMapsGrounding: {
    enabled: true // Force enable even if not detected
  }
}
```

## Best Practices

1. **Always provide location** when available for better accuracy
2. **Enable widget** for visual context (enhances UX)
3. **Display sources** immediately after content
4. **Follow attribution guidelines** strictly
5. **Toggle off when not needed** - Only enable for geographical queries
6. **Monitor latency** - P95 latency should remain acceptable

## Pricing

- **Rate**: $25 per 1K grounded prompts
- **Free tier**: Up to 500 requests per day
- **Quota**: Aligns with underlying Gemini model rate limits

A request counts toward quota only when it successfully returns at least one Google Maps grounded result.

## Limitations

- **Model Support**: Only specific Gemini models (see [Supported Models](#supported-models))
- **Geographical Scope**: Globally available
- **Multimodal**: Does not support multimodal inputs/outputs beyond text and widgets
- **Default State**: Off by default - must be explicitly enabled

## Prohibited Territories

Grounding with Google Maps is not available in:

- China
- Crimea
- Cuba
- Donetsk People's Republic
- Iran
- Luhansk People's Republic
- North Korea
- Syria
- Vietnam

## Service Usage Requirements

### Must Display Sources

With each Google Maps Grounded Result, you must:

1. **Display sources immediately** after the generated content
2. **Make sources viewable** within one user interaction
3. **Attribute to Google Maps** following text attribution guidelines
4. **Link to sources** using the provided `uri` or `googleMapsUri`

### Source Display Requirements

Each source must be displayed with:
- Google Maps text attribution (styled correctly)
- Source title from response
- Link to source using the provided URI

## Example: Complete Integration

```typescript
'use client';

import { useState } from 'react';
import { DeepChatIntegration } from '@/lib/deepchat-integration';
import { GoogleMapsWidget } from '@/components/features/GoogleMapsWidget';

export function LocationAwareChat() {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  
  const client = new DeepChatIntegration();
  
  // Get user location (you can use browser geolocation API)
  const [userLocation, setUserLocation] = useState<{lat: number; lng: number} | null>(null);
  
  const handleQuery = async () => {
    setLoading(true);
    
    try {
      const result = await client.sendMessage(
        query,
        {
          modelName: 'gemini-2.5-flash',
          googleMapsGrounding: {
            enabled: true,
            enableWidget: true,
            location: userLocation ? {
              latitude: userLocation.lat,
              longitude: userLocation.lng
            } : undefined
          }
        },
        {
          location: userLocation ? {
            latitude: userLocation.lat,
            longitude: userLocation.lng
          } : undefined
        }
      );
      
      setResponse(result);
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
        placeholder="Ask about places near you..."
      />
      <button onClick={handleQuery} disabled={loading}>
        Search
      </button>
      
      {response && (
        <div>
          <div>{response.message}</div>
          
          {response.googleMapsGrounding?.groundingChunks && (
            <div className="sources">
              <h4>Sources:</h4>
              {response.googleMapsGrounding.groundingChunks.map((chunk: any, i: number) => (
                chunk.maps && (
                  <div key={i}>
                    <a href={chunk.maps.uri} target="_blank" rel="noopener noreferrer">
                      {chunk.maps.title}
                    </a>
                    <span translate="no"> - Google Maps</span>
                  </div>
                )
              ))}
            </div>
          )}
          
          {response.googleMapsGrounding?.googleMapsWidgetContextToken && (
            <GoogleMapsWidget 
              contextToken={response.googleMapsGrounding.googleMapsWidgetContextToken}
            />
          )}
        </div>
      )}
    </div>
  );
}
```

## Resources

- [Google Maps Grounding Documentation](https://ai.google.dev/gemini-api/docs/maps-grounding)
- [Google Maps JavaScript API](https://developers.google.com/maps/documentation/javascript)
- [Places Widget Documentation](https://developers.google.com/maps/documentation/javascript/reference/places-widget)
- [Gemini API Pricing](https://ai.google.dev/gemini-api/docs/pricing)

---

**Status**: ✅ **READY** - Google Maps Grounding is fully integrated and ready to use!

