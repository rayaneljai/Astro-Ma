/**
 * Voice Synthesis (Text-to-Speech) Engine for Astro-Ma
 * Powered by browser Web Speech API (window.speechSynthesis).
 * Enables hands-free audio reading of planetary fact sheets and astronaut logbook entries,
 * especially useful during nighttime field observation sessions.
 */

export interface SpeechOptions {
  id: string;
  text: string;
  lang?: 'fr' | 'en';
  rate?: number; // 0.8 to 1.5 (default: 1.0)
  pitch?: number; // 0.8 to 1.2 (default: 1.0)
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: unknown) => void;
}

export interface VoiceSynthesizerState {
  currentId: string | null;
  isPlaying: boolean;
  isPaused: boolean;
  currentChunk: number;
  totalChunks: number;
  speechRate: number;
}

type StateListener = (state: VoiceSynthesizerState) => void;

class VoiceSynthesizer {
  private currentId: string | null = null;
  private isPlaying: boolean = false;
  private isPaused: boolean = false;
  private chunks: string[] = [];
  private currentChunkIndex: number = 0;
  private currentOptions: SpeechOptions | null = null;
  private preferredRate: number = 1.0;
  private listeners: Set<StateListener> = new Set();
  private isSpeechSupported: boolean = false;
  private voices: SpeechSynthesisVoice[] = [];
  private keepAliveTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) {
      this.isSpeechSupported = true;
      this.loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = () => this.loadVoices();
      }
    }
  }

  public isSupported(): boolean {
    return this.isSpeechSupported;
  }

  private loadVoices() {
    if (!this.isSpeechSupported) return;
    try {
      this.voices = window.speechSynthesis.getVoices();
    } catch {
      this.voices = [];
    }
  }

  public getVoices(): SpeechSynthesisVoice[] {
    if (this.voices.length === 0 && this.isSpeechSupported) {
      this.loadVoices();
    }
    return this.voices;
  }

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const state = this.getState();
    this.listeners.forEach((listener) => {
      try {
        listener(state);
      } catch (e) {
        console.error('Error in voiceSynthesizer listener', e);
      }
    });
  }

  public getState(): VoiceSynthesizerState {
    return {
      currentId: this.currentId,
      isPlaying: this.isPlaying,
      isPaused: this.isPaused,
      currentChunk: this.currentChunkIndex,
      totalChunks: this.chunks.length,
      speechRate: this.preferredRate,
    };
  }

  public setRate(rate: number) {
    this.preferredRate = Math.max(0.7, Math.min(1.5, rate));
    this.notify();
  }

  public getRate(): number {
    return this.preferredRate;
  }

  /**
   * Splits text into natural sentence or clause chunks to prevent
   * Chromium's 15-second speech synthesis timeout bug and provide natural cadence.
   */
  private splitTextIntoChunks(text: string): string[] {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (!clean) return [];

    // Split on sentence boundaries (. ! ? : \n) while preserving punctuation
    const rawChunks = clean.match(/[^.!?:\n]+[.!?:\n]+/g) || [clean];
    const result: string[] = [];

    for (const raw of rawChunks) {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      // If a sentence is unusually long (> 180 chars), split by comma or semi-colon
      if (trimmed.length > 180) {
        const subParts = trimmed.match(/[^,;]+[,;]?/g) || [trimmed];
        for (const sub of subParts) {
          const s = sub.trim();
          if (s) result.push(s);
        }
      } else {
        result.push(trimmed);
      }
    }

    return result.length > 0 ? result : [clean];
  }

  /**
   * Find the most suitable voice for the requested language.
   */
  private findBestVoice(lang: 'fr' | 'en'): SpeechSynthesisVoice | null {
    const voices = this.getVoices();
    if (!voices || voices.length === 0) return null;

    const langPrefix = lang === 'fr' ? 'fr' : 'en';

    // Priority 1: High quality local/natural voices
    const naturalVoice = voices.find((v) => 
      v.lang.toLowerCase().startsWith(langPrefix) && 
      (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Thomas') || v.name.includes('Amelie') || v.name.includes('Siri'))
    );
    if (naturalVoice) return naturalVoice;

    // Priority 2: Any matching language
    const langVoice = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (langVoice) return langVoice;

    // Fallback: default voice
    return voices.find((v) => v.default) || voices[0] || null;
  }

  /**
   * Keep-alive hack for Chromium speech synthesis bug
   */
  private startKeepAlive() {
    this.stopKeepAlive();
    this.keepAliveTimer = setInterval(() => {
      if (this.isPlaying && !this.isPaused && window.speechSynthesis) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      }
    }, 9000);
  }

  private stopKeepAlive() {
    if (this.keepAliveTimer) {
      clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }
  }

  /**
   * Speak an audio text sequence
   */
  public speak(options: SpeechOptions) {
    if (!this.isSpeechSupported) {
      if (options.onError) {
        options.onError(new Error('SpeechSynthesis not supported'));
      }
      return;
    }

    // If currently speaking the exact same ID, stop it (toggle behavior)
    if (this.isPlaying && this.currentId === options.id) {
      this.stop();
      return;
    }

    // Cancel any previous speech
    this.stopImmediate();

    this.currentId = options.id;
    this.currentOptions = options;
    this.chunks = this.splitTextIntoChunks(options.text);
    this.currentChunkIndex = 0;
    this.isPlaying = true;
    this.isPaused = false;

    this.notify();
    this.startKeepAlive();

    if (options.onStart) {
      options.onStart();
    }

    this.speakCurrentChunk();
  }

  private speakCurrentChunk() {
    if (!this.isPlaying || this.isPaused || !this.currentOptions) return;

    if (this.currentChunkIndex >= this.chunks.length) {
      // Completed all chunks!
      this.finishPlayback();
      return;
    }

    const chunkText = this.chunks[this.currentChunkIndex];
    const lang = this.currentOptions.lang || 'fr';
    const utterance = new SpeechSynthesisUtterance(chunkText);

    utterance.lang = lang === 'fr' ? 'fr-FR' : 'en-US';
    utterance.rate = this.currentOptions.rate ?? this.preferredRate;
    utterance.pitch = this.currentOptions.pitch ?? 1.0;

    const voice = this.findBestVoice(lang);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onend = () => {
      if (!this.isPlaying) return;
      this.currentChunkIndex += 1;
      this.notify();
      // Speak next chunk
      setTimeout(() => {
        this.speakCurrentChunk();
      }, 50);
    };

    utterance.onerror = (event) => {
      // If cancelled intentionally via stop(), don't treat as critical failure
      if (event.error === 'canceled' || event.error === 'interrupted') {
        return;
      }
      console.warn('SpeechSynthesis error:', event);
      if (this.currentOptions?.onError) {
        this.currentOptions.onError(event);
      }
      this.finishPlayback();
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('Error calling speechSynthesis.speak:', err);
      this.finishPlayback();
    }
  }

  private finishPlayback() {
    const endCb = this.currentOptions?.onEnd;
    this.stopImmediate();
    if (endCb) {
      try {
        endCb();
      } catch (e) {
        console.error('Error in onEnd callback:', e);
      }
    }
  }

  public pause() {
    if (!this.isSpeechSupported || !this.isPlaying || this.isPaused) return;
    try {
      window.speechSynthesis.pause();
      this.isPaused = true;
      this.notify();
    } catch (err) {
      console.error('Error pausing speechSynthesis:', err);
    }
  }

  public resume() {
    if (!this.isSpeechSupported || !this.isPlaying || !this.isPaused) return;
    try {
      window.speechSynthesis.resume();
      this.isPaused = false;
      this.notify();
    } catch (err) {
      console.error('Error resuming speechSynthesis:', err);
    }
  }

  public togglePauseResume() {
    if (this.isPaused) {
      this.resume();
    } else if (this.isPlaying) {
      this.pause();
    }
  }

  private stopImmediate() {
    this.stopKeepAlive();
    if (this.isSpeechSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    this.isPlaying = false;
    this.isPaused = false;
    this.currentId = null;
    this.currentChunkIndex = 0;
    this.chunks = [];
    this.currentOptions = null;
    this.notify();
  }

  public stop() {
    this.stopImmediate();
  }

  public isSpeaking(id?: string): boolean {
    if (!id) return this.isPlaying;
    return this.isPlaying && this.currentId === id;
  }

  public isPausedId(id?: string): boolean {
    if (!id) return this.isPaused;
    return this.isPaused && this.currentId === id;
  }
}

export const voiceSynthesizer = new VoiceSynthesizer();
