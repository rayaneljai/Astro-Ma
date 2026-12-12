export interface AtmosphericGasSlice {
  formula: string;
  nameFr: string;
  nameEn: string;
  percent: number;
  color: string;
}

export interface PlanetAtmosphereProfile {
  planetId: string;
  regimeFr: string;
  regimeEn: string;
  surfacePressureBar: string;
  pressureScaleNoteFr: string;
  pressureScaleNoteEn: string;
  shieldingScore: number; // 0 to 100
  greenhouseNoteFr: string;
  greenhouseNoteEn: string;
  gases: AtmosphericGasSlice[];
}

export const PLANET_ATMOSPHERIC_PROFILES: Record<string, PlanetAtmosphereProfile> = {
  mercury: {
    planetId: 'mercury',
    regimeFr: 'Exosphère raréfiée (capture du vent solaire)',
    regimeEn: 'Surface-bounded Exosphere (solar-wind sputtered)',
    surfacePressureBar: '< 10⁻¹⁴ bar',
    pressureScaleNoteFr: 'Quasi-vide absolu — pas de rétention thermique',
    pressureScaleNoteEn: 'Near-total vacuum — zero thermal retention',
    shieldingScore: 4,
    greenhouseNoteFr: 'Écarts extrêmes de +430 °C le jour à -180 °C la nuit.',
    greenhouseNoteEn: 'Extreme swings from +430 °C daytime to -180 °C at night.',
    gases: [
      { formula: 'O₂', nameFr: 'Oxygène atomique', nameEn: 'Oxygen', percent: 42.0, color: '#38bdf8' },
      { formula: 'Na', nameFr: 'Sodium', nameEn: 'Sodium', percent: 29.0, color: '#facc15' },
      { formula: 'H₂', nameFr: 'Hydrogène', nameEn: 'Hydrogen', percent: 22.0, color: '#a855f7' },
      { formula: 'He', nameFr: 'Hélium & traces', nameEn: 'Helium & trace', percent: 7.0, color: '#94a3b8' },
    ],
  },
  venus: {
    planetId: 'venus',
    regimeFr: 'Atmosphère super-critique dense de CO₂',
    regimeEn: 'Super-dense Runaway Greenhouse CO₂',
    surfacePressureBar: '92 bar',
    pressureScaleNoteFr: 'Équivalent à 900 m sous les océans terrestres',
    pressureScaleNoteEn: 'Equivalent to 900 m beneath Earth’s oceans',
    shieldingScore: 95,
    greenhouseNoteFr: 'Effet de serre extrême maintenant 465 °C en continu.',
    greenhouseNoteEn: 'Runaway greenhouse locking surface temperatures at 465 °C.',
    gases: [
      { formula: 'CO₂', nameFr: 'Dioxyde de carbone', nameEn: 'Carbon Dioxide', percent: 96.5, color: '#f97316' },
      { formula: 'N₂', nameFr: 'Diazote', nameEn: 'Nitrogen', percent: 3.4, color: '#60a5fa' },
      { formula: 'SO₂/Ar', nameFr: 'SO₂, Argon & H₂SO₄', nameEn: 'SO₂, Argon & H₂SO₄', percent: 0.1, color: '#eab308' },
    ],
  },
  earth: {
    planetId: 'earth',
    regimeFr: 'Biosphère oxydante tempérée (N₂ / O₂)',
    regimeEn: 'Temperate Oxidizing Biosphere (N₂ / O₂)',
    surfacePressureBar: '1,013 bar',
    pressureScaleNoteFr: 'Pression de référence au niveau de la mer (1 atm)',
    pressureScaleNoteEn: 'Sea-level standard reference pressure (1 atm)',
    shieldingScore: 92,
    greenhouseNoteFr: 'Effet de serre naturel modéré (+33 °C) + couche d’ozone protectrice.',
    greenhouseNoteEn: 'Balanced greenhouse effect (+33 °C) plus protective ozone layer.',
    gases: [
      { formula: 'N₂', nameFr: 'Diazote', nameEn: 'Nitrogen', percent: 78.08, color: '#3b82f6' },
      { formula: 'O₂', nameFr: 'Dioxygène', nameEn: 'Oxygen', percent: 20.95, color: '#10b981' },
      { formula: 'Ar', nameFr: 'Argon', nameEn: 'Argon', percent: 0.93, color: '#8b5cf6' },
      { formula: 'CO₂', nameFr: 'CO₂ & traces', nameEn: 'CO₂ & trace', percent: 0.04, color: '#f97316' },
    ],
  },
  mars: {
    planetId: 'mars',
    regimeFr: 'Atmosphère ténue froide dominée par le CO₂',
    regimeEn: 'Thin Cold CO₂ Envelope',
    surfacePressureBar: '0,006 bar',
    pressureScaleNoteFr: 'Moins de 1 % de la pression atmosphérique terrestre',
    pressureScaleNoteEn: 'Under 1% of Earth sea-level atmospheric pressure',
    shieldingScore: 18,
    greenhouseNoteFr: 'Trop fine pour retenir la chaleur ou bloquer totalement les UV solaires.',
    greenhouseNoteEn: 'Too thin to retain warmth or fully attenuate solar UV flux.',
    gases: [
      { formula: 'CO₂', nameFr: 'Dioxyde de carbone', nameEn: 'Carbon Dioxide', percent: 95.32, color: '#ef4444' },
      { formula: 'N₂', nameFr: 'Diazote', nameEn: 'Nitrogen', percent: 2.7, color: '#60a5fa' },
      { formula: 'Ar', nameFr: 'Argon', nameEn: 'Argon', percent: 1.6, color: '#a78bfa' },
      { formula: 'O₂/CO', nameFr: 'Oxygène & CO', nameEn: 'Oxygen & CO', percent: 0.38, color: '#34d399' },
    ],
  },
  jupiter: {
    planetId: 'jupiter',
    regimeFr: 'Enveloppe primordiale hydrogène-hélium',
    regimeEn: 'Primordial Hydrogen-Helium Envelope',
    surfacePressureBar: '1 bar (sommet nuageux) → >20 Mbar',
    pressureScaleNoteFr: 'Transition continue vers l’hydrogène métallique liquide',
    pressureScaleNoteEn: 'Continuous transition into liquid metallic hydrogen',
    shieldingScore: 88,
    greenhouseNoteFr: 'Bandes d’ammoniac et orages profonds alimentés par la chaleur interne.',
    greenhouseNoteEn: 'Ammonia cloud decks and deep storms powered by internal heat.',
    gases: [
      { formula: 'H₂', nameFr: 'Dihydrogène', nameEn: 'Hydrogen', percent: 89.8, color: '#f59e0b' },
      { formula: 'He', nameFr: 'Hélium', nameEn: 'Helium', percent: 10.0, color: '#fbbf24' },
      { formula: 'CH₄/NH₃', nameFr: 'Méthane, Ammoniac & H₂O', nameEn: 'Methane, Ammonia & H₂O', percent: 0.2, color: '#fb7185' },
    ],
  },
  saturn: {
    planetId: 'saturn',
    regimeFr: 'Enveloppe H₂-He à brume d’ammoniac',
    regimeEn: 'Hydrogen-Helium Envelope with Ammonia Haze',
    surfacePressureBar: '1 bar (troposphère supérieure)',
    pressureScaleNoteFr: 'Densité globale inférieure à celle de l’eau liquide',
    pressureScaleNoteEn: 'Bulk mean density lower than liquid water',
    shieldingScore: 86,
    greenhouseNoteFr: 'Courants-jets équatoriaux à 1 800 km/h et hexagone polaire nord.',
    greenhouseNoteEn: '1,800 km/h equatorial jet streams and north polar hexagon.',
    gases: [
      { formula: 'H₂', nameFr: 'Dihydrogène', nameEn: 'Hydrogen', percent: 96.3, color: '#eab308' },
      { formula: 'He', nameFr: 'Hélium', nameEn: 'Helium', percent: 3.25, color: '#fde047' },
      { formula: 'CH₄/NH₃', nameFr: 'Méthane & Ammoniac', nameEn: 'Methane & Ammonia', percent: 0.45, color: '#f97316' },
    ],
  },
  uranus: {
    planetId: 'uranus',
    regimeFr: 'Géante de glaces riche en méthane (H₂ / He / CH₄)',
    regimeEn: 'Methane-Rich Ice Giant Envelope',
    surfacePressureBar: '1 bar (niveau de référence)',
    pressureScaleNoteFr: 'Troposphère la plus froide du Système solaire (-224 °C)',
    pressureScaleNoteEn: 'Coldest planetary troposphere in the Solar System (-224 °C)',
    shieldingScore: 84,
    greenhouseNoteFr: 'Le méthane absorbe le rouge et diffuse la teinte cyan distinctive.',
    greenhouseNoteEn: 'Methane absorbs red wavelengths, producing its cyan hue.',
    gases: [
      { formula: 'H₂', nameFr: 'Dihydrogène', nameEn: 'Hydrogen', percent: 82.5, color: '#22d3ee' },
      { formula: 'He', nameFr: 'Hélium', nameEn: 'Helium', percent: 15.2, color: '#67e8f9' },
      { formula: 'CH₄', nameFr: 'Méthane & glaces volatiles', nameEn: 'Methane & volatile ices', percent: 2.3, color: '#0284c7' },
    ],
  },
  neptune: {
    planetId: 'neptune',
    regimeFr: 'Géante de glaces dynamique à vents supersoniques',
    regimeEn: 'Dynamic Supersonic-Wind Ice Giant',
    surfacePressureBar: '1 bar (nuages de méthane)',
    pressureScaleNoteFr: 'Rayonne 2,6× plus d’énergie qu’elle n’en reçoit du Soleil',
    pressureScaleNoteEn: 'Radiates 2.6× more thermal energy than absorbed from the Sun',
    shieldingScore: 85,
    greenhouseNoteFr: 'Vents record atteignant 2 100 km/h dans la haute troposphère.',
    greenhouseNoteEn: 'Record jet streams reaching 2,100 km/h in upper clouds.',
    gases: [
      { formula: 'H₂', nameFr: 'Dihydrogène', nameEn: 'Hydrogen', percent: 80.0, color: '#3b82f6' },
      { formula: 'He', nameFr: 'Hélium', nameEn: 'Helium', percent: 19.0, color: '#60a5fa' },
      { formula: 'CH₄', nameFr: 'Méthane & hydrocarbures', nameEn: 'Methane & hydrocarbons', percent: 1.0, color: '#1d4ed8' },
    ],
  },
};

