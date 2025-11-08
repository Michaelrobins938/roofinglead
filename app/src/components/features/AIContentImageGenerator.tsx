'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Sparkles,
  MessageSquare,
  Mail,
  FileText,
  Image,
  Copy,
  Download,
  Upload,
  Bot,
  Palette,
  Target,
  Smartphone,
  Globe,
  Hash,
  Zap
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';

const AIContentImageGenerator = () => {
  const [activeTab, setActiveTab] = useState('content');
  const [promptInput, setPromptInput] = useState('');
  const [generatedContent, setGeneratedContent] = useState('');
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [imagePrompt, setImagePrompt] = useState('');
  const [selectedModel, setSelectedModel] = useState('gpt-4o');
  const [contentType, setContentType] = useState('social-post');
  const [imageStyle, setImageStyle] = useState('realistic');
  const [imageSize, setImageSize] = useState('1024x1024');
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerateContent = async () => {
    if (!promptInput.trim()) return;
    
    setIsLoading(true);
    
    // Simulate API call to generate content
    setTimeout(() => {
      const mockContent = `Here's your AI-generated ${contentType.replace('-', ' ')} based on your prompt "${promptInput}":
      
${contentType === 'social-post' 
  ? `Boost Your Sales with AI-Powered Outreach!
Discover how our AI system increases lead response rates by 230%. Join thousands of sales professionals using AI to streamline their outreach and close more deals. #SalesTech #AI #LeadGeneration` 
  : contentType === 'email' 
    ? `Subject: Discover How AI Can Transform Your Sales Process

Hi [Name],

I hope this email finds you well. I wanted to share an exciting opportunity that could significantly impact your sales process. Our AI-powered outreach system has helped companies like yours increase their lead response rates by up to 230%.

Would you be interested in learning more about how we can help you achieve similar results?

Best regards,
Your Name` 
    : `Top 5 Ways AI is Revolutionizing Sales Outreach:
1. Personalized messaging at scale
2. Predictive lead scoring
3. Automated follow-up sequences
4. Real-time conversation assistance
5. Performance analytics and insights`

  }`;
      
      setGeneratedContent(mockContent);
      setIsLoading(false);
    }, 2000);
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim()) return;
    
    setIsLoading(true);
    
    // Simulate API call to generate image
    setTimeout(() => {
      const mockImages = [
        'https://placehold.co/600x400/3b82f6/white?text=AI+Generated+1',
        'https://placehold.co/600x400/ef4444/white?text=AI+Generated+2',
        'https://placehold.co/600x400/10b981/white?text=AI+Generated+3',
      ];
      
      setGeneratedImages(mockImages);
      setIsLoading(false);
    }, 2000);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedContent);
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([generatedContent], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'ai-generated-content.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleDownloadImage = (imageUrl: string) => {
    // In a real implementation, this would download the image
    alert(`Downloading image: ${imageUrl}`);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            <CardTitle>AI Content & Image Generation</CardTitle>
          </div>
          <Badge variant="outline">Powered by AI</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Create social posts, landing pages, emails, and ad copy on the fly
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Tab Navigation */}
          <div className="flex border-b">
            <Button
              variant={activeTab === 'content' ? 'default' : 'ghost'}
              className="text-sm"
              onClick={() => setActiveTab('content')}
            >
              <FileText className="h-4 w-4 mr-2" />
              Content Generator
            </Button>
            <Button
              variant={activeTab === 'image' ? 'default' : 'ghost'}
              className="text-sm"
              onClick={() => setActiveTab('image')}
            >
              <Image className="h-4 w-4 mr-2" />
              Image Creator
            </Button>
          </div>

          {/* Tab Content */}
          {activeTab === 'content' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">AI Model:</span>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="rounded-md border border-input bg-background px-3 py-1 text-sm"
                >
                  <option value="gpt-4o">GPT-4o (Advanced)</option>
                  <option value="gpt-4-turbo">GPT-4 Turbo (Balanced)</option>
                  <option value="claude-3-sonnet">Claude 3 Sonnet</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Content Type</label>
                <select
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="social-post">Social Media Post</option>
                  <option value="email">Email Copy</option>
                  <option value="blog">Blog Content</option>
                  <option value="ad-copy">Ad Copy</option>
                  <option value="landing-page">Landing Page Copy</option>
                  <option value="sales-script">Sales Script</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Prompt</label>
                <Textarea
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder={`Describe the ${contentType.replace('-', ' ')} you want to create...`}
                  rows={3}
                />
              </div>
              
              <Button onClick={handleGenerateContent} disabled={isLoading || !promptInput.trim()}>
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4 mr-2" />
                    Generate {contentType.replace('-', ' ')}
                  </>
                )}
              </Button>
              
              {generatedContent && (
                <div className="border rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-medium">Generated Content</h3>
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
                  <div className="whitespace-pre-line">{generatedContent}</div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'image' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Image Style</label>
                  <select
                    value={imageStyle}
                    onChange={(e) => setImageStyle(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="realistic">Realistic</option>
                    <option value="artistic">Artistic</option>
                    <option value="minimalist">Minimalist</option>
                    <option value="modern">Modern</option>
                    <option value="vintage">Vintage</option>
                  </select>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-1 block">Image Size</label>
                  <select
                    value={imageSize}
                    onChange={(e) => setImageSize(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="512x512">512x512</option>
                    <option value="1024x1024">1024x1024</option>
                    <option value="1024x768">1024x768</option>
                    <option value="1024x576">1024x576</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Image Prompt</label>
                <Textarea
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                  placeholder="Describe the image you want to generate..."
                  rows={3}
                />
              </div>
              
              <Button onClick={handleGenerateImage} disabled={isLoading || !imagePrompt.trim()}>
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Image className="h-4 w-4 mr-2" />
                    Generate Image
                  </>
                )}
              </Button>
              
              {generatedImages.length > 0 && (
                <div>
                  <h3 className="font-medium mb-2">Generated Images</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {generatedImages.map((img, index) => (
                      <div key={index} className="border rounded-lg overflow-hidden">
                        <img 
                          src={img} 
                          alt={`Generated ${index + 1}`} 
                          className="w-full h-48 object-cover"
                        />
                        <div className="p-2 flex justify-between items-center">
                          <span className="text-xs text-muted-foreground">Image {index + 1}</span>
                          <Button size="sm" variant="outline" onClick={() => handleDownloadImage(img)}>
                            <Download className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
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

export { AIContentImageGenerator };