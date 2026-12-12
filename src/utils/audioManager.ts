/**
 * Astro-Ma Background Music & Procedural Audio Manager
 * Zero external audio assets (0% 404 risk).
 *
 * Manages Web Audio initialization/unlock on user gesture and performs smooth
 * crossfade transitions between:
 *  - 'menu': Relaxing minimal synth (warm pad + gentle delayed pentatonic plucks)
 *  - 'space': Deeper atmospheric space-ambient (sub-bass cosmic drone + evolving shimmer pads)
 */

export type BackgroundTrackMode = 'menu' | 'space' | 'none';
export type LegacyMusicMode = BackgroundTrackMode | 'sim' | 'surface';

interface TrackInstance {
  mode: Exclude<BackgroundTrackMode, 'none'>;
  busGain: GainNode;
  oscillators: OscillatorNode[];
  timers: number[];
  nodesToDisconnect: AudioNode[];
  cleanupTimeoutId: number | null;
  disposed: boolean;
}

class AudioManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private masterGain: GainNode | null = null;
  private musicMasterGain: GainNode | null = null;
  private sfxMasterGain: GainNode | null = null;

  private desiredTrack: BackgroundTrackMode = 'none';
  private activeInstance: TrackInstance | null = null;
  private unlockListenersBound: boolean = false;

  private normalizeTrack(mode: LegacyMusicMode): BackgroundTrackMode {
    if (mode === 'sim' || mode === 'surface' || mode === 'space') return 'space';
    if (mode === 'menu') return 'menu';
    return 'none';
  }

  private getAudioContextConstructor(): typeof AudioContext | null {
    if (typeof window === 'undefined') return null;
    return (
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ||
      null
    );
  }

  private ensureContext(): AudioContext | null {
    const AudioCtx = this.getAudioContextConstructor();
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.5, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.musicMasterGain = this.ctx.createGain();
      this.musicMasterGain.gain.setValueAtTime(0.9, this.ctx.currentTime);
      this.musicMasterGain.connect(this.masterGain);

      this.sfxMasterGain = this.ctx.createGain();
      this.sfxMasterGain.gain.setValueAtTime(0.95, this.ctx.currentTime);
      this.sfxMasterGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx
        .resume()
        .then(() => {
          if (this.ctx?.state === 'running') {
            this.syncActiveTrack(1.8);
          }
        })
        .catch(() => {
          // Will unlock on the next user interaction
        });
    }

    return this.ctx;
  }

  private bindUnlockListeners(): void {
    if (this.unlockListenersBound || typeof window === 'undefined') return;
    this.unlockListenersBound = true;

    const unlockEvents: Array<keyof WindowEventMap> = [
      'pointerdown',
      'touchstart',
      'keydown',
      'click',
    ];

    const handleFirstInteraction = () => {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const onRunning = () => {
        if (this.desiredTrack !== 'none') {
          this.syncActiveTrack(1.8);
        }
        if (ctx.state === 'running') {
          unlockEvents.forEach((evt) =>
            window.removeEventListener(evt, handleFirstInteraction, true)
          );
          this.unlockListenersBound = false;
        }
      };

      if (ctx.state === 'running') {
        onRunning();
      } else {
        void ctx.resume().then(onRunning).catch(() => {});
      }
    };

    unlockEvents.forEach((evt) =>
      window.addEventListener(evt, handleFirstInteraction, { capture: true, passive: true })
    );
  }

  /**
   * Initializes the background music engine and queues the initial track
   * so it starts immediately (or automatically upon first user gesture if autoplay is locked).
   */
  public initializeBackgroundMusic(initialTrack: LegacyMusicMode = 'menu'): void {
    this.desiredTrack = this.normalizeTrack(initialTrack);
    this.bindUnlockListeners();
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'running') {
      this.syncActiveTrack(2.0);
    }
  }

  /**
   * Smoothly transitions background music to the target track with overlap crossfading:
   * - 'menu'  -> Relaxing minimal synth track
   * - 'space' -> Deeper atmospheric space-ambient track for 3D scenes
   * - 'none'  -> Fades out active background music
   */
  public transitionBackgroundMusic(
    targetTrack: LegacyMusicMode,
    fadeDurationSec: number = 2.0
  ): void {
    const nextTrack = this.normalizeTrack(targetTrack);
    this.desiredTrack = nextTrack;
    this.bindUnlockListeners();

    const ctx = this.ensureContext();
    if (!ctx || !this.musicMasterGain) return;

    if (ctx.state === 'running') {
      this.syncActiveTrack(fadeDurationSec);
    } else {
      void ctx
        .resume()
        .then(() => {
          if (this.ctx?.state === 'running') {
            this.syncActiveTrack(fadeDurationSec);
          }
        })
        .catch(() => {});
    }
  }

  /**
   * Returns the currently desired / active background track mode.
   */
  public getCurrentTrack(): BackgroundTrackMode {
    return this.activeInstance && !this.activeInstance.disposed
      ? this.activeInstance.mode
      : this.desiredTrack;
  }

  private syncActiveTrack(fadeDurationSec: number): void {
    if (!this.ctx || !this.musicMasterGain || this.ctx.state !== 'running') return;

    if (this.desiredTrack === 'none') {
      if (this.activeInstance) {
        this.fadeOutAndDisposeTrack(this.activeInstance, fadeDurationSec);
        this.activeInstance = null;
      }
      return;
    }

    if (
      this.activeInstance &&
      !this.activeInstance.disposed &&
      this.activeInstance.mode === this.desiredTrack
    ) {
      return;
    }

    const previous = this.activeInstance;
    if (previous) {
      this.fadeOutAndDisposeTrack(previous, fadeDurationSec);
      this.activeInstance = null;
    }

    if (this.desiredTrack === 'menu') {
      this.activeInstance = this.startMenuMinimalSynthTrack(fadeDurationSec);
    } else if (this.desiredTrack === 'space') {
      this.activeInstance = this.startSpaceAmbientTrack(fadeDurationSec);
    }
  }

  private fadeOutAndDisposeTrack(instance: TrackInstance, fadeSeconds: number): void {
    if (instance.disposed) return;
    instance.disposed = true;

    for (const timerId of instance.timers) {
      window.clearInterval(timerId);
    }
    instance.timers = [];

    if (!this.ctx) {
      try {
        instance.busGain.disconnect();
      } catch {
        // ignore
      }
      return;
    }

    const now = this.ctx.currentTime;
    const safeFade = Math.max(0.25, fadeSeconds);

    try {
      const currentVal = Math.max(0.0001, instance.busGain.gain.value);
      instance.busGain.gain.cancelScheduledValues(now);
      instance.busGain.gain.setValueAtTime(currentVal, now);
      instance.busGain.gain.linearRampToValueAtTime(0.0001, now + safeFade);
    } catch {
      // ignore ramp errors
    }

    const stopAt = now + safeFade + 0.08;
    for (const osc of instance.oscillators) {
      try {
        osc.stop(stopAt);
      } catch {
        // already stopped
      }
    }

    instance.cleanupTimeoutId = window.setTimeout(() => {
      for (const node of instance.nodesToDisconnect) {
        try {
          node.disconnect();
        } catch {
          // ignore
        }
      }
      try {
        instance.busGain.disconnect();
      } catch {
        // ignore
      }
    }, Math.ceil((safeFade + 0.2) * 1000));
  }

  /**
   * Track 1 ('menu'): Relaxing Minimal Synth
   * Warm Dmaj9 suspended pad + breathing LFO + sparse gentle pentatonic synth plucks into soft delay.
   */
  private startMenuMinimalSynthTrack(fadeSeconds: number): TrackInstance | null {
    if (!this.ctx || !this.musicMasterGain) return null;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const safeFade = Math.max(0.5, fadeSeconds);

    const busGain = ctx.createGain();
    busGain.gain.setValueAtTime(0.0001, now);
    busGain.gain.linearRampToValueAtTime(0.28, now + safeFade);
    busGain.connect(this.musicMasterGain);

    const instance: TrackInstance = {
      mode: 'menu',
      busGain,
      oscillators: [],
      timers: [],
      nodesToDisconnect: [busGain],
      cleanupTimeoutId: null,
      disposed: false,
    };

    // Warm low-pass filter with subtle breath LFO
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(520, now);
    padFilter.Q.setValueAtTime(1.4, now);
    padFilter.connect(busGain);
    instance.nodesToDisconnect.push(padFilter);

    const breathLfo = ctx.createOscillator();
    breathLfo.type = 'sine';
    breathLfo.frequency.setValueAtTime(0.085, now);
    const breathDepth = ctx.createGain();
    breathDepth.gain.setValueAtTime(175, now);
    breathLfo.connect(breathDepth);
    breathDepth.connect(padFilter.frequency);
    breathLfo.start(now);
    instance.oscillators.push(breathLfo);
    instance.nodesToDisconnect.push(breathLfo, breathDepth);

    // Warm minimal pad voices: D3, A3, E4, F#4
    const padNotes: Array<{ freq: number; type: OscillatorType; detune: number; amp: number }> = [
      { freq: 146.83, type: 'sine', detune: -3, amp: 0.14 },
      { freq: 220.0, type: 'triangle', detune: 4, amp: 0.075 },
      { freq: 329.63, type: 'sine', detune: -5, amp: 0.05 },
      { freq: 369.99, type: 'sine', detune: 5, amp: 0.04 },
    ];

    for (const voice of padNotes) {
      const osc = ctx.createOscillator();
      osc.type = voice.type;
      osc.frequency.setValueAtTime(voice.freq, now);
      osc.detune.setValueAtTime(voice.detune, now);

      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(voice.amp, now);

      osc.connect(voiceGain);
      voiceGain.connect(padFilter);
      osc.start(now);
      instance.oscillators.push(osc);
      instance.nodesToDisconnect.push(osc, voiceGain);
    }

    // Soft stereo-feel delay bus for minimal synth plucks
    const pluckDry = ctx.createGain();
    pluckDry.gain.setValueAtTime(0.85, now);
    pluckDry.connect(busGain);

    const delayNode = ctx.createDelay(1.0);
    delayNode.delayTime.setValueAtTime(0.46, now);
    const feedbackGain = ctx.createGain();
    feedbackGain.gain.setValueAtTime(0.32, now);
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.setValueAtTime(1050, now);

    pluckDry.connect(delayNode);
    delayNode.connect(delayFilter);
    delayFilter.connect(feedbackGain);
    feedbackGain.connect(delayNode);
    delayFilter.connect(busGain);
    instance.nodesToDisconnect.push(pluckDry, delayNode, feedbackGain, delayFilter);

    // Sparse minimal synth arpeggio motif (D Major Pentatonic + Lydian colour)
    const motif = [293.66, 440.0, 369.99, 587.33, 329.63, 440.0, 493.88, 659.25];
    let stepIndex = 0;

    const triggerPluck = () => {
      if (instance.disposed || !this.ctx || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime + 0.04;
      const freq = motif[stepIndex % motif.length];
      stepIndex += 1;

      // Occasional gentle rest for breathing space
      if (stepIndex % 6 === 0) return;

      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      const toneFilter = this.ctx.createBiquadFilter();

      osc.type = stepIndex % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      toneFilter.type = 'lowpass';
      toneFilter.frequency.setValueAtTime(1600, t);
      toneFilter.frequency.exponentialRampToValueAtTime(480, t + 1.4);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.065, t + 0.035);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 1.65);

      osc.connect(toneFilter);
      toneFilter.connect(env);
      env.connect(pluckDry);

      osc.start(t);
      osc.stop(t + 1.75);
    };

    // Play an initial gentle pluck once faded in slightly, then pulse every 940ms
    const timerId = window.setInterval(triggerPluck, 940);
    instance.timers.push(timerId);

    return instance;
  }

  /**
   * Track 2 ('space'): Deeper, Atmospheric Space-Ambient
   * Deep cosmic sub-bass drone + dual detuned stereo shimmer pads + slow resonant sweeps.
   */
  private startSpaceAmbientTrack(fadeSeconds: number): TrackInstance | null {
    if (!this.ctx || !this.musicMasterGain) return null;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const safeFade = Math.max(0.6, fadeSeconds);

    const busGain = ctx.createGain();
    busGain.gain.setValueAtTime(0.0001, now);
    busGain.gain.linearRampToValueAtTime(0.36, now + safeFade);
    busGain.connect(this.musicMasterGain);

    const instance: TrackInstance = {
      mode: 'space',
      busGain,
      oscillators: [],
      timers: [],
      nodesToDisconnect: [busGain],
      cleanupTimeoutId: null,
      disposed: false,
    };

    // Sub-bass cosmic foundation filter (warm deep abyss)
    const subFilter = ctx.createBiquadFilter();
    subFilter.type = 'lowpass';
    subFilter.frequency.setValueAtTime(190, now);
    subFilter.Q.setValueAtTime(0.9, now);
    subFilter.connect(busGain);
    instance.nodesToDisconnect.push(subFilter);

    // Deep sub-bass voices: D1 (36.71Hz), A1 (55Hz), D2 (73.42Hz)
    const subVoices: Array<{ freq: number; amp: number; detune: number }> = [
      { freq: 36.71, amp: 0.24, detune: 0 },
      { freq: 55.0, amp: 0.18, detune: -3 },
      { freq: 73.42, amp: 0.14, detune: 3 },
    ];

    for (const sub of subVoices) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(sub.freq, now);
      osc.detune.setValueAtTime(sub.detune, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(sub.amp, now);
      osc.connect(g);
      g.connect(subFilter);
      osc.start(now);
      instance.oscillators.push(osc);
      instance.nodesToDisconnect.push(osc, g);
    }

    // Evolving atmospheric pad bus with dual counter-moving filters
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(420, now);
    padFilter.Q.setValueAtTime(3.2, now);
    padFilter.connect(busGain);
    instance.nodesToDisconnect.push(padFilter);

    const slowSweepLfo = ctx.createOscillator();
    slowSweepLfo.type = 'sine';
    slowSweepLfo.frequency.setValueAtTime(0.042, now); // ~24 sec slow cosmic tide
    const sweepGain = ctx.createGain();
    sweepGain.gain.setValueAtTime(260, now);
    slowSweepLfo.connect(sweepGain);
    sweepGain.connect(padFilter.frequency);
    slowSweepLfo.start(now);
    instance.oscillators.push(slowSweepLfo);
    instance.nodesToDisconnect.push(slowSweepLfo, sweepGain);

    // Rich detuned cosmic fifth/minor9 chord: A1/E2/F3/A3/C4/E4
    const atmosVoices: Array<{
      freq: number;
      detune: number;
      amp: number;
      pan: number;
      type: OscillatorType;
    }> = [
      { freq: 110.0, detune: -7, amp: 0.08, pan: -0.4, type: 'triangle' },
      { freq: 110.0, detune: 7, amp: 0.08, pan: 0.4, type: 'triangle' },
      { freq: 164.81, detune: -5, amp: 0.06, pan: -0.65, type: 'sine' },
      { freq: 174.61, detune: 6, amp: 0.045, pan: 0.65, type: 'sine' },
      { freq: 261.63, detune: -4, amp: 0.032, pan: -0.3, type: 'sine' },
      { freq: 329.63, detune: 5, amp: 0.025, pan: 0.3, type: 'sine' },
    ];

    for (const v of atmosVoices) {
      const osc = ctx.createOscillator();
      osc.type = v.type;
      osc.frequency.setValueAtTime(v.freq, now);
      osc.detune.setValueAtTime(v.detune, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(v.amp, now);

      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(v.pan, now);
        osc.connect(gain);
        gain.connect(panner);
        panner.connect(padFilter);
        instance.nodesToDisconnect.push(panner);
      } else {
        osc.connect(gain);
        gain.connect(padFilter);
      }

      osc.start(now);
      instance.oscillators.push(osc);
      instance.nodesToDisconnect.push(osc, gain);
    }

    // Distant deep-space harmonic swells every ~4.6 seconds
    const swellFreqs = [440.0, 523.25, 659.25, 392.0];
    let swellIdx = 0;

    const triggerCosmicSwell = () => {
      if (instance.disposed || !this.ctx || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime + 0.05;
      const freq = swellFreqs[swellIdx % swellFreqs.length];
      swellIdx += 1;

      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      const shimmerFilter = this.ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      shimmerFilter.type = 'bandpass';
      shimmerFilter.frequency.setValueAtTime(freq * 1.1, t);
      shimmerFilter.Q.setValueAtTime(1.8, t);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.032, t + 2.2);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 5.2);

      osc.connect(shimmerFilter);
      shimmerFilter.connect(env);
      env.connect(busGain);

      osc.start(t);
      osc.stop(t + 5.4);
    };

    const timerId = window.setInterval(triggerCosmicSwell, 4600);
    instance.timers.push(timerId);

    return instance;
  }

  // Backward-compatible track helpers
  public playMenuMusic(): void {
    this.transitionBackgroundMusic('menu', 1.8);
  }

  public playSimulationMusic(): void {
    this.transitionBackgroundMusic('space', 2.2);
  }

  public stopAmbient(): void {
    this.transitionBackgroundMusic('none', 1.2);
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.5, this.ctx.currentTime, 0.08);
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  public playHoverSound(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxMasterGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);

    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxMasterGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playClickSound(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxMasterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.12);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.sfxMasterGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playWarpSound(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxMasterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(1400, now + 0.6);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(400, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.6);
    filter.Q.setValueAtTime(4, now);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxMasterGain);
    osc.start(now);
    osc.stop(now + 0.7);
  }

  public playVoiceListening(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxMasterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(this.sfxMasterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playVoiceSuccess(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxMasterGain) return;

    const now = ctx.currentTime;
    const freqs = [587.33, 880, 1174.66]; // D5, A5, D6
    freqs.forEach((freq, idx) => {
      if (!this.sfxMasterGain) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0.1, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);

      osc.connect(gain);
      gain.connect(this.sfxMasterGain);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.25);
    });
  }
}

export const audioManager = new AudioManager();

export const initializeBackgroundMusic = (initialTrack: LegacyMusicMode = 'menu') =>
  audioManager.initializeBackgroundMusic(initialTrack);

export const transitionBackgroundMusic = (
  targetTrack: LegacyMusicMode,
  fadeDurationSec: number = 2.0
) => audioManager.transitionBackgroundMusic(targetTrack, fadeDurationSec);

export { AudioManager };
