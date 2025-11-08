# Perplexity Image Analysis Integration

## Overview

Your Forsythe dashboard now supports **image analysis** using Perplexity's Sonar models! This enables multi-modal AI conversations that can analyze images alongside text.

## 🖼️ Supported Use Cases

### For Sales & Marketing

1. **Competitor Website Analysis**
   - Upload screenshots of competitor websites
   - Get AI-powered analysis of their strategies
   - Extract pricing and feature information

2. **Document Processing**
   - Analyze contract images
   - Extract key information from proposals
   - Process business card images for contact extraction

3. **Product Analysis**
   - Analyze product images for specifications
   - Compare competitor products visually
   - Extract features from screenshots

4. **Chart & Graph Analysis**
   - Analyze performance charts
   - Extract data from reports
   - Interpret visual data

5. **Screenshot Analysis**
   - Extract text from screenshots
   - Analyze UI/UX elements
   - Process error messages or logs

## 📤 How to Use

### Method 1: Base64 Data URI

Upload images as base64-encoded strings:

```typescript
import { DeepChatIntegration } from '@/lib/deepchat-integration';

const client = new DeepChatIntegration();

// Convert image to base64
const imageFile = // ... your file
const reader = new FileReader();
reader.onload = async () => {
  const base64Image = reader.result as string; // data:image/png;base64,...
  
  const response = await client.sendMessage(
    "Can you analyze this screenshot and extract the pricing information?",
    undefined,
    undefined,
    [base64Image] // Pass as base64 data URI
  );
};
reader.readAsDataURL(imageFile);
```

### Method 2: HTTPS URL

Provide publicly accessible image URLs:

```typescript
const response = await client.sendMessage(
  "What does this image show?",
  undefined,
  undefined,
  ["https://example.com/path/to/image.png"]
);
```

### API Route Usage

You can also call the API directly:

```typescript
const response = await fetch('/api/deepchat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: "Analyze this screenshot",
    images: [
      "data:image/png;base64,iVBORw0KGgo...", // base64
      // OR
      "https://example.com/image.png" // HTTPS URL
    ],
    config: {
      modelName: 'sonar-pro', // Required for images
      temperature: 0.7,
      maxTokens: 2000
    }
  })
});
```

## 🔧 Image Requirements

### Supported Formats
- **PNG** (`image/png`)
- **JPEG** (`image/jpeg`)
- **WEBP** (`image/webp`)
- **GIF** (`image/gif`)

### Size Limits
- **Base64**: Maximum 50MB per image
- **HTTPS URLs**: No explicit limit, but ensure URLs are publicly accessible

### Best Practices

1. **Image Quality**
   - Use high-resolution images for better text extraction
   - Ensure good contrast for text recognition
   - Avoid heavily compressed images when detail is important

2. **File Size Optimization**
   - Keep images under 50MB for base64 encoding
   - Compress images when possible without losing critical detail
   - Consider using HTTPS URLs for very large images

3. **URL Best Practices**
   - Ensure URLs are publicly accessible (no authentication)
   - Use direct links to image files, not web pages
   - Test URLs in a browser before using in API calls

## 💰 Pricing

Images are tokenized based on pixel dimensions:

```
tokens = (width px × height px) / 750
```

**Examples:**
- 1024×768 image = 1,048 tokens
- 512×512 image = 349 tokens

Image tokens are added to your total token count and priced according to the model's input token pricing.

**Tip**: Resize images to minimum resolution needed while maintaining quality.

## 🎯 Example Use Cases

### Screenshot Analysis

```typescript
const response = await client.sendMessage(
  "What text is visible in this screenshot? Extract all pricing information.",
  undefined,
  undefined,
  [screenshotBase64]
);
```

### Document Processing

```typescript
const response = await client.sendMessage(
  "Extract all key information from this contract: names, dates, amounts, and terms.",
  undefined,
  undefined,
  [contractImageBase64]
);
```

### Competitor Analysis

```typescript
const response = await client.sendMessage(
  "Analyze this competitor website screenshot. What are their pricing tiers, features, and value propositions?",
  undefined,
  undefined,
  [websiteScreenshotBase64]
);
```

### Business Card Processing

```typescript
const response = await client.sendMessage(
  "Extract all contact information from this business card: name, title, company, phone, email, website.",
  undefined,
  undefined,
  [businessCardImageBase64]
);
```

## ⚠️ Limitations

1. **Model Requirements**
   - Use `sonar-pro` model for image analysis (automatically selected when images are provided)
   - `sonar-deep-research` does NOT support images
   - `llama-3.1-sonar-large-128k-online` is text-only

2. **Feature Restrictions**
   - Image and regex cannot be used together in the same request
   - Base64 images have a 50MB size limit

3. **URL Requirements**
   - HTTPS URLs must be publicly accessible
   - No authentication required on URLs
   - URLs must point directly to image files

## 🔄 Automatic Model Selection

The API automatically selects the correct model:

- **With Images**: Uses `sonar-pro` (supports images)
- **Text Only**: Uses `llama-3.1-sonar-large-128k-online` (better for web search)

You can override by specifying `modelName` in the config, but ensure it supports images if you're providing them.

## 📝 Integration Example

Here's a complete example for a sales dashboard component:

```typescript
'use client';

import { useState } from 'react';
import { DeepChatIntegration } from '@/lib/deepchat-integration';

export function ImageAnalyzer() {
  const [image, setImage] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<string>('');
  const [loading, setLoading] = useState(false);
  
  const client = new DeepChatIntegration();
  
  const analyzeImage = async () => {
    if (!image) return;
    
    setLoading(true);
    
    // Convert to base64
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      
      try {
        const response = await client.sendMessage(
          "Analyze this image for our sales team. Extract key information and provide insights.",
          { modelName: 'sonar-pro' },
          undefined,
          [base64]
        );
        
        setAnalysis(response.message);
      } catch (error) {
        console.error('Analysis failed:', error);
      } finally {
        setLoading(false);
      }
    };
    
    reader.readAsDataURL(image);
  };
  
  return (
    <div>
      <input 
        type="file" 
        accept="image/*" 
        onChange={(e) => setImage(e.target.files?.[0] || null)} 
      />
      <button onClick={analyzeImage} disabled={loading || !image}>
        Analyze Image
      </button>
      {analysis && <div>{analysis}</div>}
    </div>
  );
}
```

## 🚀 Next Steps

1. **Add Image Upload UI**: Create components for image upload in your dashboard
2. **Integrate with Forms**: Add image upload to account analysis forms
3. **Document Processing**: Use for processing uploaded documents
4. **Competitor Analysis**: Analyze competitor screenshots automatically

---

**Status**: ✅ **READY** - Image analysis is fully integrated and ready to use!

