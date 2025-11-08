import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Search, 
  Phone, 
  Target, 
  Award, 
  DollarSign, 
  Play, 
  Send, 
  Loader2,
  Mic,
  MicOff,
  Settings,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
  Clock,
  TrendingUp,
  Users,
  MessageSquare,
  Zap
} from 'lucide-react';

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  model?: string;
  confidence?: number;
  tokens?: number;
  actions?: ChatAction[];
  isTyping?: boolean;
  researchContext?: any;
  sources?: string[];
}

interface ChatAction {
  id: string;
  type: 'research' | 'script' | 'strategy' | 'objection' | 'pricing' | 'demo';
  title: string;
  content: string;
  icon: React.ReactNode;
  color: string;
  gradient: string;
}

interface SalesAdvisorChatProps {
  accountId?: string;
  accountName?: string;
  vertical?: string;
  onScriptGenerated?: (script: string) => void;
  language?: 'en' | 'es' | 'fr' | 'de' | 'it' | 'pt' | 'ja' | 'ko' | 'zh';
}

const models = [
  { id: 'multi-model', name: 'Multi-Model AI', description: 'Best overall performance' },
  { id: 'claude', name: 'Claude Sonnet', description: 'Analytical & detailed' },
  { id: 'gpt4', name: 'GPT-4', description: 'Creative & conversational' },
  { id: 'gemini', name: 'Gemini Pro', description: 'Research & facts' },
  { id: 'llama', name: 'Llama 3.2', description: 'Fast & efficient' }
];

const quickActions = [
  { emoji: '🔍', text: 'Research', action: 'Research this business and find pain points', category: 'Research' },
  { emoji: '📞', text: 'Call Script', action: 'Generate a personalized call script', category: 'Scripts' },
  { emoji: '💰', text: 'Pricing', action: 'Create pricing recommendations', category: 'Strategy' },
  { emoji: '🛡️', text: 'Objections', action: 'Handle budget objections', category: 'Objections' },
  { emoji: '🎯', text: 'Strategy', action: 'Create a sales strategy', category: 'Strategy' },
  { emoji: '📊', text: 'Analytics', action: 'Analyze this opportunity', category: 'Analysis' }
];

