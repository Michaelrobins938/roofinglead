'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  FileText,
  Bot,
  Sparkles,
  Copy,
  Download,
  Upload,
  Hash,
  Search,
  Link,
  Tag,
  Target,
  TrendingUp,
  Zap
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

const SmartBlogGenerator = () => {
  const [topic, setTopic] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [keywords, setKeywords] = useState('');
  const [generatedBlog, setGeneratedBlog] = useState('');
  const [blogTitle, setBlogTitle] = useState('');
  const [blogOutline, setBlogOutline] = useState('');
  const [selectedTone, setSelectedTone] = useState('professional');
  const [selectedLength, setSelectedLength] = useState('medium');
  const [internalLinks, setInternalLinks] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedKeywords, setGeneratedKeywords] = useState<string[]>([]);

  const handleGenerateBlog = async () => {
    if (!topic.trim()) return;
    
    setIsLoading(true);
    
    // Simulate API call to generate blog
    setTimeout(() => {
      const mockTitle = `The Ultimate Guide to ${topic}: Strategies, Tips, and Best Practices for 2024`;
      const mockOutline = `1. Introduction to ${topic}
2. Why ${topic} Matters in Today's Market
3. Key Strategies for Implementing ${topic}
4. Common Challenges and How to Overcome Them
5. Best Practices and Tips
6. Future Trends in ${topic}
7. Conclusion and Next Steps`;
      
      const mockBlog = `# ${mockTitle}

## Introduction

In today's rapidly evolving business landscape, ${topic.toLowerCase()} has emerged as a critical component for success. Companies across industries are leveraging ${topic.toLowerCase()} to streamline operations, improve customer engagement, and drive sustainable growth.

## Why ${topic} Matters in Today's Market

The importance of ${topic.toLowerCase()} cannot be overstated. With changing consumer behaviors and increasing competition, businesses need to adapt quickly to stay relevant. ${topic.toLowerCase()} provides the foundation for:

- Enhanced customer experiences
- Improved operational efficiency
- Competitive advantages in the marketplace
- Measurable ROI improvements

## Key Strategies for Implementing ${topic}

### Strategy 1: Focus on User-Centric Design
The first step in any successful ${topic.toLowerCase()} implementation is to prioritize user experience. This involves understanding your target audience's needs and preferences.

### Strategy 2: Leverage Data Analytics
Data-driven decision making is crucial for optimizing ${topic.toLowerCase()}. Regular analysis of performance metrics can help refine your approach.

### Strategy 3: Continuous Testing and Optimization
${topic.toLowerCase()} is not a one-time implementation but an ongoing process. Regular testing and optimization ensure sustained success.

## Common Challenges and How to Overcome Them

Many businesses face challenges when implementing ${topic.toLowerCase()}, including resource constraints, skill gaps, and resistance to change. Addressing these challenges requires careful planning and stakeholder buy-in.

## Best Practices and Tips

1. Start with clear objectives
2. Invest in team training
3. Monitor performance metrics regularly
4. Stay updated with industry trends
5. Adapt to changing market conditions

## Future Trends in ${topic}

Looking ahead, several trends will shape the future of ${topic.toLowerCase()}, including AI integration, personalization at scale, and sustainability considerations.

## Conclusion and Next Steps

${topic.toLowerCase()} is not just a trend but a necessity for businesses looking to thrive in the modern economy. By following the strategies outlined above, organizations can position themselves for long-term success.

Ready to implement ${topic.toLowerCase()} in your organization? Start with a pilot program today.`;

      const mockKeywords = [
        topic,
        `${topic} strategies`,
        `${topic} best practices`,
        `${topic} tips`,
        `${topic} guide`,
        `${topic} implementation`
      ];
      
      setBlogTitle(mockTitle);
      setBlogOutline(mockOutline);
      setGeneratedBlog(mockBlog);
      setGeneratedKeywords(mockKeywords);
      setIsLoading(false);
    }, 3000);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedBlog);
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([generatedBlog], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${topic.replace(/\s+/g, '-').toLowerCase()}-blog-post.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            <CardTitle>Smart Blog Generator</CardTitle>
          </div>
          <Badge variant="outline">SEO Optimized</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Create SEO-optimized blog content with images and internal linking
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Blog Topic *</label>
              <Input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., AI-Powered Sales Automation"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Target Audience</label>
              <Input
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                placeholder="e.g., Sales Managers, Marketing Teams"
              />
            </div>
          </div>
          
          <div>
            <label className="text-sm font-medium mb-1 block">Keywords (comma separated)</label>
            <Textarea
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="Enter keywords to optimize for, separated by commas..."
              rows={2}
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Tone of Voice</label>
              <select
                value={selectedTone}
                onChange={(e) => setSelectedTone(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="professional">Professional</option>
                <option value="casual">Casual</option>
                <option value="educational">Educational</option>
                <option value="authoritative">Authoritative</option>
                <option value="conversational">Conversational</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Content Length</label>
              <select
                value={selectedLength}
                onChange={(e) => setSelectedLength(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="short">Short (300-500 words)</option>
                <option value="medium">Medium (500-1000 words)</option>
                <option value="long">Long (1000+ words)</option>
              </select>
            </div>
          </div>
          
          <div>
            <label className="text-sm font-medium mb-1 block">Internal Link Suggestions</label>
            <Input
              value={internalLinks}
              onChange={(e) => setInternalLinks(e.target.value)}
              placeholder="e.g., /blog/ai-implementation-guide, /resources/sales-automation-tools"
            />
          </div>
          
          <Button onClick={handleGenerateBlog} disabled={isLoading || !topic.trim()}>
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 mr-2" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Generate Blog Post
              </>
            )}
          </Button>
          
          {(blogTitle || generatedBlog) && (
            <div className="space-y-6">
              <div className="border rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-medium">Generated Blog Post</h3>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={handleCopy}>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy
                    </Button>
                    <Button size="sm" variant="outline" onClick={handleDownload}>
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
                
                {blogTitle && (
                  <div className="mb-4">
                    <h2 className="text-xl font-bold mb-2">{blogTitle}</h2>
                  </div>
                )}
                
                {blogOutline && (
                  <div className="mb-4">
                    <h3 className="font-medium mb-2 flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Blog Outline
                    </h3>
                    <div className="bg-muted p-3 rounded">
                      <pre className="whitespace-pre-wrap">{blogOutline}</pre>
                    </div>
                  </div>
                )}
                
                <div className="prose max-w-none">
                  <div className="whitespace-pre-line">{generatedBlog}</div>
                </div>
              </div>
              
              {generatedKeywords.length > 0 && (
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-3 flex items-center gap-2">
                    <Search className="h-4 w-4" />
                    SEO Keywords
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {generatedKeywords.map((keyword, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        <Hash className="h-3 w-3 mr-1" />
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export { SmartBlogGenerator };