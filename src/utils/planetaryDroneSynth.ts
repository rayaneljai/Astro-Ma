/**
 * Procedural Web Audio Spatial Planetary Drone Generator
 *
 * Uses pure Web Audio synthesis (multiple detuned oscillators, resonant biquad filters,
 * LFO modulation, shaped cosmic noise, stereo panning, and stochastic overtone swells)
 * driven dynamically by the user's 3D spatial coordinates and proximity to each planet.
 */

export interface PlanetaryDroneProfile {
  id: string;
  labelFr: string;
  labelEn: string;
  timbreFr: string;
  timbreEn: string;
  baseFreqHz: number;
  ratios: number[];
  waveform: OscillatorType;
  subWaveform: OscillatorType;
  filterType: BiquadFilterType;
  filterMinHz: number;
  filterMaxHz: number;
  filterQ: number;
  lfoRateHz: number;
  noiseGain: number;
  color: string;
}

export const PLANETARY_DRONE_PROFILES: Record<string, PlanetaryDroneProfile> = {
  sun: {
    id: 'sun',
    labelFr: 'Soleil',
    labelEn: 'The Sun',
    timbreFr: 'Plasma solaire chaud · Bourdon harmonique G2V',
    timbreEn: 'Warm solar plasma · G2V harmonic sub-drone',
    baseFreqHz: 55.0, // A1
    ratios: [1, 1.5, 2.0, 3.0],
    waveform: 'sawtooth',
    subWaveform: 'sine',
    filterType: 'lowpass',
    filterMinHz: 140,
    filterMaxHz: 460,
    filterQ: 2.2,
    lfoRateHz: 0.14,
    noiseGain: 0.055,
    color: '#fbbf24',
  },
  mercury: {
    id: 'mercury',
    labelFr: 'Mercure',
    labelEn: 'Mercury',
    timbreFr: 'Résonance métallique cristalline · Écho thermique',
    timbreEn: 'Crystalline metallic shimmer · Thermal pulse',
    baseFreqHz: 146.83, // D3
    ratios: [1, 1.414, 2.236, 3.162],
    waveform: 'triangle',
    subWaveform: 'sine',
    filterType: 'bandpass',
    filterMinHz: 380,
    filterMaxHz: 1650,
    filterQ: 3.4,
    lfoRateHz: 0.36,
    noiseGain: 0.015,
    color: '#94a3b8',
  },
  venus: {
    id: 'venus',
    labelFr: 'Vénus',
    labelEn: 'Venus',
    timbreFr: 'Nappe sulfurique dense · Vents super-rotatifs',
    timbreEn: 'Dense sulfuric cloud pad · Super-rotating winds',
    baseFreqHz: 98.0, // G2
    ratios: [1, 1.189, 1.498, 2.0],
    waveform: 'sawtooth',
    subWaveform: 'triangle',
    filterType: 'lowpass',
    filterMinHz: 180,
    filterMaxHz: 720,
    filterQ: 4.1,
    lfoRateHz: 0.18,
    noiseGain: 0.09,
    color: '#f59e0b',
  },
  earth: {
    id: 'earth',
    labelFr: 'Terre',
    labelEn: 'Earth',
    timbreFr: 'Accord biosphérique · Onde océanique harmonique',
    timbreEn: 'Biosphere ninth chord · Harmonic ocean wave',
    baseFreqHz: 130.81, // C3
    ratios: [1, 1.5, 2.0, 2.25],
    waveform: 'sine',
    subWaveform: 'triangle',
    filterType: 'lowpass',
    filterMinHz: 260,
    filterMaxHz: 920,
    filterQ: 1.4,
    lfoRateHz: 0.11,
    noiseGain: 0.025,
    color: '#38bdf8',
  },
  mars: {
    id: 'mars',
    labelFr: 'Mars',
    labelEn: 'Mars',
    timbreFr: 'Souffle désertique · Quinte sèche de régolithe',
    timbreEn: 'Arid canyon wind · Dry fifth resonance',
    baseFreqHz: 110.0, // A2
    ratios: [1, 1.5, 2.0, 2.667],
    waveform: 'triangle',
    subWaveform: 'sine',
    filterType: 'bandpass',
    filterMinHz: 220,
    filterMaxHz: 880,
    filterQ: 2.8,
    lfoRateHz: 0.21,
    noiseGain: 0.085,
    color: '#ef4444',
  },
  jupiter: {
    id: 'jupiter',
    labelFr: 'Jupiter',
    labelEn: 'Jupiter',
    timbreFr: 'Infra-basse magnétosphérique · Tempête anticyclonique',
    timbreEn: 'Magnetospheric sub-bass roar · Storm sweep',
    baseFreqHz: 43.65, // F1
    ratios: [1, 1.5, 2.0, 2.5],
    waveform: 'sawtooth',
    subWaveform: 'sine',
    filterType: 'lowpass',
    filterMinHz: 95,
    filterMaxHz: 390,
    filterQ: 3.6,
    lfoRateHz: 0.09,
    noiseGain: 0.075,
    color: '#d97706',
  },
  saturn: {
    id: 'saturn',
    labelFr: 'Saturne',
    labelEn: 'Saturn',
    timbreFr: 'Harmoniques glacées des anneaux · Chœur orbital',
    timbreEn: 'Icy ring resonances · Ethereal orbital choir',
    baseFreqHz: 82.41, // E2
    ratios: [1, 1.5, 2.0, 3.0],
    waveform: 'triangle',
    subWaveform: 'sine',
    filterType: 'lowpass',
    filterMinHz: 220,
    filterMaxHz: 1100,
    filterQ: 2.6,
    lfoRateHz: 0.13,
    noiseGain: 0.035,
    color: '#eab308',
  },
  uranus: {
    id: 'uranus',
    labelFr: 'Uranus',
    labelEn: 'Uranus',
    timbreFr: 'Dérive polaire glacée · Battement binaural incliné',
    timbreEn: 'Tilted ice-giant drift · Binaural phase shimmer',
    baseFreqHz: 164.81, // E3
    ratios: [1, 1.334, 1.78, 2.52],
    waveform: 'sine',
    subWaveform: 'triangle',
    filterType: 'bandpass',
    filterMinHz: 240,
    filterMaxHz: 980,
    filterQ: 3.1,
    lfoRateHz: 0.16,
    noiseGain: 0.045,
    color: '#22d3ee',
  },
  neptune: {
    id: 'neptune',
    labelFr: 'Neptune',
    labelEn: 'Neptune',
    timbreFr: 'Vents supersoniques abyssaux · Bourdon profond',
    timbreEn: 'Abyssal supersonic winds · Deep ocean sub-drone',
    baseFreqHz: 61.74, // B1
    ratios: [1, 1.498, 2.0, 2.996],
    waveform: 'sawtooth',
    subWaveform: 'sine',
    filterType: 'lowpass',
    filterMinHz: 120,
    filterMaxHz: 640,
    filterQ: 3.9,
    lfoRateHz: 0.24,
    noiseGain: 0.1,
    color: '#3b82f6',
  },
  'deep-space': {
    id: 'deep-space',
    labelFr: 'Espace Interplanétaire',
    labelEn: 'Deep Interplanetary Space',
    timbreFr: 'Vide cosmique · Scintillements stellaires aléatoires',
    timbreEn: 'Cosmic void · Random distant stellar chimes',
    baseFreqHz: 65.41, // C2
    ratios: [1, 1.5, 2.25, 3.375],
    waveform: 'sine',
    subWaveform: 'sine',
    filterType: 'lowpass',
    filterMinHz: 160,
    filterMaxHz: 520,
    filterQ: 1.5,
    lfoRateHz: 0.07,
    noiseGain: 0.02,
    color: '#a855f7',
  },
};

