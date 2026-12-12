export type SolarVoiceAction =
  | {
      type: 'focus-body';
      bodyId: string;
      labelFr: string;
      zoomClose?: boolean;
      freezeSimulation?: boolean;
    }
  | {
      type: 'adjust-time-speed';
      mode: 'faster' | 'slower' | 'reset' | 'set' | 'reverse';
      value?: number;
    }
  | {
      type: 'adjust-rotation-speed';
      mode: 'faster' | 'slower' | 'cycle' | 'reset' | 'set';
      value?: number;
    }
  | {
      type: 'playback';
      state: 'play' | 'pause' | 'toggle';
    }
  | {
      type: 'camera';
      action: 'reset' | 'zoom-in' | 'zoom-out' | 'galaxy-view';
    }
  | {
      type: 'toggle-layer';
      layer: 'orbits' | 'moons' | 'dwarf-planets' | 'labels' | 'missions';
      visible?: boolean;
    };

export interface ParsedSolarVoiceCommand {
  action: SolarVoiceAction;
  spokenFeedback: string;
  displayLabel: string;
}

export interface SolarVoiceExample {
  phrase: string;
  label: string;
}

export const SOLAR_VOICE_EVENT = 'astroma:solar-voice-command';

let pendingSolarVoiceAction: SolarVoiceAction | null = null;

export function dispatchSolarVoiceCommand(action: SolarVoiceAction): void {
  pendingSolarVoiceAction = action;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<SolarVoiceAction>(SOLAR_VOICE_EVENT, { detail: action })
    );
  }
}

export function consumePendingSolarVoiceCommand(): SolarVoiceAction | null {
  const action = pendingSolarVoiceAction;
  pendingSolarVoiceAction = null;
  return action;
}

export function clearPendingSolarVoiceCommand(): void {
  pendingSolarVoiceAction = null;
}

export const SOLAR_VOICE_EXAMPLES: SolarVoiceExample[] = [
  { phrase: 'Zoom sur Mars', label: 'Cibler Mars' },
  { phrase: 'Zoom sur Saturne', label: 'Cibler Saturne' },
  { phrase: 'Observer Jupiter', label: 'Cibler Jupiter' },
  { phrase: 'Zoom sur la Terre', label: 'Cibler la Terre' },
  { phrase: 'Accélérer le temps', label: 'Vitesse +' },
  { phrase: 'Ralentir le temps', label: 'Vitesse -' },
  { phrase: 'Changer la vitesse de rotation des planètes', label: 'Rotation planètes' },
  { phrase: 'Accélérer la rotation des planètes', label: 'Rotation +' },
  { phrase: 'Mettre en pause', label: 'Pause 3D' },
  { phrase: 'Reprendre la simulation', label: 'Lecture 3D' },
  { phrase: 'Vue galactique', label: 'Voie Lactée' },
  { phrase: 'Recentrer la caméra', label: 'Vue Soleil' },
  { phrase: 'Masquer les orbites', label: 'Calque Orbites' },
  { phrase: 'Afficher les lunes', label: 'Calque Lunes' },
];

const BODY_ALIASES: Array<{ id: string; labelFr: string; aliases: string[] }> = [
  { id: 'sun', labelFr: 'le Soleil', aliases: ['soleil', 'sun'] },
  { id: 'mercury', labelFr: 'Mercure', aliases: ['mercure', 'mercury'] },
  { id: 'venus', labelFr: 'Vénus', aliases: ['venus'] },
  { id: 'earth', labelFr: 'la Terre', aliases: ['terre', 'earth'] },
  { id: 'mars', labelFr: 'Mars', aliases: ['mars'] },
  { id: 'jupiter', labelFr: 'Jupiter', aliases: ['jupiter'] },
  { id: 'saturn', labelFr: 'Saturne', aliases: ['saturne', 'saturn'] },
  { id: 'uranus', labelFr: 'Uranus', aliases: ['uranus'] },
  { id: 'neptune', labelFr: 'Neptune', aliases: ['neptune'] },
  { id: 'pluto', labelFr: 'Pluton', aliases: ['pluton', 'pluto'] },
  { id: 'ceres', labelFr: 'Cérès', aliases: ['ceres'] },
  { id: 'eris', labelFr: 'Éris', aliases: ['eris'] },
  { id: 'moon', labelFr: 'la Lune', aliases: ['lune', 'moon'] },
  { id: 'titan', labelFr: 'Titan', aliases: ['titan'] },
  { id: 'europa', labelFr: 'Europe', aliases: ['europe', 'europa'] },
  { id: 'io', labelFr: 'Io', aliases: ['io'] },
  { id: 'ganymede', labelFr: 'Ganymède', aliases: ['ganymede'] },
  { id: 'enceladus', labelFr: 'Encelade', aliases: ['encelade', 'enceladus'] },
  { id: 'phobos', labelFr: 'Phobos', aliases: ['phobos'] },
];

