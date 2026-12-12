export interface HistoricalMissionTrajectory {
  id: string;
  name: string;
  shortLabel: string;
  agency: string;
  years: string;
  color: string;
  probeSpeed: number;
  summaryFr: string;
  summaryEn: string;
  trajectoryTypeFr: string;
  trajectoryTypeEn: string;
  distanceRecord: string;
  milestonesFr: string[];
  milestonesEn: string[];
  /** Control waypoints in scene coordinates (Earth orbit R=50, Mars R=68, Jupiter R=94, Saturn R=122, Uranus R=148, Neptune R=174, Pluto R=205) */
  points: Array<[number, number, number]>;
  closed?: boolean;
  /** Optional body ID to follow dynamically instead of fixed Sun-centered points (e.g. 'earth' for Apollo 11 Earth->Moon local frame or 'earth'->'l2') */
  frameMode: 'heliocentric' | 'earth-local';
}

export const HISTORICAL_MISSIONS_DATA: HistoricalMissionTrajectory[] = [
  {
    id: 'apollo11',
    name: 'Apollo 11 (1969)',
    shortLabel: 'Apollo 11',
    agency: 'NASA',
    years: '16 – 24 Juillet 1969',
    color: '#fbbf24',
    probeSpeed: 0.24,
    trajectoryTypeFr: 'Injection Trans-Lunaire & Retour Libre',
    trajectoryTypeEn: 'Trans-Lunar Injection & Free-Return Arc',
    distanceRecord: '384 400 km (Mer de la Tranquillité)',
    summaryFr:
      'Première mission habitée à se poser sur la Lune. La trajectoire en boucle « huit » exploitait l’assistance gravitationnelle lunaire pour garantir un retour sûr vers la Terre.',
    summaryEn:
      'First crewed lunar landing mission. Its figure-eight free-return trajectory guaranteed safe Earth return via lunar gravity assist.',
    milestonesFr: [
      'Décollage Saturn V depuis Cap Canaveral (16 juillet 1969)',
      'Injection trans-lunaire vers l’orbite sélène (76 heures de vol)',
      'Alunissage du module Eagle dans la Mer de la Tranquillité (20 juillet)',
    ],
    milestonesEn: [
      'Saturn V liftoff from Kennedy Space Center (July 16, 1969)',
      'Trans-lunar injection coast phase (76 hours)',
      'Lunar Module Eagle touchdown at Mare Tranquillitatis (July 20)',
    ],
    frameMode: 'earth-local',
    points: [
      [1.2, 0.4, 1.2],
      [2.6, 1.2, 2.2],
      [4.2, 0.6, 0.5],
      [3.9, -0.4, -1.8],
      [2.4, -0.6, -2.5],
      [0.9, 0.0, -1.3],
    ],
    closed: true,
  },
  {
    id: 'jwst',
    name: 'Télescope Spatial James Webb (JWST)',
    shortLabel: 'JWST (L2)',
    agency: 'NASA / ESA / ASC',
    years: '2021 – En mission',
    color: '#fde047',
    probeSpeed: 0.16,
    trajectoryTypeFr: 'Orbite de Halo autour du Point de Lagrange L2',
    trajectoryTypeEn: 'Sun-Earth L2 Halo Orbit',
    distanceRecord: '1,5 million de km au-delà de la Terre',
    summaryFr:
      'Positionné au point L2 à 1,5 million de kilomètres de la Terre, le télescope James Webb maintient son bouclier thermique orienté vers le Soleil grâce à une orbite de halo stable.',
    summaryEn:
      'Stationed 1.5 million km beyond Earth at Sun-Earth L2, JWST orbits L2 in a stable halo keeping its sunshield facing the Sun and Earth.',
    milestonesFr: [
      'Lancement parfait par Ariane 5 le 25 décembre 2021',
      'Déploiement des 18 segments du miroir primaire en or (6,5 m)',
      'Insertion en orbite de halo autour du point L2 (janvier 2022)',
    ],
    milestonesEn: [
      'Ariane 5 launch on December 25, 2021',
      'Unfolding of 18 gold-coated hexagonal mirror segments (6.5 m)',
      'Insertion into Sun-Earth L2 halo orbit (January 2022)',
    ],
    frameMode: 'earth-local',
    points: [
      [2.2, 0.1, 0.0],
      [5.0, 1.6, 1.4],
      [5.8, 0.0, 2.5],
      [5.2, -1.6, 1.1],
      [5.0, 0.2, -0.9],
      [5.6, 1.4, 0.2],
    ],
    closed: true,
  },
  {
    id: 'perseverance',
    name: 'Mars 2020 — Perseverance & Ingenuity',
    shortLabel: 'Perseverance',
    agency: 'NASA / JPL',
    years: '2020 – 2021 (Actif sur Mars)',
    color: '#fb7185',
    probeSpeed: 0.12,
    trajectoryTypeFr: 'Orbite de Transfert de Hohmann Terre → Mars',
    trajectoryTypeEn: 'Earth-to-Mars Hohmann Transfer Orbit',
    distanceRecord: '480 millions de km parcourus',
    summaryFr:
      'Trajectoire elliptique interplanétaire optimale reliant l’orbite terrestre (1 UA) à celle de Mars (1,52 UA) en 203 jours avant l’atterrissage au cratère Jezero.',
    summaryEn:
      'Fuel-efficient interplanetary Hohmann transfer connecting Earth (1 AU) to Mars (1.52 AU) in 203 days.',
    milestonesFr: [
      'Décollage Atlas V en juillet 2020 durant la fenêtre martienne',
      'Croisière héliocentrique de 480 millions de kilomètres',
      '« 7 minutes de terreur » et dépôt dans Jezero (février 2021)',
    ],
    milestonesEn: [
      'Atlas V launch during the July 2020 Mars transfer window',
      '480-million-km heliocentric cruise trajectory',
      'Sky-crane touchdown in Jezero Crater (February 2021)',
    ],
    frameMode: 'heliocentric',
    points: [
      [50, 0, 0],
      [44, 2.2, 34],
      [14, 3.8, 59],
      [-26, 2.5, 62],
      [-56, 0.8, 39],
      [-68, 0, 0],
    ],
  },
  {
    id: 'voyager1',
    name: 'Voyager 1 (Grand Tour Interstellaire)',
    shortLabel: 'Voyager 1',
    agency: 'NASA / JPL',
    years: '1977 – Espace Interstellaire',
    color: '#22d3ee',
    probeSpeed: 0.085,
    trajectoryTypeFr: 'Trajectoire Hyperbolique via Jupiter & Saturne',
    trajectoryTypeEn: 'Hyperbolic Gravity-Assist Trajectory',
    distanceRecord: '> 24,5 milliards de km (165 UA)',
    summaryFr:
      'Lancée en 1977, Voyager 1 a utilisé la fronde gravitationnelle de Jupiter puis de Saturne (survol de Titan) pour s’éjecter du plan de l’écliptique vers l’espace interstellaire.',
    summaryEn:
      'Launched in 1977, Voyager 1 used Jupiter and Saturn (Titan flyby) gravity assists to escape upward out of the ecliptic into interstellar space.',
    milestonesFr: [
      'Survol de Jupiter en mars 1979 (découverte du volcanisme sur Io)',
      'Survol de Saturne et Titan en novembre 1980 (+35° d’inclinaison)',
      'Sortie de l’héliopause en août 2012 : premier objet humain interstellaire',
    ],
    milestonesEn: [
      'Jupiter flyby in March 1979 (Io active volcanism discovered)',
      'Saturn & Titan flyby in November 1980 (+35° ecliptic inclination)',
      'Crossed the heliopause in August 2012 into interstellar space',
    ],
    frameMode: 'heliocentric',
    points: [
      [50, 0, 0],
      [70, 1.5, -35],
      [94, 3.0, -5],
      [115, 10, 46],
      [130, 26, 95],
      [158, 55, 145],
      [195, 92, 195],
    ],
  },
  {
    id: 'voyager2',
    name: 'Voyager 2 (Le Grand Tour des 4 Géantes)',
    shortLabel: 'Voyager 2',
    agency: 'NASA / JPL',
    years: '1977 – Espace Interstellaire',
    color: '#34d399',
    probeSpeed: 0.075,
    trajectoryTypeFr: 'Quadruple Fronde Gravitationnelle (J-S-U-N)',
    trajectoryTypeEn: 'Quadruple Planetary Grand Tour (J-S-U-N)',
    distanceRecord: '> 20,5 milliards de km (137 UA)',
    summaryFr:
      'Seule sonde spatiale de l’Histoire à avoir visité successivement les quatre planètes géantes grâce à un alignement planétaire unique se produisant tous les 176 ans.',
    summaryEn:
      'The only spacecraft ever to visit all four giant planets—Jupiter, Saturn, Uranus, and Neptune—on a once-in-176-years alignment.',
    milestonesFr: [
      'Jupiter (1979) → Saturne (1981)',
      'Premier et unique survol d’Uranus (janvier 1986)',
      'Survol rasant de Neptune & Triton (août 1989) vers le Sud galactique',
    ],
    milestonesEn: [
      'Jupiter (1979) → Saturn (1981)',
      'First and only close flyby of Uranus (January 1986)',
      'Neptune & Triton encounter (August 1989) diving southward',
    ],
    frameMode: 'heliocentric',
    points: [
      [0, 0, 50],
      [-54, 1.2, 62],
      [-94, 0, 10],
      [-118, -2, -32],
      [-144, -6, -34],
      [-165, -18, 54],
      [-192, -45, 128],
    ],
  },
  {
    id: 'newhorizons',
    name: 'New Horizons (Vers Pluton & Kuiper)',
    shortLabel: 'New Horizons',
    agency: 'NASA / JHU-APL',
    years: '2006 – Ceinture de Kuiper',
    color: '#c084fc',
    probeSpeed: 0.09,
    trajectoryTypeFr: 'Lancement Direct Rapide + Fronde Jovienne',
    trajectoryTypeEn: 'High-Velocity Direct Escape + Jupiter Assist',
    distanceRecord: '60+ UA (Pluton 2015 & Arrokoth 2019)',
    summaryFr:
      'Sonde la plus rapide au lancement (58 500 km/h), ayant relié Jupiter en 13 mois avant de révéler les montagnes d’azote et le cœur glacé de Pluton en 2015.',
    summaryEn:
      'Fastest spacecraft ever launched from Earth, reaching Jupiter in 13 months before unveiling Pluto’s nitrogen-ice heart in 2015.',
    milestonesFr: [
      'Dépassement de l’orbite lunaire en seulement 9 heures (2006)',
      'Accélération gravitationnelle de +14 000 km/h près de Jupiter (2007)',
      'Survol historique de Pluton-Charon (14 juillet 2015) puis Arrokoth (2019)',
    ],
    milestonesEn: [
      'Crossed the Moon’s orbit in just 9 hours (2006)',
      'Jupiter gravity assist adding +14,000 km/h (2007)',
      'Historic Pluto-Charon flyby (July 14, 2015) and Arrokoth (2019)',
    ],
    frameMode: 'heliocentric',
    points: [
      [-50, 0, 0],
      [-72, 2.5, -45],
      [-45, 4.0, -82],
      [25, 7.5, -135],
      [115, 11.0, -168],
      [195, 16.0, -185],
    ],
  },
];