export type CsaMilestoneCategory =
  | 'planetary'
  | 'astronomy'
  | 'robotics'
  | 'earth-obs'
  | 'human-flight';

export interface CsaMissionMilestone {
  id: string;
  year: string;
  titleFr: string;
  titleEn: string;
  category: CsaMilestoneCategory;
  relatedBodies: string[];
  instrumentFr: string;
  instrumentEn: string;
  summaryFr: string;
  summaryEn: string;
  impactFr: string;
  impactEn: string;
  partnerFr: string;
  partnerEn: string;
  statusFr: string;
  statusEn: string;
  urlFr: string;
  urlEn: string;
}

export const CSA_MISSION_MILESTONES: CsaMissionMilestone[] = [
  {
    id: 'alouette-1',
    year: '1962',
    titleFr: 'Alouette 1 — 3e nation dans l’espace',
    titleEn: 'Alouette 1 — 3rd Nation in Space',
    category: 'earth-obs',
    relatedBodies: ['earth'],
    instrumentFr: 'Sondeur ionosphérique à balayage de fréquence',
    instrumentEn: 'Swept-frequency Ionospheric Topside Sounder',
    summaryFr:
      'Lancé le 29 septembre 1962, le satellite canadien Alouette 1 fit du Canada le troisième pays au monde à concevoir et exploiter son propre engin spatial.',
    summaryEn:
      'Launched September 29, 1962, Alouette 1 made Canada the third nation on Earth to design and operate its own orbital satellite.',
    impactFr:
      'Conçu pour durer 1 an, il fonctionna pendant 10 ans et posa les bases de la physique ionosphérique canadienne.',
    impactEn:
      'Engineered for 1 year, it operated for 10 full years and established Canada’s upper-atmosphere heritage.',
    partnerFr: 'DRTE Canada & NASA',
    partnerEn: 'Canadian DRTE & NASA',
    statusFr: 'Jalon historique (1962–1972)',
    statusEn: 'Historic Milestone (1962–1972)',
    urlFr: 'https://www.asc-csa.gc.ca/fra/satellites/alouette.asp',
    urlEn: 'https://www.asc-csa.gc.ca/eng/satellites/alouette.asp',
  },
  {
    id: 'canadarm-sts2',
    year: '1981',
    titleFr: 'Canadarm (SRMS) — Navette spatiale Columbia',
    titleEn: 'Canadarm (SRMS) — Space Shuttle Debut',
    category: 'robotics',
    relatedBodies: ['earth'],
    instrumentFr: 'Télémanipulateur robotisé de 15 m (6 degrés de liberté)',
    instrumentEn: '15 m 6-DOF Shuttle Remote Manipulator System',
    summaryFr:
      'Premier envol du bras robotique canadien sur STS-2 en novembre 1981, marquant 30 ans de déploiement de satellites et de capture orbitale dont le télescope Hubble.',
    summaryEn:
      'First flight on STS-2 in November 1981, launching 30 years of payload deployment, Hubble servicing, and orbital assembly.',
    impactFr:
      'A effectué 90 missions spatiales et positionné les modules fondateurs de la Station spatiale internationale.',
    impactEn:
      'Completed 90 shuttle flights and positioned early International Space Station trusses and modules.',
    partnerFr: 'ASC / Spar Aerospace & NASA',
    partnerEn: 'CSA / Spar Aerospace & NASA',
    statusFr: 'Retiré en 2011 (90 vols)',
    statusEn: 'Retired 2011 (90 flights)',
    urlFr: 'https://www.asc-csa.gc.ca/fra/iss/canadarm2/histoire-canadarm.asp',
    urlEn: 'https://www.asc-csa.gc.ca/eng/iss/canadarm2/history-canadarm.asp',
  },
  {
    id: 'garneau-1984',
    year: '1984',
    titleFr: 'Marc Garneau — Premier Canadien dans l’espace',
    titleEn: 'Marc Garneau — First Canadian in Space',
    category: 'human-flight',
    relatedBodies: ['earth'],
    instrumentFr: 'Expériences CANEX (vision spatiale & atmosphère)',
    instrumentEn: 'CANEX Space Vision & Atmospheric Payloads',
    summaryFr:
      'À bord de Challenger (STS-41G), Marc Garneau conduisit les expériences canadiennes CANEX mesurant les gaz atmosphériques terrestres et la perception humaine en micropesanteur.',
    summaryEn:
      'Aboard Challenger (STS-41G), Marc Garneau led the Canadian CANEX experiments studying Earth atmospheric gases and microgravity adaptation.',
    impactFr:
      'Ouvrit la voie au corps des astronautes de l’ASC et devint ensuite président de l’Agence spatiale canadienne.',
    impactEn:
      'Launched Canada’s astronaut corps before later serving as President of the Canadian Space Agency.',
    partnerFr: 'ASC & NASA',
    partnerEn: 'CSA & NASA',
    statusFr: '3 vols spatiaux (1984–2000)',
    statusEn: '3 Spaceflights (1984–2000)',
    urlFr: 'https://www.asc-csa.gc.ca/fra/astronautes/canadiens/anciens/marc-garneau.asp',
    urlEn: 'https://www.asc-csa.gc.ca/eng/astronautes/canadian/former/marc-garneau.asp',
  },
  {
    id: 'canadarm2-hadfield',
    year: '2001 / 2013',
    titleFr: 'Canadarm2, Dextre & Commandement de l’ISS',
    titleEn: 'Canadarm2, Dextre & ISS Command',
    category: 'robotics',
    relatedBodies: ['earth'],
    instrumentFr: 'Canadarm2 (17 m) & manipulateur agile Dextre',
    instrumentEn: 'Canadarm2 (17 m) & Dextre Robotic Handyman',
    summaryFr:
      'Chris Hadfield effectua la première sortie extravéhiculaire canadienne (2001) pour installer Canadarm2 sur l’ISS, avant de devenir le premier Commandant canadien de l’ISS en 2013.',
    summaryEn:
      'Chris Hadfield conducted Canada’s first spacewalk (2001) to attach Canadarm2 to the ISS, returning in 2013 as the Station’s first Canadian Commander.',
    impactFr:
      'Canadarm2 et Dextre assurent encore aujourd’hui la capture des cargos spatiaux et l’entretien robotisé extérieur de l’ISS.',
    impactEn:
      'Canadarm2 and Dextre continue performing orbital cargo berthing and external robotics maintenance.',
    partnerFr: 'ASC / MDA & Partenaires ISS',
    partnerEn: 'CSA / MDA & ISS Partners',
    statusFr: 'Opérationnel à bord de l’ISS',
    statusEn: 'Active Aboard the ISS',
    urlFr: 'https://www.asc-csa.gc.ca/fra/iss/canadarm2/',
    urlEn: 'https://www.asc-csa.gc.ca/eng/iss/canadarm2/',
  },
  {
    id: 'scisat-atmosphere',
    year: '2003',
    titleFr: 'SCISAT-1 — Chimie atmosphérique & Couche d’ozone',
    titleEn: 'SCISAT-1 — Atmospheric Chemistry & Ozone',
    category: 'earth-obs',
    relatedBodies: ['earth', 'venus', 'mars'],
    instrumentFr: 'Spectromètre infrarouge ACE-FTS & MAESTRO',
    instrumentEn: 'ACE-FTS Infrared Spectrometer & MAESTRO',
    summaryFr:
      'Lancé en 2003, SCISAT mesure plus de 40 espèces chimiques de la stratosphère et troposphère terrestres grâce à l’occultation solaire.',
    summaryEn:
      'Launched in 2003, SCISAT measures 40+ trace gases in Earth’s stratosphere and troposphere using solar occultation spectroscopy.',
    impactFr:
      'Référence mondiale pour le suivi du rétablissement de la couche d’ozone, des gaz à effet de serre et de l’étalonnage exoplanétaire.',
    impactEn:
      'Global benchmark for tracking ozone recovery, greenhouse chemistry, and planetary transmission spectra.',
    partnerFr: 'ASC & Université de Waterloo',
    partnerEn: 'CSA & University of Waterloo',
    statusFr: 'Actif (> 22 ans en orbite)',
    statusEn: 'Active (> 22 years in orbit)',
    urlFr: 'https://www.asc-csa.gc.ca/fra/satellites/scisat/',
    urlEn: 'https://www.asc-csa.gc.ca/eng/satellites/scisat/',
  },
  {
    id: 'phoenix-mars-met',
    year: '2008',
    titleFr: 'Atterrisseur Phoenix — Station météo martienne (MET)',
    titleEn: 'Phoenix Mars Lander — CSA Weather Station (MET)',
    category: 'planetary',
    relatedBodies: ['mars'],
    instrumentFr: 'LIDAR atmosphérique, capteurs de pression & température',
    instrumentEn: 'Atmospheric LIDAR, Pressure & Temperature Suite',
    summaryFr:
      'L’ASC a fourni la station météorologique complète de l’atterrisseur Phoenix au pôle Nord martien, mesurant quotidiennement pression, vents et nébulosité.',
    summaryEn:
      'The CSA delivered the complete meteorological station for NASA’s Phoenix lander in Mars’ arctic plains, tracking daily pressure, wind, and clouds.',
    impactFr:
      'Le LIDAR canadien a détecté pour la première fois des chutes de neige de glace d’eau depuis des cirrus martiens à 4 km d’altitude.',
    impactEn:
      'Canadian LIDAR made the first-ever direct detection of snow falling from high Martian water-ice clouds.',
    partnerFr: 'ASC / Optech / York Univ. & NASA JPL',
    partnerEn: 'CSA / Optech / York Univ. & NASA JPL',
    statusFr: 'Mission accomplie (2008)',
    statusEn: 'Mission Completed (2008)',
    urlFr: 'https://www.asc-csa.gc.ca/fra/astronomie/exploration-mars/phoenix.asp',
    urlEn: 'https://www.asc-csa.gc.ca/eng/astronomy/mars-exploration/phoenix.asp',
  },
  {
    id: 'neossat-2013',
    year: '2013',
    titleFr: 'NEOSSat — Chasseur d’astéroïdes & débris',
    titleEn: 'NEOSSat — Asteroid & Orbital Debris Sentinel',
    category: 'astronomy',
    relatedBodies: ['mercury', 'venus', 'earth', 'comets', 'dwarfPlanets'],
    instrumentFr: 'Télescope spatial de 15 cm (recherche proche du Soleil)',
    instrumentEn: '15 cm Space Telescope (Sun-side Asteroid Survey)',
    summaryFr:
      'Premier télescope spatial dédié au monde capable de scruter les régions proches du Soleil pour repérer les astéroïdes géocroiseurs et suivre les comètes.',
    summaryEn:
      'World’s first microsatellite telescope scanning near the Sun’s glare to detect Earth-crossing asteroids and monitor comets.',
    impactFr:
      'Surveille simultanément les objets potentiellement dangereux et les satellites en orbite haute.',
    impactEn:
      'Simultaneously tracks potentially hazardous asteroids, exoplanet transits, and deep-space orbital objects.',
    partnerFr: 'ASC & RDDC Canada',
    partnerEn: 'CSA & DRDC Canada',
    statusFr: 'Opérationnel en orbite',
    statusEn: 'Operational in Orbit',
    urlFr: 'https://www.asc-csa.gc.ca/fra/satellites/neossat/',
    urlEn: 'https://www.asc-csa.gc.ca/eng/satellites/neossat/',
  },
  {
    id: 'osiris-rex-ola',
    year: '2016–2023',
    titleFr: 'OSIRIS-REx (OLA) — Cartographie 3D de Bennu',
    titleEn: 'OSIRIS-REx (OLA) — 3D Laser Mapping of Bennu',
    category: 'planetary',
    relatedBodies: ['comets', 'dwarfPlanets', 'mars'],
    instrumentFr: 'Altimètre laser canadien OLA (2 milliards de points)',
    instrumentEn: 'Canadian OLA Scanning Laser Altimeter',
    summaryFr:
      'En échange de sa contribution scientifique OLA ayant cartographié l’astéroïde Bennu au centimètre près, le Canada reçoit 4 % des échantillons primordiaux rapportés sur Terre.',
    summaryEn:
      'For building the OLA laser altimeter that mapped asteroid Bennu at centimeter resolution, Canada receives 4% of the returned primordial sample.',
    impactFr:
      'Première participation du Canada à une mission de retour d’échantillons d’astéroïde permettant d’étudier les briques chimiques pré-solaires.',
    impactEn:
      'Canada’s first asteroid sample-return partnership, unlocking pristine chemical clues to the early Solar System.',
    partnerFr: 'ASC / MDA & NASA Goddard',
    partnerEn: 'CSA / MDA & NASA Goddard',
    statusFr: 'Échantillons analysés au Canada',
    statusEn: 'Samples Under Analysis in Canada',
    urlFr: 'https://www.asc-csa.gc.ca/fra/satellites/osiris-rex/',
    urlEn: 'https://www.asc-csa.gc.ca/eng/satellites/osiris-rex/',
  },
  {
    id: 'radarsat-rcm',
    year: '2019',
    titleFr: 'Constellation RADARSAT (RCM 1–3)',
    titleEn: 'RADARSAT Constellation Mission (RCM)',
    category: 'earth-obs',
    relatedBodies: ['earth'],
    instrumentFr: '3 satellites radar à synthèse d’ouverture (bande C)',
    instrumentEn: '3-Satellite C-Band Synthetic Aperture Radar Trio',
    summaryFr:
      'Évolution de RADARSAT-1 et 2, cette constellation de trois satellites fournit jusqu’à plusieurs passages quotidiens sur l’Arctique et les océans canadiens.',
    summaryEn:
      'Building on RADARSAT-1 & 2, the 3-satellite RCM delivers daily Arctic sea-ice, maritime, and ecosystem radar monitoring.',
    impactFr:
      'Permet l’imagerie radar jour/nuit à travers les nuages pour la navigation polaire et le suivi climatique.',
    impactEn:
      'Provides all-weather, day-and-night radar imaging for polar maritime safety and disaster response.',
    partnerFr: 'ASC & MDA',
    partnerEn: 'CSA & MDA',
    statusFr: 'Constellation active',
    statusEn: 'Active Constellation',
    urlFr: 'https://www.asc-csa.gc.ca/fra/satellites/radarsat/',
    urlEn: 'https://www.asc-csa.gc.ca/eng/satellites/radarsat/',
  },
  {
    id: 'jwst-niriss-fgs',
    year: '2021+',
    titleFr: 'James Webb (JWST) — Capteur FGS & Spectrographe NIRISS',
    titleEn: 'JWST — Fine Guidance Sensor & NIRISS Spectrograph',
    category: 'astronomy',
    relatedBodies: ['jupiter', 'saturn', 'uranus', 'neptune', 'stars', 'galaxies'],
    instrumentFr: 'Système de guidage FGS (précision 1 milliarcseconde) & NIRISS',
    instrumentEn: 'FGS Precision Guidance & NIRISS Exoplanet Spectrograph',
    summaryFr:
      'L’ASC a livré deux instruments vitaux de Webb : FGS maintient le pointage ultra-stable du télescope, tandis que NIRISS analyse la composition atmosphérique des exoplanètes et des géantes.',
    summaryEn:
      'CSA delivered two core Webb subsystems: FGS locks the telescope’s laser-steady pointing while NIRISS resolves exoplanet and giant-planet spectra.',
    impactFr:
      'Décroche 5 % du temps d’observation scientifique garanti pour les astrophysiciens canadiens sur les premières galaxies et atmosphères lointaines.',
    impactEn:
      'Secured 5% guaranteed Canadian science time probing early galaxies, Titan, giant planets, and exoplanet atmospheres.',
    partnerFr: 'ASC / Honeywell / UdeM & NASA/ESA',
    partnerEn: 'CSA / Honeywell / UdeM & NASA/ESA',
    statusFr: 'En science au point L2',
    statusEn: 'Operating at Sun-Earth L2',
    urlFr: 'https://www.asc-csa.gc.ca/fra/satellites/jwst/',
    urlEn: 'https://www.asc-csa.gc.ca/eng/satellites/jwst/',
  },
  {
    id: 'artemis-ii-canadarm3',
    year: '2026+',
    titleFr: 'Artemis II (Jeremy Hansen) & Canadarm3 sur Gateway',
    titleEn: 'Artemis II (Jeremy Hansen) & Lunar Gateway Canadarm3',
    category: 'human-flight',
    relatedBodies: ['moon', 'earth'],
    instrumentFr: 'Capsule Orion Artemis II & bras autonome IA Canadarm3',
    instrumentEn: 'Orion Crew Flight & AI-Autonomous Canadarm3',
    summaryFr:
      'Jeremy Hansen devient le premier astronaute non-américain à voyager vers l’espace lointain autour de la Lune lors d’Artemis II, ouvrant l’ère du Canadarm3 autonome sur la station Gateway.',
    summaryEn:
      'CSA astronaut Jeremy Hansen becomes the first non-American to fly around the Moon on Artemis II, ushering in Canada’s AI-autonomous Canadarm3 aboard Lunar Gateway.',
    impactFr:
      'Positionne la robotique canadienne autonome au cœur des futures expéditions humaines lunaires puis martiennes.',
    impactEn:
      'Places autonomous Canadian deep-space robotics at the center of sustained lunar and future Mars exploration.',
    partnerFr: 'ASC & NASA / ESA / JAXA',
    partnerEn: 'CSA & NASA / ESA / JAXA',
    statusFr: 'Préparation vol & assemblage Gateway',
    statusEn: 'Flight Readiness & Gateway Build',
    urlFr: 'https://www.asc-csa.gc.ca/fra/astronomie/lune/artemis-ii.asp',
    urlEn: 'https://www.asc-csa.gc.ca/eng/astronomy/moon/artemis-ii.asp',
  },
];
