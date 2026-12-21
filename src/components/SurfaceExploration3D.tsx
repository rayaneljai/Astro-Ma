import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  ArrowLeft,
  Compass,
  Eye,
  Navigation,
  Sparkles,
  ChevronRight,
  Maximize,
  Minimize,
} from 'lucide-react';
import { ROVERS_DATA } from '../data/solarSystemData';
import { soundEngine } from '../utils/audio';
import { createPlanetPanorama } from '../utils/surfacePanoramas';
import { useSettings } from '../context/SettingsContext';
import { recordPlanetExploration } from '../data/careerChallengesData';
import { setActiveSurfacePlanet } from '../services/spaceWeatherService';

interface SurfaceExploration3DProps {
  onBack: () => void;
  initialPlanetId?: string;
}

export type SurfaceTarget = 
  | 'mercury' 
  | 'venus' 
  | 'earth' 
  | 'moon' 
  | 'mars' 
  | 'jupiter' 
  | 'saturn' 
  | 'uranus' 
  | 'neptune'
  | 'pluto'
  | 'ceres'
  | 'eris'
  | 'haumea'
  | 'makemake'
  | 'io'
  | 'europa'
  | 'ganymede'
  | 'titan'
  | 'enceladus'
  | 'phobos'
  | 'triton';

interface SurfaceConfig {
  id: SurfaceTarget;
  name: string;
  type: 'Tellurique' | 'Gazeuse' | 'Glaces' | 'Satellite Naturel' | 'Planète Naine';
  locationName: string;
  gravityVal: number; // m/s^2
  gravityG: string;
  gravityLabel: string;
  temp: string;
  pressure: string;
  jumpImpulse: number;
  fallAccel: number;
  walkSpeed: number;
  groundColor: number;
  groundTextureType: 'rock' | 'sand' | 'lava' | 'ice' | 'cloud' | 'regolith' | 'cobblestone' | 'cryo';
  description: string;
  sensation: string;
}

const SURFACES_CATALOG: Record<SurfaceTarget, SurfaceConfig> = {
  mercury: {
    id: 'mercury',
    name: 'Mercure',
    type: 'Tellurique',
    locationName: 'Bassin Caloris',
    gravityVal: 3.70,
    gravityG: '0.38 g',
    gravityLabel: 'Faible gravité',
    temp: '+178 °C (jour +430°C / nuit -180°C)',
    pressure: '10⁻¹² hPa (Exosphère ténue)',
    jumpImpulse: 10.5,
    fallAccel: 4.8,
    walkSpeed: 13.0,
    groundColor: 0x5a5854,
    groundTextureType: 'rock',
    description: 'Plaine basaltique sombre criblée de cratères géants avec falaises tectoniques et Soleil aveuglant.',
    sensation: 'Rebonds amples et sensation de légèreté aérienne.',
  },
  venus: {
    id: 'venus',
    name: 'Vénus',
    type: 'Tellurique',
    locationName: 'Plaine volcanique de Lavinia',
    gravityVal: 8.87,
    gravityG: '0.90 g',
    gravityLabel: 'Gravité terrestre dense',
    temp: '+465 °C (fournaise permanente)',
    pressure: '93 000 hPa (92 atm - écrasante)',
    jumpImpulse: 7.2,
    fallAccel: 9.0,
    walkSpeed: 10.5,
    groundColor: 0x784918,
    groundTextureType: 'lava',
    description: 'Roches volcaniques sombres sous un ciel de soufre bouillonnant et une pression abyssale.',
    sensation: 'Gravité semblable à la Terre mais résistance atmosphérique suffocante.',
  },
  earth: {
    id: 'earth',
    name: 'La Terre (New York)',
    type: 'Tellurique',
    locationName: 'New York, États-Unis — Central Park & Gratte-ciels de Manhattan',
    gravityVal: 9.81,
    gravityG: '1.00 g (Référence)',
    gravityLabel: 'Gravité standard',
    temp: '+21 °C (Manhattan, New York)',
    pressure: '1 013 hPa (1 atm)',
    jumpImpulse: 7.0,
    fallAccel: 10.0,
    walkSpeed: 11.5,
    groundColor: 0x166534,
    groundTextureType: 'cobblestone',
    description: "Immersion à New York au cœur de Central Park : admirez les grattes-ciels iconiques de Manhattan (One World Trade Center, Empire State Building, Chrysler Building), les allées bordées d'arbres, promeneurs, joggeurs et chiens de compagnie.",
    sensation: "Gravité terrestre standard (1.00 g), foulée naturelle entre pelouses verdoyantes et parois de verre vertigineuses.",
  },
  moon: {
    id: 'moon',
    name: 'La Lune',
    type: 'Satellite Naturel',
    locationName: 'Mer de la Sérénité / Rima Hadley (Apollo 15)',
    gravityVal: 1.62,
    gravityG: '0.16 g',
    gravityLabel: 'Microgravité lunaire très faible',
    temp: '-23 °C (Moyenne)',
    pressure: '0.00 hPa (Vide spatial)',
    jumpImpulse: 15.0,
    fallAccel: 2.2,
    walkSpeed: 14.5,
    groundColor: 0x737373,
    groundTextureType: 'regolith',
    description: 'Poussière fine de régolithe, cratères silencieux et Terre majestueuse flottant au-dessus des collines.',
    sensation: 'Bonds spectaculaires au ralenti, descente très lente et flottaison quasi-onirique.',
  },
  mars: {
    id: 'mars',
    name: 'Mars',
    type: 'Tellurique',
    locationName: 'Cratère Jezero (Site du rover Perseverance)',
    gravityVal: 3.72,
    gravityG: '0.38 g',
    gravityLabel: 'Gravité martienne légère',
    temp: '-55 °C',
    pressure: '6.1 hPa (0.006 atm)',
    jumpImpulse: 10.5,
    fallAccel: 4.8,
    walkSpeed: 12.8,
    groundColor: 0x9c3d1f,
    groundTextureType: 'sand',
    description: 'Sables riches en oxyde de fer rouillé, galets polis par d\'anciens fleuves et dunes ondulantes.',
    sensation: 'Foulée souple et allongée avec un rebond martien dynamique.',
  },
  jupiter: {
    id: 'jupiter',
    name: 'Jupiter',
    type: 'Gazeuse',
    locationName: 'Pont d\'observation atmosphérique (Pont Convectif)',
    gravityVal: 24.79,
    gravityG: '2.53 g (Écrasante)',
    gravityLabel: 'Hypergravité extrême',
    temp: '-145 °C (au sommet des nuages)',
    pressure: '2 000 hPa (progressive vers les profondeurs)',
    jumpImpulse: 3.5,
    fallAccel: 24.0,
    walkSpeed: 7.2,
    groundColor: 0xb45309,
    groundTextureType: 'cloud',
    description: 'Terrasse d\'observation flottante au-dessus des vortex titanesques et de la Grande Tache Rouge.',
    sensation: 'Poids colossal écrasant les jambes, sauts minimes, foulée lourde et impact brutal au sol.',
  },
  saturn: {
    id: 'saturn',
    name: 'Saturne',
    type: 'Gazeuse',
    locationName: 'Deck flottant des Nuages Dorés',
    gravityVal: 10.44,
    gravityG: '1.06 g',
    gravityLabel: 'Gravité modérée',
    temp: '-178 °C',
    pressure: '1 400 hPa',
    jumpImpulse: 6.8,
    fallAccel: 10.8,
    walkSpeed: 11.0,
    groundColor: 0xd97706,
    groundTextureType: 'cloud',
    description: 'Vapeurs d\'ammoniac dorées dominées par l\'immense arche lumineuse des anneaux de glace.',
    sensation: 'Pesanteur proche de la Terre avec une légère sensation de lourdeur.',
  },
  uranus: {
    id: 'uranus',
    name: 'Uranus',
    type: 'Glaces',
    locationName: 'Plateforme boréale inclinée à 98°',
    gravityVal: 8.87,
    gravityG: '0.90 g',
    gravityLabel: 'Gravité légère',
    temp: '-197 °C (glaciale)',
    pressure: '1 200 hPa',
    jumpImpulse: 7.2,
    fallAccel: 9.0,
    walkSpeed: 11.2,
    groundColor: 0x0891b2,
    groundTextureType: 'ice',
    description: 'Brumes cyan de méthane avec anneaux sombres étroits traversant la voûte céleste polaire.',
    sensation: 'Marche fluide et légère sous un vent froid permanent.',
  },
  neptune: {
    id: 'neptune',
    name: 'Neptune',
    type: 'Glaces',
    locationName: 'Front des Vents Supersoniques (Grande Tache Sombre)',
    gravityVal: 11.15,
    gravityG: '1.14 g',
    gravityLabel: 'Gravité soutenue',
    temp: '-201 °C',
    pressure: '1 500 hPa',
    jumpImpulse: 6.4,
    fallAccel: 11.5,
    walkSpeed: 10.2,
    groundColor: 0x1d4ed8,
    groundTextureType: 'cloud',
    description: 'Abîme azur balayé par des rafales à 2 000 km/h et nuages de cirrus de méthane étirés.',
    sensation: 'Poids sensible et fermeté des pas au milieu des tourbillons atmosphériques.',
  },
  pluto: {
    id: 'pluto',
    name: 'Pluton',
    type: 'Planète Naine',
    locationName: 'Plaine Spoutnik (Cœur Tombaugh Regio) & Monts Norgay',
    gravityVal: 0.62,
    gravityG: '0.06 g',
    gravityLabel: 'Microgravité de Kuiper',
    temp: '-229 °C',
    pressure: '0.01 hPa (Azote ténu)',
    jumpImpulse: 18.0,
    fallAccel: 1.25,
    walkSpeed: 15.0,
    groundColor: 0xb09884,
    groundTextureType: 'cryo',
    description: 'Glaciers convectifs d\'azote solide en polygones rosés bordés de pics de glace d\'eau aussi durs que du granit, sous l\'immense disque de Charon.',
    sensation: 'Bonds quasi-spatiaux au ralenti de plusieurs mètres sur une croûte cryogénique silencieuse.',
  },
  ceres: {
    id: 'ceres',
    name: 'Cérès',
    type: 'Planète Naine',
    locationName: 'Cratère Occator & Dépôts salins de Cerealia Facula',
    gravityVal: 0.28,
    gravityG: '0.03 g',
    gravityLabel: 'Microgravité extrême',
    temp: '-105 °C',
    pressure: '0.00 hPa (Vapeur d\'eau sporadique)',
    jumpImpulse: 20.0,
    fallAccel: 0.85,
    walkSpeed: 15.5,
    groundColor: 0x62636a,
    groundTextureType: 'regolith',
    description: 'Régolithe carboné sombre ponctué d\'efflorescences blanches de carbonate de sodium dans la ceinture principale d\'astéroïdes.',
    sensation: 'Impression d\'apesanteur maîtrisée : chaque impulsion propulse l\'astronaute dans un arc balistique très lent.',
  },
  eris: {
    id: 'eris',
    name: 'Éris',
    type: 'Planète Naine',
    locationName: 'Plateau glacé du Disque Dispersé (68 UA)',
    gravityVal: 0.82,
    gravityG: '0.08 g',
    gravityLabel: 'Très faible gravité',
    temp: '-243 °C',
    pressure: '0.00 hPa (Atmosphère gelée)',
    jumpImpulse: 17.0,
    fallAccel: 1.45,
    walkSpeed: 14.5,
    groundColor: 0x9aa6b5,
    groundTextureType: 'cryo',
    description: 'Désert d\'albédo record couvert de givre de méthane brillant sous un Soleil réduit à une étoile éclatante.',
    sensation: 'Foulée cristalline ultra-légère à la frontière glacée du Système solaire.',
  },
  haumea: {
    id: 'haumea',
    name: 'Hauméa',
    type: 'Planète Naine',
    locationName: 'Équateur cristallin (Rotation rapide 3,9 h)',
    gravityVal: 0.40,
    gravityG: '0.04 g',
    gravityLabel: 'Gravité variable (ellipsoïde)',
    temp: '-241 °C',
    pressure: '0.00 hPa (Vide spatial)',
    jumpImpulse: 19.0,
    fallAccel: 1.05,
    walkSpeed: 15.2,
    groundColor: 0x8d97a8,
    groundTextureType: 'cryo',
    description: 'Surface de glace d\'eau cristalline pure balayée par la rotation vertigineuse du monde ovoïde et surmontée de son fin anneau.',
    sensation: 'Légèreté extrême amplifiée par la force centrifuge équatoriale.',
  },
  makemake: {
    id: 'makemake',
    name: 'Makémaké',
    type: 'Planète Naine',
    locationName: 'Plaines rougeâtres de Tholins & Méthane gelé',
    gravityVal: 0.50,
    gravityG: '0.05 g',
    gravityLabel: 'Microgravité de Kuiper',
    temp: '-239 °C',
    pressure: '0.00 hPa (Trace de méthane)',
    jumpImpulse: 18.5,
    fallAccel: 1.15,
    walkSpeed: 14.8,
    groundColor: 0x9c4627,
    groundTextureType: 'rock',
    description: 'Paysage ocre-rouge sculpté par le rayonnement ultraviolet transformant le méthane en tholins sombres.',
    sensation: 'Sauts longs et flottants au-dessus d\'un sol rougeâtre glacé.',
  },
  io: {
    id: 'io',
    name: 'Io (Lune de Jupiter)',
    type: 'Satellite Naturel',
    locationName: 'Caldeira volcanique de Loki Patera',
    gravityVal: 1.80,
    gravityG: '0.18 g',
    gravityLabel: 'Microgravité jovienne active',
    temp: '-143 °C (lave à +1 600 °C)',
    pressure: '10⁻⁹ hPa (SO₂ volcanique)',
    jumpImpulse: 14.2,
    fallAccel: 2.5,
    walkSpeed: 14.0,
    groundColor: 0xa16207,
    groundTextureType: 'lava',
    description: 'Plaine de soufre jaune-orangé fissurée par des rivières de lave silicatée incandescentes sous le disque géant de Jupiter.',
    sensation: 'Bonds souples à faible gravité au-dessus d\'une croûte chaude animée par le chauffage de marée.',
  },
  europa: {
    id: 'europa',
    name: 'Europe (Lune de Jupiter)',
    type: 'Satellite Naturel',
    locationName: 'Chaînes de glace de Conamara Chaos',
    gravityVal: 1.31,
    gravityG: '0.13 g',
    gravityLabel: 'Très faible gravité glaciaire',
    temp: '-160 °C',
    pressure: '10⁻¹² hPa (Exosphère d\'oxygène)',
    jumpImpulse: 15.8,
    fallAccel: 1.9,
    walkSpeed: 14.5,
    groundColor: 0x94a3b8,
    groundTextureType: 'cryo',
    description: 'Banquise planétaire fracturée par d\'immenses crêtes rougeâtres recouvrant un océan liquide souterrain global.',
    sensation: 'Glisse et sauts légers sur une croûte de glace translucide sous Jupiter.',
  },
  ganymede: {
    id: 'ganymede',
    name: 'Ganymède (Lune de Jupiter)',
    type: 'Satellite Naturel',
    locationName: 'Sillons tectoniques de Galileo Regio',
    gravityVal: 1.43,
    gravityG: '0.15 g',
    gravityLabel: 'Faible gravité (plus grande lune)',
    temp: '-163 °C',
    pressure: '10⁻¹¹ hPa (O₂ ténu)',
    jumpImpulse: 15.2,
    fallAccel: 2.0,
    walkSpeed: 14.2,
    groundColor: 0x5b6472,
    groundTextureType: 'ice',
    description: 'Plus gros satellite du Système solaire : terrains anciens sombres entaillés de failles brillantes sous une faible aurore polaire.',
    sensation: 'Foulée aérienne confortable et sauts élevés dignes d\'une petite planète.',
  },
  titan: {
    id: 'titan',
    name: 'Titan (Lune de Saturne)',
    type: 'Satellite Naturel',
    locationName: 'Rivage de Kraken Mare (Mer de méthane)',
    gravityVal: 1.35,
    gravityG: '0.14 g',
    gravityLabel: 'Faible gravité & air épais',
    temp: '-179 °C',
    pressure: '1 467 hPa (1.45 atm — brume dense)',
    jumpImpulse: 15.4,
    fallAccel: 1.95,
    walkSpeed: 13.5,
    groundColor: 0x854d0e,
    groundTextureType: 'sand',
    description: 'Seule lune dotée d\'une atmosphère dense et de mers liquides de méthane et d\'éthane au pied de dunes d\'hydrocarbures ambrées.',
    sensation: 'Sensation unique : faible gravité permettant presque de planer dans une atmosphère plus épaisse que sur Terre.',
  },
  enceladus: {
    id: 'enceladus',
    name: 'Encelade (Lune de Saturne)',
    type: 'Satellite Naturel',
    locationName: 'Rayures du Tigre — Sulcus de Bagdad',
    gravityVal: 0.11,
    gravityG: '0.011 g',
    gravityLabel: 'Microgravité cryogénique extrême',
    temp: '-198 °C',
    pressure: '0.00 hPa (Puits de geysers H₂O)',
    jumpImpulse: 21.0,
    fallAccel: 0.65,
    walkSpeed: 16.0,
    groundColor: 0xcbd5e1,
    groundTextureType: 'cryo',
    description: 'Neige fraîche cristalline d\'albédo record d\'où jaillissent des geysers de glace alimentant l\'anneau E de Saturne.',
    sensation: 'Sauts vertigineux de plus de 20 mètres au ralenti face aux anneaux immenses de Saturne.',
  },
  phobos: {
    id: 'phobos',
    name: 'Phobos (Lune de Mars)',
    type: 'Satellite Naturel',
    locationName: 'Rebord du Cratère Stickney',
    gravityVal: 0.006,
    gravityG: '0.0006 g',
    gravityLabel: 'Quasi-apesanteur astéroïdale',
    temp: '-40 °C (face éclairée)',
    pressure: '0.00 hPa (Vide spatial)',
    jumpImpulse: 22.0,
    fallAccel: 0.45,
    walkSpeed: 16.5,
    groundColor: 0x44403c,
    groundTextureType: 'regolith',
    description: 'Petit satellite capturé strié de rainures profondes, dominé par l\'immense croissant ocre-rouge de la planète Mars.',
    sensation: 'Quasi-apesanteur : une simple impulsion soulève longuement le spationaute dans le vide.',
  },
  triton: {
    id: 'triton',
    name: 'Triton (Lune de Neptune)',
    type: 'Satellite Naturel',
    locationName: 'Terrains cantaloup & Geysers d\'azote',
    gravityVal: 0.78,
    gravityG: '0.08 g',
    gravityLabel: 'Microgravité cryogénique lointaine',
    temp: '-235 °C',
    pressure: '0.014 hPa (Azote glacial)',
    jumpImpulse: 17.2,
    fallAccel: 1.4,
    walkSpeed: 14.8,
    groundColor: 0x786a7a,
    groundTextureType: 'cryo',
    description: 'Croûte rose-gris sculptée comme l\'écorce d\'un melon, parcourue de panaches d\'azote gelé sous le disque bleu profond de Neptune.',
    sensation: 'Déplacement onirique en microgravité à plus de 4,5 milliards de kilomètres du Soleil.',
  },
};

