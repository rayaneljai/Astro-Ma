/**
 * Procedural Web Audio Planetary Ambient Sound Generator
 * (Natural Radio Waves & Cosmic Octave Orbital Frequencies)
 *
 * Synthesizes two independent audio layers per celestial body:
 * 1. Orbital Frequency Layer — harmonic drone tuned to each planet's true orbital
 *    period transposed into the audible spectrum (Hans Cousto Cosmic Octave: f = 2^n / T).
 * 2. Natural Radio Waves Layer — planet-specific plasma/magnetospheric noise plus
 *    periodic synthesized radio signatures inspired by NASA Voyager, Cassini & Juno
 *    recordings (AKR, dawn chorus, Type III solar bursts, DAM bursts, SKR sweeps, etc.).
 */

export type RadioSignatureKind =
  | 'solar-burst'
  | 'magnetopause-hiss'
  | 'whistler'
  | 'chorus'
  | 'static-pulse'
  | 'decametric'
  | 'skr-sweep'
  | 'tilted-hiss'
  | 'deep-howl'
  | 'void';

export type SoundscapeLayerMode = 'mix' | 'radio-only' | 'acoustic-only';

export interface PlanetaryDroneProfile {
  id: string;
  labelFr: string;
  labelEn: string;
  timbreFr: string;
  timbreEn: string;
  /** Audible Cosmic Octave orbital frequency (Hz), derived from real orbital/rotation period */
  orbitalFreqHz: number;
  /** Real orbital period in Earth days (Sun uses Carrington rotation period) */
  orbitalPeriodDays: number;
  /** Observed electromagnetic/radio frequency band label */
  radioBandLabel: string;
  radioSourceFr: string;
  radioSourceEn: string;
  /** Space probes & instruments associated with the recorded waves */
  spacecraftMission: string;
  /** Propagation medium / atmospheric pressure & speed of sound */
  acousticMediumFr: string;
  acousticMediumEn: string;
  /** Acoustic modeling description for this celestial body */
  acousticModelFr: string;
  acousticModelEn: string;
  radioKind: RadioSignatureKind;
  radioCenterHz: number;
  radioQ: number;
  /** Base synthesis pitch (defaults to orbitalFreqHz or sub-octave) */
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

export const ORDERED_BODY_IDS: string[] = [
  'sun',
  'mercury',
  'venus',
  'earth',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'deep-space',
];

export const PLANETARY_DRONE_PROFILES: Record<string, PlanetaryDroneProfile> = {
  sun: {
    id: 'sun',
    labelFr: 'Soleil',
    labelEn: 'Sun',
    timbreFr: 'Plasma solaire chaud · Sursauts radio solaires de type III',
    timbreEn: 'Warm solar plasma · Type III solar radio bursts',
    orbitalFreqHz: 126.22,
    orbitalPeriodDays: 25.4,
    radioBandLabel: '20 kHz – 100 MHz (Type III)',
    radioSourceFr: 'Éruptions coronales et vent solaire (SOHO / Parker / STEREO)',
    radioSourceEn: 'Coronal eruptions & solar wind (SOHO / Parker / STEREO)',
    spacecraftMission: 'SOHO · Parker Solar Probe · STEREO',
    acousticMediumFr: 'Plasma dense · Héliosismologie (modes p)',
    acousticMediumEn: 'Dense plasma · Helioseismology (p-modes)',
    acousticModelFr: 'Transposition audible des oscillations de pression solaire (modes acoustiques p) et des sursauts radio de type III.',
    acousticModelEn: 'Audible transposition of solar pressure oscillations (p-modes) and Type III solar radio bursts.',
    radioKind: 'solar-burst',
    radioCenterHz: 520,
    radioQ: 1.6,
    baseFreqHz: 63.11, // sub-octave of 126.22 Hz
    ratios: [1, 1.5, 2.0, 3.0],
    waveform: 'sawtooth',
    subWaveform: 'sine',
    filterType: 'lowpass',
    filterMinHz: 140,
    filterMaxHz: 480,
    filterQ: 2.2,
    lfoRateHz: 0.14,
    noiseGain: 0.08,
    color: '#fbbf24',
  },
  mercury: {
    id: 'mercury',
    labelFr: 'Mercure',
    labelEn: 'Mercury',
    timbreFr: 'Résonance métallique · Souffle de magnétopause exposée',
    timbreEn: 'Metallic resonance · Exposed magnetopause hiss',
    orbitalFreqHz: 141.27,
    orbitalPeriodDays: 87.97,
    radioBandLabel: '1 – 20 kHz (Vent solaire)',
    radioSourceFr: 'Interaction directe du vent solaire sur le champ magnétique (MESSENGER)',
    radioSourceEn: 'Direct solar wind impact on the magnetosphere (MESSENGER)',
    spacecraftMission: 'MESSENGER · BepiColombo',
    acousticMediumFr: 'Exosphère (vide quasi parfait)',
    acousticMediumEn: 'Exosphere (near-vacuum)',
    acousticModelFr: 'Aucune propagation sonore atmosphérique : modélisation par sonification du champ magnétique et résonance orbitale.',
    acousticModelEn: 'No atmospheric sound propagation: modeled via magnetic field sonification and orbital resonance.',
    radioKind: 'magnetopause-hiss',
    radioCenterHz: 1450,
    radioQ: 4.5,
    baseFreqHz: 141.27,
    ratios: [1, 1.414, 2.0, 2.828],
    waveform: 'triangle',
    subWaveform: 'sine',
    filterType: 'bandpass',
    filterMinHz: 400,
    filterMaxHz: 1750,
    filterQ: 3.4,
    lfoRateHz: 0.38,
    noiseGain: 0.055,
    color: '#94a3b8',
  },
  venus: {
    id: 'venus',
    labelFr: 'Vénus',
    labelEn: 'Venus',
    timbreFr: 'Nappe sulfurique dense · Sifflements ionosphériques',
    timbreEn: 'Dense sulfuric pad · Ionospheric whistler waves',
    orbitalFreqHz: 221.23,
    orbitalPeriodDays: 224.7,
    radioBandLabel: '100 Hz – 10 kHz (VLF)',
    radioSourceFr: 'Ondes VLF et éclairs atmosphériques captés par Pioneer Venus & Parker',
    radioSourceEn: 'VLF waves & atmospheric lightning (Pioneer Venus / Parker)',
    spacecraftMission: 'Venera 13 · Pioneer Venus · Parker',
    acousticMediumFr: 'CO₂ 92 bar · ~410 m/s',
    acousticMediumEn: 'CO₂ 92 bar · ~410 m/s',
    acousticModelFr: 'Atmosphère dense favorisant les basses fréquences : vents sulfuriques graves filtrés et sifflements VLF.',
    acousticModelEn: 'Dense atmosphere accentuating low frequencies: deep filtered sulfuric winds and VLF whistlers.',
    radioKind: 'whistler',
    radioCenterHz: 680,
    radioQ: 2.8,
    baseFreqHz: 110.61, // sub-octave of 221.23 Hz
    ratios: [1, 1.189, 1.498, 2.0],
    waveform: 'sawtooth',
    subWaveform: 'triangle',
    filterType: 'lowpass',
    filterMinHz: 190,
    filterMaxHz: 780,
    filterQ: 4.1,
    lfoRateHz: 0.18,
    noiseGain: 0.1,
    color: '#f59e0b',
  },
  earth: {
    id: 'earth',
    labelFr: 'Terre',
    labelEn: 'Earth',
    timbreFr: 'Accord orbital Om (136,1 Hz) · Chœur de l’aube auroral',
    timbreEn: 'Orbital chord (136.1 Hz) · Auroral dawn chorus',
    orbitalFreqHz: 136.1,
    orbitalPeriodDays: 365.26,
    radioBandLabel: '100 – 600 kHz (AKR)',
    radioSourceFr: 'Rayonnement kilométrique auroral et ondes chorus magnétosphériques',
    radioSourceEn: 'Auroral kilometric radiation & magnetospheric dawn chorus',
    spacecraftMission: 'NASA Polar · Van Allen Probes',
    acousticMediumFr: 'N₂ / O₂ 1 bar · ~343 m/s',
    acousticMediumEn: 'N₂ / O₂ 1 bar · ~343 m/s',
    acousticModelFr: 'Référence acoustique terrestre (136,1 Hz orbitale) mêlée aux ondes chorus aurorales captées en orbite.',
    acousticModelEn: 'Earth acoustic reference (136.1 Hz orbital tone) blended with auroral dawn chorus captured from orbit.',
    radioKind: 'chorus',
    radioCenterHz: 940,
    radioQ: 2.2,
    baseFreqHz: 136.1,
    ratios: [1, 1.5, 2.0, 2.25],
    waveform: 'sine',
    subWaveform: 'triangle',
    filterType: 'lowpass',
    filterMinHz: 260,
    filterMaxHz: 980,
    filterQ: 1.5,
    lfoRateHz: 0.11,
    noiseGain: 0.045,
    color: '#38bdf8',
  },
  mars: {
    id: 'mars',
    labelFr: 'Mars',
    labelEn: 'Mars',
    timbreFr: 'Vents fins de régolithe · Impulsions électrostatiques',
    timbreEn: 'Thin regolith winds · Electrostatic dust pulses',
    orbitalFreqHz: 144.72,
    orbitalPeriodDays: 686.98,
    radioBandLabel: '10 Hz – 5 kHz (Ionosphère)',
    radioSourceFr: 'Décharges de poussière et échos ionosphériques (Mars Express)',
    radioSourceEn: 'Electrostatic dust discharges & ionospheric echoes (Mars Express)',
    spacecraftMission: 'Perseverance SuperCam · InSight · Mars Express',
    acousticMediumFr: 'CO₂ 6 mbar · ~240 m/s',
    acousticMediumEn: 'CO₂ 6 mbar · ~240 m/s',
    acousticModelFr: 'Son atténué et ralenti par le CO₂ ténu (deux vitesses acoustiques selon la fréquence), d’après les micros de Perseverance et InSight.',
    acousticModelEn: 'Attenuated sound slowed by thin CO₂ (frequency-dependent speed), inspired by Perseverance and InSight recordings.',
    radioKind: 'static-pulse',
    radioCenterHz: 460,
    radioQ: 2.6,
    baseFreqHz: 72.36, // sub-octave of 144.72 Hz
    ratios: [1, 1.5, 2.0, 2.667],
    waveform: 'triangle',
    subWaveform: 'sine',
    filterType: 'bandpass',
    filterMinHz: 220,
    filterMaxHz: 900,
    filterQ: 2.9,
    lfoRateHz: 0.22,
    noiseGain: 0.095,
    color: '#ef4444',
  },
  jupiter: {
    id: 'jupiter',
    labelFr: 'Jupiter',
    labelEn: 'Jupiter',
    timbreFr: 'Infra-basse magnétosphérique · Rafales décamétriques d’Io',
    timbreEn: 'Magnetospheric sub-bass · Io decametric bursts',
    orbitalFreqHz: 183.58,
    orbitalPeriodDays: 4332.59,
    radioBandLabel: '3 – 40 MHz (DAM / HOM)',
    radioSourceFr: 'Intenses tempêtes radio modulées par la lune Io (Voyager / Juno)',
    radioSourceEn: 'Intense radio storms modulated by Io (Voyager / Juno)',
    spacecraftMission: 'Voyager 1 & 2 · Juno Waves',
    acousticMediumFr: 'H₂ / He haute pression · ~900 m/s (hautes couches)',
    acousticMediumEn: 'H₂ / He high pressure · ~900 m/s (upper layers)',
    acousticModelFr: 'Grondements infra-basses simulés de l’enveloppe d’hydrogène et puissantes tempêtes radio décamétriques déclenchées par Io.',
    acousticModelEn: 'Simulated sub-bass rumbles of the hydrogen envelope and intense decametric storms triggered by Io.',
    radioKind: 'decametric',
    radioCenterHz: 320,
    radioQ: 3.1,
    baseFreqHz: 45.9, // 2 octaves below 183.58 Hz
    ratios: [1, 1.5, 2.0, 2.5],
    waveform: 'sawtooth',
    subWaveform: 'sine',
    filterType: 'lowpass',
    filterMinHz: 100,
    filterMaxHz: 440,
    filterQ: 3.8,
    lfoRateHz: 0.09,
    noiseGain: 0.1,
    color: '#d97706',
  },
  saturn: {
    id: 'saturn',
    labelFr: 'Saturne',
    labelEn: 'Saturn',
    timbreFr: 'Chœur glacé des anneaux · Glissandos radio SKR',
    timbreEn: 'Icy ring choir · Eerie SKR radio sweeps',
    orbitalFreqHz: 147.85,
    orbitalPeriodDays: 10759.22,
    radioBandLabel: '50 kHz – 1,2 MHz (SKR)',
    radioSourceFr: 'Rayonnement kilométrique de Saturne enregistré par la sonde Cassini',
    radioSourceEn: 'Saturn Kilometric Radiation recorded by Cassini',
    spacecraftMission: 'Cassini RPWS · Voyager 1',
    acousticMediumFr: 'H₂ / He · ~750 m/s (sommets nuageux)',
    acousticMediumEn: 'H₂ / He · ~750 m/s (cloud tops)',
    acousticModelFr: 'Synthèse inspirée des célèbres balayages SKR enregistrés par l’instrument RPWS de Cassini au-dessus des aurores et des anneaux.',
    acousticModelEn: 'Synthesis inspired by the haunting SKR sweeps captured by Cassini RPWS above Saturn’s auroras and rings.',
    radioKind: 'skr-sweep',
    radioCenterHz: 820,
    radioQ: 3.4,
    baseFreqHz: 73.92, // sub-octave of 147.85 Hz
    ratios: [1, 1.5, 2.0, 3.0],
    waveform: 'triangle',
    subWaveform: 'sine',
    filterType: 'lowpass',
    filterMinHz: 220,
    filterMaxHz: 1180,
    filterQ: 2.8,
    lfoRateHz: 0.13,
    noiseGain: 0.06,
    color: '#eab308',
  },
  uranus: {
    id: 'uranus',
    labelFr: 'Uranus',
    labelEn: 'Uranus',
    timbreFr: 'Dérive polaire glacée · Pulsations magnétiques inclinées',
    timbreEn: 'Tilted ice drift · Pulsing oblique magnetosphere',
    orbitalFreqHz: 207.36,
    orbitalPeriodDays: 30688.5,
    radioBandLabel: '100 – 800 kHz (UKR)',
    radioSourceFr: 'Émissions asymétriques du champ incliné à 59° (Voyager 2)',
    radioSourceEn: 'Asymmetric emissions from the 59°-tilted dipole (Voyager 2)',
    spacecraftMission: 'Voyager 2 PWS',
    acousticMediumFr: 'H₂ / He / CH₄ · atmosphère glacée',
    acousticMediumEn: 'H₂ / He / CH₄ · cryogenic atmosphere',
    acousticModelFr: 'Ondes radio pulsées asymétriques dues à l’axe magnétique fortement incliné, transposées sur une résonance orbitale cristalline.',
    acousticModelEn: 'Asymmetric pulsed radio waves from the sharply tilted magnetic axis, layered over a crystalline orbital resonance.',
    radioKind: 'tilted-hiss',
    radioCenterHz: 1120,
    radioQ: 3.6,
    baseFreqHz: 103.68, // sub-octave of 207.36 Hz
    ratios: [1, 1.334, 1.78, 2.52],
    waveform: 'sine',
    subWaveform: 'triangle',
    filterType: 'bandpass',
    filterMinHz: 260,
    filterMaxHz: 1040,
    filterQ: 3.2,
    lfoRateHz: 0.17,
    noiseGain: 0.075,
    color: '#22d3ee',
  },
  neptune: {
    id: 'neptune',
    labelFr: 'Neptune',
    labelEn: 'Neptune',
    timbreFr: 'Vents supersoniques abyssaux · Hurlements auroraux',
    timbreEn: 'Supersonic abyssal winds · Deep auroral howls',
    orbitalFreqHz: 211.44,
    orbitalPeriodDays: 60182,
    radioBandLabel: '50 kHz – 1,3 MHz (NKR)',
    radioSourceFr: 'Bouffées radio polaires et tempêtes glaciales (Voyager 2)',
    radioSourceEn: 'Polar radio bursts and cryogenic storms (Voyager 2)',
    spacecraftMission: 'Voyager 2 PWS',
    acousticMediumFr: 'H₂ / He / CH₄ · vents > 2 100 km/h',
    acousticMediumEn: 'H₂ / He / CH₄ · winds > 2,100 km/h',
    acousticModelFr: 'Modélisation des vents supersoniques abyssaux et rafales radio polaires observées lors du survol de 1989.',
    acousticModelEn: 'Model of supersonic abyssal winds and polar radio bursts recorded during the 1989 flyby.',
    radioKind: 'deep-howl',
    radioCenterHz: 540,
    radioQ: 3.8,
    baseFreqHz: 52.86, // 2 octaves below 211.44 Hz
    ratios: [1, 1.498, 2.0, 2.996],
    waveform: 'sawtooth',
    subWaveform: 'sine',
    filterType: 'lowpass',
    filterMinHz: 120,
    filterMaxHz: 680,
    filterQ: 4.0,
    lfoRateHz: 0.25,
    noiseGain: 0.11,
    color: '#3b82f6',
  },
  'deep-space': {
    id: 'deep-space',
    labelFr: 'Espace profond',
    labelEn: 'Deep Space',
    timbreFr: 'Plasma interstellaire · Scintillement du fond cosmique',
    timbreEn: 'Interstellar plasma · Faint cosmic void shimmer',
    orbitalFreqHz: 125.6,
    orbitalPeriodDays: 0,
    radioBandLabel: '2 – 3 kHz (Héliopause)',
    radioSourceFr: 'Ondes de plasma interstellaires captées par Voyager 1',
    radioSourceEn: 'Interstellar plasma waves recorded by Voyager 1',
    spacecraftMission: 'Voyager 1 PWS (Héliopause)',
    acousticMediumFr: 'Plasma interstellaire très ténu',
    acousticMediumEn: 'Ultra-thin interstellar plasma',
    acousticModelFr: 'Sonification du faible bourdonnement de plasma interstellaire détecté au-delà de l’héliopause par Voyager 1.',
    acousticModelEn: 'Sonification of the faint interstellar plasma hum detected beyond the heliopause by Voyager 1.',
    radioKind: 'void',
    radioCenterHz: 760,
    radioQ: 2.0,
    baseFreqHz: 62.8,
    ratios: [1, 1.5, 2.25, 3.375],
    waveform: 'sine',
    subWaveform: 'sine',
    filterType: 'lowpass',
    filterMinHz: 160,
    filterMaxHz: 540,
    filterQ: 1.5,
    lfoRateHz: 0.07,
    noiseGain: 0.035,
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
  lockedBodyId: string | null;
  currentFreqHz: number;
  proximityPct: number;
  distance3D: number;
  lastRandomSeed: number;
  radioMix: number;
  orbitalMix: number;
  layerMode: SoundscapeLayerMode;
}

export class PlanetaryDroneSynth {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;
  private orbitalBus: GainNode | null = null;
  private radioBus: GainNode | null = null;
  private mainFilter: BiquadFilterNode | null = null;
  private panner: StereoPannerNode | null = null;
  private lfoOsc: OscillatorNode | null = null;
  private lfoFilterGain: GainNode | null = null;

  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private noiseGainNode: GainNode | null = null;
  private radioLfoOsc: OscillatorNode | null = null;
  private radioLfoGain: GainNode | null = null;

  private voiceOscs: OscillatorNode[] = [];
  private voiceGains: GainNode[] = [];

  private isRunning = false;
  private isMuted = false;
  private volume = 0.65;
  private radioMix = 0.75;
  private orbitalMix = 0.85;
  private layerMode: SoundscapeLayerMode = 'mix';
  private lockedBodyId: string | null = null;

  private randomTimerId: number | null = null;
  private radioEventTimerId: number | null = null;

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
  private currentSeed = 0.42;
  private currentFundamentalHz = 63.11;

  private getAudioContextConstructor(): typeof AudioContext | null {
    if (typeof window === 'undefined') return null;
    return (
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext ||
      null
    );
  }

  private resolveProfile(telemetry: SpatialAudioTelemetry): PlanetaryDroneProfile {
    if (this.lockedBodyId && PLANETARY_DRONE_PROFILES[this.lockedBodyId]) {
      return PLANETARY_DRONE_PROFILES[this.lockedBodyId];
    }
    const id = telemetry.nearestBodyId.toLowerCase();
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

    // Master output + live analyser for oscilloscope visualization
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.78;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.linearRampToValueAtTime(
      this.isMuted ? 0.0001 : this.volume * 0.45,
      now + 1.0
    );
    this.masterGain.connect(this.analyser);
    this.analyser.connect(ctx.destination);

    this.panner = ctx.createStereoPanner();
    this.panner.pan.setValueAtTime(
      this.lockedBodyId ? 0 : this.currentTelemetry.panX,
      now
    );
    this.panner.connect(this.masterGain);

    // Independent buses for Orbital Frequencies vs Natural Radio Waves
    this.orbitalBus = ctx.createGain();
    this.orbitalBus.gain.setValueAtTime(this.orbitalMix, now);
    this.orbitalBus.connect(this.panner);

    this.radioBus = ctx.createGain();
    this.radioBus.gain.setValueAtTime(this.radioMix, now);
    this.radioBus.connect(this.panner);

    // --- LAYER 1: Cosmic Octave Orbital Frequency Drone ---
    this.mainFilter = ctx.createBiquadFilter();
    this.mainFilter.type = this.currentProfile.filterType;
    this.mainFilter.frequency.setValueAtTime(
      this.currentProfile.filterMinHz * 1.4,
      now
    );
    this.mainFilter.Q.setValueAtTime(this.currentProfile.filterQ, now);
    this.mainFilter.connect(this.orbitalBus);

    this.lfoOsc = ctx.createOscillator();
    this.lfoOsc.type = 'sine';
    this.lfoOsc.frequency.setValueAtTime(this.currentProfile.lfoRateHz, now);
    this.lfoFilterGain = ctx.createGain();
    this.lfoFilterGain.gain.setValueAtTime(140, now);
    this.lfoOsc.connect(this.lfoFilterGain);
    this.lfoFilterGain.connect(this.mainFilter.frequency);
    this.lfoOsc.start(now);

    const voiceWeights = [0.42, 0.26, 0.18, 0.11];
    this.voiceOscs = [];
    this.voiceGains = [];

    this.currentProfile.ratios.forEach((ratio, idx) => {
      const osc = ctx.createOscillator();
      osc.type =
        idx === 0 ? this.currentProfile.subWaveform : this.currentProfile.waveform;
      const freq = this.currentProfile.baseFreqHz * ratio;
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((Math.random() - 0.5) * 12, now);

      const vGain = ctx.createGain();
      vGain.gain.setValueAtTime(voiceWeights[idx] ?? 0.1, now);

      osc.connect(vGain);
      vGain.connect(this.mainFilter!);
      osc.start(now);

      this.voiceOscs.push(osc);
      this.voiceGains.push(vGain);
    });

    // --- LAYER 2: Magnetospheric / Ionospheric Radio Noise ---
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.05 * white) / 1.05;
      data[i] = lastOut * 2.1 + white * 0.14;
    }

    this.noiseSource = ctx.createBufferSource();
    this.noiseSource.buffer = noiseBuffer;
    this.noiseSource.loop = true;

    this.noiseFilter = ctx.createBiquadFilter();
    this.noiseFilter.type = 'bandpass';
    this.noiseFilter.frequency.setValueAtTime(this.currentProfile.radioCenterHz, now);
    this.noiseFilter.Q.setValueAtTime(this.currentProfile.radioQ, now);

    this.noiseGainNode = ctx.createGain();
    this.noiseGainNode.gain.setValueAtTime(this.currentProfile.noiseGain, now);

    // Slow radio carrier drift LFO
    this.radioLfoOsc = ctx.createOscillator();
    this.radioLfoOsc.type = 'sine';
    this.radioLfoOsc.frequency.setValueAtTime(0.28, now);
    this.radioLfoGain = ctx.createGain();
    this.radioLfoGain.gain.setValueAtTime(190, now);
    this.radioLfoOsc.connect(this.radioLfoGain);
    this.radioLfoGain.connect(this.noiseFilter.frequency);
    this.radioLfoOsc.start(now);

    this.noiseSource.connect(this.noiseFilter);
    this.noiseFilter.connect(this.noiseGainNode);
    this.noiseGainNode.connect(this.radioBus);
    this.noiseSource.start(now);

    this.isRunning = true;
    this.currentFundamentalHz = this.currentProfile.orbitalFreqHz;
    this.applyTelemetryToNodes(this.currentTelemetry, true);
    this.scheduleNextRandomOvertones();
    this.scheduleNextRadioBurst();
  }

