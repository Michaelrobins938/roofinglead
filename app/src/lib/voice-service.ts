// Voice Service for Enhanced AI Advisor
// Handles real-time speech-to-text and text-to-speech functionality

export interface VoiceSettings {
  language: string;
  accent: string;
  speed: number;
  pitch: number;
  volume: number;
  voiceId?: string;
}

export interface TranscriptionResult {
  text: string;
  confidence: number;
  duration: number;
  language: string;
  alternatives?: Array<{
    text: string;
    confidence: number;
  }>;
}

export interface VoiceSynthesisResult {
  audioUrl: string;
  duration: number;
  success: boolean;
  error?: string;
}

class VoiceService {
  private mediaRecorder: MediaRecorder | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private recognition: any = null; // SpeechRecognition
  private synthesis: SpeechSynthesis | null = null;
  private isListening: boolean = false;
  private isSpeaking: boolean = false;
  private onTranscriptionCallback?: (result: TranscriptionResult) => void;
  private onSpeakingCallback?: (isSpeaking: boolean) => void;
  private onVoiceVisualizationCallback?: (frequencies: number[]) => void;

  constructor() {
    this.initializeAudioContext();
    this.initializeSpeechRecognition();
    this.initializeSpeechSynthesis();
  }

  private initializeAudioContext() {
    if (typeof window !== 'undefined') {
      try {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 64;
        this.analyser.smoothingTimeConstant = 0.8;
      } catch (error) {
        console.error('Error initializing audio context:', error);
      }
    }
  }

  private initializeSpeechRecognition() {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.maxAlternatives = 3;

        this.recognition.onresult = (event: any) => {
          let finalTranscript = '';
          let interimTranscript = '';
          let maxConfidence = 0;

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            const transcript = result[0].transcript;
            const confidence = result[0].confidence;

            if (result.isFinal) {
              finalTranscript += transcript;
              maxConfidence = Math.max(maxConfidence, confidence || 0.8);
            } else {
              interimTranscript += transcript;
            }
          }

          if (finalTranscript) {
            const transcriptionResult: TranscriptionResult = {
              text: finalTranscript.trim(),
              confidence: maxConfidence,
              duration: 0, // Would need to track this
              language: this.recognition?.lang || 'en-US',
              alternatives: event.results[event.results.length - 1] ? 
                Array.from(event.results[event.results.length - 1] as any[])
                  .slice(1)
                  .map((alt: any) => ({
                    text: alt.transcript,
                    confidence: alt.confidence || 0.5
                  })) : []
            };

            this.onTranscriptionCallback?.(transcriptionResult);
          }
        };

