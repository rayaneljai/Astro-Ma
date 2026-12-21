import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  ArrowLeft,
  Layers,
  RotateCw,
  Thermometer,
  Activity,
  ChevronRight,
  SplitSquareVertical,
  FileDown,
  Check,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';
import {
  createEarthTexture,
  createEarthBumpTexture,
  createEarthRoughnessTexture,
  createEarthCloudTexture,
} from '../utils/threeTextures';
import {
  exportBodyStructurePdf,
  exportAllStructuresPdf,
  StructureBodyPdfInput,
} from '../utils/pdfExporter';

export type CelestialBodyId = 
  | 'mercury' 
  | 'venus' 
  | 'earth' 
  | 'mars' 
  | 'jupiter' 
  | 'saturn' 
  | 'uranus' 
  | 'neptune' 
  | 'pluto' 
  | 'haumea';

export interface StructureLayer {
  id: string;
  name: string;
  frenchName: string;
  depthKm: string;
  thicknessKm: number;
  temperature: string;
  composition: string;
  description: string;
  color: number;
  innerRadiusRatio: number; // 0 to 1
  outerRadiusRatio: number; // 0 to 1
}

export interface CelestialBodyStructure {
  id: CelestialBodyId;
  name: string;
  category: 'Tellurique' | 'Géante Gazeuse' | 'Géante de Glaces' | 'Planète Naine';
  radiusKm: number;
  massEarth: string;
  centerTemp: string;
  centerPressure: string;
  magneticField: string;
  keyFeature: string;
  accentColor: string;
  accentBorder: string;
  glowColor: string;
  isEllipsoid?: boolean; // For Hauméa's 3D triaxial ellipsoid shape
  hasRing?: boolean;
  layers: StructureLayer[];
}

