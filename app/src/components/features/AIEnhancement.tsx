'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { 
  Bot, 
  MessageSquare, 
  Mail, 
  FileText, 
  Send,
  Sparkles,
  Brain,
  Copy,
  Download,
  Upload,
  Users
} from 'lucide-react';
import { isFeatureEnabled } from '@/lib/feature-flags';
import { CrewAIPanel } from './CrewAIPanel';

const AIEnhancement = () => {
  const [activeTab, setActiveTab] = useState('copilot');
  const [promptInput, setPromptInput] = useState('');
  const [generatedContent, setGeneratedContent] = useState('');
  const [selectedModel, setSelectedModel] = useState('gpt-4o-mini');
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!promptInput.trim()) return;
    
    setIsLoading(true);
    
    // Simulate API call to generate content
    setTimeout(() => {
      setGeneratedContent(`This is AI-generated content based on your prompt: "${promptInput}". In a real implementation, this would connect to your preferred AI model to generate relevant content for your sales and marketing needs.`);
      setIsLoading(false);
    }, 1500);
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

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            <CardTitle>AI Enhancement Suite</CardTitle>
          </div>
          <Badge variant="outline">Powered by AI</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Leverage AI for content generation, insights, and automation
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Tab Navigation */}
          <div className="flex border-b overflow-x-auto">
            <Button
              variant={activeTab === 'copilot' ? 'default' : 'ghost'}
              className="text-sm"
              onClick={() => setActiveTab('copilot')}
            >
              <Brain className="h-4 w-4 mr-2" />
              AI Copilot
            </Button>
            <Button
              variant={activeTab === 'content' ? 'default' : 'ghost'}
              className="text-sm"
              onClick={() => setActiveTab('content')}
            >
              <FileText className="h-4 w-4 mr-2" />
              Content Generator
            </Button>
            <Button
              variant={activeTab === 'insights' ? 'default' : 'ghost'}
              className="text-sm"
              onClick={() => setActiveTab('insights')}
            >
              <Sparkles className="h-4 w-4 mr-2" />
              AI Insights
            </Button>
            <Button
              variant={activeTab === 'crewai' ? 'default' : 'ghost'}
              className="text-sm"
              onClick={() => setActiveTab('crewai')}
            >
              <Users className="h-4 w-4 mr-2" />
              CrewAI Agents
            </Button>
          </div>

          {/* Tab Content */}
          {activeTab === 'copilot' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">AI Model:</span>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="rounded-md border border-input bg-background px-3 py-1 text-sm"
                >
                  <option value="gpt-4o-mini">GPT-4o Mini (Fast)</option>
                  <option value="gpt-4-turbo">GPT-4 Turbo (Balanced)</option>
                  <option value="claude-3-sonnet">Claude 3 Sonnet (Conversational)</option>
                  <option value="gemini-pro">Gemini Pro (Multimodal)</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Question or Prompt</label>
                <Textarea
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="Ask the AI copilot anything about your sales data, leads, or strategy..."
                  rows={3}
                />
              </div>
              
              <div className="flex gap-2">
                <Button onClick={handleGenerate} disabled={isLoading || !promptInput.trim()}>
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 mr-2" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Generate Response
                    </>
                  )}
                </Button>
              </div>
              
              {generatedContent && (
                <div className="border rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-medium">AI Response</h3>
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
                  <p className="whitespace-pre-wrap">{generatedContent}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'content' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button variant="outline" className="flex flex-col items-center justify-center h-24">
                  <MessageSquare className="h-6 w-6 mb-2" />
                  <span>SMS Templates</span>
                </Button>
                <Button variant="outline" className="flex flex-col items-center justify-center h-24">
                  <Mail className="h-6 w-6 mb-2" />
                  <span>Email Content</span>
                </Button>
                <Button variant="outline" className="flex flex-col items-center justify-center h-24">
                  <FileText className="h-6 w-6 mb-2" />
                  <span>Sales Scripts</span>
                </Button>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Content Type</label>
                <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option>Select content type...</option>
                  <option>Sales Email</option>
                  <option>Follow-up SMS</option>
                  <option>Proposal Content</option>
                  <option>Social Media Post</option>
                  <option>Blog Post</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Context</label>
                <Textarea
                  placeholder="Provide context about the business, customer, or situation..."
                  rows={3}
                />
              </div>
              
              <Button className="w-full">
                <Sparkles className="h-4 w-4 mr-2" />
                Generate Content
              </Button>
            </div>
          )}

          {activeTab === 'insights' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <h3 className="font-medium mb-2">Predictive Analytics</h3>
                    <p className="text-sm text-muted-foreground mb-2">Based on your data, we predict:</p>
                    <ul className="text-sm space-y-1">
                      <li>• 23% increase in demo bookings with morning outreach</li>
                      <li>• Best contact time: Tuesday 10-11 AM</li>
                      <li>• Top performing vertical: Technology</li>
                    </ul>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <h3 className="font-medium mb-2">Opportunity Insights</h3>
                    <p className="text-sm text-muted-foreground mb-2">Recommended actions:</p>
                    <ul className="text-sm space-y-1">
                      <li>• Focus on A+ leads in Real Estate</li>
                      <li>• Re-engage leads after 7 days</li>
                      <li>• Personalize messaging for Service industry</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
              
              {isFeatureEnabled('AI_COPILOT') && (
                <Card>
                  <CardContent className="p-4">
                    <h3 className="font-medium mb-2">AI Recommendations</h3>
                    <p className="text-sm text-muted-foreground">
                      The AI has analyzed your sales data and recommends focusing your efforts on leads in the Technology vertical with high intent scores. 
                      These leads have a 2.3x higher close rate than other segments.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeTab === 'crewai' && (
            <div className="pt-4">
              <CrewAIPanel />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export { AIEnhancement };