  public stop(): void {
    if (!this.isRunning) return;
    this.isRunning = false;

    if (this.randomTimerId !== null) {
      window.clearTimeout(this.randomTimerId);
      this.randomTimerId = null;
    }
    if (this.radioEventTimerId !== null) {
      window.clearTimeout(this.radioEventTimerId);
      this.radioEventTimerId = null;
    }

    const ctx = this.ctx;
    if (!ctx) return;

    const now = ctx.currentTime;
    const master = this.masterGain;
    const analyser = this.analyser;
    const oscs = [...this.voiceOscs];
    const lfo = this.lfoOsc;
    const radioLfo = this.radioLfoOsc;
    const noise = this.noiseSource;

    this.voiceOscs = [];
    this.voiceGains = [];
    this.lfoOsc = null;
    this.radioLfoOsc = null;
    this.noiseSource = null;
    this.analyser = null;

    if (master) {
      try {
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
        master.gain.linearRampToValueAtTime(0.0001, now + 0.42);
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
      [lfo, radioLfo, noise].forEach((node) => {
        try {
          node?.stop();
          node?.disconnect();
        } catch {
          // ignore
        }
      });
      try {
        master?.disconnect();
        analyser?.disconnect();
      } catch {
        // ignore
      }
    }, 500);
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (!this.ctx || !this.masterGain || !this.isRunning) return;
    const now = this.ctx.currentTime;
    const target = muted ? 0.0001 : this.volume * 0.45;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, 0.16);
  }

  public setVolume(nextVol: number): void {
    this.volume = Math.max(0.05, Math.min(1, nextVol));
    if (!this.ctx || !this.masterGain || !this.isRunning || this.isMuted) return;
    this.masterGain.gain.setTargetAtTime(this.volume * 0.45, this.ctx.currentTime, 0.14);
  }

  public setRadioMix(nextMix: number): void {
    this.radioMix = Math.max(0, Math.min(1, nextMix));
    if (!this.ctx || !this.radioBus || !this.isRunning) return;
    this.radioBus.gain.setTargetAtTime(this.radioMix, this.ctx.currentTime, 0.12);
  }

  public setOrbitalMix(nextMix: number): void {
    this.orbitalMix = Math.max(0, Math.min(1, nextMix));
    if (!this.ctx || !this.orbitalBus || !this.isRunning) return;
    this.orbitalBus.gain.setTargetAtTime(this.orbitalMix, this.ctx.currentTime, 0.12);
  }

  public setLayerMode(mode: SoundscapeLayerMode): void {
    this.layerMode = mode;
    if (mode === 'mix') {
      this.setRadioMix(0.8);
      this.setOrbitalMix(0.8);
    } else if (mode === 'radio-only') {
      this.setRadioMix(1.0);
      this.setOrbitalMix(0.0);
    } else {
      this.setRadioMix(0.0);
      this.setOrbitalMix(1.0);
    }
  }

  public setLockedBodyId(bodyId: string | null): void {
    this.lockedBodyId =
      bodyId && PLANETARY_DRONE_PROFILES[bodyId] ? bodyId : null;
    const nextProfile = this.resolveProfile(this.currentTelemetry);
    const changed = nextProfile.id !== this.currentProfile.id;
    this.currentProfile = nextProfile;

    if (!this.isRunning || !this.ctx) return;
    this.applyTelemetryToNodes(this.currentTelemetry, changed);
    if (changed) {
      this.triggerRadioPulse();
    }
  }

  public updateSpatialLocation(telemetry: SpatialAudioTelemetry): void {
    this.currentTelemetry = telemetry;
    const nextProfile = this.resolveProfile(telemetry);
    const profileChanged = nextProfile.id !== this.currentProfile.id;
    this.currentProfile = nextProfile;

    if (!this.isRunning || !this.ctx) return;
    this.applyTelemetryToNodes(telemetry, profileChanged);
  }

  public triggerRadioPulse(): void {
    this.currentSeed = Math.random();
    if (!this.isRunning || !this.ctx) return;
    this.spawnRadioSignatureEvent(this.currentProfile.radioKind);
  }

  public randomizeNow(): void {
    this.currentSeed = Math.random();
    if (!this.isRunning || !this.ctx) return;

    const now = this.ctx.currentTime;
    this.voiceOscs.forEach((osc, idx) => {
      const detuneSpread = (Math.random() - 0.5) * (idx === 0 ? 6 : 22);
      osc.detune.setTargetAtTime(detuneSpread, now, 0.35);
    });
    this.spawnStochasticOvertone();
    this.spawnRadioSignatureEvent(this.currentProfile.radioKind);
  }

  public getAnalyserData(target: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser || !this.isRunning) return false;
    this.analyser.getByteTimeDomainData(target);
    return true;
  }

  public getFrequencyData(target: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser || !this.isRunning) return false;
    this.analyser.getByteFrequencyData(target);
    return true;
  }

  private applyTelemetryToNodes(
    telemetry: SpatialAudioTelemetry,
    profileChanged: boolean
  ): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const profile = this.currentProfile;
    const effProximity = this.lockedBodyId ? 0.85 : telemetry.proximity;

    const coordWave = this.lockedBodyId
      ? 0
      : Math.sin(telemetry.x * 0.018 + telemetry.z * 0.015) * 0.02 +
        Math.cos(telemetry.y * 0.022) * 0.012;
    const proximityShift = 1 + (effProximity - 0.5) * 0.02 + coordWave;
    const targetFund = profile.baseFreqHz * proximityShift;
    this.currentFundamentalHz = profile.orbitalFreqHz * proximityShift;

    this.voiceOscs.forEach((osc, idx) => {
      const ratio = profile.ratios[idx] ?? 1;
      const targetFreq = Math.max(24, Math.min(2400, targetFund * ratio));
      osc.frequency.setTargetAtTime(targetFreq, now, profileChanged ? 0.45 : 0.22);
      if (profileChanged) {
        osc.type = idx === 0 ? profile.subWaveform : profile.waveform;
      }
    });

    if (this.mainFilter) {
      if (profileChanged) {
        this.mainFilter.type = profile.filterType;
        this.mainFilter.Q.setTargetAtTime(profile.filterQ, now, 0.35);
      }
      const cutoff =
        profile.filterMinHz +
        (profile.filterMaxHz - profile.filterMinHz) * (0.28 + 0.72 * effProximity);
      this.mainFilter.frequency.setTargetAtTime(cutoff, now, 0.32);
    }

    if (this.lfoOsc) {
      this.lfoOsc.frequency.setTargetAtTime(
        profile.lfoRateHz * (0.8 + effProximity * 0.45),
        now,
        0.35
      );
    }

    if (this.panner) {
      const pan = this.lockedBodyId
        ? 0
        : Math.max(-0.85, Math.min(0.85, telemetry.panX));
      this.panner.pan.setTargetAtTime(pan, now, 0.2);
    }

    if (this.noiseGainNode && this.noiseFilter) {
      const nGain = profile.noiseGain * (0.45 + 0.75 * effProximity);
      this.noiseGainNode.gain.setTargetAtTime(nGain, now, 0.32);
      this.noiseFilter.Q.setTargetAtTime(profile.radioQ, now, 0.32);
      this.noiseFilter.frequency.setTargetAtTime(
        profile.radioCenterHz * (0.85 + 0.3 * effProximity),
        now,
        0.36
      );
    }
  }

  private scheduleNextRandomOvertones(): void {
    if (!this.isRunning) return;
    const delayMs = 2400 + Math.random() * 2500;
    this.randomTimerId = window.setTimeout(() => {
      if (!this.isRunning) return;
      this.spawnStochasticOvertone();
      this.scheduleNextRandomOvertones();
    }, delayMs);
  }

  private scheduleNextRadioBurst(): void {
    if (!this.isRunning) return;
    const kind = this.currentProfile.radioKind;
    const baseDelay =
      kind === 'decametric' || kind === 'static-pulse'
        ? 1100 + Math.random() * 1600
        : kind === 'chorus' || kind === 'whistler'
          ? 1700 + Math.random() * 2100
          : kind === 'skr-sweep' || kind === 'solar-burst'
            ? 2300 + Math.random() * 2400
            : 2800 + Math.random() * 2800;

    this.radioEventTimerId = window.setTimeout(() => {
      if (!this.isRunning) return;
      this.spawnRadioSignatureEvent(this.currentProfile.radioKind);
      this.scheduleNextRadioBurst();
    }, baseDelay);
  }

  private spawnRadioSignatureEvent(kind: RadioSignatureKind): void {
    if (
      !this.ctx ||
      !this.radioBus ||
      this.isMuted ||
      !this.isRunning ||
      this.radioMix <= 0.01
    ) {
      return;
    }
    const ctx = this.ctx;
    if (ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const makeSweep = (
      startHz: number,
      endHz: number,
      dur: number,
      type: OscillatorType,
      peak: number,
      panSpread = 1.2
    ) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, startHz), now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endHz), now + dur);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime((startHz + endHz) * 0.5, now);
      bp.Q.setValueAtTime(3.2, now);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + Math.min(0.18, dur * 0.25));
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      const pan = ctx.createStereoPanner();
      pan.pan.setValueAtTime((Math.random() - 0.5) * panSpread, now);

      osc.connect(bp);
      bp.connect(env);
      env.connect(pan);
      pan.connect(this.radioBus!);

      osc.start(now);
      osc.stop(now + dur + 0.05);
    };

    switch (kind) {
      case 'solar-burst':
        // Type III solar radio sweep: rapid descending pitch
        makeSweep(1900 + Math.random() * 900, 180 + Math.random() * 140, 0.85, 'sawtooth', 0.08);
        break;
      case 'magnetopause-hiss':
        // High crystalline shimmer sweep
        makeSweep(1600 + Math.random() * 700, 950 + Math.random() * 500, 0.9, 'sine', 0.055);
        break;
      case 'whistler':
        // Venus lightning whistler: eerie smooth downward curve
        makeSweep(2100 + Math.random() * 600, 320 + Math.random() * 120, 1.4, 'sine', 0.075);
        break;
      case 'chorus':
        // Earth auroral dawn chorus: gentle rising bird-like tone
        makeSweep(620 + Math.random() * 380, 1550 + Math.random() * 550, 0.65, 'sine', 0.06);
        break;
      case 'static-pulse':
        // Mars electrostatic micro-burst
        makeSweep(340 + Math.random() * 480, 140 + Math.random() * 180, 0.28, 'triangle', 0.09, 1.5);
        break;
      case 'decametric':
        // Jupiter Io-modulated rough decametric rumble/chirp
        makeSweep(140 + Math.random() * 240, 460 + Math.random() * 280, 0.52, 'sawtooth', 0.095);
        break;
      case 'skr-sweep':
        // Saturn Cassini SKR haunting eerie rising/falling harmonic sweep
        if (Math.random() > 0.45) {
          makeSweep(280 + Math.random() * 180, 1180 + Math.random() * 420, 1.9, 'triangle', 0.07);
        } else {
          makeSweep(1100 + Math.random() * 350, 260 + Math.random() * 120, 2.0, 'sine', 0.075);
        }
        break;
      case 'tilted-hiss':
        // Uranus oblique pulsing sweep
        makeSweep(760 + Math.random() * 260, 410 + Math.random() * 180, 1.25, 'sine', 0.06);
        break;
      case 'deep-howl':
        // Neptune deep polar radio howl
        makeSweep(260 + Math.random() * 120, 110 + Math.random() * 60, 1.8, 'sawtooth', 0.075);
        break;
      case 'void':
      default:
        makeSweep(880 + Math.random() * 300, 620 + Math.random() * 180, 1.6, 'sine', 0.04);
        break;
    }
  }

  private spawnStochasticOvertone(): void {
    if (
      !this.ctx ||
      !this.orbitalBus ||
      this.isMuted ||
      !this.isRunning ||
      this.orbitalMix <= 0.01
    ) {
      return;
    }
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
    osc.detune.setValueAtTime((Math.random() - 0.5) * 14, now);

    const chimeFilter = ctx.createBiquadFilter();
    chimeFilter.type = 'lowpass';
    chimeFilter.frequency.setValueAtTime(Math.min(3400, freq * 2.4), now);

    const env = ctx.createGain();
    const effProx = this.lockedBodyId ? 0.85 : this.currentTelemetry.proximity;
    const peak = 0.05 * (0.45 + 0.55 * effProx);
    const attack = 0.7 + Math.random() * 0.8;
    const release = 2.0 + Math.random() * 1.8;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + attack + release);

    const stereo = ctx.createStereoPanner();
    stereo.pan.setValueAtTime((Math.random() - 0.5) * 1.3, now);

    osc.connect(chimeFilter);
    chimeFilter.connect(env);
    env.connect(stereo);
    stereo.connect(this.orbitalBus);

    osc.start(now);
    osc.stop(now + attack + release + 0.1);
  }

  public getStatus(): PlanetaryDroneStatus {
    return {
      isActive: this.isRunning,
      profile: this.currentProfile,
      lockedBodyId: this.lockedBodyId,
      currentFreqHz: Math.round(this.currentFundamentalHz * 100) / 100,
      proximityPct: Math.round(
        (this.lockedBodyId ? 0.85 : this.currentTelemetry.proximity) * 100
      ),
      distance3D: Math.round(this.currentTelemetry.distance3D * 10) / 10,
      lastRandomSeed: this.currentSeed,
      radioMix: this.radioMix,
      orbitalMix: this.orbitalMix,
      layerMode: this.layerMode,
    };
  }
}
