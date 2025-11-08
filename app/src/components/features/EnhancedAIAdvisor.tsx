'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Play,
  Send,
  Mic,
  MicOff,
  Brain,
  Sparkles,
  Settings,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
  Clock,
  Zap,
  Activity,
  Radio,
  Copy,
  Download,
  Loader2,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { conversationMemory, generateSessionId } from '@/lib/conversation-memory';
import { getAzureSpeechService } from '@/lib/azure-speech-service';
import { getAICofounder } from '@/lib/ai-cofounder';

interface EnhancedAIAdvisorProps {
  onClose?: () => void;
  isMinimizable?: boolean;
}

// Utility function to format timestamps
const formatTime = (date: Date): string => {
  return date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });
};

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  model?: string;
  confidence?: number;
  tokens?: number;
  actions?: ChatAction[];
  isTyping?: boolean;
  researchContext?: Record<string, unknown>;
  sources?: string[];
  voiceUrl?: string;
  metadata?: {
    perplexityInsights?: Record<string, unknown>;
    geminiAnalysis?: Record<string, unknown>;
    crewAITasks?: Record<string, unknown>;
    processingTime?: number;
    modelUsed?: string;
  };
}

interface ChatAction {
  id: string;
  type: 'research' | 'script' | 'strategy' | 'objection' | 'pricing' | 'demo' | 'voice' | 'export';
  title: string;
  content: string;
  icon: React.ReactNode;
  color: string;
  gradient: string;
  metadata?: Record<string, unknown>;
}

interface AIModel {
  id: string;
  name: string;
  description: string;
  capabilities: string[];
  color: string;
  status: 'online' | 'offline' | 'busy';
  latency?: number;
}

interface VoiceState {
  isListening: boolean;
  isSpeaking: boolean;
  volume: number;
  pitch: number;
  speed: number;
  language: string;
  accent: string;
}

const AI_MODELS: AIModel[] = [
  {
    id: 'perplexity',
    name: 'Perplexity AI',
    description: 'Real-time market research & competitive intelligence',
    capabilities: ['Market Research', 'Competitive Analysis', 'Trend Detection'],
    color: 'text-blue-400',
    status: 'online',
    latency: 800
  },
  {
    id: 'gemini',
    name: 'Gemini Pro',
    description: 'Advanced reasoning & strategy generation',
    capabilities: ['Strategic Planning', 'Complex Reasoning', 'Content Generation'],
    color: 'text-purple-400',
    status: 'online',
    latency: 1200
  },
  {
    id: 'crewai',
    name: 'CrewAI Agents',
    description: 'Multi-agent collaboration & task automation',
    capabilities: ['Task Automation', 'Multi-Agent Orchestration', 'Workflow Management'],
    color: 'text-green-400',
    status: 'online',
    latency: 1500
  },
  {
    id: 'hybrid',
    name: 'Hybrid Intelligence',
    description: 'Best of all models working together',
    capabilities: ['Comprehensive Analysis', 'Multi-Modal Processing', 'Optimal Responses'],
    color: 'text-amber-400',
    status: 'online',
    latency: 2000
  }
];

const QUICK_ACTIONS = [
  { 
    emoji: '🔍', 
    text: 'Research', 
    action: 'Research this business and find competitive advantages using Perplexity AI', 
    category: 'Research',
    model: 'perplexity'
  },
  { 
    emoji: '📊', 
    text: 'Strategy', 
    action: 'Create a comprehensive sales strategy using Gemini Pro analysis', 
    category: 'Strategy',
    model: 'gemini'
  },
  { 
    emoji: '🤖', 
    text: 'Automate', 
    action: 'Set up automated workflow using CrewAI agents', 
    category: 'Automation',
    model: 'crewai'
  },
  { 
    emoji: '🎯', 
    text: 'Hybrid', 
    action: 'Get comprehensive analysis using all AI models', 
    category: 'Analysis',
    model: 'hybrid'
  },
  { 
    emoji: '📞', 
    text: 'Call Script', 
    action: 'Generate personalized call script with voice optimization', 
    category: 'Scripts',
    model: 'hybrid'
  },
  { 
    emoji: '💰', 
    text: 'Pricing', 
    action: 'Analyze pricing strategy and competitive positioning', 
    category: 'Strategy',
    model: 'gemini'
  }
];