export interface SpatialAudioTelemetry {
  x: number;
  y: number;
  z: number;
  nearestBodyId: string;
  distance3D: number;
  proximity: number; // 0 (far deep space) -> 1 (right next to planet)
  panX: number; // -1 (left) -> +1 (right)
}

export interface PlanetaryDroneStatus {
  isActive: boolean;
  profile: PlanetaryDroneProfile;
  currentFreqHz: number;
  proximityPct: number;
  distance3D: number;
  lastRandomSeed: number;
}

export class PlanetaryDroneSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private mainFilter: BiquadFilterNode | null = null;
  private panner: StereoPannerNode | null = null;
  private lfoOsc: OscillatorNode | null = null;
  private lfoFilterGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private noiseGainNode: GainNode | null = null;

  private voiceOscs: OscillatorNode[] = [];
  private voiceGains: GainNode[] = [];

  private isRunning: boolean = false;
  private isMuted: boolean = false;
  private volume: number = 0.55;
  private randomTimerId: number | null = null;

  private currentProfile: PlanetaryDroneProfile = PLANETARY_DRONE_PROFILES.sun;
  private currentTelemetry: SpatialAudioTelemetry = {
    x: 0,
    y: 160,
    z: 260,
    nearestBodyId: 'sun',
    distance3D: 300,
    proximity: 0.3,
    panX: 0,
  };
  private currentSeed: number = 0.42;
  private currentFundamentalHz: number = 55;

  private getAudioContextConstructor(): typeof AudioContext | null {
    if (typeof window === 'undefined') return null;
    return (
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ||
      null
    );
  }

  private resolveProfile(telemetry: SpatialAudioTelemetry): PlanetaryDroneProfile {
    const id = telemetry.nearestBodyId.toLowerCase();
    // If far away in interplanetary void and not focused right on a body
    if (telemetry.proximity < 0.14 && id !== 'sun') {
      return PLANETARY_DRONE_PROFILES['deep-space'];
    }
    return PLANETARY_DRONE_PROFILES[id] || PLANETARY_DRONE_PROFILES['deep-space'];
  }

  public start(initialTelemetry?: SpatialAudioTelemetry): void {
    if (initialTelemetry) {
      this.currentTelemetry = initialTelemetry;
    }
    if (this.isRunning) return;

    const AudioCtx = this.getAudioContextConstructor();
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    this.currentProfile = this.resolveProfile(this.currentTelemetry);
    this.currentSeed = Math.random();

    // Master output chain
    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.linearRampToValueAtTime(
      this.isMuted ? 0.0001 : this.volume * 0.42,
      now + 1.2
    );
    this.masterGain.connect(ctx.destination);

    this.panner = ctx.createStereoPanner();
    this.panner.pan.setValueAtTime(this.currentTelemetry.panX, now);
    this.panner.connect(this.masterGain);

    this.mainFilter = ctx.createBiquadFilter();
    this.mainFilter.type = this.currentProfile.filterType;
    this.mainFilter.frequency.setValueAtTime(this.currentProfile.filterMinHz * 1.4, now);
    this.mainFilter.Q.setValueAtTime(this.currentProfile.filterQ, now);
    this.mainFilter.connect(this.panner);

    // LFO modulating main filter cutoff
    this.lfoOsc = ctx.createOscillator();
    this.lfoOsc.type = 'sine';
    this.lfoOsc.frequency.setValueAtTime(this.currentProfile.lfoRateHz, now);
    this.lfoFilterGain = ctx.createGain();
    this.lfoFilterGain.gain.setValueAtTime(140, now);
    this.lfoOsc.connect(this.lfoFilterGain);
    this.lfoFilterGain.connect(this.mainFilter.frequency);
    this.lfoOsc.start(now);

    // 4-voice harmonic drone oscillators
    const voiceWeights = [0.42, 0.25, 0.18, 0.11];
    this.voiceOscs = [];
    this.voiceGains = [];

    this.currentProfile.ratios.forEach((ratio, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? this.currentProfile.subWaveform : this.currentProfile.waveform;
      const freq = this.currentProfile.baseFreqHz * ratio;
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((Math.random() - 0.5) * 14, now);

      const vGain = ctx.createGain();
      vGain.gain.setValueAtTime(voiceWeights[idx] ?? 0.1, now);

      osc.connect(vGain);
      vGain.connect(this.mainFilter!);
      osc.start(now);

      this.voiceOscs.push(osc);
      this.voiceGains.push(vGain);
    });

    // Filtered cosmic wind / solar plasma noise layer
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * 2.2;
    }

    this.noiseSource = ctx.createBufferSource();
    this.noiseSource.buffer = noiseBuffer;
    this.noiseSource.loop = true;

    this.noiseFilter = ctx.createBiquadFilter();
    this.noiseFilter.type = 'bandpass';
    this.noiseFilter.frequency.setValueAtTime(360, now);
    this.noiseFilter.Q.setValueAtTime(1.8, now);

    this.noiseGainNode = ctx.createGain();
    this.noiseGainNode.gain.setValueAtTime(this.currentProfile.noiseGain, now);

    this.noiseSource.connect(this.noiseFilter);
    this.noiseFilter.connect(this.noiseGainNode);
    this.noiseGainNode.connect(this.panner);
    this.noiseSource.start(now);

    this.isRunning = true;
    this.currentFundamentalHz = this.currentProfile.baseFreqHz;
    this.applyTelemetryToNodes(this.currentTelemetry, true);
    this.scheduleNextRandomOvertones();
  }

  public stop(): void {
    if (!this.isRunning) return;
    this.isRunning = false;

    if (this.randomTimerId !== null) {
      window.clearTimeout(this.randomTimerId);
      this.randomTimerId = null;
    }

    const ctx = this.ctx;
    if (!ctx) return;

    const now = ctx.currentTime;
    const master = this.masterGain;
    const oscs = [...this.voiceOscs];
    const lfo = this.lfoOsc;
    const noise = this.noiseSource;

    this.voiceOscs = [];
    this.voiceGains = [];
    this.lfoOsc = null;
    this.noiseSource = null;

    if (master) {
      try {
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
        master.gain.linearRampToValueAtTime(0.0001, now + 0.45);
      } catch {
        // ignore
      }
    }

    window.setTimeout(() => {
      oscs.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // ignore
        }
      });
      try {
        lfo?.stop();
        lfo?.disconnect();
      } catch {
        // ignore
      }
      try {
        noise?.stop();
        noise?.disconnect();
      } catch {
        // ignore
      }
      try {
        master?.disconnect();
      } catch {
        // ignore
      }
    }, 520);
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (!this.ctx || !this.masterGain || !this.isRunning) return;
    const now = this.ctx.currentTime;
    const target = muted ? 0.0001 : this.volume * 0.42;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, 0.18);
  }

  public setVolume(nextVol: number): void {
    this.volume = Math.max(0.05, Math.min(1, nextVol));
    if (!this.ctx || !this.masterGain || !this.isRunning || this.isMuted) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.volume * 0.42, now, 0.15);
  }

  public updateSpatialLocation(telemetry: SpatialAudioTelemetry): void {
    this.currentTelemetry = telemetry;
    const nextProfile = this.resolveProfile(telemetry);
    const profileChanged = nextProfile.id !== this.currentProfile.id;
    this.currentProfile = nextProfile;

    if (!this.isRunning || !this.ctx) return;
    this.applyTelemetryToNodes(telemetry, profileChanged);
  }

  public randomizeNow(): void {
    this.currentSeed = Math.random();
    if (!this.isRunning || !this.ctx) return;

    const now = this.ctx.currentTime;
    // Randomly shift harmonic detune and spawn a multi-voice cosmic swell
    this.voiceOscs.forEach((osc, idx) => {
      const detuneSpread = (Math.random() - 0.5) * (idx === 0 ? 8 : 26);
      osc.detune.setTargetAtTime(detuneSpread, now, 0.35);
    });
    this.spawnStochasticOvertone();
    window.setTimeout(() => {
      if (this.isRunning) this.spawnStochasticOvertone();
    }, 320);
  }

  private applyTelemetryToNodes(
    telemetry: SpatialAudioTelemetry,
    profileChanged: boolean
  ): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const profile = this.currentProfile;

    // Subtle spatial micro-modulation based on 3D camera coordinates (x, y, z)
    const coordWave =
      Math.sin(telemetry.x * 0.018 + telemetry.z * 0.015) * 0.025 +
      Math.cos(telemetry.y * 0.022) * 0.015;
    const proximityShift = 1 + (telemetry.proximity - 0.5) * 0.04 + coordWave;
    const targetFund = profile.baseFreqHz * proximityShift;
    this.currentFundamentalHz = targetFund;

    this.voiceOscs.forEach((osc, idx) => {
      const ratio = profile.ratios[idx] ?? 1;
      const targetFreq = Math.max(24, Math.min(2400, targetFund * ratio));
      osc.frequency.setTargetAtTime(targetFreq, now, profileChanged ? 0.55 : 0.25);
      if (profileChanged) {
        osc.type = idx === 0 ? profile.subWaveform : profile.waveform;
      }
    });

    if (this.mainFilter) {
      if (profileChanged) {
        this.mainFilter.type = profile.filterType;
        this.mainFilter.Q.setTargetAtTime(profile.filterQ, now, 0.4);
      }
      const cutoff =
        profile.filterMinHz +
        (profile.filterMaxHz - profile.filterMinHz) * (0.25 + 0.75 * telemetry.proximity);
      this.mainFilter.frequency.setTargetAtTime(cutoff, now, 0.35);
    }

    if (this.lfoOsc) {
      this.lfoOsc.frequency.setTargetAtTime(
        profile.lfoRateHz * (0.8 + telemetry.proximity * 0.5),
        now,
        0.4
      );
    }

    if (this.panner) {
      const clampedPan = Math.max(-0.85, Math.min(0.85, telemetry.panX));
      this.panner.pan.setTargetAtTime(clampedPan, now, 0.2);
    }

    if (this.noiseGainNode && this.noiseFilter) {
      const nGain = profile.noiseGain * (0.4 + 0.8 * telemetry.proximity);
      this.noiseGainNode.gain.setTargetAtTime(nGain, now, 0.35);
      this.noiseFilter.frequency.setTargetAtTime(
        220 + telemetry.proximity * 620 + this.currentSeed * 180,
        now,
        0.4
      );
    }
  }

  private scheduleNextRandomOvertones(): void {
    if (!this.isRunning) return;
    const delayMs = 2100 + Math.random() * 2400;
    this.randomTimerId = window.setTimeout(() => {
      if (!this.isRunning) return;
      this.spawnStochasticOvertone();
      this.scheduleNextRandomOvertones();
    }, delayMs);
  }

  private spawnStochasticOvertone(): void {
    if (!this.ctx || !this.masterGain || this.isMuted || !this.isRunning) return;
    const ctx = this.ctx;
    if (ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const profile = this.currentProfile;
    const ratioIdx = Math.floor(Math.random() * profile.ratios.length);
    const octaveMult = Math.random() > 0.45 ? 2 : 4;
    const freq = Math.min(
      3200,
      profile.baseFreqHz * (profile.ratios[ratioIdx] ?? 1) * octaveMult
    );

    const osc = ctx.createOscillator();
    osc.type = Math.random() > 0.3 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.detune.setValueAtTime((Math.random() - 0.5) * 18, now);

    const chimeFilter = ctx.createBiquadFilter();
    chimeFilter.type = 'lowpass';
    chimeFilter.frequency.setValueAtTime(Math.min(3600, freq * 2.4), now);

    const env = ctx.createGain();
    const peak = 0.055 * (0.45 + 0.55 * this.currentTelemetry.proximity);
    const attack = 0.7 + Math.random() * 0.8;
    const release = 2.0 + Math.random() * 1.8;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + attack + release);

    const stereo = ctx.createStereoPanner();
    stereo.pan.setValueAtTime((Math.random() - 0.5) * 1.4, now);

    osc.connect(chimeFilter);
    chimeFilter.connect(env);
    env.connect(stereo);
    stereo.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + attack + release + 0.1);
  }

  public getStatus(): PlanetaryDroneStatus {
    return {
      isActive: this.isRunning,
      profile: this.currentProfile,
      currentFreqHz: Math.round(this.currentFundamentalHz * 10) / 10,
      proximityPct: Math.round(this.currentTelemetry.proximity * 100),
      distance3D: Math.round(this.currentTelemetry.distance3D * 10) / 10,
      lastRandomSeed: this.currentSeed,
    };
  }
}