        this.recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          if (event.error === 'no-speech') {
            // Continue listening
            return;
          }
          this.stopListening();
        };

        this.recognition.onend = () => {
          if (this.isListening) {
            // Restart if we're supposed to be listening
            setTimeout(() => {
              if (this.isListening) {
                this.recognition?.start();
              }
            }, 100);
          }
        };
      }
    }
  }

  private initializeSpeechSynthesis() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synthesis = window.speechSynthesis;
      
      this.synthesis.onvoiceschanged = () => {
        // Voices are loaded
      };
    }
  }

  // Start voice recording and transcription
  async startListening(settings: VoiceSettings): Promise<boolean> {
    if (this.isListening) return true;

    try {
      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 44100
        } 
      });

      // Set up audio analysis for visualization
      if (this.audioContext && this.analyser) {
        const source = this.audioContext.createMediaStreamSource(stream);
        source.connect(this.analyser);
        
        // Start visualization updates
        this.startVoiceVisualization();
      }

      // Configure speech recognition
      if (this.recognition) {
        this.recognition.lang = settings.language;
        this.recognition.start();
        this.isListening = true;
        return true;
      } else {
        // Fallback to manual recording if speech recognition not available
        return this.startManualRecording(stream);
      }
    } catch (error) {
      console.error('Error starting voice recording:', error);
      return false;
    }
  }

  // Stop voice recording
  stopListening() {
    this.isListening = false;
    
    if (this.recognition) {
      this.recognition.stop();
    }
    
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.stop();
    }
    
    // Stop visualization
    this.onVoiceVisualizationCallback?.(new Array(20).fill(0));
  }

  // Manual recording fallback (sends to transcription service)
  private async startManualRecording(stream: MediaStream): Promise<boolean> {
    this.mediaRecorder = new MediaRecorder(stream, {
      mimeType: 'audio/webm;codecs=opus'
    });

    const audioChunks: Blob[] = [];

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunks.push(event.data);
      }
    };

    this.mediaRecorder.onstop = async () => {
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      
      try {
        // Send to transcription service
        const transcription = await this.transcribeAudio(audioBlob);
        this.onTranscriptionCallback?.(transcription);
      } catch (error) {
        console.error('Transcription error:', error);
      }

      // Clean up stream
      stream.getTracks().forEach(track => track.stop());
    };

    this.mediaRecorder.start(1000); // Collect data every second
    this.isListening = true;
    
    return true;
  }

  // Transcribe audio using external service (placeholder)
  private async transcribeAudio(audioBlob: Blob): Promise<TranscriptionResult> {
    // In a real implementation, this would send to a service like:
    // - OpenAI Whisper API
    // - Google Speech-to-Text
    // - Azure Speech Services
    
    // For now, return a simulated result
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          text: "Research this company and create a sales strategy",
          confidence: 0.92,
          duration: 3.5,
          language: 'en-US'
        });
      }, 1500);
    });
  }

  // Text-to-speech synthesis
  async speak(text: string, settings: VoiceSettings): Promise<VoiceSynthesisResult> {
    if (!this.synthesis) {
      return {
        audioUrl: '',
        duration: 0,
        success: false,
        error: 'Speech synthesis not supported'
      };
    }

    // Cancel any ongoing speech
    this.synthesis.cancel();

    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Configure utterance
      utterance.lang = settings.language;
      utterance.rate = settings.speed;
      utterance.pitch = settings.pitch;
      utterance.volume = settings.volume;

      // Select voice
      if (settings.voiceId) {
        const voices = this.synthesis.getVoices();
        const voice = voices.find(v => v.voiceURI === settings.voiceId);
        if (voice) {
          utterance.voice = voice;
        }
      }

      utterance.onstart = () => {
        this.isSpeaking = true;
        this.onSpeakingCallback?.(true);
      };

      utterance.onend = () => {
        this.isSpeaking = false;
        this.onSpeakingCallback?.(false);
        
        resolve({
          audioUrl: '', // Browser handles playback directly
          duration: 0, // Would need to track this
          success: true
        });
      };

      utterance.onerror = (event) => {
        this.isSpeaking = false;
        this.onSpeakingCallback?.(false);
        
        resolve({
          audioUrl: '',
          duration: 0,
          success: false,
          error: event.error
        });
      };

      this.synthesis.speak(utterance);
    });
  }

  // Stop speech synthesis
  stopSpeaking() {
    if (this.synthesis) {
      this.synthesis.cancel();
      this.isSpeaking = false;
      this.onSpeakingCallback?.(false);
    }
  }

  // Voice visualization
  private startVoiceVisualization() {
    if (!this.analyser) return;

    const updateVisualization = () => {
      if (!this.isListening || !this.analyser) return;

      const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.getByteFrequencyData(dataArray);

      // Normalize and smooth the data
      const normalized = Array.from(dataArray).map(value => value / 255);
      
      // Apply smoothing
      const smoothed = normalized.map((value, index) => {
        const prevValue = this.onVoiceVisualizationCallback ? 0 : value; // Would need to track previous values
        return value * 0.7 + prevValue * 0.3;
      });

      this.onVoiceVisualizationCallback?.(smoothed);

      if (this.isListening) {
        requestAnimationFrame(updateVisualization);
      }
    };

    updateVisualization();
  }

  // Get available voices
  getAvailableVoices(): SpeechSynthesisVoice[] {
    if (!this.synthesis) return [];
    return this.synthesis.getVoices();
  }

  // Get supported languages
  getSupportedLanguages(): Array<{ code: string; name: string }> {
    return [
      { code: 'en-US', name: 'English (US)' },
      { code: 'en-GB', name: 'English (UK)' },
      { code: 'es-ES', name: 'Spanish' },
      { code: 'es-US', name: 'Spanish (US)' },
      { code: 'fr-FR', name: 'French' },
      { code: 'de-DE', name: 'German' },
      { code: 'it-IT', name: 'Italian' },
      { code: 'pt-BR', name: 'Portuguese (Brazil)' },
      { code: 'ja-JP', name: 'Japanese' },
      { code: 'ko-KR', name: 'Korean' },
      { code: 'zh-CN', name: 'Chinese (Mandarin)' }
    ];
  }

  // Event callbacks
  onTranscription(callback: (result: TranscriptionResult) => void) {
    this.onTranscriptionCallback = callback;
  }

  onSpeaking(callback: (isSpeaking: boolean) => void) {
    this.onSpeakingCallback = callback;
  }

  onVoiceVisualization(callback: (frequencies: number[]) => void) {
    this.onVoiceVisualizationCallback = callback;
  }

  // Status getters
  get isCurrentlyListening() {
    return this.isListening;
  }

  get isCurrentlySpeaking() {
    return this.isSpeaking;
  }

  // Check browser support
  static isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    
    const hasSpeechRecognition = !!(window.SpeechRecognition || (window as any).webkitSpeechRecognition);
    const hasSpeechSynthesis = 'speechSynthesis' in window;
    const hasMediaDevices = 'mediaDevices' in window && 'getUserMedia' in window.mediaDevices;
    
    return hasSpeechRecognition || hasSpeechSynthesis || hasMediaDevices;
  }

  // Get capabilities
  static getCapabilities() {
    return {
      speechToText: !!(window.SpeechRecognition || (window as any).webkitSpeechRecognition),
      textToSpeech: 'speechSynthesis' in window,
      voiceRecording: 'mediaDevices' in window && 'getUserMedia' in window.mediaDevices,
      voiceVisualization: 'AudioContext' in window || 'webkitAudioContext' in window
    };
  }

  // Cleanup
  cleanup() {
    this.stopListening();
    this.stopSpeaking();
    
    if (this.audioContext) {
      this.audioContext.close();
    }
  }
}

// Singleton instance
export const voiceService = new VoiceService();

// Utility functions
export const formatTranscriptionResult = (result: TranscriptionResult): string => {
  return result.text;
};

export const getConfidenceColor = (confidence: number): string => {
  if (confidence >= 0.9) return 'text-green-400';
  if (confidence >= 0.7) return 'text-yellow-400';
  return 'text-red-400';
};

export const getVoiceSettingsFromStorage = (): VoiceSettings => {
  if (typeof window === 'undefined') {
    return {
      language: 'en-US',
      accent: 'neutral',
      speed: 1.0,
      pitch: 1.0,
      volume: 0.8
    };
  }

  const stored = localStorage.getItem('voice-settings');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (error) {
      console.error('Error parsing voice settings:', error);
    }
  }

  return {
    language: 'en-US',
    accent: 'neutral',
    speed: 1.0,
    pitch: 1.0,
    volume: 0.8
  };
};

export const saveVoiceSettingsToStorage = (settings: VoiceSettings) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('voice-settings', JSON.stringify(settings));
  }
};

export default VoiceService;