export const STRUCTURE_CATALOG: Record<CelestialBodyId, CelestialBodyStructure> = {
  mercury: {
    id: 'mercury',
    name: 'Mercure',
    category: 'Tellurique',
    radiusKm: 2440,
    massEarth: '0.055 M⊕',
    centerTemp: '~1 500 °C',
    centerPressure: '~40 GPa (400 000 atm)',
    magneticField: 'Faible (1% de la Terre), dynamo active',
    keyFeature: 'Noyau métallique disproportionné occupant 85% du rayon planétaire.',
    accentColor: 'text-amber-400',
    accentBorder: 'border-amber-400/60',
    glowColor: 'rgba(251, 191, 36, 0.4)',
    layers: [
      {
        id: 'core_inner',
        name: 'Noyau interne solide',
        frenchName: 'Noyau interne solide',
        depthKm: '1 600 - 2 440 km (Centre)',
        thicknessKm: 1000,
        temperature: '1 500 °C',
        composition: 'Fer métallique cristallin pur et traces de nickel',
        description: 'Cœur métallique solide à très haute densité sous forte pression gravitationnelle.',
        color: 0xffd166,
        innerRadiusRatio: 0.0,
        outerRadiusRatio: 0.42,
      },
      {
        id: 'core_outer',
        name: 'Noyau externe liquide',
        frenchName: 'Noyau externe fondu',
        depthKm: '400 - 1 600 km',
        thicknessKm: 1070,
        temperature: '1 200 - 1 500 °C',
        composition: 'Alliage fer-soufre liquide en convection',
        description: 'Couche liquide en rotation générant un champ magnétique dipolaire global.',
        color: 0xef476f,
        innerRadiusRatio: 0.42,
        outerRadiusRatio: 0.85,
      },
      {
        id: 'mantle',
        name: 'Manteau silicaté',
        frenchName: 'Manteau rocheux mince',
        depthKm: '35 - 400 km',
        thicknessKm: 365,
        temperature: '500 - 1 000 °C',
        composition: 'Silicates de magnésium et pyroxènes',
        description: 'Manteau exceptionnellement fin résultant d\'un impact géant cataclysmique lors de la jeunesse du système solaire.',
        color: 0xc77dff,
        innerRadiusRatio: 0.85,
        outerRadiusRatio: 0.96,
      },
      {
        id: 'crust',
        name: 'Croûte rocheuse',
        frenchName: 'Croûte basaltique plissée',
        depthKm: '0 - 35 km',
        thicknessKm: 35,
        temperature: '-180 °C à +430 °C',
        composition: 'Basaltes poreux, anorthosite et feldspath',
        description: 'Surface criblée de cratères d\'impacts avec d\'immenses escarpements tectoniques (rupès).',
        color: 0x94a3b8,
        innerRadiusRatio: 0.96,
        outerRadiusRatio: 1.0,
      },
    ],
  },
  venus: {
    id: 'venus',
    name: 'Vénus',
    category: 'Tellurique',
    radiusKm: 6052,
    massEarth: '0.815 M⊕',
    centerTemp: '~5 000 °C',
    centerPressure: '~300 GPa',
    magneticField: 'Quasi-nul (absence de dynamo interne active)',
    keyFeature: 'Atmosphère super-dense générant 93 bars de pression et un effet de serre permanent.',
    accentColor: 'text-orange-400',
    accentBorder: 'border-orange-500/60',
    glowColor: 'rgba(249, 115, 22, 0.4)',
    layers: [
      {
        id: 'core',
        name: 'Noyau métallique',
        frenchName: 'Noyau fer-nickel',
        depthKm: '3 000 - 6 052 km',
        thicknessKm: 3000,
        temperature: '4 500 - 5 000 °C',
        composition: 'Fer, nickel et éléments légers (soufre, oxygène)',
        description: 'Similaire en taille au noyau terrestre mais sans convection suffisante pour générer un dipôle magnétique.',
        color: 0xfbbf24,
        innerRadiusRatio: 0.0,
        outerRadiusRatio: 0.50,
      },
      {
        id: 'mantle',
        name: 'Manteau rocheux ductile',
        frenchName: 'Manteau silicaté convectif',
        depthKm: '50 - 3 000 km',
        thicknessKm: 2950,
        temperature: '1 200 - 3 500 °C',
        composition: 'Péridotite, olivine et silicates magnésiens',
        description: 'Manteau soumis à des panaches mantelliques intenses alimentant des milliers de volcans actifs.',
        color: 0xd97706,
        innerRadiusRatio: 0.50,
        outerRadiusRatio: 0.95,
      },
      {
        id: 'crust',
        name: 'Croûte basaltique',
        frenchName: 'Croûte volcanique',
        depthKm: '0 - 50 km',
        thicknessKm: 50,
        temperature: '465 °C',
        composition: 'Basaltes et silicates riches en fer',
        description: 'Croûte d\'un seul tenant (pas de tectonique des plaques active) marquée par des couronnes (coronae).',
        color: 0x92400e,
        innerRadiusRatio: 0.95,
        outerRadiusRatio: 0.99,
      },
      {
        id: 'atmosphere',
        name: 'Atmosphère supercritique',
        frenchName: 'Atmosphère dense de CO₂ & acide sulfurique',
        depthKm: 'Au-dessus de la croûte (+80 km)',
        thicknessKm: 80,
        temperature: '465 °C à la surface',
        composition: '96.5% CO₂, 3.5% N₂, nuages de H₂SO₄',
        description: 'Enveloppe écrasante équivalente à la pression sous 900 m d\'océan terrestre.',
        color: 0xfde047,
        innerRadiusRatio: 0.99,
        outerRadiusRatio: 1.04,
      },
    ],
  },
  earth: {
    id: 'earth',
    name: 'La Terre',
    category: 'Tellurique',
    radiusKm: 6371,
    massEarth: '1.000 M⊕ (5.97 × 10²⁴ kg)',
    centerTemp: '~6 000 °C (équivalent surface Soleil)',
    centerPressure: '3.6 millions d\'atmosphères (364 GPa)',
    magneticField: 'Puissant dipôle magnétique généré par effet dynamo',
    keyFeature: 'Structure en 4 couches distinctes : croûte tectonique, manteau convectif chaud, noyau externe liquide et graine cristalline.',
    accentColor: 'text-cyan-400',
    accentBorder: 'border-cyan-400/60',
    glowColor: 'rgba(6, 182, 212, 0.4)',
    layers: [
      {
        id: 'inner_core',
        name: 'Graine (Noyau interne solide)',
        frenchName: 'Noyau interne solide',
        depthKm: '5 150 - 6 371 km',
        thicknessKm: 1221,
        temperature: '5 500 - 6 000 °C',
        composition: 'Cristaux de fer et nickel métalliques purs',
        description: 'Sphère solide cristallisée incandescente grandissant de 1 mm par an au fur et à mesure que la Terre refroidit.',
        color: 0xfff4b8,
        innerRadiusRatio: 0.0,
        outerRadiusRatio: 0.19,
      },
      {
        id: 'outer_core',
        name: 'Noyau externe liquide',
        frenchName: 'Noyau externe liquide conducteur',
        depthKm: '2 890 - 5 150 km',
        thicknessKm: 2260,
        temperature: '4 000 - 5 500 °C',
        composition: 'Fer liquide, nickel, traces de silicium et oxygène',
        description: 'Convection turbulente de métal liquide générant le bouclier magnétique protégeant l\'atmosphère du vent solaire.',
        color: 0xf97316,
        innerRadiusRatio: 0.19,
        outerRadiusRatio: 0.54,
      },
      {
        id: 'mantle',
        name: 'Manteau inférieur & supérieur',
        frenchName: 'Manteau silicaté ductile',
        depthKm: '35 - 2 890 km',
        thicknessKm: 2855,
        temperature: '1 000 - 3 700 °C',
        composition: 'Silicates magnésiens, bridgmanite, olivine, péridotite',
        description: 'Roches chaudes et ductiles animées par de vastes cellules de convection qui mettent les plaques tectoniques en mouvement.',
        color: 0xdc2626,
        innerRadiusRatio: 0.54,
        outerRadiusRatio: 0.955,
      },
      {
        id: 'crust',
        name: 'Croûte terrestre (Océanique & Continentale)',
        frenchName: 'Croûte lithosphérique',
        depthKm: '0 - 35 km (jusqu\'à 70 km sous l\'Himalaya)',
        thicknessKm: 35,
        temperature: '-50 °C à +500 °C',
        composition: 'Granites continentaux, basaltes océaniques, océans & atmosphère',
        description: 'Pellicule externe fragmentée en plaques tectoniques mobiles abritant les océans liquides, la biosphère et les continents.',
        color: 0x2563eb,
        innerRadiusRatio: 0.955,
        outerRadiusRatio: 1.0,
      },
    ],
  },
  mars: {
    id: 'mars',
    name: 'Mars',
    category: 'Tellurique',
    radiusKm: 3390,
    massEarth: '0.107 M⊕',
    centerTemp: '~2 000 °C',
    centerPressure: '~40 GPa',
    magneticField: 'Résiduel fossile dans la croûte (dynamo éteinte depuis 4 Ga)',
    keyFeature: 'Croûte riche en oxydes de fer (rouille) et volcans géants fossilisés.',
    accentColor: 'text-red-400',
    accentBorder: 'border-red-500/60',
    glowColor: 'rgba(239, 68, 68, 0.4)',
    layers: [
      {
        id: 'core',
        name: 'Noyau liquide fer-soufre',
        frenchName: 'Noyau métallique riche en soufre',
        depthKm: '1 550 - 3 390 km',
        thicknessKm: 1840,
        temperature: '1 800 - 2 000 °C',
        composition: 'Fer, nickel, avec 15% de soufre et éléments légers',
        description: 'Révélé par la mission InSight de la NASA : un noyau volumineux et partiellement liquide.',
        color: 0xf59e0b,
        innerRadiusRatio: 0.0,
        outerRadiusRatio: 0.54,
      },
      {
        id: 'mantle',
        name: 'Manteau rocheux silicaté',
        frenchName: 'Manteau silicaté riche en fer',
        depthKm: '50 - 1 550 km',
        thicknessKm: 1500,
        temperature: '800 - 1 500 °C',
        composition: 'Olivine et pyroxène enrichis en fer (Fe/Mg élevé)',
        description: 'Manteau plus riche en fer que celui de la Terre, expliquant sa densité inférieure.',
        color: 0xb45309,
        innerRadiusRatio: 0.54,
        outerRadiusRatio: 0.94,
      },
      {
        id: 'crust',
        name: 'Croûte martienne oxydée',
        frenchName: 'Croûte volcanique d\'hématite',
        depthKm: '0 - 50 km',
        thicknessKm: 50,
        temperature: '-125 °C à +20 °C',
        composition: 'Basaltes volcaniques, poussière d\'oxyde ferrique (Fe₂O₃)',
        description: 'Supporte le plus grand volcan du système solaire (Olympus Mons, 26 km de haut) et le canyon Valles Marineris.',
        color: 0xdc2626,
        innerRadiusRatio: 0.94,
        outerRadiusRatio: 1.0,
      },
    ],
  },
  jupiter: {
    id: 'jupiter',
    name: 'Jupiter',
    category: 'Géante Gazeuse',
    radiusKm: 69911,
    massEarth: '317.8 M⊕ (Plus lourde que toutes les autres planètes réunies)',
    centerTemp: '~24 000 °C (4x plus chaud que la surface solaire)',
    centerPressure: '~4 500 GPa (45 millions d\'atmosphères)',
    magneticField: 'Le plus puissant du système solaire (14 fois celui de la Terre)',
    keyFeature: 'Océan colossal d\'hydrogène métallique liquide conducteur d\'électricité.',
    accentColor: 'text-amber-300',
    accentBorder: 'border-amber-400/60',
    glowColor: 'rgba(252, 211, 77, 0.4)',
    layers: [
      {
        id: 'dense_core',
        name: 'Cœur rocheux & glaces denses',
        frenchName: 'Noyau dense diffus',
        depthKm: '55 000 - 69 911 km',
        thicknessKm: 14000,
        temperature: '24 000 °C',
        composition: 'Silicates, fer, nickel et glaces sous pression extrême',
        description: 'Noyau "dilué" découvert par la sonde Juno, partiellement mélangé avec l\'hydrogène supérieur.',
        color: 0x78350f,
        innerRadiusRatio: 0.0,
        outerRadiusRatio: 0.22,
      },
      {
        id: 'metallic_hydrogen',
        name: 'Hydrogène métallique liquide',
        frenchName: 'Océan d\'hydrogène métallique',
        depthKm: '15 000 - 55 000 km',
        thicknessKm: 40000,
        temperature: '10 000 - 20 000 °C',
        composition: 'Protons et électrons délocalisés (métal liquide quantique)',
        description: 'Sous des pressions de millions de bars, l\'hydrogène devient conducteur électrique comme du mercure fondu.',
        color: 0xf59e0b,
        innerRadiusRatio: 0.22,
        outerRadiusRatio: 0.78,
      },
      {
        id: 'liquid_hydrogen',
        name: 'Hydrogène moléculaire liquide',
        frenchName: 'Transition liquide moléculaire H₂/He',
        depthKm: '1 000 - 15 000 km',
        thicknessKm: 14000,
        temperature: '2 000 - 8 000 °C',
        composition: 'Hydrogène et hélium supercritiques avec pluies d\'hélium',
        description: 'Couche de transition fluide où l\'hélium se condense et pleut vers le bas.',
        color: 0xd97706,
        innerRadiusRatio: 0.78,
        outerRadiusRatio: 0.95,
      },
      {
        id: 'atmosphere',
        name: 'Haute atmosphère striée',
        frenchName: 'Atmosphère turbulente (Bandes & Grande Tache Rouge)',
        depthKm: '0 - 1 000 km',
        thicknessKm: 1000,
        temperature: '-145 °C à +20 °C',
        composition: '89% H₂, 10% He, traces de méthane, ammoniac, eau',
        description: 'Vents à plus de 500 km/h et tempêtes anticycloniques séculaires comme la Grande Tache Rouge.',
        color: 0xfef3c7,
        innerRadiusRatio: 0.95,
        outerRadiusRatio: 1.0,
      },
    ],
  },
  saturn: {
    id: 'saturn',
    name: 'Saturne',
    category: 'Géante Gazeuse',
    radiusKm: 58232,
    massEarth: '95.2 M⊕ (Densité inférieure à celle de l\'eau : 0.687 g/cm³)',
    centerTemp: '~11 700 °C',
    centerPressure: '~1 000 GPa',
    magneticField: 'Dipolaire parfaitement aligné avec son axe de rotation (symétrie unique)',
    keyFeature: 'Splendide système d\'anneaux de 280 000 km de diamètre et hexagone polaire nord.',
    accentColor: 'text-yellow-300',
    accentBorder: 'border-yellow-400/60',
    glowColor: 'rgba(253, 224, 71, 0.4)',
    hasRing: true,
    layers: [
      {
        id: 'core',
        name: 'Noyau rocheux & silicates',
        frenchName: 'Cœur rocheux massif',
        depthKm: '45 000 - 58 232 km',
        thicknessKm: 13000,
        temperature: '11 700 °C',
        composition: 'Roches, fer, silicates et glaces compactées (9 à 22 masses terrestres)',
        description: 'Noyau dense générant une importante chaleur interne résiduelle.',
        color: 0x713f12,
        innerRadiusRatio: 0.0,
        outerRadiusRatio: 0.25,
      },
      {
        id: 'metallic_hydrogen',
        name: 'Hydrogène métallique liquide',
        frenchName: 'Manteau d\'hydrogène métallique',
        depthKm: '28 000 - 45 000 km',
        thicknessKm: 17000,
        temperature: '6 000 - 10 000 °C',
        composition: 'Hydrogène métallique conducteur avec intense pluie d\'hélium',
        description: 'Moins épais que sur Jupiter mais siège de la dynamo magnétique saturnienne.',
        color: 0xca8a04,
        innerRadiusRatio: 0.25,
        outerRadiusRatio: 0.65,
      },
      {
        id: 'liquid_hydrogen',
        name: 'Hydrogène moléculaire liquide',
        frenchName: 'Enveloppe fluide d\'hydrogène et hélium',
        depthKm: '1 000 - 28 000 km',
        thicknessKm: 27000,
        temperature: '500 - 5 000 °C',
        composition: 'Mélange fluide d\'hydrogène moléculaire et gouttelettes d\'hélium',
        description: 'Transition graduelle de l\'état gazeux à l\'état liquide sans surface solide.',
        color: 0xeab308,
        innerRadiusRatio: 0.65,
        outerRadiusRatio: 0.95,
      },
      {
        id: 'atmosphere_rings',
        name: 'Atmosphère & Anneaux de glace',
        frenchName: 'Atmosphère dorée et anneaux de glace d\'eau',
        depthKm: '0 - 1 000 km (Anneaux jusqu\'à 282 000 km)',
        thicknessKm: 1000,
        temperature: '-178 °C',
        composition: 'Atmosphère : 96% H₂, 3% He. Anneaux : 99% glace d\'eau pure',
        description: 'Spectaculaires anneaux minces de 10 m d\'épaisseur et hexagone nuageux au pôle nord.',
        color: 0xfef08a,
        innerRadiusRatio: 0.95,
        outerRadiusRatio: 1.0,
      },
    ],
  },
  uranus: {
    id: 'uranus',
    name: 'Uranus',
    category: 'Géante de Glaces',
    radiusKm: 25362,
    massEarth: '14.5 M⊕',
    centerTemp: '~4 700 °C',
    centerPressure: '~800 GPa',
    magneticField: 'Fortement incliné de 59° par rapport à l\'axe de rotation',
    keyFeature: 'Axe de rotation basculé à 98° (roule sur son orbite) et température la plus froide (-224°C).',
    accentColor: 'text-teal-300',
    accentBorder: 'border-teal-400/60',
    glowColor: 'rgba(94, 234, 212, 0.4)',
    layers: [
      {
        id: 'core',
        name: 'Noyau rocheux',
        frenchName: 'Cœur rocheux fer-silicates',
        depthKm: '20 000 - 25 362 km',
        thicknessKm: 5362,
        temperature: '4 700 °C',
        composition: 'Fer, nickel et silicates rocheux (environ 0.55 masse terrestre)',
        description: 'Petit noyau rocheux sous haute pression.',
        color: 0x134e4a,
        innerRadiusRatio: 0.0,
        outerRadiusRatio: 0.22,
      },
      {
        id: 'icy_mantle',
        name: 'Manteau de glaces chaudes fluides',
        frenchName: 'Océan d\'eau, d\'ammoniac et de méthane supercritiques',
        depthKm: '5 000 - 20 000 km',
        thicknessKm: 15000,
        temperature: '2 000 - 4 500 °C',
        composition: 'Eau (H₂O), ammoniac (NH₃) et méthane (CH₄) sous forme de fluide ionique supercritique',
        description: 'Fluide hautement conducteur d\'électricité générant le champ magnétique asymétrique d\'Uranus.',
        color: 0x0d9488,
        innerRadiusRatio: 0.22,
        outerRadiusRatio: 0.82,
      },
      {
        id: 'atmosphere',
        name: 'Atmosphère externe cyan',
        frenchName: 'Enveloppe d\'hydrogène, hélium et cristaux de méthane',
        depthKm: '0 - 5 000 km',
        thicknessKm: 5000,
        temperature: '-224 °C à 0 °C',
        composition: '83% H₂, 15% He, 2.3% CH₄ (absorbe le rouge et donne sa teinte cyan)',
        description: 'Planète la plus froide du système solaire sans flux de chaleur interne significatif.',
        color: 0x5eead4,
        innerRadiusRatio: 0.82,
        outerRadiusRatio: 1.0,
      },
    ],
  },
  neptune: {
    id: 'neptune',
    name: 'Neptune',
    category: 'Géante de Glaces',
    radiusKm: 24622,
    massEarth: '17.1 M⊕ (Plus massive qu\'Uranus bien que légèrement plus petite)',
    centerTemp: '~5 000 °C',
    centerPressure: '~700 GPa',
    magneticField: 'Fortement décentré et incliné à 47°',
    keyFeature: 'Vents supersoniques les plus rapides du système solaire atteignant 2 100 km/h.',
    accentColor: 'text-blue-400',
    accentBorder: 'border-blue-500/60',
    glowColor: 'rgba(59, 130, 246, 0.4)',
    layers: [
      {
        id: 'core',
        name: 'Noyau rocheux & fer',
        frenchName: 'Cœur dense de fer, nickel et silicates',
        depthKm: '18 000 - 24 622 km',
        thicknessKm: 6600,
        temperature: '5 000 °C',
        composition: 'Fer, nickel, magnésium et silicates (environ 1.2 masse terrestre)',
        description: 'Noyau émettant 2.6 fois plus d\'énergie dans l\'espace qu\'il n\'en reçoit du Soleil.',
        color: 0x1e1b4b,
        innerRadiusRatio: 0.0,
        outerRadiusRatio: 0.26,
      },
      {
        id: 'icy_mantle',
        name: 'Manteau de glaces ioniques fluides',
        frenchName: 'Manteau supercritique conducteur ("Pluies de diamants")',
        depthKm: '3 000 - 18 000 km',
        thicknessKm: 15000,
        temperature: '1 500 - 4 500 °C',
        composition: 'Eau, méthane et ammoniac sous forme supercritique et ionique',
        description: 'Les pressions phénoménales pourraient pyrolyser le méthane en précipitant de véritables diamants solides vers le noyau.',
        color: 0x1d4ed8,
        innerRadiusRatio: 0.26,
        outerRadiusRatio: 0.84,
      },
      {
        id: 'atmosphere',
        name: 'Atmosphère bleu azur profond',
        frenchName: 'Atmosphère aux tempêtes supersoniques',
        depthKm: '0 - 3 000 km',
        thicknessKm: 3000,
        temperature: '-218 °C',
        composition: '80% H₂, 19% He, 1.5% CH₄ avec cirrus blancs de méthane',
        description: 'Théâtre de la Grande Tache Sombre et de tempêtes animées par la chaleur interne de la planète.',
        color: 0x60a5fa,
        innerRadiusRatio: 0.84,
        outerRadiusRatio: 1.0,
      },
    ],
  },
  pluto: {
    id: 'pluto',
    name: 'Pluton',
    category: 'Planète Naine',
    radiusKm: 1188,
    massEarth: '0.0022 M⊕ (1.3 × 10²² kg)',
    centerTemp: '~500 °C',
    centerPressure: '~1 GPa',
    magneticField: 'Nul',
    keyFeature: 'Plaine en forme de cœur Tombaugh Regio et possible océan liquide sous-glaciaire.',
    accentColor: 'text-rose-300',
    accentBorder: 'border-rose-400/60',
    glowColor: 'rgba(251, 113, 133, 0.4)',
    layers: [
      {
        id: 'rocky_core',
        name: 'Noyau rocheux massif',
        frenchName: 'Noyau silicaté dense (70% de la masse)',
        depthKm: '350 - 1 188 km',
        thicknessKm: 850,
        temperature: '400 - 600 °C',
        composition: 'Silicates hydratés, roches denses et traces radioactives (désintégration U/Th)',
        description: 'Cœur rocheux occupant les deux tiers du rayon de Pluton, fournissant la chaleur radiogénique interne.',
        color: 0x475569,
        innerRadiusRatio: 0.0,
        outerRadiusRatio: 0.70,
      },
      {
        id: 'subsurface_ocean',
        name: 'Manteau de glace d\'eau / Océan liquide',
        frenchName: 'Manteau de glace d\'eau & Océan subglaciaire',
        depthKm: '80 - 350 km',
        thicknessKm: 270,
        temperature: '-50 °C à +5 °C',
        composition: 'Glace d\'eau compacte et couche d\'eau liquide enrichie en ammoniac antigel',
        description: 'Un océan liquide de 100 km d\'épaisseur maintenu sous la banquise par l\'ammoniac et l\'isolation thermique.',
        color: 0x0284c7,
        innerRadiusRatio: 0.70,
        outerRadiusRatio: 0.93,
      },
      {
        id: 'volatile_crust',
        name: 'Croûte de glaces volatiles',
        frenchName: 'Croûte d\'azote, méthane et monoxyde de carbone',
        depthKm: '0 - 80 km',
        thicknessKm: 80,
        temperature: '-230 °C',
        composition: 'Glace d\'azote (N₂), glace de méthane (CH₄) et glace de monoxyde de carbone (CO)',
        description: 'Surfaces lisses et jeunes comme la plaine Spoutnik, montagnes d\'eau glacée de 3 500 m (Monts Hillary).',
        color: 0xfecdd3,
        innerRadiusRatio: 0.93,
        outerRadiusRatio: 1.0,
      },
    ],
  },
  haumea: {
    id: 'haumea',
    name: 'Hauméa',
    category: 'Planète Naine',
    radiusKm: 816, // Equivalent mean radius (axes: 2100 × 1680 × 1074 km)
    massEarth: '0.00066 M⊕ (4.0 × 10²¹ kg)',
    centerTemp: '~350 °C',
    centerPressure: '~0.6 GPa',
    magneticField: 'Nul',
    keyFeature: 'Forme ellipsoïdale triaxiale (ballon de rugby), rotation en 3.9 h et anneau de débris.',
    accentColor: 'text-violet-300',
    accentBorder: 'border-violet-400/60',
    glowColor: 'rgba(167, 139, 250, 0.4)',
    isEllipsoid: true,
    hasRing: true,
    layers: [
      {
        id: 'dense_core',
        name: 'Cœur rocheux silicaté très dense',
        frenchName: 'Noyau rocheux triaxial dense (85% de la masse)',
        depthKm: '100 - 816 km',
        thicknessKm: 700,
        temperature: '300 - 400 °C',
        composition: 'Silicates denses, péridotite et pyroxène (densité de 2.6 à 3.3 g/cm³)',
        description: 'Cœur extrêmement dense étiré en fuseau par la force centrifuge d\'une rotation record de 3 h 55 min.',
        color: 0x581c87,
        innerRadiusRatio: 0.0,
        outerRadiusRatio: 0.86,
      },
      {
        id: 'ice_mantle',
        name: 'Manteau de glace d\'eau cristalline pure',
        frenchName: 'Manteau de glace d\'eau vitrifiée',
        depthKm: '10 - 100 km',
        thicknessKm: 90,
        temperature: '-220 °C',
        composition: 'Glace d\'eau cristalline pure (albédo exceptionnel de 0.80) et traces de composés organiques (tholine)',
        description: 'Glace d\'eau cristallisée inhabituelle à cette distance du Soleil, suggérant un cryovolcanisme ou des forces de marée.',
        color: 0xa855f7,
        innerRadiusRatio: 0.86,
        outerRadiusRatio: 0.98,
      },
      {
        id: 'surface_crust',
        name: 'Surface glacée & Anneau coplanaire',
        frenchName: 'Croûte étincelante et anneau équatorial',
        depthKm: '0 - 10 km (Anneau à 2 287 km)',
        thicknessKm: 10,
        temperature: '-240 °C',
        composition: 'Glace d\'eau pure et zone sombre "Dark Spot" riche en minéraux',
        description: 'Possède son propre anneau mince de 70 km de large en résonance 3:1 avec sa rotation rapide.',
        color: 0xe9d5ff,
        innerRadiusRatio: 0.98,
        outerRadiusRatio: 1.0,
      },
    ],
  },
};