// Shared deterministic terrain height function so terrain mesh, rocks, blended landmarks & physics match identically
function getGroundHeight(x: number, z: number, textureType: SurfaceConfig['groundTextureType']): number {
  if (textureType === 'cobblestone') {
    return Math.sin(x * 0.4) * Math.cos(z * 0.4) * 0.08 + Math.sin(x * 0.05) * 0.05;
  }
  if (textureType === 'regolith' || textureType === 'rock') {
    return (
      Math.sin(x * 0.02) * Math.cos(z * 0.02) * 2.8 +
      Math.sin(x * 0.06 + z * 0.04) * 1.05 +
      Math.sin(x * 0.15) * 0.32
    );
  }
  if (textureType === 'sand') {
    return Math.sin(x * 0.03 + z * 0.01) * 2.3 + Math.cos(z * 0.05) * 1.2;
  }
  if (textureType === 'cryo') {
    return (
      Math.sin(x * 0.022) * Math.cos(z * 0.022) * 2.1 +
      Math.cos(x * 0.07 - z * 0.05) * 0.65
    );
  }
  if (textureType === 'cloud') {
    return Math.sin(x * 0.04) * Math.cos(z * 0.04) * 1.1;
  }
  return Math.sin(x * 0.025) * Math.cos(z * 0.025) * 2.0 + Math.sin(x * 0.07) * 0.4;
}