function normalizeForVoice(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/[^a-z0-9.\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasWholeWord(normText: string, word: string): boolean {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|\\s)${escaped}(?:$|\\s)`).test(normText);
}

function extractNumericMultiplier(normText: string): number | undefined {
  const match = normText.match(/(?:x|fois|a)?\s*(\d+(?:\.\d+)?)\s*(?:x|fois)?/);
  if (!match) return undefined;
  const parsed = Number(match[1]);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 10) return undefined;
  return parsed;
}

export function parseSolarVoiceCommand(
  rawTranscript: string
): ParsedSolarVoiceCommand | null {
  const norm = normalizeForVoice(rawTranscript);
  if (!norm) return null;

  // 1. Planet axial rotation speed commands (must check before general time speed)
  const mentionsRotation =
    norm.includes('rotation') ||
    norm.includes('tourner') ||
    norm.includes('tournent') ||
    norm.includes('spin');

  if (mentionsRotation) {
    const explicitNum = extractNumericMultiplier(norm);
    if (
      norm.includes('arret') ||
      norm.includes('stop') ||
      norm.includes('zero') ||
      explicitNum === 0
    ) {
      return {
        action: { type: 'adjust-rotation-speed', mode: 'set', value: 0 },
        spokenFeedback: 'Rotation axiale des planètes arrêtée',
        displayLabel: 'Rotation planètes : 0x',
      };
    }
    if (
      norm.includes('normal') ||
      norm.includes('defaut') ||
      norm.includes('reinitialiser')
    ) {
      return {
        action: { type: 'adjust-rotation-speed', mode: 'reset' },
        spokenFeedback: 'Vitesse de rotation des planètes réinitialisée',
        displayLabel: 'Rotation planètes : 1x',
      };
    }
    if (
      norm.includes('accelerer') ||
      norm.includes('augmenter') ||
      norm.includes('plus vite') ||
      norm.includes('rapide')
    ) {
      return {
        action: { type: 'adjust-rotation-speed', mode: 'faster' },
        spokenFeedback: 'Accélération de la rotation des planètes',
        displayLabel: 'Rotation planètes +',
      };
    }
    if (
      norm.includes('ralentir') ||
      norm.includes('diminuer') ||
      norm.includes('moins vite') ||
      norm.includes('lent')
    ) {
      return {
        action: { type: 'adjust-rotation-speed', mode: 'slower' },
        spokenFeedback: 'Ralentissement de la rotation des planètes',
        displayLabel: 'Rotation planètes -',
      };
    }
    if (explicitNum !== undefined) {
      return {
        action: { type: 'adjust-rotation-speed', mode: 'set', value: explicitNum },
        spokenFeedback: `Vitesse de rotation réglée à ${explicitNum} fois`,
        displayLabel: `Rotation planètes : ${explicitNum}x`,
      };
    }
    return {
      action: { type: 'adjust-rotation-speed', mode: 'cycle' },
      spokenFeedback: 'Changement de la vitesse de rotation des planètes',
      displayLabel: 'Changement vitesse de rotation',
    };
  }

  // 2. Time / Orbital Simulation Speed commands
  const mentionsTimeOrSpeed =
    norm.includes('temps') ||
    norm.includes('vitesse') ||
    norm.includes('simulation') ||
    norm.includes('horloge') ||
    norm.includes('orbite');

  if (
    norm.includes('accelerer') ||
    (mentionsTimeOrSpeed &&
      (norm.includes('augmenter') ||
        norm.includes('plus vite') ||
        norm.includes('rapide')))
  ) {
    return {
      action: { type: 'adjust-time-speed', mode: 'faster' },
      spokenFeedback: 'Accélération du temps de simulation',
      displayLabel: 'Accélérer le temps',
    };
  }

  if (
    norm.includes('ralentir') ||
    (mentionsTimeOrSpeed &&
      (norm.includes('diminuer') ||
        norm.includes('moins vite') ||
        norm.includes('reduire') ||
        norm.includes('lent')))
  ) {
    return {
      action: { type: 'adjust-time-speed', mode: 'slower' },
      spokenFeedback: 'Ralentissement du temps de simulation',
      displayLabel: 'Ralentir le temps',
    };
  }

  if (
    norm.includes('inverser le temps') ||
    norm.includes('reculer dans le temps')
  ) {
    return {
      action: { type: 'adjust-time-speed', mode: 'reverse' },
      spokenFeedback: 'Inversion du flux temporel',
      displayLabel: 'Inverser le temps',
    };
  }

  if (
    mentionsTimeOrSpeed &&
    (norm.includes('normal') || norm.includes('reinitialiser') || norm.includes('changer'))
  ) {
    const explicitNum = extractNumericMultiplier(norm);
    if (explicitNum !== undefined) {
      return {
        action: { type: 'adjust-time-speed', mode: 'set', value: explicitNum },
        spokenFeedback: `Vitesse de simulation réglée à ${explicitNum} fois`,
        displayLabel: `Vitesse temps : ${explicitNum}x`,
      };
    }
    if (norm.includes('changer')) {
      return {
        action: { type: 'adjust-time-speed', mode: 'faster' },
        spokenFeedback: 'Modification de la vitesse temporelle',
        displayLabel: 'Changer vitesse du temps',
      };
    }
    return {
      action: { type: 'adjust-time-speed', mode: 'reset' },
      spokenFeedback: 'Vitesse du temps rétablie à la normale',
      displayLabel: 'Temps normal (1x)',
    };
  }

  // 3. Playback controls (Pause / Play)
  if (
    hasWholeWord(norm, 'pause') ||
    norm.includes('mettre en pause') ||
    norm.includes('figer') ||
    norm.includes('arreter la simulation') ||
    norm.includes('stopper la simulation')
  ) {
    return {
      action: { type: 'playback', state: 'pause' },
      spokenFeedback: 'Simulation mise en pause',
      displayLabel: 'Pause simulation',
    };
  }

  if (
    norm.includes('reprendre') ||
    norm.includes('relancer') ||
    norm.includes('demarrer la simulation') ||
    norm.includes('lecture simulation') ||
    hasWholeWord(norm, 'play')
  ) {
    return {
      action: { type: 'playback', state: 'play' },
      spokenFeedback: 'Reprise de la simulation',
      displayLabel: 'Lecture simulation',
    };
  }

  // 4. Celestial Body Focus / Zoom commands ("Zoom sur Mars", "Observer Saturne", etc.)
  const isFocusIntent =
    norm.includes('zoom') ||
    norm.includes('focus') ||
    norm.includes('focalis') ||
    norm.includes('approch') ||
    norm.includes('rapproch') ||
    norm.includes('cibl') ||
    norm.includes('centr') ||
    norm.includes('observ') ||
    norm.includes('voir') ||
    norm.includes('montr') ||
    norm.includes('aller sur');

  if (isFocusIntent) {
    for (const body of BODY_ALIASES) {
      for (const alias of body.aliases) {
        if (hasWholeWord(norm, alias)) {
          return {
            action: {
              type: 'focus-body',
              bodyId: body.id,
              labelFr: body.labelFr,
              zoomClose: true,
              freezeSimulation: false,
            },
            spokenFeedback: `Zoom sur ${body.labelFr}`,
            displayLabel: `Zoom sur ${body.labelFr}`,
          };
        }
      }
    }
  }

  // 5. Camera navigation commands (Reset, Galaxy, Zoom in/out)
  if (
    norm.includes('vue galactique') ||
    norm.includes('voie lactee') ||
    norm.includes('galaxie')
  ) {
    return {
      action: { type: 'camera', action: 'galaxy-view' },
      spokenFeedback: 'Ouverture de la vue galactique',
      displayLabel: 'Vue galactique',
    };
  }

  if (
    norm.includes('recentrer') ||
    norm.includes('reinitialiser la vue') ||
    norm.includes('reinitialiser la camera') ||
    norm.includes('vue globale') ||
    norm.includes('vue d ensemble')
  ) {
    return {
      action: { type: 'camera', action: 'reset' },
      spokenFeedback: 'Recentrage de la caméra sur le Soleil',
      displayLabel: 'Recentrer la caméra',
    };
  }

  if (norm.includes('dezoom') || norm.includes('reculer') || norm.includes('eloigner')) {
    return {
      action: { type: 'camera', action: 'zoom-out' },
      spokenFeedback: 'Éloignement de la caméra',
      displayLabel: 'Dézoomer',
    };
  }

  if (hasWholeWord(norm, 'zoom') || norm.includes('zoomer') || norm.includes('avancer')) {
    return {
      action: { type: 'camera', action: 'zoom-in' },
      spokenFeedback: 'Rapprochement de la caméra',
      displayLabel: 'Zoomer',
    };
  }

  // 6. Layer Toggles (Orbits, Moons, Dwarf Planets, Labels, Missions)
  const wantShow =
    norm.includes('afficher') || norm.includes('montrer') || norm.includes('activer');
  const wantHide =
    norm.includes('masquer') || norm.includes('cacher') || norm.includes('desactiver');
  const explicitVisible = wantShow ? true : wantHide ? false : undefined;

  if (norm.includes('orbite')) {
    return {
      action: { type: 'toggle-layer', layer: 'orbits', visible: explicitVisible },
      spokenFeedback:
        explicitVisible === false
          ? 'Orbites masquées'
          : explicitVisible === true
          ? 'Orbites affichées'
          : 'Basculement des orbites',
      displayLabel: 'Orbites',
    };
  }

  if (norm.includes('planete naine') || norm.includes('planetes naines')) {
    return {
      action: {
        type: 'toggle-layer',
        layer: 'dwarf-planets',
        visible: explicitVisible,
      },
      spokenFeedback:
        explicitVisible === false
          ? 'Planètes naines masquées'
          : explicitVisible === true
          ? 'Planètes naines affichées'
          : 'Basculement des planètes naines',
      displayLabel: 'Planètes naines',
    };
  }

  if (norm.includes('lune') || norm.includes('satellites naturels')) {
    return {
      action: { type: 'toggle-layer', layer: 'moons', visible: explicitVisible },
      spokenFeedback:
        explicitVisible === false
          ? 'Lunes masquées'
          : explicitVisible === true
          ? 'Lunes affichées'
          : 'Basculement des lunes',
      displayLabel: 'Lunes',
    };
  }

  if (norm.includes('etiquette') || norm.includes('label') || norm.includes('noms')) {
    return {
      action: { type: 'toggle-layer', layer: 'labels', visible: explicitVisible },
      spokenFeedback:
        explicitVisible === false
          ? 'Étiquettes masquées'
          : explicitVisible === true
          ? 'Étiquettes affichées'
          : 'Basculement des étiquettes',
      displayLabel: 'Étiquettes',
    };
  }

  if (norm.includes('sonde') || norm.includes('trajectoire')) {
    return {
      action: { type: 'toggle-layer', layer: 'missions', visible: explicitVisible },
      spokenFeedback:
        explicitVisible === false
          ? 'Sondes masquées'
          : explicitVisible === true
          ? 'Sondes affichées'
          : 'Basculement des sondes spatiales',
      displayLabel: 'Sondes spatiales',
    };
  }

  return null;
}
