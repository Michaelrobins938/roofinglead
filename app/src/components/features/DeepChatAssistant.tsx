"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Bot, Send, Sparkles, MessageSquare, Loader2, Copy, CheckCircle } from 'lucide-react';
import { DeepChatIntegration, DeepChatMessage } from '@/lib/deepchat-integration';
import { useGoogleAnalytics } from '@/lib/google-analytics';

interface DeepChatAssistantProps {
  accountId?: string;
  accountName?: string;
  vertical?: string;
  onScriptGenerated?: (script: string) => void;
}

export function DeepChatAssistant({ 
  accountId, 
  accountName, 
  vertical,
  onScriptGenerated 
}: DeepChatAssistantProps) {
  const [deepChat] = useState(new DeepChatIntegration());
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<DeepChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [selectedModel, setSelectedModel] = useState('meta-llama/llama-3.1-8b-instruct');
  const [availableModels, setAvailableModels] = useState<Array<{ provider: string; models: string[] }>>([]);
  const [lastResponse, setLastResponse] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const analytics = useGoogleAnalytics();

  useEffect(() => {
    checkConnection();
    loadModels();
  }, []);

  const checkConnection = async () => {
    const available = await deepChat.isAvailable();
    setIsConnected(available);
  };

  const loadModels = async () => {
    const models = await deepChat.getAvailableModels();
    setAvailableModels(models);
  };

  const sendMessage = async (message: string) => {
    if (!message.trim()) return;

    setIsLoading(true);
    const userMessage: DeepChatMessage = {
      role: 'user',
      content: message,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);

    try {
      const response = await deepChat.sendMessage(message, {
        modelName: selectedModel,
        temperature: 0.7,
      }, {
        accountId,
        accountName,
        conversationHistory: messages,
      });

      const assistantMessage: DeepChatMessage = {
        role: 'assistant',
        content: response.message,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      setLastResponse(response.message);

      // Track analytics
      analytics.trackEvent({
        action: 'deepchat_message_sent',
        category: 'ai_assistant',
        label: accountName || 'general',
      });

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: DeepChatMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please make sure DeepChat is running and try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const generateCallScript = async () => {
    if (!accountName || !vertical) {
      setInputMessage('Please provide account name and vertical to generate a call script.');
      return;
    }

    const prompt = `Generate a personalized call script for ${accountName}, a ${vertical} business. Make it professional and engaging.`;
    await sendMessage(prompt);
  };

  const generateSMS = async (type: 'follow-up' | 'demo-reminder' | 'thank-you') => {
    if (!accountName || !vertical) {
      setInputMessage('Please provide account name and vertical to generate SMS.');
      return;
    }

    const prompt = `Generate a professional ${type} SMS message for ${accountName}, a ${vertical} business. Keep it under 160 characters.`;
    await sendMessage(prompt);
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  if (!isConnected) {
    return (
      <div className="luxury-card">
        <div className="mb-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold heading-luxury">
            <Bot className="h-5 w-5 text-purple-500" />
            AI Research Assistant
          </h3>
          <p className="text-sm text-muted-foreground font-elegant mt-1">
            Enhanced with OpenRouter's most powerful free models
          </p>
        </div>
        <div className="space-y-4">
          <div className="text-center py-8">
            <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2 heading-luxury">AI API Keys Not Configured</h3>
            <p className="text-muted-foreground mb-4 font-elegant">
              To use the AI Research Assistant, please add your OpenRouter API key to the environment variables.
            </p>
            <div className="space-y-2">
              <button 
                onClick={() => deepChat.launchDeepChat()}
                className="btn-luxury"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                Get DeepChat Desktop App
              </button>
              <p className="text-xs text-muted-foreground font-elegant">
                Or add OPENROUTER_API_KEY to your .env file
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="luxury-card">
      <div className="mb-6">
        <h3 className="flex items-center gap-2 text-lg font-semibold heading-luxury">
          <Bot className="h-5 w-5 text-purple-500" />
          AI Research Assistant
          <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full border border-green-500/30">
            Powered by OpenRouter
          </span>
        </h3>
        <p className="text-sm text-muted-foreground font-elegant mt-1">
          Enhanced with Llama 3.1 8B & advanced web research capabilities
        </p>
        <div className="flex items-center gap-2 mt-2">
          <Select value={selectedModel} onValueChange={setSelectedModel}>
            <SelectTrigger className="w-64 bg-surface border-gold/20 focus:border-gold/40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-surface border-gold/20">
              <SelectItem value="meta-llama/llama-3.1-8b-instruct" className="text-text hover:bg-gold/10">
                🚀 Llama 3.1 8B (Primary)
              </SelectItem>
              <SelectItem value="microsoft/phi-3-mini-128k-instruct" className="text-text hover:bg-gold/10">
                ⚡ Phi-3 Mini (Fast)
              </SelectItem>
              <SelectItem value="qwen/qwen-2.5-7b-instruct" className="text-text hover:bg-gold/10">
                🔍 Qwen 2.5 7B (Research)
              </SelectItem>
              <SelectItem value="mistralai/mistral-7b-instruct" className="text-text hover:bg-gold/10">
                🌟 Mistral 7B (Multilingual)
              </SelectItem>
            </SelectContent>
          </Select>
          <span className="text-xs text-muted-foreground font-elegant">
            Free Models
          </span>
        </div>
      </div>
      <div className="space-y-4">
        {/* Quick Actions */}
        <div className="grid grid-cols-3 gap-2">
          <button
            className="btn-elegant text-sm py-2 px-3"
            onClick={generateCallScript}
            disabled={!accountName || !vertical || isLoading}
          >
            <MessageSquare className="h-4 w-4 mr-1" />
            Call Script
          </button>
          <button
            className="btn-elegant text-sm py-2 px-3"
            onClick={() => generateSMS('follow-up')}
            disabled={!accountName || !vertical || isLoading}
          >
            <MessageSquare className="h-4 w-4 mr-1" />
            SMS
          </button>
          <button
            className="btn-luxury text-sm py-2 px-3"
            onClick={() => sendMessage('Analyze this account and provide comprehensive sales insights with web research')}
            disabled={!accountName || isLoading}
          >
            <Sparkles className="h-4 w-4 mr-1" />
            Research & Analyze
          </button>
        </div>

        {/* Chat Messages */}
        <div className="max-h-60 overflow-y-auto space-y-2 border border-gold/20 rounded-lg p-3 bg-surface/50">
          {messages.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-muted-foreground font-elegant mb-2">
                Start a conversation with your AI Research Assistant
              </p>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground font-elegant">
                  🚀 Powered by OpenRouter's most powerful free models
                </p>
                <p className="text-xs text-muted-foreground font-elegant">
                  🔍 Enhanced with web research & business intelligence
                </p>
              </div>
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-lg ${
                    message.role === 'user'
                      ? 'bg-gold text-gold-foreground'
                      : 'bg-surface border border-gold/20'
                  }`}
                >
                  <p className="text-sm font-elegant">{message.content}</p>
                  {message.timestamp && (
                    <p className="text-xs opacity-70 mt-1 font-elegant">
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-surface border border-gold/20 p-3 rounded-lg">
                <Loader2 className="h-4 w-4 animate-spin text-gold" />
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="flex gap-2">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Ask your AI Research Assistant anything..."
            onKeyPress={(e) => e.key === 'Enter' && sendMessage(inputMessage)}
            disabled={isLoading}
            className="bg-surface border-gold/20 focus:border-gold/40 text-text"
          />
          <button
            onClick={() => sendMessage(inputMessage)}
            disabled={isLoading || !inputMessage.trim()}
            className="btn-luxury px-3"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>

        {/* Copy Last Response */}
        {lastResponse && (
          <div className="flex items-center gap-2 p-3 bg-surface/50 border border-gold/20 rounded-lg">
            <div className="flex-1">
              <p className="text-sm font-medium text-elegant">Last Response:</p>
              <p className="text-xs text-muted-foreground truncate font-elegant">
                {lastResponse.substring(0, 100)}...
              </p>
            </div>
            <button
              onClick={() => copyToClipboard(lastResponse)}
              className="btn-elegant text-sm px-3 py-1"
            >
              {copied ? (
                <CheckCircle className="h-4 w-4 text-green-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