// Procedural tileable diffuse + bump textures so walking over terrain gives sharp visual flow cues
function createSurfaceGroundTextures(
  textureType: SurfaceConfig['groundTextureType'],
  groundColorHex: number
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = size;
  diffCanvas.height = size;
  const dCtx = diffCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const baseColor = new THREE.Color(groundColorHex);
  const darker = baseColor.clone().multiplyScalar(0.76);
  const lighter = baseColor.clone().lerp(new THREE.Color(0xffffff), 0.2);

  dCtx.fillStyle = `#${baseColor.getHexString()}`;
  dCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random helper
  let seed = (groundColorHex % 9973) + 137;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  if (textureType === 'cobblestone') {
    // Central Park lush grass blades & soil speckles
    for (let i = 0; i < 2600; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const w = 1.5 + rand() * 3;
      const h = 3 + rand() * 5;
      dCtx.fillStyle = rand() > 0.5 ? `#${lighter.getHexString()}` : `#${darker.getHexString()}`;
      dCtx.globalAlpha = 0.28 + rand() * 0.25;
      dCtx.fillRect(x, y, w, h);
    }
    dCtx.globalAlpha = 1;
  } else if (textureType === 'sand') {
    // Wind-rippled sand dunes & oxidized pebbles
    for (let y = 0; y < size; y += 8) {
      const wave = Math.sin((y / size) * Math.PI * 8) * 10;
      dCtx.strokeStyle = `#${darker.getHexString()}`;
      dCtx.globalAlpha = 0.22;
      dCtx.lineWidth = 3;
      dCtx.beginPath();
      dCtx.moveTo(0, y);
      dCtx.bezierCurveTo(size * 0.33, y + wave, size * 0.66, y - wave, size, y);
      dCtx.stroke();

      bCtx.strokeStyle = '#9e9e9e';
      bCtx.globalAlpha = 0.35;
      bCtx.lineWidth = 3;
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.bezierCurveTo(size * 0.33, y + wave, size * 0.66, y - wave, size, y);
      bCtx.stroke();
    }
    for (let i = 0; i < 900; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1 + rand() * 3;
      dCtx.fillStyle = rand() > 0.45 ? `#${lighter.getHexString()}` : `#${darker.getHexString()}`;
      dCtx.globalAlpha = 0.35;
      dCtx.beginPath();
      dCtx.arc(x, y, r, 0, Math.PI * 2);
      dCtx.fill();
      bCtx.fillStyle = rand() > 0.5 ? '#c4c4c4' : '#585858';
      bCtx.globalAlpha = 0.45;
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }
    dCtx.globalAlpha = 1;
    bCtx.globalAlpha = 1;
  } else if (textureType === 'cryo' || textureType === 'ice') {
    // Polygonal convective ice cells & frost fractures
    for (let i = 0; i < 55; i++) {
      const cx = rand() * size;
      const cy = rand() * size;
      const rad = 18 + rand() * 44;
      dCtx.strokeStyle = `#${lighter.getHexString()}`;
      dCtx.globalAlpha = 0.28;
      dCtx.lineWidth = 2;
      dCtx.beginPath();
      dCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      dCtx.stroke();

      bCtx.strokeStyle = '#d4d4d4';
      bCtx.globalAlpha = 0.35;
      bCtx.lineWidth = 2.5;
      bCtx.beginPath();
      bCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      bCtx.stroke();
    }
    for (let i = 0; i < 850; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1 + rand() * 3.5;
      dCtx.fillStyle = rand() > 0.5 ? `#${lighter.getHexString()}` : `#${darker.getHexString()}`;
      dCtx.globalAlpha = 0.3;
      dCtx.fillRect(x, y, r, r);
    }
    dCtx.globalAlpha = 1;
    bCtx.globalAlpha = 1;
  } else if (textureType === 'lava') {
    // Basaltic sulfur-crusted cracks
    for (let i = 0; i < 42; i++) {
      let x = rand() * size;
      let y = rand() * size;
      dCtx.strokeStyle = `#${darker.getHexString()}`;
      dCtx.globalAlpha = 0.45;
      dCtx.lineWidth = 2 + rand() * 2;
      dCtx.beginPath();
      dCtx.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        x += (rand() - 0.5) * 65;
        y += (rand() - 0.5) * 65;
        dCtx.lineTo(x, y);
      }
      dCtx.stroke();
    }
    for (let i = 0; i < 700; i++) {
      dCtx.fillStyle = rand() > 0.5 ? `#${lighter.getHexString()}` : `#${darker.getHexString()}`;
      dCtx.globalAlpha = 0.25;
      dCtx.fillRect(rand() * size, rand() * size, 2 + rand() * 3, 2 + rand() * 3);
    }
    dCtx.globalAlpha = 1;
  } else if (textureType === 'cloud') {
    // Atmospheric deck banded turbulence & light deck grid lines
    for (let y = 0; y < size; y += 16) {
      dCtx.fillStyle = y % 32 === 0 ? `#${lighter.getHexString()}` : `#${darker.getHexString()}`;
      dCtx.globalAlpha = 0.2;
      dCtx.fillRect(0, y, size, 8);
    }
    for (let i = 0; i < 24; i++) {
      dCtx.strokeStyle = `#${lighter.getHexString()}`;
      dCtx.globalAlpha = 0.22;
      dCtx.lineWidth = 4;
      const y = rand() * size;
      dCtx.beginPath();
      dCtx.moveTo(0, y);
      dCtx.lineTo(size, y + (rand() - 0.5) * 20);
      dCtx.stroke();
    }
    dCtx.globalAlpha = 1;
  } else {
    // Regolith / rocky cratered crust
    for (let i = 0; i < 70; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 6 + rand() * 22;
      dCtx.fillStyle = `#${darker.getHexString()}`;
      dCtx.globalAlpha = 0.22;
      dCtx.beginPath();
      dCtx.arc(x, y, r, 0, Math.PI * 2);
      dCtx.fill();
      dCtx.strokeStyle = `#${lighter.getHexString()}`;
      dCtx.globalAlpha = 0.24;
      dCtx.lineWidth = 1.5;
      dCtx.stroke();

      bCtx.fillStyle = '#505050';
      bCtx.globalAlpha = 0.35;
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.strokeStyle = '#d0d0d0';
      bCtx.globalAlpha = 0.35;
      bCtx.lineWidth = 2;
      bCtx.stroke();
    }
    for (let i = 0; i < 1400; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1 + rand() * 2.8;
      dCtx.fillStyle = rand() > 0.45 ? `#${lighter.getHexString()}` : `#${darker.getHexString()}`;
      dCtx.globalAlpha = 0.36;
      dCtx.fillRect(x, y, r, r);
    }
    dCtx.globalAlpha = 1;
    bCtx.globalAlpha = 1;
  }

  const map = new THREE.CanvasTexture(diffCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(36, 36);
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(36, 36);

  return { map, bumpMap };
}