// ==========================================
// REALISTIC PROCEDURAL PLANETARY & LAYER TEXTURES
// ==========================================
const textureCache = new Map<string, THREE.CanvasTexture>();

function getPlanetSurfaceTexture(id: CelestialBodyId): THREE.CanvasTexture {
  const cacheKey = `surface_${id}`;
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)!;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  if (id === 'earth') {
    const tex = createEarthTexture();
    textureCache.set(cacheKey, tex);
    return tex;
  } else if (id === 'mars') {
    // Rusty ochre-red base
    ctx.fillStyle = '#c2410c';
    ctx.fillRect(0, 0, w, h);

    // Dark volcanic basalt maria (Syrtis Major, Acidalia)
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.ellipse(w * 0.45, h * 0.48, w * 0.14, h * 0.18, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.75, h * 0.38, w * 0.1, h * 0.12, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Valles Marineris canyon rift
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w * 0.15, h * 0.52);
    ctx.lineTo(w * 0.38, h * 0.54);
    ctx.stroke();

    // Polar ice caps
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h * 0.06);
    ctx.fillRect(0, h * 0.94, w, h * 0.06);
  } else if (id === 'jupiter') {
    // Latitudinal alternating bands
    const bandColors = ['#fef3c7', '#ea580c', '#fde68a', '#78350f', '#fef3c7', '#d97706', '#92400e', '#fde68a', '#78350f'];
    const bandH = h / bandColors.length;
    for (let i = 0; i < bandColors.length; i++) {
      ctx.fillStyle = bandColors[i];
      ctx.fillRect(0, i * bandH, w, bandH);

      // Turbulent wavy jet stream boundaries
      ctx.fillStyle = (i % 2 === 0) ? 'rgba(217, 119, 6, 0.4)' : 'rgba(254, 243, 199, 0.4)';
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath();
        ctx.arc(x, i * bandH, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Great Red Spot (Iconic giant storm)
    const grsX = w * 0.62;
    const grsY = h * 0.64;
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.ellipse(grsX, grsY, 48, 28, 0.05, 0, Math.PI * 2);
    ctx.fill();
    // Inner storm eye
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(grsX, grsY, 30, 16, 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(grsX, grsY, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'saturn') {
    const sBands = ['#fef08a', '#f59e0b', '#d97706', '#fbbf24', '#fef08a', '#d97706', '#b45309', '#fef3c7'];
    const sH = h / sBands.length;
    for (let i = 0; i < sBands.length; i++) {
      ctx.fillStyle = sBands[i];
      ctx.fillRect(0, i * sH, w, sH);
    }
    const haze = ctx.createLinearGradient(0, 0, 0, h);
    haze.addColorStop(0, 'rgba(120, 53, 15, 0.35)');
    haze.addColorStop(0.5, 'rgba(254, 240, 138, 0.15)');
    haze.addColorStop(1, 'rgba(120, 53, 15, 0.35)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, w, h);
  } else if (id === 'venus') {
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
    for (let i = 0; i < 30; i++) {
      const vx = (i * 43) % w;
      const vy = (i * 17) % h;
      ctx.beginPath();
      ctx.ellipse(vx, vy, 65, 14, -0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'mercury') {
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      const mx = (i * 53) % w;
      const my = (i * 29) % h;
      const mr = 4 + (i % 6) * 3;
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(mx - mr * 0.2, my - mr * 0.2, mr * 0.6, 0, Math.PI * 2);
      ctx.fill();
      if (i % 8 === 0) {
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.4)';
        ctx.lineWidth = 1.5;
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
          ctx.beginPath();
          ctx.moveTo(mx, my);
          ctx.lineTo(mx + Math.cos(a) * 35, my + Math.sin(a) * 35);
          ctx.stroke();
        }
      }
    }
  } else if (id === 'uranus') {
    const uGrad = ctx.createLinearGradient(0, 0, 0, h);
    uGrad.addColorStop(0, '#0891b2');
    uGrad.addColorStop(0.5, '#22d3ee');
    uGrad.addColorStop(1, '#0891b2');
    ctx.fillStyle = uGrad;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    for (let i = 0; i < 15; i++) {
      ctx.fillRect((i * 67) % w, (i * 31) % h, 90, 4);
    }
  } else if (id === 'neptune') {
    const nGrad = ctx.createLinearGradient(0, 0, 0, h);
    nGrad.addColorStop(0, '#1e3a8a');
    nGrad.addColorStop(0.5, '#2563eb');
    nGrad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = nGrad;
    ctx.fillRect(0, 0, w, h);

    // Great Dark Spot
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.42, 38, 22, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Methane cirrus streaks
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    for (let i = 0; i < 18; i++) {
      ctx.fillRect((i * 59) % w, (i * 29) % h, 70, 3);
    }
  } else if (id === 'pluto') {
    ctx.fillStyle = '#9f1239';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#78350f';
    for (let i = 0; i < 20; i++) {
      ctx.fillRect((i * 47) % w, (i * 23) % h, 50, 40);
    }

    // Tombaugh Regio Heart
    const hx = w * 0.55;
    const hy = h * 0.52;
    ctx.fillStyle = '#fff1f2';
    ctx.beginPath();
    ctx.arc(hx - 22, hy - 14, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(hx + 22, hy - 14, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - 42, hy - 6);
    ctx.lineTo(hx, hy + 38);
    ctx.lineTo(hx + 42, hy - 6);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'haumea') {
    const hGrad = ctx.createLinearGradient(0, 0, 0, h);
    hGrad.addColorStop(0, '#bae6fd');
    hGrad.addColorStop(0.5, '#f0f9ff');
    hGrad.addColorStop(1, '#bae6fd');
    ctx.fillStyle = hGrad;
    ctx.fillRect(0, 0, w, h);

    // Dark red spot
    ctx.fillStyle = '#881337';
    ctx.beginPath();
    ctx.ellipse(w * 0.38, h * 0.48, 26, 18, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  textureCache.set(cacheKey, texture);
  return texture;
}

function getLayerTexture(type: 'core' | 'magma' | 'mantle' | 'metallic_h' | 'ice' | 'ocean', baseColorHex: number): THREE.CanvasTexture {
  const key = `layer_${type}_${baseColorHex}`;
  if (textureCache.has(key)) {
    return textureCache.get(key)!;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  if (type === 'core') {
    // Incandescent molten metallic core gradient
    const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, '#ffffff'); // blinding white center
    grad.addColorStop(0.3, '#fef08a'); // golden white
    grad.addColorStop(0.7, '#f59e0b'); // radiant amber
    grad.addColorStop(1, '#b45309'); // incandescent edge
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  } else if (type === 'magma') {
    // Convective swirling molten outer core
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#ea580c';
    for (let i = 0; i < 20; i++) {
      ctx.beginPath();
      ctx.arc((i * 37) % 256, (i * 29) % 256, 18 + (i % 4) * 8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'metallic_h') {
    // Liquid metallic hydrogen silvery iridescent sheen
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, '#94a3b8');
    grad.addColorStop(0.5, '#fef08a');
    grad.addColorStop(1, '#475569');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  } else if (type === 'ice') {
    // Supercritical icy mantle with crystalline faceting
    ctx.fillStyle = '#1e40af';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(147, 197, 253, 0.4)';
    for (let i = 0; i < 30; i++) {
      ctx.fillRect((i * 41) % 256, (i * 19) % 256, 30, 8);
    }
  } else if (type === 'ocean') {
    // Subsurface ocean liquid layer
    const oGrad = ctx.createLinearGradient(0, 0, 0, 256);
    oGrad.addColorStop(0, '#0284c7');
    oGrad.addColorStop(1, '#082f49');
    ctx.fillStyle = oGrad;
    ctx.fillRect(0, 0, 256, 256);
  } else {
    // Stratified rock strata (Mantle)
    const colHex = '#' + baseColorHex.toString(16).padStart(6, '0');
    ctx.fillStyle = colHex;
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 16) {
      ctx.fillStyle = (y % 32 === 0) ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.18)';
      ctx.fillRect(0, y, 256, 8);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  textureCache.set(key, texture);
  return texture;
}

interface PlanetaryStructure3DProps {
  onBack: () => void;
}

export const PlanetaryStructure3D: React.FC<PlanetaryStructure3DProps> = ({ onBack }) => {
  const { language, t, effectiveTheme } = useSettings();
  const isEn = language === 'en';
  const isLight = effectiveTheme === 'light';

  const [selectedBodyId, setSelectedBodyId] = useState<CelestialBodyId>('earth');
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>('inner_core');
  const [explodedAmount, setExplodedAmount] = useState<number>(0.25); // 0 = closed cutaway, 1 = fully exploded
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [viewAngle, setViewAngle] = useState<'cutaway' | 'exploded' | 'full'>('cutaway');
  const [isPresentationOpen, setIsPresentationOpen] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [pdfFeedback, setPdfFeedback] = useState<'single' | 'all' | null>(null);

  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const layersGroupRef = useRef<THREE.Group | null>(null);
  const ringsGroupRef = useRef<THREE.Group | null>(null);
  const layerMeshesRef = useRef<Map<string, THREE.Object3D>>(new Map());
  const autoRotateRef = useRef<boolean>(autoRotate);
  autoRotateRef.current = autoRotate;

  const currentBody = STRUCTURE_CATALOG[selectedBodyId];
  const activeLayer = currentBody.layers.find((l) => l.id === selectedLayerId) || currentBody.layers[0];

  // Set default active layer when body changes
  useEffect(() => {
    setSelectedLayerId(currentBody.layers[0].id);
  }, [selectedBodyId]);

  // Three.js 3D Setup & Render
  useEffect(() => {
    const container = canvasContainerRef.current;
    if (!container) return;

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

    const initialW = Math.max(1, container.clientWidth || 640);
    const initialH = Math.max(1, container.clientHeight || 440);

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, initialW / initialH, 0.1, 1000);
    camera.position.set(24, 14, 28);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, alpha: true, powerPreference: 'high-performance' });
      setWebglError(null);
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : 'WebGL indisponible');
      return;
    }

    renderer.debug.checkShaderErrors = false;
    renderer.setSize(initialW, initialH);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 2.0);
    mainLight.position.set(30, 40, 30);
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.95);
    fillLight.position.set(-30, -10, -20);
    scene.add(fillLight);

    // Core thermal point light illuminating internal cutaway mantle walls
    const coreLight = new THREE.PointLight(0xff9b3d, 2.2, 42);
    coreLight.position.set(0, 0, 0);
    scene.add(coreLight);

    // Cosmic background star dust inside canvas
    const starCount = 300;
    const starGeom = new THREE.BufferGeometry();
    const starCoords = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      starCoords[i] = (Math.random() - 0.5) * 120;
      starCoords[i + 1] = (Math.random() - 0.5) * 120;
      starCoords[i + 2] = (Math.random() - 0.5) * 120;
    }
    starGeom.setAttribute('position', new THREE.BufferAttribute(starCoords, 3));
    const starMat = new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.6, transparent: true, opacity: 0.5 });
    const stars = new THREE.Points(starGeom, starMat);
    scene.add(stars);

    // Group for all planetary layers — orient cutaway window directly toward the camera on load
    const layersGroup = new THREE.Group();
    layersGroup.rotation.y = Math.PI * 0.96;
    scene.add(layersGroup);
    layersGroupRef.current = layersGroup;

    // Rings group for Saturn & Haumea
    const ringsGroup = new THREE.Group();
    ringsGroup.rotation.y = Math.PI * 0.96;
    scene.add(ringsGroup);
    ringsGroupRef.current = ringsGroup;

    // Build the 3D concentric layers
    buildLayers(layersGroup, ringsGroup, currentBody, explodedAmount, selectedLayerId);

    // Mouse Interaction (OrbitControls-like drag)
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let rotationVelocityX = 0;
    let rotationVelocityY = 0;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;

      rotationVelocityY = deltaX * 0.005;
      rotationVelocityX = deltaY * 0.005;

      layersGroup.rotation.y += rotationVelocityY;
      layersGroup.rotation.x += rotationVelocityX;
      ringsGroup.rotation.y += rotationVelocityY;
      ringsGroup.rotation.x += rotationVelocityX;
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const zoomSpeed = 0.04;
      camera.position.multiplyScalar(1 + e.deltaY * zoomSpeed * 0.01);
      // Clamp distance
      const dist = camera.position.length();
      if (dist < 15) camera.position.setLength(15);
      if (dist > 75) camera.position.setLength(75);
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    // Handle Resize
    const handleResize = () => {
      if (!container || !renderer) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);
    const initRaf = requestAnimationFrame(handleResize);

    // Animation Loop
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);

      if (autoRotateRef.current && !isDragging) {
        layersGroup.rotation.y += 0.0045;
        ringsGroup.rotation.y += 0.0045;
      }

      // Smooth inertia damping
      if (!isDragging) {
        rotationVelocityX *= 0.92;
        rotationVelocityY *= 0.92;
        layersGroup.rotation.x += rotationVelocityX;
        layersGroup.rotation.y += rotationVelocityY;
        ringsGroup.rotation.x += rotationVelocityX;
        ringsGroup.rotation.y += rotationVelocityY;
      }

      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(initRaf);
      cancelAnimationFrame(animId);
      resizeObserver?.disconnect();
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      container.innerHTML = '';
    };
  }, [selectedBodyId]);

  // Re-build or update layer explosion and highlight when controls change
  useEffect(() => {
    if (!layersGroupRef.current || !ringsGroupRef.current) return;
    buildLayers(layersGroupRef.current, ringsGroupRef.current, currentBody, explodedAmount, selectedLayerId);
  }, [explodedAmount, selectedLayerId, viewAngle]);

  // Helper: create solid flat meridional cross-section cap between innerR and outerR at azimuth uAngle
  function createMeridianCapGeometry(
    innerR: number,
    outerR: number,
    uAngle: number,
    vSteps = 32
  ): THREE.BufferGeometry {
    const geom = new THREE.BufferGeometry();
    const dx = -Math.cos(uAngle);
    const dz = Math.sin(uAngle);
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= vSteps; i++) {
      const t = i / vSteps;
      const v = t * Math.PI;
      const sinV = Math.sin(v);
      const cosV = Math.cos(v);

      positions.push(innerR * sinV * dx, innerR * cosV, innerR * sinV * dz);
      uvs.push(innerR / Math.max(0.01, outerR), t);

      positions.push(outerR * sinV * dx, outerR * cosV, outerR * sinV * dz);
      uvs.push(1.0, t);
    }

    for (let i = 0; i < vSteps; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, d, a, d, c);
    }

    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  // Helper: construct solid cutaway 3D concentric shells with exploded view
  function buildLayers(
    group: THREE.Group,
    rGroup: THREE.Group,
    body: CelestialBodyStructure,
    exploded: number,
    highlightedId: string | null
  ) {
    const disposeObjectTree = (root: THREE.Object3D) => {
      root.traverse((node) => {
        if (node instanceof THREE.Mesh || node instanceof THREE.LineSegments) {
          node.geometry?.dispose();
          const mats = Array.isArray(node.material) ? node.material : [node.material];
          mats.forEach((m) => m?.dispose());
        }
      });
    };

    while (group.children.length > 0) {
      const obj = group.children[0];
      group.remove(obj);
      disposeObjectTree(obj);
    }
    while (rGroup.children.length > 0) {
      const obj = rGroup.children[0];
      rGroup.remove(obj);
      disposeObjectTree(obj);
    }
    layerMeshesRef.current.clear();

    const baseRadius = 10;
    const isHaumea = body.isEllipsoid;
    const isCutaway = viewAngle !== 'full';
    const thetaLength = isCutaway ? Math.PI * 1.5 : Math.PI * 2;

    body.layers.forEach((layer, idx) => {
      const isHighlighted = layer.id === highlightedId;
      const layerOuterR = Math.max(1.8, layer.outerRadiusRatio * baseRadius);
      const prevOuterR = idx === 0 ? 0 : Math.max(1.8, body.layers[idx - 1].outerRadiusRatio * baseRadius);
      const layerInnerR = idx === 0 ? 0 : Math.min(layerOuterR - 0.12, prevOuterR);
      const radialOffset = exploded * (idx * 2.8);

      const shellGroup = new THREE.Group();
      shellGroup.position.set(radialOffset * 0.8, radialOffset * 0.38, radialOffset * 0.6);

      const isOutermost = idx === body.layers.length - 1;
      const isInnerCore = idx === 0;
      const isOuterCore = idx === 1 && body.category === 'Tellurique';

      let layerTexture: THREE.CanvasTexture;
      if (isOutermost) {
        layerTexture = getPlanetSurfaceTexture(body.id);
      } else if (isInnerCore) {
        layerTexture = getLayerTexture('core', layer.color);
      } else if (isOuterCore) {
        layerTexture = getLayerTexture('magma', layer.color);
      } else if (layer.id.includes('ocean')) {
        layerTexture = getLayerTexture('ocean', layer.color);
      } else if (layer.id.includes('ice') || layer.id.includes('glace')) {
        layerTexture = getLayerTexture('ice', layer.color);
      } else if (layer.id.includes('metallic') || layer.id.includes('hydrogene')) {
        layerTexture = getLayerTexture('metallic_h', layer.color);
      } else {
        layerTexture = getLayerTexture('mantle', layer.color);
      }

      // Outer spherical wall
      const outerGeom = new THREE.SphereGeometry(layerOuterR, 48, 36, 0, thetaLength, 0, Math.PI);
      if (isHaumea) outerGeom.scale(1.4, 0.9, 0.7);

      let outerMat: THREE.Material;
      if (body.id === 'earth' && isOutermost) {
        let earthBump = textureCache.get('earth_bump_tex');
        if (!earthBump) {
          earthBump = createEarthBumpTexture();
          textureCache.set('earth_bump_tex', earthBump);
        }
        let earthRough = textureCache.get('earth_rough_tex');
        if (!earthRough) {
          earthRough = createEarthRoughnessTexture();
          textureCache.set('earth_rough_tex', earthRough);
        }
        outerMat = new THREE.MeshPhysicalMaterial({
          map: layerTexture,
          bumpMap: earthBump,
          bumpScale: 0.16,
          roughnessMap: earthRough,
          roughness: 0.86,
          metalness: 0.05,
          clearcoat: 0.22,
          clearcoatRoughness: 0.35,
          emissive: isHighlighted ? new THREE.Color(0x1d4ed8).multiplyScalar(0.28) : new THREE.Color(0x000000),
          side: THREE.FrontSide,
        });
      } else {
        outerMat = new THREE.MeshStandardMaterial({
          map: layerTexture,
          color: isOutermost ? 0xffffff : new THREE.Color(layer.color),
          roughness: isHighlighted ? 0.25 : (isOutermost ? 0.45 : 0.62),
          metalness: isInnerCore ? 0.55 : (isHighlighted ? 0.28 : 0.1),
          emissive: isHighlighted
            ? new THREE.Color(layer.color).multiplyScalar(0.42)
            : isInnerCore
              ? new THREE.Color(0xffb733).multiplyScalar(0.55)
              : isOuterCore
                ? new THREE.Color(0xea580c).multiplyScalar(0.22)
                : new THREE.Color(0x000000),
          side: isCutaway && idx === 0 && layerInnerR === 0 ? THREE.FrontSide : THREE.DoubleSide,
        });
      }
      const outerMesh = new THREE.Mesh(outerGeom, outerMat);
      shellGroup.add(outerMesh);

      // Earth Cutaway Cloud & Rayleigh Rim layers
      if (body.id === 'earth' && isOutermost) {
        let cloudTex = textureCache.get('earth_clouds_tex');
        if (!cloudTex) {
          cloudTex = createEarthCloudTexture();
          textureCache.set('earth_clouds_tex', cloudTex);
        }
        const cloudGeom = new THREE.SphereGeometry(layerOuterR * 1.022, 48, 36, 0, thetaLength, 0, Math.PI);
        const cloudMat = new THREE.MeshStandardMaterial({
          map: cloudTex,
          transparent: true,
          opacity: 0.46,
          depthWrite: false,
          roughness: 0.9,
          side: THREE.FrontSide,
        });
        shellGroup.add(new THREE.Mesh(cloudGeom, cloudMat));

        const atmoGeom = new THREE.SphereGeometry(layerOuterR * 1.045, 42, 32, 0, thetaLength, 0, Math.PI);
        const atmoMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.12,
          side: THREE.BackSide,
          depthWrite: false,
        });
        shellGroup.add(new THREE.Mesh(atmoGeom, atmoMat));
      }

      // Solid cutaway flat end-caps + concave inner wall for thick layers
      if (isCutaway) {
        if (layerInnerR > 0.05) {
          const innerGeom = new THREE.SphereGeometry(layerInnerR, 36, 28, 0, thetaLength, 0, Math.PI);
          if (isHaumea) innerGeom.scale(1.4, 0.9, 0.7);
          const innerMat = new THREE.MeshStandardMaterial({
            map: isOutermost ? getLayerTexture('mantle', 0x7f1d1d) : layerTexture,
            color: isOutermost ? 0x991b1b : new THREE.Color(layer.color).multiplyScalar(0.92),
            roughness: 0.65,
            metalness: 0.1,
            emissive: isOuterCore ? new THREE.Color(0xf97316).multiplyScalar(0.2) : new THREE.Color(0x000000),
            side: THREE.BackSide,
          });
          shellGroup.add(new THREE.Mesh(innerGeom, innerMat));
        }

        const capTex = isOutermost
          ? getLayerTexture('mantle', body.id === 'earth' ? 0xb91c1c : layer.color)
          : layerTexture;
        const capColor = isOutermost && body.id === 'earth'
          ? 0x7f1d1d
          : layer.color;
        const capMat = new THREE.MeshStandardMaterial({
          map: capTex,
          color: new THREE.Color(capColor),
          roughness: isInnerCore ? 0.35 : 0.55,
          metalness: isInnerCore ? 0.45 : 0.12,
          emissive: isHighlighted
            ? new THREE.Color(layer.color).multiplyScalar(0.45)
            : isInnerCore
              ? new THREE.Color(0xffcc55).multiplyScalar(0.6)
              : isOuterCore
                ? new THREE.Color(0xf97316).multiplyScalar(0.28)
                : body.id === 'earth' && layer.id === 'mantle'
                  ? new THREE.Color(0x991b1b).multiplyScalar(0.18)
                  : new THREE.Color(0x000000),
          side: THREE.DoubleSide,
        });

        const cap0 = createMeridianCapGeometry(layerInnerR, layerOuterR, 0, 32);
        const cap1 = createMeridianCapGeometry(layerInnerR, layerOuterR, thetaLength, 32);
        if (isHaumea) {
          cap0.scale(1.4, 0.9, 0.7);
          cap1.scale(1.4, 0.9, 0.7);
        }
        const capMesh0 = new THREE.Mesh(cap0, capMat);
        const capMesh1 = new THREE.Mesh(cap1, capMat);
        shellGroup.add(capMesh0);
        shellGroup.add(capMesh1);

        const edgeMat = new THREE.LineBasicMaterial({
          color: isHighlighted ? 0xffffff : 0xfbbf24,
          transparent: true,
          opacity: isHighlighted ? 0.75 : 0.25,
        });
        shellGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(cap0, 20), edgeMat));
        shellGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(cap1, 20), edgeMat));
      }

      group.add(shellGroup);
      layerMeshesRef.current.set(layer.id, shellGroup);
    });

    // Add Rings if Saturn or Haumea
    if (body.hasRing) {
      const ringInner = isHaumea ? baseRadius * 1.5 : baseRadius * 1.35;
      const ringOuter = isHaumea ? baseRadius * 1.9 : baseRadius * 2.3;
      const ringGeom = new THREE.RingGeometry(ringInner, ringOuter, 64);
      ringGeom.rotateX(Math.PI / 2.3);

      const ringMat = new THREE.MeshStandardMaterial({
        color: isHaumea ? 0xa855f7 : 0xfef08a,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: isHaumea ? 0.55 : 0.8,
        roughness: 0.8,
      });
      const ringMesh = new THREE.Mesh(ringGeom, ringMat);
      rGroup.add(ringMesh);
    }
  }

  const bodyDisplayName = (id: CelestialBodyId) => {
    if (isEn) {
      const enMap: Record<CelestialBodyId, string> = {
        mercury: 'Mercury',
        venus: 'Venus',
        earth: 'Earth',
        mars: 'Mars',
        jupiter: 'Jupiter',
        saturn: 'Saturn',
        uranus: 'Uranus',
        neptune: 'Neptune',
        pluto: 'Pluto',
        haumea: 'Haumea',
      };
      return enMap[id] || STRUCTURE_CATALOG[id].name;
    }
    return STRUCTURE_CATALOG[id].name;
  };

  const getLayerName = (layer: StructureLayer) => {
    if (!isEn) return layer.frenchName;
    const map: Record<string, string> = {
      'Noyau interne solide': 'Solid Inner Core',
      'Noyau interne solide (cristallin)': 'Solid Crystalline Inner Core',
      'Noyau externe liquide': 'Liquid Outer Core',
      'Noyau externe fondu': 'Molten Outer Core',
      'Manteau silicaté': 'Silicate Mantle',
      'Manteau rocheux mince': 'Thin Rocky Mantle',
      'Manteau supérieur visqueux': 'Viscous Upper Mantle',
      'Manteau inférieur': 'Lower Mantle',
      'Croûte rocheuse': 'Rocky Crust',
      'Croûte basaltique': 'Basaltic Crust',
      'Croûte continentale & océanique': 'Continental & Oceanic Crust',
      'Cœur rocheux et métallique': 'Rocky & Metallic Core',
      'Hydrogène métallique liquide': 'Liquid Metallic Hydrogen',
      'Hydrogène moléculaire liquide': 'Liquid Molecular Hydrogen',
      'Atmosphère nuageuse': 'Cloudy Atmosphere',
      'Noyau rocheux & glaces': 'Rocky & Icy Core',
      'Manteau d\'eau, ammoniac et méthane': 'Mantle of Water, Ammonia & Methane Ices',
      'Atmosphère supérieure gazeuse': 'Gaseous Upper Atmosphere',
      'Noyau de silicates': 'Silicate Core',
      'Manteau de glace d\'eau': 'Water Ice Mantle',
      'Croûte d\'azote et méthane gelés': 'Frozen Nitrogen & Methane Crust',
      'Cœur rocheux dense': 'Dense Rocky Core',
      'Croûte de glace d\'eau pure cristalline': 'Pure Crystalline Water Ice Crust'
    };
    return map[layer.frenchName] || map[layer.name] || layer.name;
  };

  const toStructurePdfInput = (body: CelestialBodyStructure): StructureBodyPdfInput => ({
    id: body.id,
    name: bodyDisplayName(body.id),
    category: body.category,
    radiusKm: body.radiusKm,
    massEarth: body.massEarth,
    centerTemp: body.centerTemp,
    centerPressure: body.centerPressure,
    magneticField: body.magneticField,
    keyFeature: body.keyFeature,
    layers: body.layers.map((l) => ({
      name: getLayerName(l),
      depthKm: l.depthKm,
      thicknessKm: l.thicknessKm,
      temperature: l.temperature,
      composition: l.composition,
      description: l.description,
    })),
  });

  const handleExportCurrentStructurePdf = () => {
    soundEngine.playClickSound();
    exportBodyStructurePdf({
      body: toStructurePdfInput(currentBody),
      isEn,
    });
    setPdfFeedback('single');
    setTimeout(() => setPdfFeedback((prev) => (prev === 'single' ? null : prev)), 2400);
  };

  const handleExportAllStructuresPdf = () => {
    soundEngine.playClickSound();
    const bodies = (Object.keys(STRUCTURE_CATALOG) as CelestialBodyId[]).map((id) =>
      toStructurePdfInput(STRUCTURE_CATALOG[id])
    );
    exportAllStructuresPdf({ bodies, isEn });
    setPdfFeedback('all');
    setTimeout(() => setPdfFeedback((prev) => (prev === 'all' ? null : prev)), 2400);
  };

  return (
    <div className="w-full flex-1 flex flex-col max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-20 h-full">
      
      {/* Top Header & Navigation Bar */}
      <div className={`flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b ${
        isLight ? 'border-slate-300' : 'border-purple-900/40'
      }`}>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundEngine.playClickSound();
              onBack();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-all cursor-pointer shadow-lg group backdrop-blur-md ${
              isLight
                ? 'bg-white/90 border-slate-300 text-slate-800 hover:border-purple-500 hover:text-purple-600'
                : 'bg-slate-900/80 border-slate-700/80 hover:border-purple-400 text-slate-200 hover:text-white'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-purple-400 group-hover:-translate-x-1 transition-transform" />
            <span className="font-orbitron text-xs font-semibold tracking-wider uppercase">{t('backToMenu')}</span>
          </button>

          <div className={`h-6 w-px ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold tracking-widest text-purple-400 uppercase font-orbitron">{t('structSectionTag')}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold uppercase ${
                isLight ? 'bg-purple-100 border-purple-300 text-purple-800' : 'bg-purple-950/80 border-purple-500/30 text-purple-200'
              }`}>
                {isEn ? '3D Cutaway' : 'Écorché 3D'}
              </span>
            </div>
            <h2 className={`text-lg sm:text-2xl font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {t('structTitle')}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs ${
            isLight ? 'bg-purple-50 border-purple-300 text-purple-800' : 'bg-purple-950/60 border-purple-500/30 text-purple-200'
          }`}>
            <Layers className="w-3.5 h-3.5 text-purple-400" />
            <span>{isEn ? '8 Planets + Pluto & Haumea' : '8 Planètes + Pluton & Hauméa'}</span>
          </div>

          <button
            type="button"
            onClick={handleExportAllStructuresPdf}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-orbitron font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md whitespace-nowrap"
            title={isEn ? 'Export complete 10-world structures PDF' : 'Exporter le dossier PDF complet des 10 astres'}
          >
            {pdfFeedback === 'all' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{isEn ? 'PDF Exported' : 'PDF exporté !'}</span>
              </>
            ) : (
              <>
                <FileDown className="w-3.5 h-3.5" />
                <span>{isEn ? 'Full PDF (10)' : 'Dossier PDF (10 astres)'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Planetary Selection Tabs (Horizontal Scrollbar) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-4 no-scrollbar">
        {(Object.keys(STRUCTURE_CATALOG) as CelestialBodyId[]).map((id) => {
          const body = STRUCTURE_CATALOG[id];
          const isSelected = id === selectedBodyId;
          const isDwarf = body.category === 'Planète Naine';

          return (
            <button
              key={id}
              onClick={() => {
                soundEngine.playClickSound();
                setSelectedBodyId(id);
              }}
              onMouseEnter={() => soundEngine.playHoverSound()}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-orbitron font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                isSelected
                  ? 'bg-purple-950/80 border-purple-400 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                  : isLight
                    ? 'bg-white border-slate-300 text-slate-700 hover:text-purple-700 hover:border-purple-300'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <div 
                className="w-2.5 h-2.5 rounded-full" 
                style={{ backgroundColor: isSelected ? '#c084fc' : isDwarf ? '#f43f5e' : '#38bdf8' }} 
              />
              <span>{bodyDisplayName(id)}</span>
              {isDwarf && (
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-950/80 text-rose-300 border border-rose-500/30 uppercase">
                  {isEn ? 'Dwarf' : 'Naine'}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* SECTION INTRODUCTORY PRESENTATION TEXT */}
      <div className="mb-4 rounded-2xl bg-gradient-to-r from-purple-950/70 via-indigo-950/50 to-slate-950/80 border border-purple-500/40 p-4 sm:p-5 backdrop-blur-xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        <div className="relative z-10 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-purple-500/20 border border-purple-400/40 text-purple-300">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-white font-orbitron tracking-wide flex items-center gap-2">
                  <span>INTRODUCTION À LA GÉOPHYSIQUE & AUX STRUCTURES PLANÉTAIRES</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-900/80 text-purple-200 border border-purple-500/30 font-inter font-normal">
                    Observatoire Scientifique
                  </span>
                </h3>
                <p className="text-[11px] text-purple-300/80 font-inter">
                  Comment la gravité primordiale, la thermodynamique et les sondages sismiques dévoilent le cœur des mondes.
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsPresentationOpen(!isPresentationOpen)}
              className="px-3 py-1.5 rounded-xl bg-purple-900/40 hover:bg-purple-800/60 border border-purple-500/30 text-purple-200 text-xs font-orbitron font-semibold transition-all cursor-pointer whitespace-nowrap"
            >
              {isPresentationOpen ? 'Réduire ▲' : 'Lire la présentation ▼'}
            </button>
          </div>

          {isPresentationOpen && (
            <div className="pt-2 border-t border-purple-900/50 text-xs text-slate-300 leading-relaxed flex flex-col gap-3 font-inter">
              <p>
                <strong className="text-purple-300 font-orbitron font-semibold">1. La Différenciation Gravitaire Primordiale :</strong> Il y a 4,5 milliards d'années, lors de la genèse du Système Solaire, l'accrétion colossale de poussières et de protoplanètes a engendré une fusion thermique quasi-totale. Sous l'action irrésistible de leur propre gravité, les corps célestes ont subi une sédimentation par densité appelée <span className="text-amber-300 font-medium">différenciation planétaire</span>. Les éléments métalliques les plus denses (le fer, le nickel et le cobalt) ont sombré au centre pour former des noyaux incandescents. En périphérie, les silicates plus légers ont flotté pour cristalliser en manteaux rocheux convectifs et en croûtes superficielles.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-slate-900/70 border border-purple-500/20">
                  <div className="text-[11px] font-bold text-amber-400 font-orbitron mb-1 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400" /> Mondes Telluriques
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Noyau métallique fer-nickel (souvent générateur d'un champ magnétique protecteur par effet dynamo), manteau de silicates mantéliques solides mais visqueux animés de lents panaches convectifs, et fine croûte rocheuse externe.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/70 border border-purple-500/20">
                  <div className="text-[11px] font-bold text-orange-400 font-orbitron mb-1 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-orange-400" /> Géantes Gazeuses
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Cœur de roches et métaux comprimé à des millions de bars, immergé dans un immense manteau d'hydrogène métallique liquide supraconducteur, couronné d'une épaisse atmosphère d'hydrogène et d'hélium moléculaire.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/70 border border-purple-500/20">
                  <div className="text-[11px] font-bold text-cyan-400 font-orbitron mb-1 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" /> Géantes de Glaces & Naines
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Manteaux fluides d'eau, d'ammoniac et de méthane sous état supercritique conducteur (théâtre de pluies de diamants solides), et océans subglaciaires liquides préservés sous des banquises d'azotes et de glaces d'eau.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[10px] text-purple-400 font-orbitron font-bold uppercase tracking-wider">
                  Missions & Sondages Clés :
                </span>
                <span className="px-2 py-0.5 rounded-md bg-purple-950/80 border border-purple-500/30 text-[10px] text-purple-200">
                  InSight (Sismomètre SEIS sur Mars)
                </span>
                <span className="px-2 py-0.5 rounded-md bg-purple-950/80 border border-purple-500/30 text-[10px] text-purple-200">
                  Apollo 11-16 (Réseau sismique lunaire)
                </span>
                <span className="px-2 py-0.5 rounded-md bg-purple-950/80 border border-purple-500/30 text-[10px] text-purple-200">
                  Juno (Gravimétrie jovienne)
                </span>
                <span className="px-2 py-0.5 rounded-md bg-purple-950/80 border border-purple-500/30 text-[10px] text-purple-200">
                  Cassini (Magnétométrie saturnienne)
                </span>
                <span className="px-2 py-0.5 rounded-md bg-purple-950/80 border border-purple-500/30 text-[10px] text-purple-200">
                  New Horizons (Survol géologique de Pluton)
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main 2-Column Layout: 3D Interactive Viewport (Left) + Science Layer Inspector (Right) */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[580px]">
        
        {/* LEFT: 3D Interactive Three.js Cutaway Canvas */}
        <div className="lg:col-span-7 flex flex-col min-h-[500px] rounded-2xl bg-[#070914]/90 border-2 border-purple-500/50 shadow-2xl glow-purple overflow-hidden relative">
          
          {/* 3D Controls Bar */}
          <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
            <div className="pointer-events-auto flex items-center gap-2 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700/80">
              <span className="text-[11px] font-orbitron font-bold text-purple-300 uppercase">
                {currentBody.name}
              </span>
              <span className="text-slate-500">|</span>
              <span className="text-[10px] text-slate-300">{currentBody.category}</span>
            </div>

            <div className="pointer-events-auto flex items-center gap-2 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700/80 text-xs">
              {/* View angle modes */}
              <button
                onClick={() => setViewAngle('cutaway')}
                className={`px-2.5 py-1 rounded text-[11px] font-orbitron transition-all cursor-pointer ${
                  viewAngle === 'cutaway' ? 'bg-purple-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Coupe 90°
              </button>
              <button
                onClick={() => setViewAngle('full')}
                className={`px-2.5 py-1 rounded text-[11px] font-orbitron transition-all cursor-pointer ${
                  viewAngle === 'full' ? 'bg-purple-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Sphère
              </button>
              <div className="h-3 w-px bg-slate-700 mx-1" />
              <button
                onClick={() => setAutoRotate(!autoRotate)}
                className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-orbitron cursor-pointer ${
                  autoRotate ? 'text-purple-300' : 'text-slate-500'
                }`}
                title="Activer/Désactiver rotation automatique"
              >
                <RotateCw className={`w-3 h-3 ${autoRotate ? 'animate-spin' : ''}`} />
                <span>{autoRotate ? 'Auto' : 'Fixe'}</span>
              </button>
            </div>
          </div>

          {/* Three.js Container */}
          <div className="relative w-full h-[430px] lg:h-full min-h-[420px]">
            <div ref={canvasContainerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
            {webglError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-950/90 text-slate-200">
                <p className="text-sm font-orbitron font-bold text-amber-300 mb-2">
                  Rendu WebGL 3D indisponible sur ce navigateur
                </p>
                <p className="text-xs text-slate-400 max-w-md">
                  Consultez les détails scientifiques des couches dans le panneau de droite ({webglError}).
                </p>
              </div>
            )}
          </div>

          {/* Bottom Slider: Exploded Layers Control */}
          <div className="px-6 py-3.5 bg-slate-950/90 border-t border-purple-900/50 flex flex-wrap items-center justify-between gap-4 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <SplitSquareVertical className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-orbitron font-semibold text-slate-200">
                Vue Éclatée des Couches :
              </span>
            </div>

            <div className="flex items-center gap-3 flex-1 max-w-xs">
              <span className="text-[10px] text-slate-400 font-orbitron">0%</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={explodedAmount}
                onChange={(e) => setExplodedAmount(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
              />
              <span className="text-[10px] text-purple-300 font-orbitron">100%</span>
            </div>

            <div className="text-[11px] text-slate-400 font-inter hidden sm:block">
              Glissez la souris pour pivoter • Molette pour zoomer
            </div>
          </div>
        </div>

        {/* RIGHT: Science Geophysical Layer Inspector & Educational Data */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          {/* Key Quick Facts Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#120a24]/90 to-[#070512]/95 border border-purple-500/40 shadow-xl backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-bold uppercase tracking-widest text-purple-400 font-orbitron">
                {t('structGeophysicCard')}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-950 border border-purple-400/40 text-purple-200 font-orbitron">
                  {t('structRadius')} {currentBody.radiusKm.toLocaleString(isEn ? 'en-US' : 'fr-FR')} km
                </span>
                <button
                  type="button"
                  onClick={handleExportCurrentStructurePdf}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-orbitron font-bold cursor-pointer whitespace-nowrap"
                >
                  {pdfFeedback === 'single' ? (
                    <>
                      <Check className="w-3 h-3" />
                      <span>{isEn ? 'Saved' : 'Exporté'}</span>
                    </>
                  ) : (
                    <>
                      <FileDown className="w-3 h-3" />
                      <span>{isEn ? 'PDF' : 'Fiche PDF'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs mb-3">
              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                <div className="text-[10px] text-slate-400 flex items-center gap-1 mb-1">
                  <Thermometer className="w-3 h-3 text-rose-400" /> {t('structCoreTemp')}
                </div>
                <div className="font-bold text-white font-orbitron">{currentBody.centerTemp}</div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                <div className="text-[10px] text-slate-400 flex items-center gap-1 mb-1">
                  <Activity className="w-3 h-3 text-cyan-400" /> {t('structCorePressure')}
                </div>
                <div className="font-bold text-white font-orbitron">{currentBody.centerPressure}</div>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
              <span className="text-purple-300 font-semibold">{t('structKeyFeature')} </span>
              {currentBody.keyFeature}
            </p>
          </div>

          {/* Interactive Layer Tabs List */}
          <div className="flex-1 flex flex-col p-5 rounded-2xl bg-[#090b17]/90 border border-purple-500/40 shadow-xl backdrop-blur-md overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-300 font-orbitron flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-purple-400" /> {t('structInternalLayers')} ({currentBody.layers.length})
              </span>
              <span className="text-[10px] text-slate-400">{t('structClickInspect')}</span>
            </div>

            {/* List of layers */}
            <div className="space-y-2 mb-4 overflow-y-auto max-h-[170px] no-scrollbar pr-1">
              {currentBody.layers.map((layer) => {
                const isSelected = layer.id === activeLayer.id;
                const displayName = getLayerName(layer);
                return (
                  <button
                    key={layer.id}
                    onClick={() => {
                      soundEngine.playClickSound();
                      setSelectedLayerId(layer.id);
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-purple-950/80 border-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                        : 'bg-slate-950/50 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div 
                        className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/20"
                        style={{ backgroundColor: `#${layer.color.toString(16).padStart(6, '0')}` }}
                      />
                      <div>
                        <div className={`text-xs font-bold font-orbitron ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                          {displayName}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {isEn ? layer.depthKm.replace('Centre', 'Center').replace('Surface', 'Surface') : layer.depthKm}
                        </div>
                      </div>
                    </div>

                    <ChevronRight className={`w-4 h-4 transition-transform ${isSelected ? 'text-purple-300 translate-x-1' : 'text-slate-600'}`} />
                  </button>
                );
              })}
            </div>

            {/* Active Selected Layer Science Dossier */}
            <div className="p-4 rounded-xl bg-purple-950/40 border border-purple-500/30 text-xs flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2 pb-2 border-b border-purple-900/50">
                  <span className="font-bold text-white font-orbitron text-sm">
                    {getLayerName(activeLayer)}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-purple-900/60 text-purple-200 font-orbitron">
                    {activeLayer.temperature}
                  </span>
                </div>

                <div className="space-y-2 mb-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-purple-300 tracking-wider">{t('structChemicalComposition')} </span>
                    <span className="text-slate-200">{activeLayer.composition}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-purple-300 tracking-wider">{t('structGeophysicRole')} </span>
                    <span className="text-slate-300 leading-relaxed">{activeLayer.description}</span>
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-slate-400 pt-2 border-t border-purple-900/40 flex items-center justify-between">
                <span>{t('structEstimatedThickness')} ~{activeLayer.thicknessKm.toLocaleString(isEn ? 'en-US' : 'fr-FR')} km</span>
                <span className="text-purple-300 font-semibold font-orbitron">{t('structActiveModel')}</span>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
