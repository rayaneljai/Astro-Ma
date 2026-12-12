export type TelescopeReticleStyle =
  | 'apo-classic'
  | 'hubble-spider'
  | 'jwst-hex'
  | 'elt-adaptive'
  | 'chronos-quantum';

export interface TelescopeSkin {
  id: string;
  nameFr: string;
  nameEn: string;
  subtitleFr: string;
  subtitleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  requiredPhotons: number;
  reticleStyle: TelescopeReticleStyle;
  primaryColor: string;
  secondaryColor: string;
  photonMultiplier: number;
}

export interface ArPhotonProgress {
  totalPhotons: number;
  equippedSkinId: string;
  constellationPhotons: Record<string, number>;
  capturesCount: number;
}

export const AR_PHOTON_STORAGE_KEY = 'astroma_ar_photon_progress_v1';

export const TELESCOPE_SKINS: TelescopeSkin[] = [
  {
    id: 'apo-classic',
    nameFr: 'Réfracteur APO Classique',
    nameEn: 'Classic APO Refractor',
    subtitleFr: 'Viseur cyan calibré · Standard',
    subtitleEn: 'Calibrated cyan reticle · Standard',
    descriptionFr:
      'Optique achromatique nette avec réticule circulaire cyan et repères cardinaux de précision.',
    descriptionEn:
      'Crisp apochromatic optics with circular cyan reticle and precision cardinal ticks.',
    requiredPhotons: 0,
    reticleStyle: 'apo-classic',
    primaryColor: '#22d3ee',
    secondaryColor: '#38bdf8',
    photonMultiplier: 1,
  },
  {
    id: 'hubble-gold',
    nameFr: 'Optique Spatiale Hubble',
    nameEn: 'Hubble Space Optics',
    subtitleFr: 'Aigrettes dorées 4 axes · ×1,25 Photons',
    subtitleEn: '4-vane gold diffraction · 1.25× Photons',
    descriptionFr:
      'Miroir primaire 2,4 m avec croisillon de diffraction doré et cadre de télémétrie orbitale.',
    descriptionEn:
      '2.4m primary mirror profile with warm gold diffraction spider vanes and orbital frame.',
    requiredPhotons: 150,
    reticleStyle: 'hubble-spider',
    primaryColor: '#fbbf24',
    secondaryColor: '#f59e0b',
    photonMultiplier: 1.25,
  },
  {
    id: 'jwst-hex',
    nameFr: 'Miroir Hexagonal James Webb',
    nameEn: 'James Webb Hexagonal Mirror',
    subtitleFr: 'Alvéole béryllium-or 18 segments · ×1,5 Photons',
    subtitleEn: '18-segment gold honeycomb · 1.5× Photons',
    descriptionFr:
      'Superpose une géométrie hexagonale dorée infrarouge inspirée des 18 segments du JWST.',
    descriptionEn:
      'Projects an infrared gold hexagonal aperture inspired by JWST’s 18 beryllium mirror segments.',
    requiredPhotons: 400,
    reticleStyle: 'jwst-hex',
    primaryColor: '#facc15',
    secondaryColor: '#fb923c',
    photonMultiplier: 1.5,
  },
  {
    id: 'elt-atacama',
    nameFr: 'Observatoire ELT Atacama',
    nameEn: 'ELT Atacama Adaptive Optics',
    subtitleFr: 'Optique adaptative multi-anneaux · ×1,75 Photons',
    subtitleEn: 'Multi-ring adaptive optics · 1.75× Photons',
    descriptionFr:
      'Réticule bleu cobalt haute résolution avec anneaux d’optique adaptative et graduation angulaire.',
    descriptionEn:
      'High-resolution cobalt reticle with laser adaptive-optics rings and angular graduations.',
    requiredPhotons: 750,
    reticleStyle: 'elt-adaptive',
    primaryColor: '#60a5fa',
    secondaryColor: '#818cf8',
    photonMultiplier: 1.75,
  },
  {
    id: 'chronos-quantum',
    nameFr: 'Interféromètre Quantique Chronos',
    nameEn: 'Chronos Quantum Interferometer',
    subtitleFr: 'Réseau harmonique émeraude · ×2 Photons',
    subtitleEn: 'Emerald harmonic array · 2× Photons',
    descriptionFr:
      'Viseur interférométrique double axe avec anneaux harmoniques et amplification photonique maximale.',
    descriptionEn:
      'Dual-axis interferometric HUD with harmonic phase rings and maximum photon gain.',
    requiredPhotons: 1200,
    reticleStyle: 'chronos-quantum',
    primaryColor: '#34d399',
    secondaryColor: '#c084fc',
    photonMultiplier: 2,
  },
];

export const MAX_PHOTON_MILESTONE =
  TELESCOPE_SKINS[TELESCOPE_SKINS.length - 1].requiredPhotons;

export function getDefaultArPhotonProgress(): ArPhotonProgress {
  return {
    totalPhotons: 0,
    equippedSkinId: 'apo-classic',
    constellationPhotons: {},
    capturesCount: 0,
  };
}

export function loadArPhotonProgress(): ArPhotonProgress {
  if (typeof window === 'undefined') return getDefaultArPhotonProgress();
  try {
    const raw = window.localStorage.getItem(AR_PHOTON_STORAGE_KEY);
    if (!raw) return getDefaultArPhotonProgress();
    const parsed = JSON.parse(raw) as Partial<ArPhotonProgress>;
    const totalPhotons =
      typeof parsed.totalPhotons === 'number' && Number.isFinite(parsed.totalPhotons)
        ? Math.max(0, Math.round(parsed.totalPhotons))
        : 0;
    const validSkin = TELESCOPE_SKINS.find(
      (s) => s.id === parsed.equippedSkinId && totalPhotons >= s.requiredPhotons
    );
    return {
      totalPhotons,
      equippedSkinId: validSkin ? validSkin.id : 'apo-classic',
      constellationPhotons:
        parsed.constellationPhotons && typeof parsed.constellationPhotons === 'object'
          ? parsed.constellationPhotons
          : {},
      capturesCount:
        typeof parsed.capturesCount === 'number' && Number.isFinite(parsed.capturesCount)
          ? Math.max(0, Math.round(parsed.capturesCount))
          : 0,
    };
  } catch {
    return getDefaultArPhotonProgress();
  }
}

export function saveArPhotonProgress(progress: ArPhotonProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AR_PHOTON_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore quota errors
  }
}

export function getUnlockedSkins(totalPhotons: number): TelescopeSkin[] {
  return TELESCOPE_SKINS.filter((skin) => totalPhotons >= skin.requiredPhotons);
}

export function getNextLockedSkin(totalPhotons: number): TelescopeSkin | null {
  return TELESCOPE_SKINS.find((skin) => totalPhotons < skin.requiredPhotons) ?? null;
}

export function getSkinById(id: string): TelescopeSkin {
  return TELESCOPE_SKINS.find((s) => s.id === id) ?? TELESCOPE_SKINS[0];
}