// Organic geological landmarks blended directly into each planet's surface color & slope
// so displacement/movement is immediately perceptible without artificial HUD markers
function buildSurfaceLandmarks(
  scene: THREE.Scene,
  surface: SurfaceConfig,
  isSoftwareGl: boolean
): Array<{ update: (dt: number, t: number) => void }> {
  const updaters: Array<{ update: (dt: number, t: number) => void }> = [];
  if (surface.id === 'earth') return updaters;

  const group = new THREE.Group();
  scene.add(group);

  const baseColor = new THREE.Color(surface.groundColor);
  const crestColor = baseColor.clone().lerp(new THREE.Color(0xffffff), surface.groundTextureType === 'cryo' ? 0.34 : 0.18);
  const hollowColor = baseColor.clone().multiplyScalar(0.62);
  const shelfColor = baseColor.clone().multiplyScalar(0.84);

  let seed = surface.id.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // For Gas / Ice Giant atmospheric decks: drifting layered vapor wisps across the deck for clear motion cues
  if (surface.type === 'Gazeuse' || surface.type === 'Glaces') {
    const wispCount = isSoftwareGl ? 32 : 70;
    const wispGeom = new THREE.PlaneGeometry(1, 1);
    wispGeom.rotateX(-Math.PI / 2);
    const wispMat = new THREE.MeshStandardMaterial({
      color: crestColor,
      transparent: true,
      opacity: 0.28,
      roughness: 0.9,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });

    const wisps: Array<{ mesh: THREE.Mesh; speed: number; baseZ: number }> = [];
    for (let i = 0; i < wispCount; i++) {
      const wx = (rand() - 0.5) * 280;
      const wz = (rand() - 0.5) * 280;
      const wy = getGroundHeight(wx, wz, surface.groundTextureType) + 0.14;
      const wMesh = new THREE.Mesh(wispGeom, wispMat);
      wMesh.position.set(wx, wy, wz);
      wMesh.scale.set(6 + rand() * 14, 1, 1.4 + rand() * 3.0);
      wMesh.rotation.y = (rand() - 0.5) * 0.25;
      group.add(wMesh);
      wisps.push({ mesh: wMesh, speed: 3.5 + rand() * 5.0, baseZ: wz });
    }

    // Subtle deck ridges embedded into the cloud floor
    const ridgeGeom = new THREE.CylinderGeometry(1.6, 2.8, 0.35, 10);
    const ridgeMat = new THREE.MeshStandardMaterial({
      color: shelfColor,
      roughness: 0.85,
      transparent: true,
      opacity: 0.72,
    });
    for (let i = 0; i < (isSoftwareGl ? 24 : 50); i++) {
      const rx = (rand() - 0.5) * 240;
      const rz = (rand() - 0.5) * 240;
      if (Math.hypot(rx, rz) < 4) continue;
      const ry = getGroundHeight(rx, rz, surface.groundTextureType);
      const rMesh = new THREE.Mesh(ridgeGeom, ridgeMat);
      rMesh.position.set(rx, ry + 0.05, rz);
      rMesh.scale.set(1.2 + rand() * 2.2, 0.7, 0.9 + rand() * 1.6);
      group.add(rMesh);
    }

    updaters.push({
      update: (dt) => {
        for (let i = 0; i < wisps.length; i++) {
          const item = wisps[i];
          item.mesh.position.x += item.speed * dt;
          if (item.mesh.position.x > 140) item.mesh.position.x = -140;
          item.mesh.position.y = getGroundHeight(item.mesh.position.x, item.baseZ, surface.groundTextureType) + 0.14;
        }
      },
    });
    return updaters;
  }

  // 1. FLUSH IMPACT CRATERS (blended ring berms + shaded crater bowls)
  const craterCount = isSoftwareGl ? 18 : 42;
  const bermMat = new THREE.MeshStandardMaterial({
    color: crestColor,
    roughness: 0.92,
    metalness: 0.04,
  });
  const bowlMat = new THREE.MeshStandardMaterial({
    color: hollowColor,
    roughness: 0.96,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });

  for (let i = 0; i < craterCount; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = 8 + Math.pow(rand(), 0.75) * 195;
    const cx = Math.cos(angle) * dist;
    const cz = Math.sin(angle) * dist;
    const radius = 1.4 + rand() * 4.8;
    const cy = getGroundHeight(cx, cz, surface.groundTextureType);

    const craterGroup = new THREE.Group();
    craterGroup.position.set(cx, cy - 0.05, cz);

    const rimGeom = new THREE.TorusGeometry(radius, radius * 0.14, 6, 18);
    rimGeom.rotateX(Math.PI / 2);
    const rim = new THREE.Mesh(rimGeom, bermMat);
    rim.scale.set(1, 0.45, 0.92 + rand() * 0.18);
    craterGroup.add(rim);

    const bowlGeom = new THREE.CircleGeometry(radius * 0.92, 16);
    bowlGeom.rotateX(-Math.PI / 2);
    const bowl = new THREE.Mesh(bowlGeom, bowlMat);
    bowl.position.y = 0.06;
    craterGroup.add(bowl);

    group.add(craterGroup);
  }

  // 2. STRATIFIED ROCK SHELVES / BASALT OR ICE SLABS (low profile, partially sunken into terrain)
  const slabCount = isSoftwareGl ? 32 : 85;
  const slabGeom = new THREE.CylinderGeometry(0.85, 1.35, 0.55, 7);
  const slabMat = new THREE.MeshStandardMaterial({
    color: shelfColor,
    roughness: surface.groundTextureType === 'cryo' ? 0.45 : 0.9,
    metalness: surface.groundTextureType === 'cryo' ? 0.12 : 0.04,
    flatShading: true,
  });

  for (let i = 0; i < slabCount; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = 5 + rand() * 185;
    const sx = Math.cos(angle) * dist;
    const sz = Math.sin(angle) * dist;
    const sy = getGroundHeight(sx, sz, surface.groundTextureType);
    const slab = new THREE.Mesh(slabGeom, slabMat);
    slab.position.set(sx, sy + 0.06, sz);
    slab.rotation.set((rand() - 0.5) * 0.22, rand() * Math.PI * 2, (rand() - 0.5) * 0.22);
    slab.scale.set(1 + rand() * 2.2, 0.6 + rand() * 0.9, 0.9 + rand() * 1.9);
    group.add(slab);
  }

  // 3. ORGANIC MINERAL / SALT / NITROGEN-FROST / VEIN PATCHES & SUBTLE BOOT TRACKS
  const patchCount = isSoftwareGl ? 28 : 68;
  const patchColor =
    surface.id === 'ceres'
      ? new THREE.Color(0xcbd5e1) // Bright sodium carbonate Cerealia Facula salt deposits
      : surface.id === 'pluto'
        ? new THREE.Color(0xe6d5c3) // Sputnik Planitia nitrogen frost
        : surface.id === 'mars'
          ? new THREE.Color(0xb4532a) // Wind-swept rust gravel streak
          : crestColor;

  const patchMat = new THREE.MeshStandardMaterial({
    color: patchColor,
    roughness: surface.groundTextureType === 'cryo' ? 0.4 : 0.92,
    transparent: true,
    opacity: surface.id === 'ceres' ? 0.72 : 0.48,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const patchGeom = new THREE.CircleGeometry(1, 10);
  patchGeom.rotateX(-Math.PI / 2);

  for (let i = 0; i < patchCount; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = 4 + rand() * 145;
    const px = Math.cos(angle) * dist;
    const pz = Math.sin(angle) * dist;
    const py = getGroundHeight(px, pz, surface.groundTextureType) + 0.08;
    const patch = new THREE.Mesh(patchGeom, patchMat);
    patch.position.set(px, py, pz);
    patch.rotation.z = rand() * Math.PI * 2;
    patch.scale.set(1.2 + rand() * 3.4, 1, 0.6 + rand() * 1.8);
    group.add(patch);
  }

  // Moon-specific geological phenomena (Volcanic fissures on Io, Cryo-plumes on Enceladus/Triton, Methane lakes on Titan)
  if (surface.id === 'io') {
    const lavaMat = new THREE.MeshBasicMaterial({ color: 0xff5a1f });
    const lavaGeom = new THREE.CircleGeometry(1, 14);
    lavaGeom.rotateX(-Math.PI / 2);
    for (let i = 0; i < 14; i++) {
      const lx = (rand() - 0.5) * 180;
      const lz = (rand() - 0.5) * 180;
      if (Math.hypot(lx, lz) < 7) continue;
      const ly = getGroundHeight(lx, lz, surface.groundTextureType) + 0.07;
      const pool = new THREE.Mesh(lavaGeom, lavaMat);
      pool.position.set(lx, ly, lz);
      pool.scale.set(2.2 + rand() * 4.5, 1, 1.4 + rand() * 3.0);
      group.add(pool);
    }
  } else if (surface.id === 'enceladus' || surface.id === 'triton') {
    const plumeCount = isSoftwareGl ? 36 : 90;
    const plumeCoords = new Float32Array(plumeCount * 3);
    for (let i = 0; i < plumeCount; i++) {
      const baseAngle = (i % 3) * ((Math.PI * 2) / 3) + 0.4;
      const vx = Math.cos(baseAngle) * 32 + (rand() - 0.5) * 6;
      const vz = Math.sin(baseAngle) * 32 + (rand() - 0.5) * 6;
      plumeCoords[i * 3] = vx;
      plumeCoords[i * 3 + 1] = getGroundHeight(vx, vz, surface.groundTextureType) + rand() * 24;
      plumeCoords[i * 3 + 2] = vz;
    }
    const pGeom = new THREE.BufferGeometry();
    pGeom.setAttribute('position', new THREE.BufferAttribute(plumeCoords, 3));
    const pMat = new THREE.PointsMaterial({
      color: surface.id === 'enceladus' ? 0xe0f2fe : 0xf1f5f9,
      size: 0.9,
      transparent: true,
      opacity: 0.78,
    });
    const plumePoints = new THREE.Points(pGeom, pMat);
    group.add(plumePoints);
    updaters.push({
      update: (dt) => {
        const attr = plumePoints.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < plumeCount; i++) {
          let y = attr.getY(i) + dt * 5.2;
          if (y > 28) y = 0.5;
          attr.setY(i, y);
        }
        attr.needsUpdate = true;
      },
    });
  } else if (surface.id === 'titan') {
    scene.fog = new THREE.FogExp2(0x7c3a0f, 0.0045);
    const lakeMat = new THREE.MeshStandardMaterial({
      color: 0x1e1308,
      roughness: 0.14,
      metalness: 0.35,
    });
    const lakeGeom = new THREE.CircleGeometry(1, 20);
    lakeGeom.rotateX(-Math.PI / 2);
    for (let i = 0; i < 7; i++) {
      const mx = (rand() - 0.5) * 160;
      const mz = (rand() - 0.5) * 160;
      if (Math.hypot(mx, mz) < 12) continue;
      const my = getGroundHeight(mx, mz, surface.groundTextureType) + 0.06;
      const lake = new THREE.Mesh(lakeGeom, lakeMat);
      lake.position.set(mx, my, mz);
      lake.scale.set(7 + rand() * 9, 1, 5 + rand() * 7);
      group.add(lake);
    }
  }

  // Subtle boot-print / rover tread trail leading gently away from the landing point (0,0)
  // tinted directly from the surface shade so it reads as an authentic ground imprint
  const trackMat = new THREE.MeshStandardMaterial({
    color: hollowColor,
    roughness: 0.95,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const trackGeom = new THREE.PlaneGeometry(0.28, 0.55);
  trackGeom.rotateX(-Math.PI / 2);
  for (let step = 1; step <= 26; step++) {
    const tx = Math.sin(step * 0.12) * 1.8 + (step % 2 === 0 ? -0.32 : 0.32);
    const tz = -step * 1.65;
    const ty = getGroundHeight(tx, tz, surface.groundTextureType) + 0.05;
    const track = new THREE.Mesh(trackGeom, trackMat);
    track.position.set(tx, ty, tz);
    track.rotation.y = Math.cos(step * 0.12) * 0.14;
    group.add(track);
  }

  return updaters;
}

// ==========================================
// 3D NEW YORK MANHATTAN & CENTRAL PARK BUILDER
// ==========================================
function buildNewYorkScene(scene: THREE.Scene, isSoftwareGl: boolean) {
  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  const entities: Array<{ update: (dt: number, t: number) => void }> = [];

  // 1. CENTRAL PARK PAVED PROMENADE (Pedestrian circular track)
  const promenadeGeom = new THREE.RingGeometry(24, 30, isSoftwareGl ? 36 : 64);
  promenadeGeom.rotateX(-Math.PI / 2);
  const promenadeMat = new THREE.MeshStandardMaterial({
    color: 0x334155, // slate paved walkway
    roughness: 0.85,
    metalness: 0.1,
  });
  const promenadeMesh = new THREE.Mesh(promenadeGeom, promenadeMat);
  promenadeMesh.position.y = 0.05;
  rootGroup.add(promenadeMesh);

  // 2. CENTRAL PARK TREES (Oak & Elm trees with trunks and lush crowns)
  const treeCount = isSoftwareGl ? 24 : 45;
  const trunkGeom = new THREE.CylinderGeometry(0.35, 0.5, 4.2, 7);
  const foliageGeom = new THREE.DodecahedronGeometry(2.2, 1);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
  const foliageMats = [
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 }), // Emerald green
    new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 }), // Forest green
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.75 }), // Fresh green
  ];

  for (let i = 0; i < treeCount; i++) {
    const angle = (i / treeCount) * Math.PI * 2 + Math.sin(i * 1.5) * 0.3;
    const radius = 12 + ((i * 19) % 55); // 12m to 67m
    if (radius > 23 && radius < 31) continue; // Keep walking path clear

    const tx = Math.cos(angle) * radius;
    const tz = Math.sin(angle) * radius;

    const treeGroup = new THREE.Group();
    treeGroup.position.set(tx, 0, tz);

    const trunk = new THREE.Mesh(trunkGeom, trunkMat);
    trunk.position.y = 2.1;
    treeGroup.add(trunk);

    const foliage1 = new THREE.Mesh(foliageGeom, foliageMats[i % 3]);
    foliage1.position.set(0, 4.6, 0);
    foliage1.scale.set(1.1, 1.2, 1.1);
    treeGroup.add(foliage1);

    const foliage2 = new THREE.Mesh(foliageGeom, foliageMats[(i + 1) % 3]);
    foliage2.position.set(0.6, 5.2, -0.4);
    foliage2.scale.set(0.85, 0.9, 0.85);
    treeGroup.add(foliage2);

    rootGroup.add(treeGroup);
  }

  // 3. CENTRAL PARK BENCHES & VICTORIAN LAMPPOSTS
  const benchCount = 8;
  const benchMatIron = new THREE.MeshStandardMaterial({ color: 0x064e3b, metalness: 0.7, roughness: 0.3 });
  const benchMatWood = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.7 });

  for (let i = 0; i < benchCount; i++) {
    const angle = (i / benchCount) * Math.PI * 2 + 0.2;
    const bx = Math.cos(angle) * 31.8;
    const bz = Math.sin(angle) * 31.8;

    const benchGroup = new THREE.Group();
    benchGroup.position.set(bx, 0.05, bz);
    benchGroup.rotation.y = -angle + Math.PI / 2;

    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 0.6), benchMatWood);
    seat.position.set(0, 0.45, 0);
    benchGroup.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 0.08), benchMatWood);
    back.position.set(0, 0.8, -0.28);
    benchGroup.add(back);

    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.6), benchMatIron);
    legL.position.set(-1.0, 0.225, 0);
    benchGroup.add(legL);

    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.6), benchMatIron);
    legR.position.set(1.0, 0.225, 0);
    benchGroup.add(legR);

    rootGroup.add(benchGroup);
  }

  // Lampposts
  const lamppostCount = 10;
  const postMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.4 });
  const lanternMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 0.8 });
  for (let i = 0; i < lamppostCount; i++) {
    const angle = (i / lamppostCount) * Math.PI * 2;
    const lx = Math.cos(angle) * 23.2;
    const lz = Math.sin(angle) * 23.2;

    const postGroup = new THREE.Group();
    postGroup.position.set(lx, 0, lz);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 4.0, 8), postMat);
    pole.position.y = 2.0;
    postGroup.add(pole);

    const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.5, 0.35), lanternMat);
    lantern.position.y = 4.1;
    postGroup.add(lantern);

    rootGroup.add(postGroup);
  }

  // 4. MANHATTAN 3D SKYSCRAPERS
  const skyScraperMaterials = [
    new THREE.MeshStandardMaterial({ color: 0x0f2744, metalness: 0.6, roughness: 0.2 }),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.3 }),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.4, roughness: 0.4 }),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.7, roughness: 0.2 }),
  ];

  // Featured 1: One World Trade Center (Freedom Tower)
  const wtcGroup = new THREE.Group();
  wtcGroup.position.set(20, 0, -170);
  const wtcBody = new THREE.Mesh(new THREE.CylinderGeometry(11, 16, 140, 8), skyScraperMaterials[0]);
  wtcBody.position.y = 70;
  wtcGroup.add(wtcBody);
  const wtcSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.8, 35, 8), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9 }));
  wtcSpire.position.y = 157.5;
  wtcGroup.add(wtcSpire);
  const wtcBeacon = new THREE.Mesh(new THREE.SphereGeometry(1.2, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  wtcBeacon.position.y = 175;
  wtcGroup.add(wtcBeacon);
  rootGroup.add(wtcGroup);

  // Featured 2: Empire State Building
  const esbGroup = new THREE.Group();
  esbGroup.position.set(160, 0, 30);
  const esbTier1 = new THREE.Mesh(new THREE.BoxGeometry(42, 50, 42), skyScraperMaterials[2]);
  esbTier1.position.y = 25;
  esbGroup.add(esbTier1);
  const esbTier2 = new THREE.Mesh(new THREE.BoxGeometry(32, 45, 32), skyScraperMaterials[1]);
  esbTier2.position.y = 72.5;
  esbGroup.add(esbTier2);
  const esbTier3 = new THREE.Mesh(new THREE.BoxGeometry(22, 40, 22), skyScraperMaterials[2]);
  esbTier3.position.y = 115;
  esbGroup.add(esbTier3);
  const esbMast = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.8, 25, 8), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8 }));
  esbMast.position.y = 147.5;
  esbGroup.add(esbMast);
  const esbSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.6, 20, 8), new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.9 }));
  esbSpire.position.y = 170;
  esbGroup.add(esbSpire);
  const esbBeacon = new THREE.Mesh(new THREE.SphereGeometry(1.5, 8, 8), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  esbBeacon.position.y = 180;
  esbGroup.add(esbBeacon);
  rootGroup.add(esbGroup);

  // Featured 3: Chrysler Building
  const chGroup = new THREE.Group();
  chGroup.position.set(-150, 0, 50);
  const chBody = new THREE.Mesh(new THREE.BoxGeometry(34, 110, 34), skyScraperMaterials[1]);
  chBody.position.y = 55;
  chGroup.add(chBody);
  const chCrown = new THREE.Mesh(new THREE.ConeGeometry(14, 25, 6), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.15 }));
  chCrown.position.y = 122.5;
  chGroup.add(chCrown);
  const chSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.7, 30, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9 }));
  chSpire.position.y = 150;
  chGroup.add(chSpire);
  rootGroup.add(chGroup);

  // Perimeter Midtown & Downtown Towers
  const towerCount = isSoftwareGl ? 14 : 26;
  for (let i = 0; i < towerCount; i++) {
    const angle = (i / towerCount) * Math.PI * 2 + 0.15;
    const dist = 140 + ((i * 31) % 60);
    const tx = Math.cos(angle) * dist;
    const tz = Math.sin(angle) * dist;

    const tw = 22 + ((i * 7) % 22);
    const td = 20 + ((i * 11) % 20);
    const th = 70 + ((i * 23) % 90);

    const bMesh = new THREE.Mesh(
      new THREE.BoxGeometry(tw, th, td),
      skyScraperMaterials[i % skyScraperMaterials.length]
    );
    bMesh.position.set(tx, th / 2, tz);
    rootGroup.add(bMesh);

    if (i % 2 === 0) {
      const roofBox = new THREE.Mesh(
        new THREE.BoxGeometry(tw * 0.45, 8, td * 0.45),
        skyScraperMaterials[1]
      );
      roofBox.position.set(tx, th + 4, tz);
      rootGroup.add(roofBox);
    }
  }

  // 5. 3D ENTITIES: NEW YORKERS (HUMANS) & PETS (DOGS)
  const skinTones = [0xf5d0b5, 0xdfa070, 0x8d5524, 0xc68642];
  const outfitTones = [0x1e3a8a, 0x991b1b, 0x065f46, 0x334155, 0xd97706, 0x0284c7];

  function createHuman(type: 'walker' | 'jogger' | 'sitter', seed: number) {
    const human = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: skinTones[seed % skinTones.length], roughness: 0.6 });
    const outfitMat = new THREE.MeshStandardMaterial({ color: outfitTones[seed % outfitTones.length], roughness: 0.7 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: type === 'jogger' ? 0x0f172a : 0x1e293b, roughness: 0.8 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, 0.28), outfitMat);
    torso.position.y = 1.25;
    human.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), skinMat);
    head.position.y = 1.75;
    human.add(head);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 8), outfitMat);
    cap.position.set(0, 1.9, 0);
    human.add(cap);

    const legGeom = new THREE.BoxGeometry(0.16, 0.75, 0.16);
    const leftLeg = new THREE.Mesh(legGeom, pantsMat);
    leftLeg.position.set(-0.14, 0.5, 0);
    human.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeom, pantsMat);
    rightLeg.position.set(0.14, 0.5, 0);
    human.add(rightLeg);

    const armGeom = new THREE.BoxGeometry(0.14, 0.6, 0.14);
    const leftArm = new THREE.Mesh(armGeom, outfitMat);
    leftArm.position.set(-0.35, 1.2, 0);
    human.add(leftArm);

    const rightArm = new THREE.Mesh(armGeom, outfitMat);
    rightArm.position.set(0.35, 1.2, 0);
    human.add(rightArm);

    if (type === 'sitter') {
      torso.position.y = 0.85;
      head.position.y = 1.35;
      cap.position.y = 1.5;
      leftLeg.rotation.x = Math.PI / 2;
      leftLeg.position.set(-0.14, 0.55, 0.35);
      rightLeg.rotation.x = Math.PI / 2;
      rightLeg.position.set(0.14, 0.55, 0.35);
      leftArm.position.y = 0.8;
      rightArm.position.y = 0.8;
    }

    return { human, leftLeg, rightLeg, leftArm, rightArm };
  }

  function createDog(furColor: number) {
    const dog = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: furColor, roughness: 0.8 });
    const noseMat = new THREE.MeshBasicMaterial({ color: 0x111827 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.55), furMat);
    body.position.y = 0.32;
    dog.add(body);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.22), furMat);
    head.position.set(0, 0.48, 0.32);
    dog.add(head);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.15), furMat);
    snout.position.set(0, 0.43, 0.48);
    dog.add(snout);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), noseMat);
    nose.position.set(0, 0.45, 0.56);
    dog.add(nose);

    const earL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.05), furMat);
    earL.position.set(-0.12, 0.48, 0.3);
    dog.add(earL);

    const earR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.05), furMat);
    earR.position.set(0.12, 0.48, 0.3);
    dog.add(earR);

    const legGeom = new THREE.CylinderGeometry(0.04, 0.04, 0.24, 6);
    const legFL = new THREE.Mesh(legGeom, furMat);
    legFL.position.set(-0.12, 0.12, 0.2);
    dog.add(legFL);

    const legFR = new THREE.Mesh(legGeom, furMat);
    legFR.position.set(0.12, 0.12, 0.2);
    dog.add(legFR);

    const legBL = new THREE.Mesh(legGeom, furMat);
    legBL.position.set(-0.12, 0.12, -0.2);
    dog.add(legBL);

    const legBR = new THREE.Mesh(legGeom, furMat);
    legBR.position.set(0.12, 0.12, -0.2);
    dog.add(legBR);

    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.26, 6), furMat);
    tail.position.set(0, 0.44, -0.32);
    tail.rotation.x = -Math.PI / 4;
    dog.add(tail);

    return { dog, legFL, legFR, legBL, legBR, tail };
  }

  // Dog Owner 1 + Golden Retriever
  {
    const { human, leftLeg, rightLeg, leftArm, rightArm } = createHuman('walker', 0);
    const { dog, legFL, legFR, legBL, legBR, tail } = createDog(0xd97706);
    dog.position.set(1.1, 0, 0.3);
    human.add(dog);

    const leash = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 1.2, 4),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    leash.position.set(0.7, 0.65, 0.2);
    leash.rotation.z = -Math.PI / 3;
    human.add(leash);

    rootGroup.add(human);

    let angle = 0.5;
    const pathRadius = 26.5;
    const speed = 0.06;

    entities.push({
      update: (dt, t) => {
        angle += dt * speed;
        human.position.set(Math.cos(angle) * pathRadius, 0.05, Math.sin(angle) * pathRadius);
        human.rotation.y = -angle - Math.PI / 2;

        const wCycle = t * 4;
        leftLeg.rotation.x = Math.sin(wCycle) * 0.4;
        rightLeg.rotation.x = -Math.sin(wCycle) * 0.4;
        leftArm.rotation.x = -Math.sin(wCycle) * 0.35;
        rightArm.rotation.x = Math.sin(wCycle) * 0.2;

        const dCycle = t * 8;
        legFL.rotation.x = Math.sin(dCycle) * 0.45;
        legBR.rotation.x = Math.sin(dCycle) * 0.45;
        legFR.rotation.x = -Math.sin(dCycle) * 0.45;
        legBL.rotation.x = -Math.sin(dCycle) * 0.45;
        tail.rotation.y = Math.sin(t * 12) * 0.5;
      }
    });
  }

  // Dog Owner 2 + Beagle / Puppy
  {
    const { human, leftLeg, rightLeg, leftArm, rightArm } = createHuman('walker', 3);
    const { dog, legFL, legFR, legBL, legBR, tail } = createDog(0x78350f);
    dog.position.set(-1.0, 0, 0.2);
    human.add(dog);

    const leash = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 1.1, 4),
      new THREE.MeshBasicMaterial({ color: 0x3b82f6 })
    );
    leash.position.set(-0.65, 0.65, 0.15);
    leash.rotation.z = Math.PI / 3;
    human.add(leash);

    rootGroup.add(human);

    let angle = 3.2;
    const pathRadius = 28.0;
    const speed = -0.055;

    entities.push({
      update: (dt, t) => {
        angle += dt * speed;
        human.position.set(Math.cos(angle) * pathRadius, 0.05, Math.sin(angle) * pathRadius);
        human.rotation.y = -angle + Math.PI / 2;

        const wCycle = t * 3.8;
        leftLeg.rotation.x = Math.sin(wCycle) * 0.4;
        rightLeg.rotation.x = -Math.sin(wCycle) * 0.4;
        rightArm.rotation.x = -Math.sin(wCycle) * 0.35;
        leftArm.rotation.x = Math.sin(wCycle) * 0.2;

        const dCycle = t * 7.5;
        legFL.rotation.x = Math.sin(dCycle) * 0.45;
        legBR.rotation.x = Math.sin(dCycle) * 0.45;
        legFR.rotation.x = -Math.sin(dCycle) * 0.45;
        legBL.rotation.x = -Math.sin(dCycle) * 0.45;
        tail.rotation.y = Math.sin(t * 14) * 0.6;
      }
    });
  }

  // New York Jogger 1
  {
    const { human, leftLeg, rightLeg, leftArm, rightArm } = createHuman('jogger', 1);
    rootGroup.add(human);

    let angle = 1.8;
    const pathRadius = 25.2;
    const speed = 0.14;

    entities.push({
      update: (dt, t) => {
        angle += dt * speed;
        human.position.set(Math.cos(angle) * pathRadius, 0.05, Math.sin(angle) * pathRadius);
        human.rotation.y = -angle - Math.PI / 2;

        const rCycle = t * 8.5;
        leftLeg.rotation.x = Math.sin(rCycle) * 0.65;
        rightLeg.rotation.x = -Math.sin(rCycle) * 0.65;
        leftArm.rotation.x = -Math.sin(rCycle) * 0.65;
        rightArm.rotation.x = Math.sin(rCycle) * 0.65;
        human.position.y = 0.05 + Math.abs(Math.sin(rCycle)) * 0.08;
      }
    });
  }

  // New York Jogger 2
  {
    const { human, leftLeg, rightLeg, leftArm, rightArm } = createHuman('jogger', 5);
    rootGroup.add(human);

    let angle = 4.8;
    const pathRadius = 29.2;
    const speed = -0.12;

    entities.push({
      update: (dt, t) => {
        angle += dt * speed;
        human.position.set(Math.cos(angle) * pathRadius, 0.05, Math.sin(angle) * pathRadius);
        human.rotation.y = -angle + Math.PI / 2;

        const rCycle = t * 8;
        leftLeg.rotation.x = Math.sin(rCycle) * 0.6;
        rightLeg.rotation.x = -Math.sin(rCycle) * 0.6;
        leftArm.rotation.x = -Math.sin(rCycle) * 0.6;
        rightArm.rotation.x = Math.sin(rCycle) * 0.6;
        human.position.y = 0.05 + Math.abs(Math.sin(rCycle)) * 0.07;
      }
    });
  }

  // Strolling New Yorker
  {
    const { human, leftLeg, rightLeg, leftArm, rightArm } = createHuman('walker', 2);
    rootGroup.add(human);

    let angle = 5.6;
    const pathRadius = 27.2;
    const speed = 0.045;

    entities.push({
      update: (dt, t) => {
        angle += dt * speed;
        human.position.set(Math.cos(angle) * pathRadius, 0.05, Math.sin(angle) * pathRadius);
        human.rotation.y = -angle - Math.PI / 2;

        const wCycle = t * 3.5;
        leftLeg.rotation.x = Math.sin(wCycle) * 0.35;
        rightLeg.rotation.x = -Math.sin(wCycle) * 0.35;
        leftArm.rotation.x = -Math.sin(wCycle) * 0.3;
        rightArm.rotation.x = Math.sin(wCycle) * 0.3;
      }
    });
  }

  // Park Bench Sitters
  {
    const { human: sitter1 } = createHuman('sitter', 4);
    const bAngle1 = 0.2;
    sitter1.position.set(Math.cos(bAngle1) * 31.8, 0.05, Math.sin(bAngle1) * 31.8);
    sitter1.rotation.y = -bAngle1 + Math.PI / 2;
    rootGroup.add(sitter1);

    const { human: sitter2 } = createHuman('sitter', 2);
    const bAngle2 = (3 / 8) * Math.PI * 2 + 0.2;
    sitter2.position.set(Math.cos(bAngle2) * 31.8, 0.05, Math.sin(bAngle2) * 31.8);
    sitter2.rotation.y = -bAngle2 + Math.PI / 2;
    rootGroup.add(sitter2);
  }

  return { rootGroup, entities };
}