export function SalesAdvisorChat({
  accountId = '',
  accountName = '',
  vertical = '',
  onScriptGenerated,
  language = 'en'
}: SalesAdvisorChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'assistant',
      content: '🚀 **Welcome to your AI Sales Command Center!**' + String.fromCharCode(10) + String.fromCharCode(10) + 'I am your advanced AI Sales Advisor, ready to help you crush your sales goals. I can assist with:' + String.fromCharCode(10) + String.fromCharCode(10) + '🔍 **Lead Research & Intelligence** - Deep dive into prospects' + String.fromCharCode(10) + '📞 **Personalized Scripts** - Psychology-based call strategies' + String.fromCharCode(10) + '🛡️ **Objection Handling** - AI-powered responses' + String.fromCharCode(10) + '💰 **Pricing Strategies** - Revenue optimization' + String.fromCharCode(10) + '🎯 **Demo Scripts** - 90-second conversion scripts' + String.fromCharCode(10) + '⚡ **Real-time Support** - Live call assistance' + String.fromCharCode(10) + String.fromCharCode(10) + 'What would you like to tackle first?',
      timestamp: new Date(),
      model: 'Multi-Model AI',
      confidence: 0.95,
      actions: [
        {
          id: 'research',
          type: 'research',
          title: '🔍 Research Prospect',
          content: 'Deep dive into business intelligence and pain points',
          icon: <Search className='h-5 w-5' />,
          color: 'from-blue-500 to-cyan-500',
          gradient: 'bg-gradient-to-r from-blue-500 to-cyan-500'
        },
        {
          id: 'script',
          type: 'script',
          title: '📞 Generate Call Script',
          content: 'Create personalized, psychology-based call scripts',
          icon: <Phone className='h-5 w-5' />,
          color: 'from-green-500 to-emerald-500',
          gradient: 'bg-gradient-to-r from-green-500 to-emerald-500'
        },
        {
          id: 'strategy',
          type: 'strategy',
          title: '🎯 Sales Strategy',
          content: 'Comprehensive strategy with timing optimization',
          icon: <Target className='h-5 w-5' />,
          color: 'from-purple-500 to-violet-500',
          gradient: 'bg-gradient-to-r from-purple-500 to-violet-500'
        },
        {
          id: 'objection',
          type: 'objection',
          title: '🛡️ Objection Handling',
          content: 'AI-powered responses to common objections',
          icon: <Award className='h-5 w-5' />,
          color: 'from-orange-500 to-red-500',
          gradient: 'bg-gradient-to-r from-orange-500 to-red-500'
        },
        {
          id: 'pricing',
          type: 'pricing',
          title: '💰 Pricing Strategy',
          content: 'Revenue optimization and pricing recommendations',
          icon: <DollarSign className='h-5 w-5' />,
          color: 'from-yellow-500 to-amber-500',
          gradient: 'bg-gradient-to-r from-yellow-500 to-amber-500'
        },
        {
          id: 'demo',
          type: 'demo',
          title: '🎬 Demo Script',
          content: '90-second conversion-focused demo scripts',
          icon: <Play className='h-5 w-5' />,
          color: 'from-pink-500 to-rose-500',
          gradient: 'bg-gradient-to-r from-pink-500 to-rose-500'
        }
      ]
    }
  ]);

  
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [selectedModel, setSelectedModel] = useState('multi-model');
  const [showSuggestions] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [showMobileActions, setShowMobileActions] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  
  const [conversationStats, setConversationStats] = useState({
    totalMessages: 1,
    aiResponses: 1,
    actionsTaken: 0,
    avgResponseTime: 0,
    modelsUsed: ['Multi-Model AI'],
    totalTokens: 0,
    callsToday: 0,
    prospectsResearched: 0,
    scriptsGenerated: 0
  });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Enhanced mobile-friendly auto-resize for textarea
  const adjustTextareaHeight = useCallback(() => {
    const textarea = inputRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 128) + 'px';
    }
  }, []);

  useEffect(() => {
    adjustTextareaHeight();
  }, [inputValue, adjustTextareaHeight]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Enhanced mobile keyboard handling
  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputValue);
    }
  }, [inputValue]);

  // Voice recording simulation
  const toggleRecording = useCallback(() => {
    if (isRecording) {
      setIsRecording(false);
    } else {
      setIsRecording(true);
      setTimeout(() => setIsRecording(false), 30000);
    }
  }, [isRecording]);

  // Enhanced message sending with better mobile UX
  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: content.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setIsTyping(true);

    // Simulate AI response with enhanced context
    setTimeout(() => {
      const aiResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: 'Great question! Here is what I recommend based on current sales best practices:' + String.fromCharCode(10) + String.fromCharCode(10) + '🎯 **Key Strategy**: Focus on value proposition alignment' + String.fromCharCode(10) + '📊 **Approach**: Use consultative selling techniques' + String.fromCharCode(10) + '⚡ **Quick Win**: Start with a discovery call' + String.fromCharCode(10) + String.fromCharCode(10) + 'Would you like me to create a specific script for this scenario?',
        timestamp: new Date(),
        model: 'Multi-Model AI',
        confidence: 0.92,
        actions: [
          {
            id: 'generate-script',
            type: 'script',
            title: '📝 Generate Script',
            content: 'Create a personalized script for this scenario',
            icon: <MessageSquare className='h-4 w-4' />,
            color: 'from-green-500 to-emerald-500',
            gradient: 'bg-gradient-to-r from-green-500 to-emerald-500'
          }
        ]
      };

      setMessages(prev => [...prev, aiResponse]);
      setIsLoading(false);
      setIsTyping(false);
    }, 2000);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const getModelColor = (model: string) => {
    switch (model.toLowerCase()) {
      case 'claude sonnet': return 'text-purple-400';
      case 'gpt-4': return 'text-green-400';
      case 'gemini pro': return 'text-blue-400';
      case 'llama 3.2': return 'text-orange-400';
      default: return 'text-amber-400';
    }
  };

  return (
    <div className='flex flex-col min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white'>
      {/* Mobile-Optimized Header */}
      <div className='flex-shrink-0 bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 p-3'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center space-x-3'>
            <div className='w-10 h-10 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center'>
              <Zap className='h-5 w-5 text-white' />
            </div>
            <div>
              <h1 className='font-bold text-lg text-white'>Sales Advisor</h1>
              <div className='flex items-center space-x-2 text-xs'>
                <div className={isConnected ? 'w-2 h-2 rounded-full bg-green-400' : 'w-2 h-2 rounded-full bg-red-400'} />
                <span className='text-slate-400'>
                  {isConnected ? 'Connected' : 'Offline'}
                </span>
                <span className='text-slate-500'>•</span>
                <span className='text-slate-400'>{selectedModel}</span>
              </div>
            </div>
          </div>
          
          <div className='flex items-center space-x-2'>
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className='p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors'
              aria-label='Toggle sound'
            >
              {soundEnabled ? <Volume2 className='h-4 w-4' /> : <VolumeX className='h-4 w-4' />}
            </button>
            
            <button
              onClick={() => setShowModelSelector(!showModelSelector)}
              className='p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors'
              aria-label='Model selector'
            >
              <Settings className='h-4 w-4' />
            </button>
          </div>
        </div>

        {/* Mobile Stats Bar */}
        <div className='mt-3 flex items-center justify-between text-xs text-slate-400'>
          <div className='flex items-center space-x-4'>
            <div className='flex items-center space-x-1'>
              <MessageSquare className='h-3 w-3' />
              <span>{conversationStats.totalMessages}</span>
            </div>
            <div className='flex items-center space-x-1'>
              <Clock className='h-3 w-3' />
              <span>{Math.floor(Math.random() * 5) + 2}min avg</span>
            </div>
          </div>
          
          <div className='flex items-center space-x-4'>
            <div className='flex items-center space-x-1'>
              <TrendingUp className='h-3 w-3' />
              <span>{conversationStats.actionsTaken} actions</span>
            </div>
            <div className='flex items-center space-x-1'>
              <Users className='h-3 w-3' />
              <span>{conversationStats.totalTokens} tokens</span>
            </div>
          </div>
        </div>

        {/* Model Selector Dropdown */}
        {showModelSelector && (
          <div className='mt-3 p-3 bg-slate-700 rounded-lg border border-slate-600'>
            <h3 className='text-sm font-semibold mb-2'>Select AI Model</h3>
            <div className='space-y-2'>
              {models.map((model) => (
                <button
                  key={model.id}
                  onClick={() => {
                    setSelectedModel(model.id);
                    setShowModelSelector(false);
                  }}
                  className={selectedModel === model.id 
                      ? 'w-full text-left p-2 rounded-lg text-sm transition-colors bg-amber-600 text-white' 
                      : 'w-full text-left p-2 rounded-lg text-sm transition-colors bg-slate-600 hover:bg-slate-500 text-slate-200'
                  }
                >
                  <div className='font-medium'>{model.name}</div>
                  <div className='text-xs opacity-75'>{model.description}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Messages Area - Mobile Optimized with Fixed Overflow */}
      <div className='flex-1 overflow-y-auto px-3 py-4 space-y-4 min-h-0'>
        {messages.map((message) => (
          <div
            key={message.id}
            className={message.type === 'user' ? 'flex justify-end' : 'flex justify-start'}
          >
            <div className={message.type === 'user' ? 'max-w-[85%] order-2' : 'max-w-[85%] order-1'}>
              {message.type === 'assistant' && message.model && (
                <div className='flex items-center space-x-2 mb-1'>
                  <span className={`text-xs font-medium ${getModelColor(message.model)}`}>
                    {message.model}
                  </span>
                  {message.confidence && (
                    <span className='text-xs text-slate-400'>
                      {Math.round(message.confidence * 100)}% confidence
                    </span>
                  )}
                </div>
              )}
              
              <div
                className={
                  message.type === 'user'
                    ? 'rounded-2xl px-4 py-3 bg-gradient-to-r from-amber-600 to-orange-600 text-white ml-4'
                    : 'rounded-2xl px-4 py-3 bg-slate-700 text-slate-100 mr-4'
                }
              >
                <div className='whitespace-pre-wrap text-sm leading-relaxed break-words'>
                  {message.content}
                </div>
                
                {message.actions && message.actions.length > 0 && (
                  <div className='mt-3 grid grid-cols-2 gap-2'>
                    {message.actions.map((action) => (
                      <button
                        key={action.id}
                        onClick={() => handleSendMessage(action.content)}
                        className={`p-2 rounded-lg ${action.gradient} text-white text-xs font-medium transition-all hover:scale-105 active:scale-95`}
                      >
                        <div className='flex items-center space-x-1'>
                          {action.icon}
                          <span className='truncate'>{action.title}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                
                <div className='mt-2 text-xs opacity-70'>
                  {formatTime(message.timestamp)}
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div className='flex justify-start'>
            <div className='bg-slate-700 rounded-2xl px-4 py-3 mr-4'>
              <div className='flex space-x-1'>
                <div className='w-2 h-2 bg-slate-400 rounded-full animate-bounce' />
                <div className='w-2 h-2 bg-slate-400 rounded-full animate-bounce' style={{ animationDelay: '0.1s' }} />
                <div className='w-2 h-2 bg-slate-400 rounded-full animate-bounce' style={{ animationDelay: '0.2s' }} />
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Mobile Quick Actions - Collapsible */}
      {showSuggestions && messages.length === 1 && (
        <div className='flex-shrink-0 bg-slate-800/30 border-t border-slate-700 p-3'>
          <button
            onClick={() => setShowMobileActions(!showMobileActions)}
            className='w-full flex items-center justify-between mb-2 text-sm font-medium text-slate-300 hover:text-white transition-colors'
          >
            <span>Quick Actions</span>
            {showMobileActions ? <ChevronUp className='h-4 w-4' /> : <ChevronDown className='h-4 w-4' />}
          </button>
          
          {showMobileActions && (
            <div className='grid grid-cols-3 gap-2'>
              {quickActions.map((item, index) => (
                <button
                  key={index}
                  onClick={() => handleSendMessage(item.action)}
                  className='p-3 bg-slate-700 hover:bg-slate-600 rounded-xl text-xs text-slate-200 transition-all active:scale-95 flex flex-col items-center justify-center space-y-1'
                >
                  <span className='text-lg'>{item.emoji}</span>
                  <span className='text-center leading-tight'>{item.text}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Mobile-Optimized Input Area */}
      <div className='flex-shrink-0 bg-slate-800/50 backdrop-blur-sm border-t border-slate-700 p-3'>
        <div className='flex items-end space-x-3'>
          {/* Voice Input Button - Enhanced Mobile */}
          <button
            onClick={toggleRecording}
            className={`p-3 rounded-full transition-all duration-200 flex-shrink-0 ${
              isRecording 
                ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse shadow-lg' 
                : 'bg-slate-700 hover:bg-slate-600 text-slate-300 hover:scale-105 active:scale-95'
            }`}
            aria-label={isRecording ? 'Stop voice recording' : 'Start voice recording'}
          >
            {isRecording ? <MicOff className='h-5 w-5' /> : <Mic className='h-5 w-5' />}
          </button>
          
          <div className='flex-1 relative'>
            {/* Enhanced Mobile Textarea */}
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder='Ask anything about sales, scripts, strategies...'
              className='w-full min-h-[56px] max-h-32 p-3 pr-12 rounded-xl bg-slate-700 border border-slate-600 text-slate-100 placeholder-slate-400 text-base focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 resize-y transition-all'
              rows={1}
              disabled={isLoading}
              style={{ 
                WebkitAppearance: 'none',
                borderRadius: '12px'
              }}
            />
            
            {/* Character Counter - Mobile Optimized */}
            {inputValue.length > 0 && (
              <div className='absolute bottom-2 right-3 text-xs text-slate-500'>
                {inputValue.length}
              </div>
            )}
          </div>
          
          {/* Enhanced Send Button - Mobile */}
          <button
            onClick={() => handleSendMessage(inputValue)}
            disabled={!inputValue.trim() || isLoading}
            className={`p-3 rounded-full flex items-center justify-center transition-all duration-200 flex-shrink-0 ${
              inputValue.trim() 
                ? 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-lg hover:scale-105 active:scale-95' 
                : 'bg-slate-700 text-slate-500'
            } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            aria-label='Send message'
          >
            {isLoading ? (
              <Loader2 className='h-5 w-5 animate-spin' />
            ) : (
              <Send className='h-5 w-5' />
            )}
          </button>
        </div>
        
        {/* Mobile Helper Text */}
        <div className='flex items-center justify-between mt-2 text-xs text-slate-400'>
          <div className='flex items-center space-x-3'>
            <span>⏎ Send</span>
            <span>•</span>
            <span>⇧⏎ New line</span>
            <span>•</span>
            <span>🎤 Voice</span>
          </div>
          <div className='flex items-center space-x-3'>
            <div className='flex items-center space-x-1'>
              <TrendingUp className='h-3 w-3' />
              <span>{conversationStats.totalTokens} tokens</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SalesAdvisorChat;