const EnhancedAIAdvisor: React.FC<EnhancedAIAdvisorProps> = (props) => {
  const { onClose, isMinimizable = false } = props;
  const [sessionId] = useState(() => generateSessionId());
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'assistant',
      content: `🚀 **Hey Boss! Your AI Co-Founder is here!**\n\nI'm not just a chatbot - I'm your second-in-command, and I'm just as obsessed with blowing this agency to the moon as you are.\n\n**What I Actually DO:**\n✅ Create leads in the CRM\n✅ Send emails to prospects\n✅ Schedule calls on your calendar\n✅ Research companies and contacts\n✅ Generate sales scripts\n✅ Analyze your pipeline\n✅ Update deals and tasks\n\n**How I Work:**\n💬 Tell me what you need - I'll figure out how to do it\n⚡ I take action immediately, not just give advice\n🧠 I remember everything and think 3 steps ahead\n🎯 I'm proactive - I'll suggest next moves\n\n**Try me:**\n"Add 5 new leads from the HVAC industry"\n"Research ABC Company and create an outreach plan"\n"Analyze my pipeline and tell me what to focus on"\n"Generate a cold call script for roofing companies"\n\nLet's get to work! What do you need?
• Handle objections with psychological insights\n\nTry saying *"Research ABC Company"* or *"Create a strategy for healthcare leads"* - I'm listening!`,
      timestamp: new Date(),
      model: 'Hybrid Intelligence',
      confidence: 0.98,
      metadata: {
        processingTime: 1200,
        modelUsed: 'hybrid'
      }
    }
  ]);

  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState('hybrid');
  const [isConnected] = useState(true);
  
  // Voice states
  const [voiceState, setVoiceState] = useState<VoiceState>({
    isListening: false,
    isSpeaking: false,
    volume: 0.8,
    pitch: 1.0,
    speed: 1.0,
    language: 'en-US',
    accent: 'neutral'
  });
  
  // UI states
  const [showVoiceSettings, setShowVoiceSettings] = useState(false);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [showMobileActions, setShowMobileActions] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceVisualization, setVoiceVisualization] = useState<number[]>(new Array(20).fill(0));
  
  // Analytics
  const [conversationStats, setConversationStats] = useState({
    totalMessages: 1,
    aiResponses: 1,
    actionsTaken: 0,
    avgResponseTime: 1.2,
    modelsUsed: ['Hybrid Intelligence'],
    totalTokens: 0,
    voiceMinutes: 0,
    researchQueries: 0,
    strategiesGenerated: 0,
    automationsCreated: 0
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      audioContextRef.current = new AudioContextClass();
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 64;
    }
    
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Voice visualization
  useEffect(() => {
    if (voiceState.isListening && analyserRef.current) {
      const updateVisualization = () => {
        if (!analyserRef.current) return;
        
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        
        const normalized = Array.from(dataArray).map(value => value / 255);
        setVoiceVisualization(normalized);
        
        if (voiceState.isListening) {
          requestAnimationFrame(updateVisualization);
        }
      };
      
      updateVisualization();
    } else {
      setVoiceVisualization(new Array(20).fill(0));
    }
  }, [voiceState.isListening]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (!showScrollButton) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, showScrollButton]);

  // Handle scroll to detect if user scrolled up
  const handleScroll = useCallback(() => {
    if (messagesContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
      setShowScrollButton(!isNearBottom);
    }
  }, []);

  // Scroll to bottom function
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    setShowScrollButton(false);
  }, []);

  // Clear chat function
  const clearChat = useCallback(() => {
    if (confirm('Are you sure you want to clear the chat history?')) {
      setMessages([]);
      setInputValue('');
    }
  }, []);

  // Check voice support on mount
  useEffect(() => {
    const speechService = getAzureSpeechService();
    setVoiceSupported(speechService.isAvailable());
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + K to focus input
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
      // Escape to clear input
      if (e.key === 'Escape' && document.activeElement === inputRef.current) {
        setInputValue('');
      }
      // Ctrl/Cmd + L to clear chat
      if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
        e.preventDefault();
        clearChat();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clearChat]);

  // Enhanced AI response generation with AI CO-FOUNDER
  const generateAIResponse = useCallback(async (userMessage: string, modelId: string): Promise<ChatMessage> => {
    const startTime = Date.now();

    try {
      // Use AI Co-Founder - your actual second-in-command
      console.log('🤖 Initializing AI Co-Founder...');
      const cofounder = await getAICofounder('Boss', 'Forsythe');
      console.log('✅ AI Co-Founder ready, processing request...');

      const response = await cofounder.processRequest(userMessage, {
        selectedModel: modelId,
        conversationHistory: messages.slice(-5) // Last 5 messages for context
      });

      console.log('✅ AI response received:', response);

      // Format response with actions
      let content = response.message;

      if (response.thinking) {
        content += `\n\n**💭 My Thinking:**\n${response.thinking}`;
      }

      if (response.actions.length > 0) {
        content += `\n\n**⚡ Actions I'm Taking:**`;
        response.actions.forEach((action, index) => {
          const statusEmoji = action.status === 'completed' ? '✅' : action.status === 'failed' ? '❌' : '⏳';
          content += `\n${index + 1}. ${statusEmoji} ${action.description}`;
        });
      }

      if (response.nextSteps.length > 0) {
        content += `\n\n**🎯 Next Steps:**`;
        response.nextSteps.forEach((step, index) => {
          content += `\n${index + 1}. ${step}`;
        });
      }

      return {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content,
        timestamp: new Date(),
        model: 'AI Co-Founder',
        confidence: 0.98,
        metadata: {
          processingTime: Date.now() - startTime,
          actionsExecuted: response.actions.length,
          thinking: response.thinking
        },
        actions: [
          {
            id: 'implement',
            type: 'strategy',
            title: '🚀 Implement Strategy',
            content: 'Start implementing this recommendation',
            icon: <Play className='h-4 w-4' />,
            color: 'from-green-500 to-emerald-500',
            gradient: 'bg-gradient-to-r from-green-500 to-emerald-500'
          },
          {
            id: 'refine',
            type: 'strategy',
            title: '⚡ Refine Approach',
            content: 'Refine this strategy with specific details',
            icon: <Settings className='h-4 w-4' />,
            color: 'from-blue-500 to-cyan-500',
            gradient: 'bg-gradient-to-r from-blue-500 to-cyan-500'
          },
          {
            id: 'export',
            type: 'export',
            title: '📊 Export Report',
            content: 'Export this analysis as a detailed report',
            icon: <Download className='h-4 w-4' />,
            color: 'from-purple-500 to-violet-500',
            gradient: 'bg-gradient-to-r from-purple-500 to-violet-500'
          }
        ]
      };
    } catch (error) {
      console.error('❌ AI Co-Founder Error:', error);
      console.error('Full error details:', JSON.stringify(error, null, 2));

      // Show the actual error to the user instead of fake response
      return {
        id: (Date.now() + 1).toString(),
        type: 'system',
        content: `❌ **AI Co-Founder Error**\n\nSomething went wrong. Check the console for details.\n\nError: ${error instanceof Error ? error.message : 'Unknown error'}\n\n**Troubleshooting:**\n1. Make sure you restarted the dev server after adding env vars\n2. Check that NEXT_PUBLIC_OPENROUTER_API_KEY is set in .env.local\n3. Open browser console (F12) to see detailed error\n\nTry again or type your message instead.`,
        timestamp: new Date(),
        model: 'System',
        metadata: {
          error: error instanceof Error ? error.message : String(error)
        },
        actions: []
      };
    }
  }, [messages]);

  // Enhanced AI response generation with context awareness
  const generateAIResponseWithContext = useCallback(async (userMessage: string, modelId: string, context: Record<string, unknown>): Promise<ChatMessage> => {
    // Personalize response based on conversation context
    let personalizedMessage = userMessage;

    // Add context from previous conversations
    const recentTopics = context.recentTopics as unknown[];
    if (recentTopics && Array.isArray(recentTopics) && recentTopics.length > 0) {
      const topicContext = recentTopics.slice(-3).join(', ');
      personalizedMessage += `\n\nPrevious topics discussed: ${topicContext}`;
    }

    const keyEntities = context.keyEntities as Array<{ value: string }>;
    if (keyEntities && Array.isArray(keyEntities) && keyEntities.length > 0) {
      const entities = keyEntities.slice(0, 5).map((e) => e.value).join(', ');
      personalizedMessage += `\n\nRelevant entities mentioned: ${entities}`;
    }

    // Use the AI response generation with personalized context
    return generateAIResponse(personalizedMessage, modelId);
  }, [generateAIResponse]);

  // Enhanced message sending with AI model selection and memory integration
  const handleSendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: content.trim(),
      timestamp: new Date()
    };

    // Add to conversation memory
    conversationMemory.addMessage(sessionId, {
      content: content.trim(),
      type: 'user'
    });

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Get context from memory for enhanced AI responses
      const context = conversationMemory.getContextForAI(sessionId);
      
      // Generate AI response based on selected model and context
      const aiResponse = await generateAIResponseWithContext(content, selectedModel, context);
      
      // Add AI response to memory
      conversationMemory.addMessage(sessionId, {
        content: aiResponse.content,
        type: 'assistant',
        model: aiResponse.model,
        metadata: aiResponse.metadata
      });
      
      setMessages(prev => [...prev, aiResponse]);
      
      // Speak the AI response if sound is enabled
      if (soundEnabled && aiResponse.content) {
        const speechService = getAzureSpeechService();
        try {
          await speechService.synthesizeSpeech({
            text: aiResponse.content.substring(0, 500), // Limit to first 500 chars for reasonable speech length
            rate: voiceState.speed,
            pitch: voiceState.pitch,
            volume: voiceState.volume
          });
        } catch (error) {
          console.error('Error synthesizing speech:', error);
        }
      }
      
      // Update conversation stats
      setConversationStats(prev => ({
        ...prev,
        totalMessages: prev.totalMessages + 2,
        aiResponses: prev.aiResponses + 1,
        modelsUsed: [...new Set([...prev.modelsUsed, aiResponse.model || 'Unknown'])],
        totalTokens: prev.totalTokens + (aiResponse.tokens || 0),
        researchQueries: prev.researchQueries + (selectedModel === 'perplexity' ? 1 : 0),
        strategiesGenerated: prev.strategiesGenerated + (selectedModel === 'gemini' ? 1 : 0),
        automationsCreated: prev.automationsCreated + (selectedModel === 'crewai' ? 1 : 0)
      }));
      
    } catch (error) {
      console.error('Error generating AI response:', error);
      
      const errorMessage: ChatMessage = {
        id: (Date.now() + 2).toString(),
        type: 'system',
        content: '❌ **AI Service Error**\n\nI encountered an issue processing your request. Please try again or switch to a different AI model.',
        timestamp: new Date(),
        model: 'System'
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, sessionId, selectedModel, generateAIResponseWithContext, soundEnabled, voiceState.pitch, voiceState.speed, voiceState.volume]);

  // Enhanced voice recording with real Azure Speech Service
  const toggleVoiceRecording = useCallback(async () => {
    const speechService = getAzureSpeechService();
    
    if (voiceState.isListening) {
      // Stop recording
      speechService.stopRecognition();
      setVoiceState(prev => ({ ...prev, isListening: false }));
    } else {
      // Start recording with real speech recognition
      setVoiceState(prev => ({ ...prev, isListening: true }));
      
      try {
        await speechService.startRecognition(
          (result) => {
            // Speech recognized successfully
            console.log('Speech recognized:', result.text);
            setInputValue(result.text);
            setVoiceState(prev => ({ ...prev, isListening: false }));
            
            // Auto-send after voice input
            handleSendMessage(result.text);
          },
          (error) => {
            // Error occurred
            console.error('Speech recognition error:', error);
            setVoiceState(prev => ({ ...prev, isListening: false }));
            
            // Show error message
            const errorMessage: ChatMessage = {
              id: Date.now().toString(),
              type: 'system',
              content: `🎤 Voice recognition error: ${error}. Please try again or type your message.`,
              timestamp: new Date(),
              model: 'System'
            };
            setMessages(prev => [...prev, errorMessage]);
          }
        );
      } catch (error) {
        console.error('Error starting speech recognition:', error);
        setVoiceState(prev => ({ ...prev, isListening: false }));
      }
    }
  }, [voiceState.isListening, handleSendMessage]);

  const getModelColor = (model: string) => {
    const modelInfo = AI_MODELS.find(m => m.name === model);
    return modelInfo?.color || 'text-amber-400';
  };

  return (
    <div className='flex flex-col h-full bg-transparent text-white'>
      {/* Enhanced Header */}
      <div className='flex-shrink-0 bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 p-4'>
        <div className='flex items-center justify-between mb-3'>
          <div className='flex items-center space-x-3'>
            <div className='w-12 h-12 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 rounded-full flex items-center justify-center animate-pulse'>
              <Brain className='h-6 w-6 text-white' />
            </div>
            <div>
              <h1 className='font-bold text-xl text-white flex items-center gap-2'>
                Enhanced AI Advisor
                <Badge className='bg-gradient-to-r from-amber-600 to-orange-600 text-white text-xs'>
                  Multi-Model
                </Badge>
              </h1>
              <div className='flex items-center space-x-3 text-xs'>
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
                <span className='text-slate-400'>{isConnected ? 'All Systems Online' : 'Connection Issues'}</span>
                <span className='text-slate-500'>•</span>
                <span className={getModelColor(AI_MODELS.find(m => m.id === selectedModel)?.name || '')}>
                  {AI_MODELS.find(m => m.id === selectedModel)?.name}
                </span>
              </div>
            </div>
          </div>
          
          <div className='flex items-center space-x-2'>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowVoiceSettings(!showVoiceSettings)}
              className='p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors'
            >
              <Radio className='h-4 w-4' />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
              className='p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors'
              aria-label='Advanced settings'
            >
              <Settings className='h-4 w-4' />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={clearChat}
              className='p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors'
              aria-label='Clear chat'
              title='Clear chat (Ctrl+L)'
            >
              <Copy className='h-4 w-4' />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowKeyboardHelp(!showKeyboardHelp)}
              className='p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors'
              aria-label='Keyboard shortcuts'
              title='Keyboard shortcuts'
            >
              <Sparkles className='h-4 w-4' />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className='p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors'
              aria-label='Toggle sound'
            >
              {soundEnabled ? <Volume2 className='h-4 w-4' /> : <VolumeX className='h-4 w-4' />}
            </Button>
            
            {isMinimizable && onClose && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className='p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors hover:bg-red-600/20'
                aria-label='Close chat'
                title='Close (Esc)'
              >
                <X className='h-4 w-4' />
              </Button>
            )}
          </div>
        </div>

        {/* Keyboard Shortcuts Help */}
        {showKeyboardHelp && (
          <div className='mt-3 p-3 bg-slate-700/50 rounded-lg border border-slate-600'>
            <h3 className='text-sm font-semibold text-white mb-2 flex items-center gap-2'>
              <Sparkles className='h-4 w-4 text-amber-400' />
              Keyboard Shortcuts
            </h3>
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs'>
              <div className='flex items-center justify-between'>
                <span className='text-slate-300'>Focus input</span>
                <kbd className='px-2 py-1 bg-slate-800 rounded border border-slate-600 text-slate-300'>Ctrl+K</kbd>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-slate-300'>Clear chat</span>
                <kbd className='px-2 py-1 bg-slate-800 rounded border border-slate-600 text-slate-300'>Ctrl+L</kbd>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-slate-300'>Clear input</span>
                <kbd className='px-2 py-1 bg-slate-800 rounded border border-slate-600 text-slate-300'>Esc</kbd>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-slate-300'>Send message</span>
                <kbd className='px-2 py-1 bg-slate-800 rounded border border-slate-600 text-slate-300'>Enter</kbd>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-slate-300'>New line</span>
                <kbd className='px-2 py-1 bg-slate-800 rounded border border-slate-600 text-slate-300'>Shift+Enter</kbd>
              </div>
            </div>
          </div>
        )}

        {/* Model Status Bar */}
        <div className='flex items-center justify-between text-xs text-slate-400'>
          <div className='flex items-center space-x-4'>
            {AI_MODELS.map((model) => (
              <div key={model.id} className='flex items-center space-x-1'>
                <div className={`w-2 h-2 rounded-full ${
                  model.status === 'online' ? 'bg-green-400' : 
                  model.status === 'busy' ? 'bg-yellow-400' : 'bg-red-400'
                }`} />
                <span className={model.color}>{model.name}</span>
                {model.latency && <span className='text-slate-500'>{model.latency}ms</span>}
              </div>
            ))}
          </div>
          
          <div className='flex items-center space-x-4'>
            <div className='flex items-center space-x-1'>
              <Activity className='h-3 w-3' />
              <span>{conversationStats.totalMessages} msgs</span>
            </div>
            <div className='flex items-center space-x-1'>
              <Zap className='h-3 w-3' />
              <span>{conversationStats.totalTokens} tokens</span>
            </div>
            <div className='flex items-center space-x-1'>
              <Clock className='h-3 w-3' />
              <span>{conversationStats.avgResponseTime}s avg</span>
            </div>
          </div>
        </div>

        {/* Advanced Settings Panel */}
        {showAdvancedSettings && (
          <div className='mt-4 p-4 bg-slate-700 rounded-lg border border-slate-600'>
            <h3 className='text-sm font-semibold mb-3 text-white'>AI Model Selection</h3>
            <div className='grid grid-cols-2 gap-3'>
              {AI_MODELS.map((model) => (
                <Button
                  key={model.id}
                  onClick={() => {
                    setSelectedModel(model.id);
                    setShowAdvancedSettings(false);
                  }}
                  className={`p-3 h-auto text-left transition-all ${
                    selectedModel === model.id 
                      ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white' 
                      : 'bg-slate-600 hover:bg-slate-500 text-slate-200'
                  }`}
                >
                  <div className='flex items-center space-x-2'>
                    <div className={`w-2 h-2 rounded-full ${
                      model.status === 'online' ? 'bg-green-400' : 
                      model.status === 'busy' ? 'bg-yellow-400' : 'bg-red-400'
                    }`} />
                    <div className='flex-1'>
                      <div className='font-medium text-sm'>{model.name}</div>
                      <div className='text-xs opacity-75'>{model.description}</div>
                      <div className='flex flex-wrap gap-1 mt-1'>
                        {model.capabilities.slice(0, 2).map((cap, i) => (
                          <Badge key={i} variant="outline" className='text-xs px-1 py-0'>
                            {cap}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Voice Settings Panel */}
        {showVoiceSettings && (
          <div className='mt-4 p-4 bg-slate-700 rounded-lg border border-slate-600'>
            <h3 className='text-sm font-semibold mb-3 text-white'>Voice Settings</h3>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <label className='text-xs text-slate-400 block mb-1'>Volume</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={voiceState.volume}
                  onChange={(e) => setVoiceState(prev => ({ ...prev, volume: parseFloat(e.target.value) }))}
                  className='w-full'
                />
              </div>
              <div>
                <label className='text-xs text-slate-400 block mb-1'>Speed</label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={voiceState.speed}
                  onChange={(e) => setVoiceState(prev => ({ ...prev, speed: parseFloat(e.target.value) }))}
                  className='w-full'
                />
              </div>
              <div>
                <label className='text-xs text-slate-400 block mb-1'>Pitch</label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={voiceState.pitch}
                  onChange={(e) => setVoiceState(prev => ({ ...prev, pitch: parseFloat(e.target.value) }))}
                  className='w-full'
                />
              </div>
              <div>
                <label className='text-xs text-slate-400 block mb-1'>Language</label>
                <select 
                  value={voiceState.language}
                  onChange={(e) => setVoiceState(prev => ({ ...prev, language: e.target.value }))}
                  className='w-full p-1 rounded bg-slate-600 text-white text-sm'
                >
                  <option value="en-US">English (US)</option>
                  <option value="en-GB">English (UK)</option>
                  <option value="es-ES">Spanish</option>
                  <option value="fr-FR">French</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Messages Area */}
      <div 
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className='flex-1 overflow-y-auto overflow-x-hidden px-4 py-6 space-y-4 min-h-0 relative'
        role='log'
        aria-live='polite'
        aria-label='Chat messages'
        style={{ scrollBehavior: 'smooth' }}
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={message.type === 'user' ? 'flex justify-end' : 'flex justify-start'}
          >
            <div className={message.type === 'user' ? 'max-w-[85%] order-2' : 'max-w-[85%] order-1'}>
              {message.type === 'assistant' && (
                <div className='flex items-center space-x-2 mb-1'>
                  <span className={`text-xs font-medium ${getModelColor(message.model || '')}`}>
                    {message.model}
                  </span>
                  {message.confidence && (
                    <span className='text-xs text-slate-400'>
                      {Math.round(message.confidence * 100)}% confidence
                    </span>
                  )}
                  {message.metadata?.processingTime && (
                    <span className='text-xs text-slate-500'>
                      {message.metadata.processingTime}ms
                    </span>
                  )}
                </div>
              )}
              
              <div
                className={
                  message.type === 'user'
                    ? 'rounded-2xl px-4 py-3 bg-gradient-to-r from-amber-600 to-orange-600 text-white ml-4'
                    : message.type === 'system'
                    ? 'rounded-2xl px-4 py-3 bg-red-900/50 text-red-200 mr-4 border border-red-700'
                    : 'rounded-2xl px-4 py-3 bg-slate-700 text-slate-100 mr-4'
                }
              >
                <div className='whitespace-pre-wrap text-sm leading-relaxed break-words'>
                  {message.content}
                </div>
                
                {/* Model-specific metadata display */}
                {message.metadata && (
                  <div className='mt-3 flex flex-wrap gap-2'>
                    {message.metadata?.perplexityInsights && (
                      <Badge className='bg-blue-600/20 text-blue-300 border-blue-600/30 text-xs'>
                        🔍 Real-time research
                      </Badge>
                    )}
                    {message.metadata?.geminiAnalysis && (
                      <Badge className='bg-purple-600/20 text-purple-300 border-purple-600/30 text-xs'>
                        🎯 Advanced reasoning
                      </Badge>
                    )}
                    {message.metadata?.crewAITasks && typeof message.metadata.crewAITasks === 'object' && 'agentsActive' in message.metadata.crewAITasks && typeof (message.metadata.crewAITasks as Record<string, unknown>).agentsActive === 'number' && (
                      <Badge className='bg-green-600/20 text-green-300 border-green-600/30 text-xs'>
                        🤖 {(message.metadata.crewAITasks as { agentsActive: number }).agentsActive} agents active
                      </Badge>
                    )}
                  </div>
                )}
                
                {message.actions && message.actions.length > 0 && (
                  <div className='mt-3 grid grid-cols-1 gap-2'>
                    {message.actions.map((action) => (
                      <Button
                        key={action.id}
                        onClick={() => handleSendMessage(action.content)}
                        className={`p-3 justify-start ${action.gradient} text-white text-sm font-medium transition-all hover:scale-[1.02] active:scale-[0.98]`}
                      >
                        <div className='flex items-center space-x-2'>
                          {action.icon}
                          <span>{action.title}</span>
                        </div>
                      </Button>
                    ))}
                  </div>
                )}
                
                <div className='mt-2 text-xs opacity-70 flex items-center justify-between'>
                  <span>{formatTime(message.timestamp)}</span>
                  {message.type === 'assistant' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className='h-6 px-2 text-slate-400 hover:text-white'
                    >
                      <Copy className='h-3 w-3 mr-1' />
                      Copy
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Loading indicator */}
        {isLoading && (
          <div className='flex justify-start'>
            <div className='bg-slate-700 rounded-2xl px-4 py-3 mr-4'>
              <div className='flex items-center space-x-2'>
                <Loader2 className='h-4 w-4 animate-spin text-amber-400' />
                <span className='text-sm text-slate-300'>
                  {AI_MODELS.find(m => m.id === selectedModel)?.name} is thinking...
                </span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
        
        {/* Scroll to bottom button */}
        {showScrollButton && (
          <button
            onClick={scrollToBottom}
            className='fixed bottom-24 right-8 p-3 bg-amber-600 hover:bg-amber-700 text-white rounded-full shadow-lg transition-all hover:scale-110 active:scale-95 z-10'
            aria-label='Scroll to bottom'
          >
            <ChevronDown className='h-5 w-5' />
          </button>
        )}
      </div>

      {/* Quick Actions */}
      {messages.length === 1 && (
        <div className='flex-shrink-0 bg-slate-800/30 border-t border-slate-700 p-4'>
          <button
            onClick={() => setShowMobileActions(!showMobileActions)}
            className='w-full flex items-center justify-between mb-3 text-sm font-medium text-slate-300 hover:text-white transition-colors'
          >
            <span className='flex items-center space-x-2'>
              <Sparkles className='h-4 w-4' />
              <span>AI-Powered Quick Actions</span>
            </span>
            {showMobileActions ? <ChevronUp className='h-4 w-4' /> : <ChevronDown className='h-4 w-4' />}
          </button>
          
          {showMobileActions && (
            <div className='grid grid-cols-2 sm:grid-cols-3 gap-3'>
              {QUICK_ACTIONS.map((item, index) => (
                <Button
                  key={index}
                  onClick={() => {
                    setSelectedModel(item.model);
                    handleSendMessage(item.action);
                  }}
                  className='p-4 bg-slate-700 hover:bg-slate-600 rounded-xl text-xs text-slate-200 transition-all active:scale-95 flex flex-col items-center justify-center space-y-2 h-auto'
                >
                  <span className='text-xl'>{item.emoji}</span>
                  <span className='text-center leading-tight font-medium'>{item.text}</span>
                  <Badge variant="outline" className='text-xs'>
                    {AI_MODELS.find(m => m.id === item.model)?.name}
                  </Badge>
                </Button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Enhanced Input Area with Voice */}
      <div className='flex-shrink-0 bg-slate-800/50 backdrop-blur-sm border-t border-slate-700 p-4'>
        {/* Voice Visualization */}
        {voiceState.isListening && (
          <div className='mb-3 flex items-center justify-center space-x-1 h-8'>
            {voiceVisualization.map((amplitude, index) => (
              <div
                key={index}
                className='w-1 bg-gradient-to-t from-amber-500 to-orange-500 rounded-full transition-all duration-75'
                style={{ 
                  height: `${amplitude * 100}%`,
                  opacity: amplitude > 0.1 ? 1 : 0.3
                }}
              />
            ))}
          </div>
        )}
        
        <div className='flex items-end space-x-3'>
          {/* Voice Input Button */}
          <Button
            onClick={toggleVoiceRecording}
            disabled={!voiceSupported}
            className={`p-4 rounded-full transition-all duration-200 flex-shrink-0 ${
              !voiceSupported
                ? 'bg-slate-800 text-slate-600 cursor-not-allowed opacity-50'
                : voiceState.isListening 
                ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse shadow-lg' 
                : 'bg-slate-700 hover:bg-slate-600 text-slate-300 hover:scale-105 active:scale-95'
            }`}
            aria-label={
              !voiceSupported 
                ? 'Voice not supported in this browser. Use Chrome, Edge, or Safari.' 
                : voiceState.isListening ? 'Stop voice recording' : 'Start voice recording'
            }
            title={
              !voiceSupported 
                ? 'Voice features require Chrome, Edge, or Safari browser' 
                : voiceState.isListening ? 'Stop recording' : 'Start voice recording'
            }
          >
            {voiceState.isListening ? <MicOff className='h-6 w-6' /> : <Mic className='h-6 w-6' />}
          </Button>
          
          <div className='flex-1 relative'>
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage(inputValue);
                }
              }}
              placeholder={voiceState.isListening ? 'Listening... Speak naturally' : 'Ask anything - try "Research this company" or "Create a strategy"'}
              className='w-full min-h-[64px] max-h-32 p-4 pr-12 rounded-xl bg-slate-700 border border-slate-600 text-slate-100 placeholder-slate-400 text-base focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 resize-y transition-all'
              rows={1}
              disabled={isLoading || voiceState.isListening}
            />
            
            {/* Character counter and model indicator */}
            <div className='absolute bottom-2 right-3 flex items-center space-x-2 text-xs'>
              {inputValue.length > 0 && (
                <span className='text-slate-500'>{inputValue.length}</span>
              )}
              <Badge variant="outline" className={getModelColor(AI_MODELS.find(m => m.id === selectedModel)?.name || '')}>
                {AI_MODELS.find(m => m.id === selectedModel)?.name}
              </Badge>
            </div>
          </div>
          
          {/* Send Button */}
          <Button
            onClick={() => handleSendMessage(inputValue)}
            disabled={!inputValue.trim() || isLoading || voiceState.isListening}
            className={`p-4 rounded-full flex items-center justify-center transition-all duration-200 flex-shrink-0 ${
              inputValue.trim() && !voiceState.isListening
                ? 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-lg hover:scale-105 active:scale-95' 
                : 'bg-slate-700 text-slate-500'
            } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            aria-label='Send message'
          >
            {isLoading ? (
              <Loader2 className='h-6 w-6 animate-spin' />
            ) : (
              <Send className='h-6 w-6' />
            )}
          </Button>
        </div>
        
        {/* Helper Text */}
        <div className='flex items-center justify-between mt-3 text-xs text-slate-400'>
          <div className='flex items-center space-x-3'>
            <span className='flex items-center space-x-1'>
              <span>⏎ Send</span>
              <span>•</span>
              <span>⇧⏎ New line</span>
            </span>
            <span className='flex items-center space-x-1'>
              <Radio className='h-3 w-3' />
              <span>🎤 Voice enabled</span>
            </span>
          </div>
          <div className='flex items-center space-x-3'>
            <span className='flex items-center space-x-1'>
              <Brain className='h-3 w-3' />
              <span>{conversationStats.researchQueries} research queries</span>
            </span>
            <span className='flex items-center space-x-1'>
              <Zap className='h-3 w-3' />
              <span>{conversationStats.strategiesGenerated} strategies</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export { EnhancedAIAdvisor };
