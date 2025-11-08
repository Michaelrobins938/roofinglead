// Azure Speech Service Integration
// Provides real speech-to-text and text-to-speech capabilities

export interface SpeechConfig {
  apiKey: string;
  region: string;
  language?: string;
  voice?: string;
}

export interface SpeechRecognitionResult {
  text: string;
  confidence: number;
  duration: number;
}

export interface SpeechSynthesisOptions {
  text: string;
  voice?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
}

class AzureSpeechService {
  private apiKey: string;
  private region: string;
  private recognition: any = null;
  private synthesis: any = null;

  constructor(config: SpeechConfig) {
    this.apiKey = config.apiKey;
    this.region = config.region;
  }

  /**
   * Initialize speech recognition using Web Speech API as fallback
   * In production, this would use Azure Speech SDK
   */
  async startRecognition(
    onResult: (result: SpeechRecognitionResult) => void,
    onError: (error: string) => void
  ): Promise<void> {
    try {
      // Check if browser supports Web Speech API
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (!SpeechRecognition) {
        // Provide helpful error message with browser info
        const browserInfo = this.getBrowserInfo();
        throw new Error(`Speech recognition not supported in ${browserInfo}. Please use Chrome, Edge, or Safari for voice features.`);
      }

      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event: any) => {
        const last = event.results.length - 1;
        const text = event.results[last][0].transcript;
        const confidence = event.results[last][0].confidence;
        const isFinal = event.results[last].isFinal;

        if (isFinal) {
          onResult({
            text,
            confidence: confidence || 0.9,
            duration: 0
          });
        }
      };

      this.recognition.onerror = (event: any) => {
        onError(event.error);
      };

      this.recognition.start();
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Unknown error');
    }
  }

  /**
   * Stop speech recognition
   */
  stopRecognition(): void {
    if (this.recognition) {
      this.recognition.stop();
      this.recognition = null;
    }
  }

  /**
   * Synthesize speech from text using Web Speech API
   * In production, this would use Azure Speech SDK for better quality
   */
  async synthesizeSpeech(options: SpeechSynthesisOptions): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        if (!window.speechSynthesis) {
          throw new Error('Speech synthesis not supported in this browser');
        }

        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(options.text);
        
        // Configure voice settings
        utterance.rate = options.rate || 1.0;
        utterance.pitch = options.pitch || 1.0;
        utterance.volume = options.volume || 1.0;

        // Try to find the requested voice
        const voices = window.speechSynthesis.getVoices();
        if (options.voice && voices.length > 0) {
          const voice = voices.find(v => v.name.includes(options.voice!));
          if (voice) {
            utterance.voice = voice;
          }
        }

        utterance.onend = () => resolve();
        utterance.onerror = (event) => reject(event.error);

        window.speechSynthesis.speak(utterance);
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Stop speech synthesis
   */
  stopSynthesis(): void {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  /**
   * Get available voices
   */
  async getAvailableVoices(): Promise<SpeechSynthesisVoice[]> {
    return new Promise((resolve) => {
      if (!window.speechSynthesis) {
        resolve([]);
        return;
      }

      let voices = window.speechSynthesis.getVoices();
      
      if (voices.length > 0) {
        resolve(voices);
      } else {
        // Voices might not be loaded yet
        window.speechSynthesis.onvoiceschanged = () => {
          voices = window.speechSynthesis.getVoices();
          resolve(voices);
        };
      }
    });
  }

  /**
   * Check if speech services are available
   */
  isAvailable(): boolean {
    const hasRecognition = !!(window as any).SpeechRecognition || !!(window as any).webkitSpeechRecognition;
    const hasSynthesis = !!window.speechSynthesis;
    return hasRecognition && hasSynthesis;
  }

  /**
   * Get browser information for error messages
   */
  private getBrowserInfo(): string {
    const userAgent = navigator.userAgent;
    
    if (userAgent.includes('Firefox')) {
      return 'Firefox (not supported)';
    } else if (userAgent.includes('Edg')) {
      return 'Edge';
    } else if (userAgent.includes('Chrome')) {
      return 'Chrome';
    } else if (userAgent.includes('Safari')) {
      return 'Safari';
    } else {
      return 'your browser';
    }
  }
}

// Create singleton instance
let speechServiceInstance: AzureSpeechService | null = null;

export function getAzureSpeechService(): AzureSpeechService {
  if (!speechServiceInstance) {
    const apiKey = process.env.NEXT_PUBLIC_AZURE_SPEECH_API_KEY || '';
    const region = process.env.NEXT_PUBLIC_AZURE_SPEECH_REGION || 'eastus';
    
    speechServiceInstance = new AzureSpeechService({
      apiKey,
      region,
      language: 'en-US'
    });
  }
  
  return speechServiceInstance;
}

export default AzureSpeechService;
