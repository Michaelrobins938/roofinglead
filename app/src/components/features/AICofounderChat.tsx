'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import * as speechSdk from 'microsoft-cognitiveservices-speech-sdk';
import { X, Mic, Loader2 } from 'lucide-react';

type Message = {
  id: string;
  type: 'user' | 'ai' | 'system';
  content: string;
  timestamp: Date;
};

const getAzureSpeechService = () => {
  return {
    startListening: (callback: (transcript: string) => void) => {
      const speechConfig = speechSdk.SpeechConfig.fromSubscription(
        process.env.NEXT_PUBLIC_AZURE_SPEECH_KEY || '',
        process.env.NEXT_PUBLIC_AZURE_SPEECH_REGION || ''
      );
      const recognizer = new speechSdk.SpeechRecognizer(speechConfig);
      recognizer.recognized = (s, e) => {
        if (e.result.reason === speechSdk.ResultReason.RecognizedSpeech) {
          callback(e.result.text);
        }
      };
      recognizer.startContinuousRecognitionAsync();
      return recognizer;
    },
    stopListening: (recognizer?: speechSdk.SpeechRecognizer) => {
      recognizer?.stopContinuousRecognitionAsync();
    }
  };
};

type AICofounderChatProps = {
  models?: Array<{
    id: string;
    name: string;
  }>;
};

export function AICofounderChat({
  models = [] 
}: AICofounderChatProps) {
  // State
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [selectedModelId, setSelectedModelId] = useState<string>(models[0]?.id || '');
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  // Refs
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const recognizerRef = useRef<speechSdk.SpeechRecognizer | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize services
  useEffect(() => {
    setVoiceSupported(!!process.env.NEXT_PUBLIC_AZURE_SPEECH_KEY);
  }, []);

  // Cleanup voice recognition
  useEffect(() => {
    return () => {
      if (recognizerRef.current) {
        recognizerRef.current.stopContinuousRecognitionAsync();
      }
    };
  }, []);

  const toggleVoice = async () => {
    if (!voiceSupported) return;
    
    try {
      if (!isVoiceActive) {
        recognizerRef.current = getAzureSpeechService().startListening(
          (transcript) => setInputValue(prev => prev ? `${prev} ${transcript}` : transcript)
        );
      } else if (recognizerRef.current) {
        await getAzureSpeechService().stopListening(recognizerRef.current);
      }
      setIsVoiceActive(!isVoiceActive);
    } catch (error) {
      setError(logError(error, 'VoiceControl'));
      setIsVoiceActive(false);
    }
  };

  const logError = (error: unknown, context: string) => {
    console.error(`[${context}]`, error);
    return error instanceof Error ? error.message : 'An unknown error occurred';
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const userMessage = {
        id: `msg-${Date.now()}`,
        type: 'user' as const,
        content: inputValue,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, userMessage]);
      setInputValue('');
      
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: inputValue,
          modelId: selectedModelId 
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const { content } = await response.json();
      
      setMessages(prev => [...prev, {
        id: `ai-${Date.now()}`,
        type: 'ai',
        content,
        timestamp: new Date()
      }]);
    } catch (error) {
      setError(logError(error, 'AICofounderChat'));
    } finally {
      setIsLoading(false);
    }
  };

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Auto-scroll on new messages
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Initialize default model
  useEffect(() => {
    if (models?.length > 0 && !selectedModelId) {
      setSelectedModelId(models[0].id);
    }
  }, [models, selectedModelId]);

  if (error) {
    return (
      <div className="fixed bottom-4 right-4 bg-red-500 text-white p-4 rounded-lg">
        <p>{error}</p>
        <button 
          onClick={() => setError(null)}
          className="mt-2 underline"
        >
          Dismiss
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat toggle button */}
      <button 
        onClick={() => setIsChatOpen(!isChatOpen)}
        className="w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center"
      >
        {isChatOpen ? <X className="h-6 w-6" /> : <div className="h-6 w-6" />}
      </button>

      {/* Chat container */}
      {isChatOpen && (
        <div className="absolute bottom-16 right-0 w-96 bg-background rounded-lg shadow-xl border flex flex-col" style={{ height: '500px' }}>
        <div className="p-4 border-b flex justify-between items-center">
          <h3 className="font-semibold">AI Cofounder</h3>
          <div className="flex gap-2">
            {voiceSupported && (
              <button 
                onClick={toggleVoice}
                className={`p-2 rounded-full ${isVoiceActive ? 'bg-green-500 text-white' : 'bg-muted'}`}
                aria-label={isVoiceActive ? 'Stop voice' : 'Start voice'}
              >
                <Mic className="h-4 w-4" />
              </button>
            )}
            <button onClick={() => setIsChatOpen(false)}>
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div 
              key={message.id} 
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-xs p-3 rounded-lg ${message.type === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                {message.content}
              </div>
            </div>
          ))}
        </div>

        {/* Input area */}
        <div className="p-4 border-t">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="flex-1 border rounded-lg px-3 py-2"
              placeholder="Type your message..."
              disabled={isLoading}
            />
            <button 
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading}
              className="bg-primary text-primary-foreground px-4 py-2 rounded-lg disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send'}
            </button>
          </div>
        </div>

        {/* Error display */}
        {error && (
          <div className="bg-red-500 text-white p-2 text-sm text-center">
            {error}
          </div>
        )}
      </div>
    )}
  </div>
  );
};