export const SurfaceExploration3D: React.FC<SurfaceExploration3DProps> = ({
  onBack,
  initialPlanetId,
}) => {
  const { language, t, effectiveTheme } = useSettings();
  const isEn = language === 'en';
  const isLight = effectiveTheme === 'light';

  const initialKey = (initialPlanetId && initialPlanetId in SURFACES_CATALOG)
    ? (initialPlanetId as SurfaceTarget)
    : 'mars';

  const [mode, setMode] = useState<'dossier' | 'surface360'>(
    initialPlanetId ? 'surface360' : 'dossier'
  );
  const [selectedTarget, setSelectedTarget] = useState<SurfaceTarget>(initialKey);
  const [dossierFilter, setDossierFilter] = useState<'all' | 'planets' | 'moons' | 'dwarfs'>('all');

  useEffect(() => {
    if (selectedTarget) {
      setActiveSurfacePlanet(selectedTarget);
    }
    if (mode === 'surface360' && selectedTarget) {
      recordPlanetExploration(selectedTarget);
    }
  }, [mode, selectedTarget]);

  const getSurfaceDisplayName = (id: SurfaceTarget) => {
    if (!isEn) return SURFACES_CATALOG[id].name;
    const names: Record<SurfaceTarget, string> = {
      mercury: 'Mercury',
      venus: 'Venus',
      earth: 'Earth (New York)',
      moon: 'The Moon',
      mars: 'Mars',
      jupiter: 'Jupiter',
      saturn: 'Saturn',
      uranus: 'Uranus',
      neptune: 'Neptune',
      pluto: 'Pluto',
      ceres: 'Ceres',
      eris: 'Eris',
      haumea: 'Haumea',
      makemake: 'Makemake',
      io: 'Io (Moon of Jupiter)',
      europa: 'Europa (Moon of Jupiter)',
      ganymede: 'Ganymede (Moon of Jupiter)',
      titan: 'Titan (Moon of Saturn)',
      enceladus: 'Enceladus (Moon of Saturn)',
      phobos: 'Phobos (Moon of Mars)',
      triton: 'Triton (Moon of Neptune)',
    };
    return names[id] || SURFACES_CATALOG[id].name;
  };

  const getSurfaceType = (type: string) => {
    if (!isEn) return type;
    if (type === 'Tellurique') return 'Terrestrial';
    if (type === 'Gazeuse') return 'Gas Giant';
    if (type === 'Glaces') return 'Ice Giant';
    if (type === 'Satellite Naturel') return 'Natural Satellite';
    if (type === 'Planète Naine') return 'Dwarf Planet';
    return type;
  };

  // Telemetry HUD state
  const [playerCoords, setPlayerCoords] = useState({ x: 0, z: 0, heading: 0, altitude: 0, distance: 0 });
  const [cameraPitch, setCameraPitch] = useState<number>(0);
  const [isWalking, setIsWalking] = useState<boolean>(false);
  const [walkPhase, setWalkPhase] = useState<number>(0);
  const [isCinemaMode, setIsCinemaMode] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const toggleFullscreen = () => {
    soundEngine.playClickSound();
    if (!document.fullscreenElement) {
      canvasRef.current?.parentElement?.requestFullscreen?.().catch(() => {
        document.documentElement.requestFullscreen?.().catch(() => {});
      });
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  // Astronaut arms processed image (transparent background)
  const [cleanArmsSrc, setCleanArmsSrc] = useState<string>('/assets/aistudio/image_1cebf6f9.png');
  const [webglError, setWebglError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLDivElement>(null);
  const lastHudSyncRef = useRef<number>(0);
  const isWalkingRef = useRef<boolean>(false);

  // Process astronaut arms image to remove white background cleanly
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = '/assets/aistudio/image_1cebf6f9.png';
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, c.width, c.height);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          // If pixel is near-white background, set alpha to 0
          if (d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235) {
            d[i + 3] = 0;
          }
        }
        ctx.putImageData(imgData, 0, 0);
        setCleanArmsSrc(c.toDataURL());
      }
    };
  }, []);

  // 3D Three.js Surface Walk Canvas
  useEffect(() => {
    if (mode !== 'surface360') return;
    const container = canvasRef.current;
    if (!container) return;

    const surface = SURFACES_CATALOG[selectedTarget] || SURFACES_CATALOG.mars;

    // Detect software WebGL
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const scene = new THREE.Scene();

    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const camera = new THREE.PerspectiveCamera(70, w / h, 0.1, 1500);
    camera.position.set(0, 1.8, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, powerPreference: 'high-performance' });
      setWebglError(null);
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : 'Contexte WebGL indisponible');
      return;
    }

    renderer.debug.checkShaderErrors = false;
    renderer.setSize(w, h);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 1. HIGH QUALITY 360° EQUIRECTANGULAR SKY DOME
    const panoramaTexture = createPlanetPanorama(surface.id);
    const skyDomeGeom = new THREE.SphereGeometry(700, 48, 48);
    // Invert geometry faces inwards for skybox
    skyDomeGeom.scale(-1, 1, 1);
    const skyDomeMat = new THREE.MeshBasicMaterial({
      map: panoramaTexture,
      depthWrite: false,
    });
    const skyDome = new THREE.Mesh(skyDomeGeom, skyDomeMat);
    scene.add(skyDome);

    // 2. SUN & LIGHTING
    const dirLight = new THREE.DirectionalLight(0xfffaed, surface.id === 'mercury' ? 3.5 : surface.id === 'moon' ? 2.5 : 1.8);
    dirLight.position.set(100, 150, -80);
    scene.add(dirLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, surface.groundColor, 0.6);
    scene.add(hemiLight);

    // 3. DETAILED 3D GROUND SURFACE WITH PROCEDURAL FLOW TEXTURE
    const terrainSize = 600;
    const terrainSegs = isSoftwareGl ? 64 : 128;
    const terrainGeom = new THREE.PlaneGeometry(terrainSize, terrainSize, terrainSegs, terrainSegs);
    terrainGeom.rotateX(-Math.PI / 2);

    const pos = terrainGeom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, getGroundHeight(x, z, surface.groundTextureType));
    }
    terrainGeom.computeVertexNormals();

    const { map: groundMap, bumpMap: groundBump } = createSurfaceGroundTextures(
      surface.groundTextureType,
      surface.groundColor
    );

    const terrainMat = new THREE.MeshStandardMaterial({
      map: groundMap,
      bumpMap: groundBump,
      bumpScale: surface.groundTextureType === 'cobblestone' ? 0.08 : 0.35,
      roughness: surface.groundTextureType === 'cryo' || surface.groundTextureType === 'ice' ? 0.38 : 0.88,
      metalness: surface.groundTextureType === 'cryo' || surface.groundTextureType === 'ice' ? 0.14 : 0.04,
    });
    const terrainMesh = new THREE.Mesh(terrainGeom, terrainMat);
    scene.add(terrainMesh);

    // 4. SCATTERED ROCKS & BOULDERS (matched precisely to ground height)
    if (surface.type !== 'Gazeuse' && surface.type !== 'Glaces' && surface.id !== 'earth') {
      const rockCount = isSoftwareGl ? 45 : 135;
      const rockGeom = new THREE.DodecahedronGeometry(1, 0);
      const rockMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(surface.groundColor).multiplyScalar(0.76),
        roughness: surface.groundTextureType === 'cryo' ? 0.55 : 0.9,
      });
      const rocksMesh = new THREE.InstancedMesh(rockGeom, rockMat, rockCount);
      const rMat4 = new THREE.Matrix4();
      const qRot = new THREE.Quaternion();
      const posVec = new THREE.Vector3();
      const scaleVec = new THREE.Vector3();

      for (let i = 0; i < rockCount; i++) {
        const rx = (Math.random() - 0.5) * 340;
        const rz = (Math.random() - 0.5) * 340;
        if (Math.abs(rx) < 5 && Math.abs(rz) < 5) continue;

        const ry = getGroundHeight(rx, rz, surface.groundTextureType);
        const s = 0.35 + Math.random() * 1.85;

        qRot.setFromEuler(new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, 0));
        posVec.set(rx, ry + s * 0.28, rz);
        scaleVec.set(s, s * (0.45 + Math.random() * 0.65), s);
        rMat4.compose(posVec, qRot, scaleVec);
        rocksMesh.setMatrixAt(i, rMat4);
      }
      rocksMesh.instanceMatrix.needsUpdate = true;
      scene.add(rocksMesh);
    }

    // 4a. ORGANIC SURFACE-BLENDED LANDMARKS FOR MOTION PERCEPTION
    const landmarkUpdaters = buildSurfaceLandmarks(scene, surface, isSoftwareGl);

    // 4b. NEW YORK MANHATTAN SKYSCRAPERS & CENTRAL PARK ENTITIES (HUMANS & PETS)
    const nycEntities: Array<{ update: (dt: number, t: number) => void }> = [...landmarkUpdaters];
    if (surface.id === 'earth') {
      const { entities } = buildNewYorkScene(scene, isSoftwareGl);
      nycEntities.push(...entities);
    }

    // 5. FIRST-PERSON VIRTUAL NAVIGATION & GRAVITY SIMULATION
    let yaw = 0;
    let pitch = 0;
    let isMouseDown = false;
    let prevMouseX = 0;
    let prevMouseY = 0;

    const playerPos = new THREE.Vector3(0, 1.8, 0);
    let verticalVelocity = 0;
    let isGrounded = true;
    let currentWalkPhase = 0;
    let totalDistanceWalked = 0;

    const keys = { w: false, a: false, s: false, d: false, space: false };

    const onMouseDown = (e: MouseEvent) => {
      if (e.target !== renderer.domElement) return;
      isMouseDown = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isMouseDown) return;
      const dx = e.clientX - prevMouseX;
      const dy = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;

      yaw -= dx * 0.0035;
      pitch = Math.max(-Math.PI / 2.1, Math.min(Math.PI / 2.1, pitch - dy * 0.0035));
      setCameraPitch(pitch);
    };

    const onMouseUp = () => {
      isMouseDown = false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') keys.w = true;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') keys.s = true;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.a = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.d = true;
      if (e.code === 'KeyH') {
        setIsCinemaMode(prev => !prev);
      }
      if (e.code === 'Space') {
        e.preventDefault();
        // Jump triggered by space
        if (isGrounded) {
          verticalVelocity = surface.jumpImpulse;
          isGrounded = false;
          soundEngine.playClickSound();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') keys.w = false;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') keys.s = false;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.a = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.d = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    // 6. MAIN RENDER LOOP WITH GRAVITATIONAL PHYSICS
    let animId = 0;
    let lastT = performance.now();

    const loop = (t: number) => {
      const rawDt = Number.isFinite(t) ? (t - lastT) / 1000 : 0;
      const dt = Math.min(Math.max(rawDt, 0), 0.08);
      lastT = Number.isFinite(t) ? t : performance.now();

      // Keep SkyDome centered on player
      skyDome.position.copy(playerPos);

      // Horizontal movement calculation
      const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
      const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      const moveDelta = new THREE.Vector3();

      if (keys.w) moveDelta.add(forward);
      if (keys.s) moveDelta.addScaledVector(forward, -1);
      if (keys.a) moveDelta.addScaledVector(right, -1);
      if (keys.d) moveDelta.add(right);

      const moving = moveDelta.lengthSq() > 0;
      if (isWalkingRef.current !== moving) {
        isWalkingRef.current = moving;
        setIsWalking(moving);
      }

      if (moving) {
        const stepDist = surface.walkSpeed * dt;
        moveDelta.normalize().multiplyScalar(stepDist);
        playerPos.add(moveDelta);
        totalDistanceWalked += stepDist;

        // Advance walk cadence based on planet gravity
        const cadence =
          surface.id === 'moon' || surface.type === 'Planète Naine'
            ? 4.2
            : surface.id === 'jupiter'
              ? 10
              : 7;
        currentWalkPhase += dt * cadence;
      }

      // Boundaries
      playerPos.x = Math.max(-250, Math.min(250, playerPos.x));
      playerPos.z = Math.max(-250, Math.min(250, playerPos.z));

      // Calculate exact terrain height under current X, Z
      const groundH = getGroundHeight(playerPos.x, playerPos.z, surface.groundTextureType);

      // Gravitational physics (Vertical acceleration)
      verticalVelocity -= surface.fallAccel * dt;
      playerPos.y += verticalVelocity * dt;

      // Ground collision
      const standingHeight = 1.8;
      if (playerPos.y <= groundH + standingHeight) {
        playerPos.y = groundH + standingHeight;
        verticalVelocity = 0;
        isGrounded = true;
      } else {
        isGrounded = false;
      }

      // Head-bobbing effect when walking (floating on Moon/dwarfs vs heavy shake on Jupiter)
      let bobOffset = 0;
      if (moving && isGrounded) {
        const bobAmplitude =
          surface.id === 'moon' || surface.type === 'Planète Naine'
            ? 0.17
            : surface.id === 'jupiter'
              ? 0.08
              : 0.12;
        bobOffset = Math.sin(currentWalkPhase) * bobAmplitude;
      }

      camera.position.set(playerPos.x, playerPos.y + bobOffset, playerPos.z);

      // Camera view direction from yaw and pitch
      const lookDir = new THREE.Vector3(
        -Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        -Math.cos(yaw) * Math.cos(pitch)
      );
      camera.lookAt(camera.position.clone().add(lookDir));

      // Throttle React telemetry HUD & walkPhase updates (~8Hz instead of 60fps re-renders)
      if (t - lastHudSyncRef.current >= 120) {
        lastHudSyncRef.current = t;
        if (moving) {
          setWalkPhase(currentWalkPhase);
        }
        const headingDeg = Math.round(((yaw % (Math.PI * 2)) * 180) / Math.PI + 360) % 360;
        setPlayerCoords({
          x: Math.round(playerPos.x * 10) / 10,
          z: Math.round(playerPos.z * 10) / 10,
          heading: headingDeg,
          altitude: Math.round((playerPos.y - standingHeight) * 10) / 10,
          distance: Math.round(totalDistanceWalked),
        });
      }

      // Update animated surface wisps & NYC entities
      if (nycEntities.length > 0) {
        const elapsed = t * 0.001;
        for (let i = 0; i < nycEntities.length; i++) {
          nycEntities[i].update(dt, elapsed);
        }
      }

      renderer.render(scene, camera);
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);

      // Properly dispose all scene geometries, materials, and textures
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m) return;
            const stdMat = m as THREE.MeshStandardMaterial;
            stdMat.map?.dispose();
            stdMat.bumpMap?.dispose();
            m.dispose();
          });
        }
      });
      panoramaTexture.dispose();
      groundMap.dispose();
      groundBump.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mode, selectedTarget]);

  // Compute how visible and raised the astronaut arms should be based on camera pitch
  // When looking forward (pitch = 0), arms are hidden below screen.
  // When pitch < -0.1 (looking down towards ground/feet), arms raise up smoothly!
  const armsVisibilityProgress = Math.max(0, Math.min(1, (-cameraPitch - 0.1) / 0.65));
  const armsTranslateY = (1 - armsVisibilityProgress) * 110; // in %
  const armsBobX = isWalking ? Math.cos(walkPhase) * 12 : 0;
  const armsBobY = isWalking ? Math.abs(Math.sin(walkPhase)) * 16 : 0;

  return (
    <div className="w-full flex-1 flex flex-col max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-20">
      
      {/* MODE 1: DOSSIER EXPLORATION & TARGET SELECTION */}
      {mode === 'dossier' && (
        <div className="flex flex-col gap-6">
          
          {/* Header */}
          <div className={`flex flex-wrap items-center justify-between gap-4 pb-4 border-b ${
            isLight ? 'border-slate-300' : 'border-blue-900/40'
          }`}>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  soundEngine.playClickSound();
                  onBack();
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-all cursor-pointer shadow-lg group backdrop-blur-md ${
                  isLight 
                    ? 'bg-white/90 border-slate-300 text-slate-800 hover:border-blue-500 hover:text-blue-600'
                    : 'bg-slate-900/80 border-slate-700/80 hover:border-blue-400 text-slate-200 hover:text-white'
                }`}
              >
                <ArrowLeft className="w-4 h-4 text-blue-400 group-hover:-translate-x-1 transition-transform" />
                <span className="font-orbitron text-xs font-semibold tracking-wider uppercase">{t('backToMenu')}</span>
              </button>

              <div className={`h-6 w-px ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

              <div>
                <span className="text-xs font-bold tracking-widest text-blue-400 uppercase font-orbitron">{t('surfaceSectionTag')}</span>
                <h2 className={`text-lg sm:text-xl font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {t('surfaceTitle')}
                </h2>
              </div>
            </div>

            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-orbitron ${
              isLight ? 'bg-blue-50 border-blue-300 text-blue-800' : 'bg-blue-950/60 border-blue-500/30 text-blue-200'
            }`}>
              <Compass className="w-3.5 h-3.5 text-blue-400" />
              <span>{isEn ? '8 Planets + 8 Moons + 5 Dwarf Planets' : '8 Planètes + 8 Lunes + 5 Planètes Naines'}</span>
            </div>
          </div>

          {/* Quick Launch Banner */}
          <div className={`p-6 rounded-2xl border-2 shadow-2xl glow-blue ${
            isLight
              ? 'bg-gradient-to-r from-blue-50 via-indigo-50 to-white border-blue-300'
              : 'bg-gradient-to-r from-blue-950/80 via-indigo-950/70 to-slate-900/90 border-blue-500/60'
          }`}>
            <div className="flex items-center gap-2 text-xs font-orbitron font-bold text-blue-400 uppercase tracking-widest mb-1">
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span>{isEn ? 'Virtual Locomotion Simulator & Gravitational Physics' : 'Simulateur de Déplacement Virtuel & Gravité Sensationnelle'}</span>
            </div>
            <h3 className={`text-2xl sm:text-3xl font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {isEn ? 'Explore the Surface of Planets, Solar System Moons & Dwarf Planets' : 'Explorez la surface des planètes, des lunes et des planètes naines'}
            </h3>
            <p className={`text-xs sm:text-sm mt-2 max-w-3xl leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              {isEn
                ? 'Choose a planet, natural moon (Io, Europa, Titan, Enceladus, Triton...), or dwarf planet below to walk across a textured 360° surface with authentic gravity and parent giant worlds arching overhead.'
                : 'Choisissez une planète, une lune du Système solaire (Io, Europe, Titan, Encelade, Phobos, Triton...) ou une planète naine pour marcher sur un sol 360° réaliste sous sa gravité authentique.'}
            </p>
          </div>

          {/* Target Cards Grid (Planets, Moons & Dwarf Planets) */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h4 className="text-xs font-bold font-orbitron uppercase text-blue-400 tracking-widest">
                {isEn ? 'Select a celestial body to land on its surface (360°):' : 'Sélectionnez un astre pour atterrir à sa surface (360°) :'}
              </h4>
              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'planets', 'moons', 'dwarfs'] as const).map((tab) => {
                  const active = dossierFilter === tab;
                  const label =
                    tab === 'all'
                      ? (isEn ? 'All (21)' : 'Tous (21)')
                      : tab === 'planets'
                        ? (isEn ? 'Planets (8)' : 'Planètes (8)')
                        : tab === 'moons'
                          ? (isEn ? 'Moons (8)' : 'Lunes (8)')
                          : (isEn ? 'Dwarf Planets (5)' : 'Planètes Naines (5)');
                  return (
                    <button
                      key={tab}
                      onClick={() => {
                        soundEngine.playClickSound();
                        setDossierFilter(tab);
                      }}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-orbitron font-bold transition-all cursor-pointer ${
                        active
                          ? tab === 'dwarfs'
                            ? 'bg-purple-600 border-purple-400 text-white shadow'
                            : tab === 'moons'
                              ? 'bg-cyan-600 border-cyan-400 text-white shadow'
                              : 'bg-blue-600 border-blue-400 text-white shadow'
                          : isLight
                            ? 'bg-white border-slate-300 text-slate-700 hover:border-blue-400'
                            : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-blue-400'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(Object.keys(SURFACES_CATALOG) as SurfaceTarget[])
                .filter((tId) => {
                  const type = SURFACES_CATALOG[tId].type;
                  const isDwarf = type === 'Planète Naine';
                  const isMoon = type === 'Satellite Naturel';
                  if (dossierFilter === 'dwarfs') return isDwarf;
                  if (dossierFilter === 'moons') return isMoon;
                  if (dossierFilter === 'planets') return !isDwarf && !isMoon;
                  return true;
                })
                .map((tId) => {
                const s = SURFACES_CATALOG[tId];
                const isDwarf = s.type === 'Planète Naine';
                return (
                  <div
                    key={tId}
                    onClick={() => {
                      soundEngine.playWarpSound();
                      setSelectedTarget(tId);
                      setMode('surface360');
                    }}
                    className={`p-5 rounded-2xl border transition-all cursor-pointer shadow-lg group backdrop-blur-md flex flex-col justify-between ${
                      isLight
                        ? 'bg-white/95 border-slate-200 hover:border-blue-400 hover:bg-blue-50/50'
                        : 'bg-slate-900/80 border-slate-800 hover:border-blue-400 hover:bg-slate-850/90'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-[10px] font-orbitron font-bold uppercase px-2 py-0.5 rounded border ${
                          isDwarf
                            ? 'bg-purple-950 border-purple-500/40 text-purple-300'
                            : 'bg-blue-950 border-blue-500/30 text-blue-300'
                        }`}>
                          {getSurfaceType(s.type)}
                        </span>
                        <span className="text-xs font-orbitron font-bold text-amber-300">
                          {s.gravityG}
                        </span>
                      </div>

                      <h5 className={`text-xl font-black font-orbitron group-hover:text-blue-400 transition-colors ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}>
                        {getSurfaceDisplayName(tId)}
                      </h5>

                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {s.description}
                      </p>

                      <div className="mt-3 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] text-cyan-300 font-medium">
                        ✦ {s.sensation}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-orbitron text-blue-400 font-bold uppercase">
                      <span>{isEn ? 'Launch 360° Surface' : 'Lancer la vue 360°'}</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ROVERS CATALOG */}
          <div className="pt-4">
            <h4 className="text-xs font-bold font-orbitron uppercase text-blue-400 tracking-widest mb-3">
              Engins & Rovers Spatiaux Associés :
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {ROVERS_DATA.slice(0, 4).map((rover) => (
                <div key={rover.id} className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                  <div className="text-[10px] text-blue-400 font-orbitron uppercase font-bold">{rover.agency}</div>
                  <div className="text-xs font-bold text-white font-orbitron truncate mt-0.5">{rover.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">{rover.target}</div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* MODE 2: INTERACTIVE 360° FIRST-PERSON SURFACE WALK WITH ASTRONAUT ARMS */}
      {mode === 'surface360' && (
        <div className="fixed inset-0 z-40 bg-black flex flex-col overflow-hidden select-none">
          
          {/* Three.js 360° WebGL Viewport */}
          <div ref={canvasRef} className="absolute inset-0 w-full h-full cursor-move" />
          {webglError && (
            <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center p-6 text-center bg-slate-950/95 text-slate-100">
              <p className="text-base font-orbitron font-bold text-amber-300 mb-2">
                {isEn ? '3D Surface Rendering Unavailable' : 'Rendu 3D de surface indisponible'}
              </p>
              <p className="text-xs text-slate-400 max-w-md mb-4">
                {webglError}
              </p>
              <button
                type="button"
                onClick={() => setMode('dossier')}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-orbitron text-xs font-bold uppercase cursor-pointer"
              >
                {isEn ? 'Back to Dossier' : 'Retour au Dossier'}
              </button>
            </div>
          )}

          {/* ASTRONAUT SUIT ARMS WITH CANADIAN FLAG (image_1cebf6f9.png) */}
          {/* Appears when user lowers their pitch to look down at their feet/surface */}
          <div
            className="absolute bottom-0 left-1/2 pointer-events-none transition-transform duration-75 ease-out z-40 select-none"
            style={{
              transform: `translateX(-50%) translateY(${armsTranslateY}%) translate(${armsBobX}px, ${armsBobY}px)`,
              opacity: armsVisibilityProgress > 0.05 ? 1 : 0,
              maxWidth: '920px',
              width: '85vw',
            }}
          >
            <img
              src={cleanArmsSrc}
              alt="Scaphandre astronaute canadien ASC"
              className="w-full h-auto drop-shadow-[0_15px_30px_rgba(0,0,0,0.8)] filter contrast-105"
            />
          </div>

          {/* TOP HUD BAR */}
          <div className="absolute top-5 left-6 right-6 z-50 flex items-center justify-between gap-4 pointer-events-none">
            
            {/* Back to menu button (ALWAYS visible as requested) */}
            <button
              onClick={() => {
                soundEngine.playClickSound();
                setMode('dossier');
              }}
              className="pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/90 border border-blue-400/50 hover:border-blue-300 text-white font-orbitron text-xs font-bold tracking-wider uppercase transition-all shadow-xl glow-blue cursor-pointer backdrop-blur-md"
            >
              <ArrowLeft className="w-4 h-4 text-blue-400" />
              <span>{isEn ? 'Leave Surface (Menu)' : 'Quitter la Surface (Menu)'}</span>
            </button>

            {/* Current Target Indicator - Hidden in Cinema mode */}
            {!isCinemaMode && (
              <div className="hidden sm:flex items-center gap-3 px-4 py-2 rounded-xl bg-slate-950/85 border border-blue-500/40 text-xs text-white font-orbitron backdrop-blur-md shadow-xl">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
                <div>
                  <span className="font-bold text-blue-300 uppercase">{getSurfaceDisplayName(selectedTarget)}</span>
                  <span className="text-slate-400 text-[11px] ml-2">({SURFACES_CATALOG[selectedTarget].locationName})</span>
                </div>
              </div>
            )}

            {/* Right Controls: Cinema mode toggle & Target Planet Switcher */}
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                onClick={() => {
                  soundEngine.playClickSound();
                  setIsCinemaMode(!isCinemaMode);
                }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron transition-all cursor-pointer backdrop-blur-md shadow-lg ${
                  isCinemaMode 
                    ? 'bg-blue-600 border-blue-400 text-white glow-blue' 
                    : 'bg-slate-900/90 border-slate-700 hover:border-blue-400 text-slate-200'
                }`}
                title={isEn ? "Cinema Mode: hides the interface for total 360° immersion (H key)" : "Mode Cinéma : masque l'interface pour une immersion 360° totale (Touche H)"}
              >
                <Eye className="w-4 h-4 text-blue-300" />
                <span>{isCinemaMode ? (isEn ? "Exit Cinema (H)" : "Quitter Cinéma (H)") : (isEn ? "Cinema Mode (H)" : "Mode Cinéma (H)")}</span>
              </button>

              <button
                onClick={toggleFullscreen}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-700 bg-slate-900/90 hover:border-blue-400 text-slate-200 text-xs font-orbitron transition-all cursor-pointer backdrop-blur-md shadow-lg"
                title={isEn ? "Toggle fullscreen for 360° immersion" : "Basculer vers le mode plein écran pour une immersion 360° totale"}
              >
                {isFullscreen ? (
                  <>
                    <Minimize className="w-4 h-4 text-blue-300" />
                    <span className="hidden sm:inline">{t('windowed')}</span>
                  </>
                ) : (
                  <>
                    <Maximize className="w-4 h-4 text-blue-300" />
                    <span className="hidden sm:inline">{t('fullscreen')}</span>
                  </>
                )}
              </button>

              {!isCinemaMode && (
                <select
                  value={selectedTarget}
                  onChange={(e) => {
                    soundEngine.playWarpSound();
                    setSelectedTarget(e.target.value as SurfaceTarget);
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-900/90 border border-blue-500/40 text-white text-xs font-orbitron font-semibold uppercase tracking-wider cursor-pointer backdrop-blur-md"
                >
                  {(Object.keys(SURFACES_CATALOG) as SurfaceTarget[]).map((tId) => (
                    <option key={tId} value={tId}>
                      {getSurfaceDisplayName(tId)} ({SURFACES_CATALOG[tId].gravityG})
                    </option>
                  ))}
                </select>
              )}
            </div>

          </div>

          {/* BOTTOM TELEMETRY HUD & GRAVITATIONAL SENSATION READOUT */}
          {!isCinemaMode && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-4xl px-4 pointer-events-none transition-opacity duration-200">
              <div className="p-4 rounded-2xl bg-[#060c1c]/90 border border-blue-500/40 shadow-2xl backdrop-blur-xl pointer-events-auto">
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  
                  {/* Gravity info */}
                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                    <div className="text-[10px] font-orbitron text-slate-400 uppercase">{isEn ? 'Sensational Gravity' : 'Gravité Sensationnelle'}</div>
                    <div className="text-sm font-bold text-amber-300 font-orbitron mt-0.5">
                      {SURFACES_CATALOG[selectedTarget].gravityG} ({SURFACES_CATALOG[selectedTarget].gravityVal} m/s²)
                    </div>
                    <div className="text-[10px] text-cyan-300 truncate mt-0.5">
                      {SURFACES_CATALOG[selectedTarget].gravityLabel}
                    </div>
                  </div>

                  {/* Compass & Orientation */}
                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                    <div className="text-[10px] font-orbitron text-slate-400 uppercase">{isEn ? 'Heading & Orientation' : 'Cap & Regard'}</div>
                    <div className="text-sm font-bold text-blue-300 font-orbitron flex items-center justify-center gap-1 mt-0.5">
                      <Navigation className="w-3.5 h-3.5 text-blue-400" style={{ transform: `rotate(${playerCoords.heading}deg)` }} />
                      <span>{playerCoords.heading}°</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {cameraPitch < -0.1 ? (isEn ? 'Looking at ground (Arms visible)' : 'Regard vers le sol (Bras visibles)') : (isEn ? 'Looking at horizon' : 'Regard vers l\'horizon')}
                    </div>
                  </div>

                  {/* Temperature */}
                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                    <div className="text-[10px] font-orbitron text-slate-400 uppercase">{isEn ? 'Surface Temperature' : 'Température Surface'}</div>
                    <div className="text-xs sm:text-sm font-bold text-white font-orbitron mt-0.5 truncate">
                      {SURFACES_CATALOG[selectedTarget].temp}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate mt-0.5">
                      {isEn ? 'Thermal EVA suit active' : 'Scaphandre thermique actif'}
                    </div>
                  </div>

                  {/* Pressure */}
                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                    <div className="text-[10px] font-orbitron text-slate-400 uppercase">{isEn ? 'Atmospheric Pressure' : 'Pression Atmosphérique'}</div>
                    <div className="text-xs sm:text-sm font-bold text-white font-orbitron mt-0.5 truncate">
                      {SURFACES_CATALOG[selectedTarget].pressure}
                    </div>
                    <div className="text-[10px] text-emerald-400 truncate mt-0.5">
                      {isEn ? 'Walked:' : 'Parcouru :'} {playerCoords.distance} m • X={playerCoords.x} Z={playerCoords.z}
                    </div>
                  </div>

                </div>

                {/* Navigation Hints */}
                <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <Eye className="w-3.5 h-3.5 text-blue-400" />
                    <span>{isEn ? 'Click and drag to look in 360° • Tilt downward to inspect your Canadian astronaut suit' : 'Maintenez le clic et glissez pour regarder à 360° • Baissez la vue pour voir vos bras d\'astronaute'}</span>
                  </span>
                  <span className="hidden sm:inline">
                    {isEn ? 'Walk:' : 'Déplacement :'} <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-white font-mono">W</kbd> <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-white font-mono">A</kbd> <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-white font-mono">S</kbd> <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-white font-mono">D</kbd> / {isEn ? 'Arrows' : 'Flèches'} • {isEn ? 'Jump:' : 'Sauter :'} <kbd className="px-2 py-0.5 bg-slate-800 rounded text-white font-mono">{isEn ? 'Space' : 'Espace'}</kbd>
                  </span>
                </div>

              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
