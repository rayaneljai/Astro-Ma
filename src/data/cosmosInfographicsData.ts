export type InfographicCategory =
  | 'planets'
  | 'dwarfPlanets'
  | 'moons'
  | 'stars'
  | 'comets'
  | 'galaxies';

export interface CosmosMetricItem {
  label: string;
  labelEn: string;
  value: string;
  valueEn?: string;
}

export interface CosmosInfographicEntry {
  id: string;
  category: Exclude<InfographicCategory, 'planets'>;
  name: string;
  nameEn: string;
  subtitle: string;
  subtitleEn: string;
  classification: string;
  classificationEn: string;
  accentColor: string;
  secondaryColor: string;
  distanceLabel: string;
  distanceLabelEn: string;
  sizeSummary: string;
  sizeSummaryEn: string;
  earthComparisonRatio?: number; // visual ratio vs Earth / Sun depending on category
  description: string;
  descriptionEn: string;
  metrics: CosmosMetricItem[];
  highlights: string[];
  highlightsEn: string[];
  internalLayers?: Array<{ name: string; nameEn: string; color: string }>;
  visualConfig: {
    type: 'dwarf' | 'moon' | 'star' | 'comet' | 'galaxy';
    primaryHex: string;
    secondaryHex: string;
    glowHex: string;
    hasRing?: boolean;
    isEllipsoid?: boolean;
    hasHeartGlacier?: boolean;
    hasOcean?: boolean;
    hasVolcanoes?: boolean;
    craterDensity?: number;
    galaxyType?: 'spiral' | 'barred' | 'sombrero' | 'irregular';
    starRadiusScale?: number;
    spectralClass?: string;
    cometTailAngle?: number;
  };
  canExploreSurface?: boolean;
  posterImage?: string;
  officialUrl: string;
  officialSourceName: string;
}

export const CATEGORY_DEFINITIONS: Record<
  InfographicCategory,
  {
    titleFr: string;
    titleEn: string;
    defTitleFr: string;
    defTitleEn: string;
    defTextFr: string;
    defTextEn: string;
    accentBadgeFr: string;
    accentBadgeEn: string;
  }
> = {
  planets: {
    titleFr: 'Planètes',
    titleEn: 'Planets',
    defTitleFr: "Qu'est-ce qu'une planète ? (Définition Fondamentale)",
    defTitleEn: 'What is a Planet? (Fundamental Definition)',
    defTextFr:
      "« Une planète est un astre suffisamment lourd pour que les forces de sa propre gravité lui donnent une forme sphérique et qui a nettoyé son voisinage orbital. On distingue les planètes telluriques rocheuses (Mercure, Vénus, Terre, Mars) des géantes gazeuses et de glaces (Jupiter, Saturne, Uranus, Neptune). »",
    defTextEn:
      '“A planet is a celestial body massive enough for self-gravity to pull it into a nearly round shape and clear its orbital neighborhood. They divide into rocky terrestrial worlds and gas/ice giants.”',
    accentBadgeFr: 'Infographies Agence Spatiale Canadienne',
    accentBadgeEn: 'Canadian Space Agency Infographics',
  },
  dwarfPlanets: {
    titleFr: 'Planètes naines',
    titleEn: 'Dwarf Planets',
    defTitleFr: "Qu'est-ce qu'une planète naine ? (Définition UAI)",
    defTitleEn: 'What is a Dwarf Planet? (IAU Definition)',
    defTextFr:
      "Une planète naine est un corps céleste en orbite autour du Soleil qui possède une masse suffisante pour adopter une forme quasi sphérique par gravité, mais qui n'a pas dégagé le voisinage de son orbite d'autres débris et astéroïdes (ceinture d'astéroïdes ou ceinture de Kuiper).",
    defTextEn:
      'A dwarf planet orbits the Sun and has enough mass for gravity to make it nearly spherical, but has not cleared other debris and planetesimals from its orbital neighborhood.',
    accentBadgeFr: 'Archives Planètes Naines & Ceinture de Kuiper',
    accentBadgeEn: 'Dwarf Planets & Kuiper Belt Archives',
  },
  moons: {
    titleFr: 'Lunes',
    titleEn: 'Moons',
    defTitleFr: "Qu'est-ce qu'une lune (satellite naturel) ?",
    defTitleEn: 'What is a Moon (Natural Satellite)?',
    defTextFr:
      "Une lune est un astre naturel qui orbite autour d'une planète, d'une planète naine ou même d'un astéroïde plutôt que directement autour du Soleil. Plusieurs lunes géantes (Europe, Encelade, Titan) abritent des océans souterrains liquides et figurent parmi les cibles clés pour la recherche de vie extraterrestre.",
    defTextEn:
      'A moon is a natural satellite orbiting a planet, dwarf planet, or asteroid rather than directly orbiting a star. Several ocean moons (Europa, Enceladus, Titan) are prime targets in astrobiology.',
    accentBadgeFr: 'Atlas des Satellites Naturels du Système Solaire',
    accentBadgeEn: 'Solar System Natural Satellites Atlas',
  },
  stars: {
    titleFr: 'Étoiles',
    titleEn: 'Stars',
    defTitleFr: "Qu'est-ce qu'une étoile ? (Physique Stellaire)",
    defTitleEn: 'What is a Star? (Stellar Physics)',
    defTextFr:
      "Une étoile est une sphère gigantesque de plasma incandescent maintenue en équilibre entre la gravité qui tend à l'effondrer et la pression radiative produite en son cœur par la fusion thermonucléaire (hydrogène converti en hélium). Leur couleur révèle leur température : bleue pour les plus chaudes, rouge pour les plus froides.",
    defTextEn:
      'A star is a luminous sphere of plasma held together by gravity and powered by thermonuclear fusion in its core. Surface temperature dictates stellar color from hot blue O/B stars to cool red M giants.',
    accentBadgeFr: 'Catalogue Spectral Astrophysique',
    accentBadgeEn: 'Astrophysical Spectral Catalog',
  },
  comets: {
    titleFr: 'Comètes',
    titleEn: 'Comets',
    defTitleFr: "Qu'est-ce qu'une comète ? (Voyageuses Glacées)",
    defTitleEn: 'What is a Comet? (Icy Wanderers)',
    defTextFr:
      "Vestiges glacés datant de la naissance du Système solaire il y a 4,6 milliards d'années, les comètes sont composées de glace d'eau, de gaz gelés et de poussières silicatées. À l'approche du Soleil, leurs glaces se subliment et forment une chevelure lumineuse (coma) et deux queues spectaculaires pouvant s'étendre sur des millions de kilomètres.",
    defTextEn:
      'Primordial icy remnants from the birth of the Solar System 4.6 billion years ago. Near the Sun, volatile ices sublimate to form a glowing coma and twin plasma and dust tails spanning millions of kilometers.',
    accentBadgeFr: 'Missions Cométaires & Archives Petits Corps',
    accentBadgeEn: 'Cometary Missions & Small Bodies',
  },
  galaxies: {
    titleFr: 'Galaxies',
    titleEn: 'Galaxies',
    defTitleFr: "Qu'est-ce qu'une galaxie ? (Îles Cosmiques)",
    defTitleEn: 'What is a Galaxy? (Cosmic Islands)',
    defTextFr:
      "Une galaxie est un immense assemblage gravitationnel réunissant des centaines de millions à plusieurs milliers de milliards d'étoiles, de nuages de gaz, de poussières interstellaires et de matière noire. Classées par Edwin Hubble en spirales, spirales barrées, elliptiques et irrégulières, elles constituent les briques fondamentales de l'Univers observable.",
    defTextEn:
      'A galaxy is a vast gravitationally bound system containing billions of stars, nebulae, interstellar dust, dark matter, and often a supermassive black hole at its core.',
    accentBadgeFr: 'Cartographie Extragalactique & Télescopes JWST / Hubble',
    accentBadgeEn: 'Extragalactic Cartography & JWST / Hubble',
  },
};

export const COSMOS_INFOGRAPHICS: Record<
  Exclude<InfographicCategory, 'planets'>,
  CosmosInfographicEntry[]
> = {
  dwarfPlanets: [
    {
      id: 'pluto',
      category: 'dwarfPlanets',
      name: 'Pluton',
      nameEn: 'Pluto',
      posterImage: '/assets/aistudio/pluton_575140fa.jpg',
      subtitle: 'Le cœur glacé de la ceinture de Kuiper',
      subtitleEn: 'The icy heart of the Kuiper Belt',
      classification: 'Planète naine transneptunienne (UAI)',
      classificationEn: 'Trans-Neptunian Dwarf Planet (IAU)',
      accentColor: '#fb7185',
      secondaryColor: '#fde047',
      distanceLabel: '5,9 milliards km (39,5 UA)',
      distanceLabelEn: '5.9 billion km (39.5 AU)',
      sizeSummary: '2 376 km de diamètre',
      sizeSummaryEn: '2,376 km diameter',
      description:
        "Survolée de près en 2015 par la sonde New Horizons, Pluton a révélé un monde géologiquement actif doté de montagnes de glace d'eau hautes de 3 500 m, d'une immense plaine d'azote en forme de cœur (Tombaugh Regio) et de 5 lunes dont sa géante compagne Charon.",
      descriptionEn:
        'Explored by NASA’s New Horizons in 2015, Pluto surprised scientists with 3,500 m water-ice mountains, a vast heart-shaped nitrogen glacier (Tombaugh Regio), and five moons led by Charon.',
      metrics: [
        { label: 'Diamètre', labelEn: 'Diameter', value: '2 376 km (0,18 ⊕)' },
        { label: 'Révolution', labelEn: 'Orbit', value: '248 ans terrestres', valueEn: '248 Earth years' },
        { label: 'Jour sidéral', labelEn: 'Rotation', value: '6 j 9 h (rétrograde)', valueEn: '6 d 9 h (retrograde)' },
        { label: 'Température', labelEn: 'Temperature', value: '-230 °C moyenne', valueEn: '-230 °C avg' },
        { label: 'Gravité', labelEn: 'Gravity', value: '0,62 m/s² (0,06 g)' },
        { label: 'Lunes', labelEn: 'Moons', value: '5 (Charon, Nix, Hydre...)' },
      ],
      highlights: [
        "La plaine Spoutnik abrite un glacier convectif d'azote et de monoxyde de carbone qui efface continuellement les cratères.",
        "Pluton et Charon forment un véritable système double : leur centre de gravité commun se situe dans l'espace entre les deux astres.",
        "Son atmosphère bleutée s'étend sur plus de 1 600 km d'altitude en strates de brume photochimique.",
      ],
      highlightsEn: [
        'Sputnik Planitia hosts a convecting nitrogen-ice glacier that continuously erases impact craters.',
        'Pluto and Charon orbit a common barycenter located outside Pluto itself.',
        'Thin blue nitrogen atmosphere stretches into multi-layered photochemical hazes.',
      ],
      internalLayers: [
        { name: 'Noyau rocheux silicaté (70 % masse)', nameEn: 'Silicate Rocky Core (70% mass)', color: '#64748b' },
        { name: "Océan subglaciaire d'eau & ammoniac", nameEn: 'Subsurface Water-Ammonia Ocean', color: '#0284c7' },
        { name: "Croûte de glaces d'azote & méthane", nameEn: 'Nitrogen & Methane Ice Crust', color: '#fecdd3' },
      ],
      visualConfig: {
        type: 'dwarf',
        primaryHex: '#9f1239',
        secondaryHex: '#fecdd3',
        glowHex: '#fb7185',
        hasHeartGlacier: true,
        craterDensity: 12,
      },
      canExploreSurface: true,
      officialUrl: 'https://science.nasa.gov/dwarf-planets/pluto/',
      officialSourceName: 'NASA Solar System — Pluto',
    },
    {
      id: 'ceres',
      category: 'dwarfPlanets',
      name: 'Cérès',
      nameEn: 'Ceres',
      posterImage: '/assets/aistudio/c_r_s_a6590a63.jpg',
      subtitle: "Reine de la ceinture principale d'astéroïdes",
      subtitleEn: 'Queen of the Main Asteroid Belt',
      classification: 'Planète naine rocheuse et glacée',
      classificationEn: 'Inner Solar System Dwarf Planet',
      accentColor: '#94a3b8',
      secondaryColor: '#38bdf8',
      distanceLabel: '414 millions km (2,77 UA)',
      distanceLabelEn: '414 million km (2.77 AU)',
      sizeSummary: '939 km de diamètre',
      sizeSummaryEn: '939 km diameter',
      description:
        "Seule planète naine du Système solaire interne, Cérès contient environ un tiers de toute la masse de la ceinture d'astéroïdes entre Mars et Jupiter. La mission Dawn y a découvert des dépôts brillants de sels carbonatés témoignant d'une saumure souterraine.",
      descriptionEn:
        'The only dwarf planet in the inner Solar System, holding roughly a third of the main asteroid belt’s mass. NASA’s Dawn spacecraft mapped bright sodium carbonate domes born from subsurface brine.',
      metrics: [
        { label: 'Diamètre', labelEn: 'Diameter', value: '939 km' },
        { label: 'Révolution', labelEn: 'Orbit', value: '4,6 ans', valueEn: '4.6 years' },
        { label: 'Jour sidéral', labelEn: 'Rotation', value: '9 h 04 min' },
        { label: 'Température', labelEn: 'Temperature', value: '-105 °C moyenne', valueEn: '-105 °C avg' },
        { label: 'Gravité', labelEn: 'Gravity', value: '0,28 m/s² (0,03 g)' },
        { label: 'Mission clé', labelEn: 'Key Mission', value: 'Sonde Dawn (2015-2018)' },
      ],
      highlights: [
        'Le cratère Occator (92 km) renferme les facules Cerealia et Vinalia, des dépôts éblouissants de carbonate de sodium.',
        'Le mont Ahuna Mons est un cryovolcan solitaire haut de 4 km éructé de boues glacées salées.',
        'Des molécules organiques aliphatiques ont été détectées autour du cratère Ernutet.',
      ],
      highlightsEn: [
        'Occator Crater displays bright Cerealia Facula carbonate salt domes.',
        'Ahuna Mons is a solitary 4 km-high cryovolcanic ice-mud dome.',
        'Aliphatic organic molecules were identified near Ernutet Crater.',
      ],
      internalLayers: [
        { name: 'Noyau rocheux hydraté', nameEn: 'Hydrated Rocky Core', color: '#475569' },
        { name: 'Couche saumâtre résiduelle', nameEn: 'Briny Muddy Mantle', color: '#0ea5e9' },
        { name: 'Croûte de silicates & sels', nameEn: 'Silicate & Salt Crust', color: '#cbd5e1' },
      ],
      visualConfig: {
        type: 'dwarf',
        primaryHex: '#64748b',
        secondaryHex: '#e2e8f0',
        glowHex: '#94a3b8',
        craterDensity: 24,
      },
      canExploreSurface: true,
      officialUrl: 'https://science.nasa.gov/dwarf-planets/ceres/',
      officialSourceName: 'NASA Solar System — Ceres',
    },
    {
      id: 'eris',
      category: 'dwarfPlanets',
      name: 'Éris',
      nameEn: 'Eris',
      posterImage: '/assets/aistudio/_ris_dd5b03fe.jpg',
      subtitle: 'Le géant lointain du disque épars',
      subtitleEn: 'Distant giant of the Scattered Disc',
      classification: 'Planète naine du disque épars',
      classificationEn: 'Scattered Disc Dwarf Planet',
      accentColor: '#e2e8f0',
      secondaryColor: '#60a5fa',
      distanceLabel: '10,1 milliards km (67,9 UA)',
      distanceLabelEn: '10.1 billion km (67.9 AU)',
      sizeSummary: '2 326 km de diamètre',
      sizeSummaryEn: '2,326 km diameter',
      description:
        "Découverte en 2005 par Mike Brown, Éris a provoqué la révision de la définition des planètes en 2006. Bien que légèrement plus petite en rayon que Pluton, elle est 27 % plus massive grâce à un cœur rocheux très dense, et sa surface gelée de méthane reflète 96 % de la lumière solaire.",
      descriptionEn:
        'Discovered in 2005, Eris triggered the 2006 IAU planetary reclassification. Slightly smaller in diameter than Pluto yet 27% more massive, its pure methane frost surface reflects 96% of sunlight.',
      metrics: [
        { label: 'Diamètre', labelEn: 'Diameter', value: '2 326 km' },
        { label: 'Révolution', labelEn: 'Orbit', value: '559 ans', valueEn: '559 years' },
        { label: 'Inclinaison', labelEn: 'Inclination', value: '44° (très inclinée)', valueEn: '44°' },
        { label: 'Température', labelEn: 'Temperature', value: '-243 °C' },
        { label: 'Gravité', labelEn: 'Gravity', value: '0,82 m/s² (0,08 g)' },
        { label: 'Lune', labelEn: 'Moon', value: 'Dysnomie' },
      ],
      highlights: [
        'Son albédo record de 0,96 en fait l’un des objets les plus réfléchissants du Système solaire avec Encelade.',
        'Son orbite excentrique la porte jusqu’à 97,6 UA du Soleil (aphélie), trois fois plus loin que Neptune.',
        'Son atmosphère ténue de méthane gèle et neige au sol à mesure qu’Éris s’éloigne du Soleil.',
      ],
      highlightsEn: [
        'Reflects 96% of sunlight thanks to freshly condensed nitrogen and methane frost.',
        'Highly inclined 44° eccentric orbit spans from 38 AU to 97.6 AU.',
        'Accompanied by its moon Dysnomia, enabling precise mass measurement.',
      ],
      internalLayers: [
        { name: 'Cœur rocheux dense (85 % volume)', nameEn: 'Dense Rocky Core', color: '#334155' },
        { name: "Manteau de glace d'eau", nameEn: 'Water Ice Mantle', color: '#38bdf8' },
        { name: 'Givre pur de méthane & azote', nameEn: 'Pure Methane Frost Crust', color: '#f8fafc' },
      ],
      visualConfig: {
        type: 'dwarf',
        primaryHex: '#cbd5e1',
        secondaryHex: '#f8fafc',
        glowHex: '#93c5fd',
        craterDensity: 8,
      },
      canExploreSurface: true,
      officialUrl: 'https://science.nasa.gov/dwarf-planets/eris/',
      officialSourceName: 'NASA Solar System — Eris',
    },
    {
      id: 'haumea',
      category: 'dwarfPlanets',
      name: 'Hauméa',
      nameEn: 'Haumea',
      posterImage: '/assets/aistudio/haum_a_eae43a9e.jpg',
      subtitle: 'La planète naine ellipsoïdale à anneau',
      subtitleEn: 'The fast-spinning ringed ellipsoid',
      classification: 'Planète naine triaxiale (Kuiper)',
      classificationEn: 'Triaxial Dwarf Planet (Kuiper Belt)',
      accentColor: '#c084fc',
      secondaryColor: '#e9d5ff',
      distanceLabel: '6,45 milliards km (43,1 UA)',
      distanceLabelEn: '6.45 billion km (43.1 AU)',
      sizeSummary: '2 100 × 1 680 × 1 074 km',
      sizeSummaryEn: '2,100 × 1,680 × 1,074 km',
      description:
        "Hauméa tourne si vite sur elle-même (un tour complet en seulement 3 heures 55 minutes) que la force centrifuge l'a étirée en un ballon de rugby de glace cristalline. Elle possède deux lunes (Hi'iaka et Namaka) ainsi qu'un anneau fin découvert en 2017.",
      descriptionEn:
        'Spinning once every 3.9 hours, centrifugal force stretched Haumea into an elongated triaxial ellipsoid covered in crystalline water ice and encircled by a 70 km-wide ring discovered in 2017.',
      metrics: [
        { label: 'Dimensions', labelEn: 'Axes', value: '2 100 × 1 680 × 1 074 km' },
        { label: 'Rotation', labelEn: 'Day Length', value: '3 h 55 min (record !)' },
        { label: 'Révolution', labelEn: 'Orbit', value: '283,8 ans', valueEn: '283.8 years' },
        { label: 'Température', labelEn: 'Temperature', value: '-241 °C' },
        { label: 'Gravité', labelEn: 'Gravity', value: '0,40 m/s² (0,04 g)' },
        { label: 'Système', labelEn: 'System', value: "1 anneau + 2 lunes (Hi'iaka, Namaka)" },
      ],
      highlights: [
        'Sa croûte est recouverte de glace d’eau cristalline pure, malgré une température extrême qui devrait normalement la rendre amorphe.',
        'Elle arbore une mystérieuse tache rouge sombre riche en minéraux et composés organiques irradiés.',
        'Premier objet transneptunien connu à posséder un anneau planétaire complet.',
      ],
      highlightsEn: [
        'Crystalline water ice sheen stays surprisingly fresh despite frigid Kuiper temperatures.',
        'Features a distinct dark reddish spot enriched in irradiated minerals.',
        'First trans-Neptunian dwarf planet confirmed to host a planetary ring.',
      ],
      internalLayers: [
        { name: 'Cœur rocheux étiré (silicates)', nameEn: 'Elongated Silicate Core', color: '#581c87' },
        { name: "Manteau de glace d'eau pure", nameEn: 'Pure Water Ice Mantle', color: '#a855f7' },
        { name: 'Croûte brillante & anneau de glace', nameEn: 'Bright Ice Crust & Ring', color: '#f3e8ff' },
      ],
      visualConfig: {
        type: 'dwarf',
        primaryHex: '#a855f7',
        secondaryHex: '#f3e8ff',
        glowHex: '#c084fc',
        hasRing: true,
        isEllipsoid: true,
        craterDensity: 6,
      },
      canExploreSurface: true,
      officialUrl: 'https://science.nasa.gov/dwarf-planets/haumea/',
      officialSourceName: 'NASA Solar System — Haumea',
    },
    {
      id: 'makemake',
      category: 'dwarfPlanets',
      name: 'Makémaké',
      nameEn: 'Makemake',
      posterImage: '/assets/aistudio/mak_mak__54ba5ea4.jpg',
      subtitle: 'Monde rougeâtre des confins de Kuiper',
      subtitleEn: 'Reddish tholin world of the Kuiper Belt',
      classification: 'Cubéwano classique de Kuiper',
      classificationEn: 'Classical Kuiper Belt Dwarf Planet',
      accentColor: '#f97316',
      secondaryColor: '#fdba74',
      distanceLabel: '6,85 milliards km (45,8 UA)',
      distanceLabelEn: '6.85 billion km (45.8 AU)',
      sizeSummary: '1 430 km de diamètre',
      sizeSummaryEn: '1,430 km diameter',
      description:
        "Nommée d'après le dieu créateur de l'île de Pâques, Makémaké est le deuxième objet le plus lumineux de la ceinture de Kuiper après Pluton. Sa surface brun-rouge est tapissée de tholines, des macromolécules organiques formées par l'irradiation du méthane et de l'éthane.",
      descriptionEn:
        'Named after the creator deity of Rapa Nui, Makemake is the second brightest Kuiper Belt object after Pluto, painted deep reddish-brown by sunlight-irradiated tholin organics.',
      metrics: [
        { label: 'Diamètre', labelEn: 'Diameter', value: '1 430 km' },
        { label: 'Révolution', labelEn: 'Orbit', value: '306 ans', valueEn: '306 years' },
        { label: 'Rotation', labelEn: 'Rotation', value: '22 h 50 min' },
        { label: 'Température', labelEn: 'Temperature', value: '-243 °C' },
        { label: 'Gravité', labelEn: 'Gravity', value: '0,50 m/s² (0,05 g)' },
        { label: 'Lune', labelEn: 'Moon', value: 'S/2015 (136472) 1 « MK2 »' },
      ],
      highlights: [
        "Contrairement à Pluton, Makémaké ne possède pas d'atmosphère permanente globale, tout juste des poches locales près du point subsolaire.",
        'Le télescope James Webb a récemment détecté des indices d’activité géothermique interne dans son spectre de méthane.',
        'Sa petite lune MK2 mesure environ 175 km de diamètre et est sombre comme du charbon.',
      ],
      highlightsEn: [
        'Lacks a global atmosphere due to lower gravity and nitrogen loss.',
        'JWST infrared spectra hint at surprising methane replenishment from within.',
        'Orbits alongside a dark, 175 km-wide moon nicknamed MK2.',
      ],
      visualConfig: {
        type: 'dwarf',
        primaryHex: '#c2410c',
        secondaryHex: '#fdba74',
        glowHex: '#fb923c',
        craterDensity: 14,
      },
      canExploreSurface: true,
      officialUrl: 'https://science.nasa.gov/dwarf-planets/makemake/',
      officialSourceName: 'NASA Solar System — Makemake',
    },
    {
      id: 'sedna',
      category: 'dwarfPlanets',
      name: 'Sedna',
      nameEn: 'Sedna',
      posterImage: '/assets/aistudio/sedna_4e499ee1.jpg',
      subtitle: 'La messagère du nuage interne d’Oort',
      subtitleEn: 'Envoy of the inner Oort Cloud',
      classification: 'Sednoïde extrême (Candidate UAI)',
      classificationEn: 'Extreme Sednoid',
      accentColor: '#ef4444',
      secondaryColor: '#fca5a5',
      distanceLabel: '12,6 milliards km (actuel : 84 UA)',
      distanceLabelEn: '12.6 billion km (currently 84 AU)',
      sizeSummary: '~995 km de diamètre',
      sizeSummaryEn: '~995 km diameter',
      description:
        "Sedna suit l'une des orbites les plus extrêmes et allongées jamais mesurées : elle met plus de 11 400 ans pour faire un seul tour autour du Soleil, s'éloignant jusqu'à 937 UA dans les profondeurs glacées du nuage d'Oort interne.",
      descriptionEn:
        'Sedna traces an extraordinary 11,400-year elliptical orbit stretching out to 937 AU into the inner Oort Cloud—preserving clues to the Solar System’s stellar birth cluster.',
      metrics: [
        { label: 'Diamètre', labelEn: 'Diameter', value: '~995 km' },
        { label: 'Révolution', labelEn: 'Orbit', value: '11 400 ans', valueEn: '11,400 years' },
        { label: 'Périhélie / Aphélie', labelEn: 'Perihelion / Aphelion', value: '76 UA — 937 UA' },
        { label: 'Température', labelEn: 'Temperature', value: '-261 °C' },
      ],
      highlights: [
        'Couleur rougeâtre aussi intense que Mars à cause des hydrocarbures polymérisés par les rayons cosmiques.',
        'Atteindra son point le plus proche du Soleil (76 UA) en 2076.',
      ],
      highlightsEn: [
        'Nearly as red as Mars due to cosmic-ray-baked hydrocarbon crusts.',
        'Reaches perihelion at 76 AU in July 2076.',
      ],
      visualConfig: {
        type: 'dwarf',
        primaryHex: '#991b1b',
        secondaryHex: '#f87171',
        glowHex: '#ef4444',
        craterDensity: 10,
      },
      officialUrl: 'https://science.nasa.gov/solar-system/kuiper-belt/90377-sedna/',
      officialSourceName: 'NASA — 90377 Sedna',
    },
  ],

  moons: [
    {
      id: 'moon',
      category: 'moons',
      name: 'La Lune (Terre)',
      nameEn: 'The Moon (Earth)',
      posterImage: '/assets/aistudio/Lune_c4c27bad.jpg',
      subtitle: 'Notre compagne céleste & berceau d’Apollo',
      subtitleEn: 'Earth’s faithful companion & Apollo frontier',
      classification: 'Satellite naturel de la Terre',
      classificationEn: 'Natural Satellite of Earth',
      accentColor: '#e2e8f0',
      secondaryColor: '#94a3b8',
      distanceLabel: '384 400 km de la Terre',
      distanceLabelEn: '384,400 km from Earth',
      sizeSummary: '3 474 km de diamètre',
      sizeSummaryEn: '3,474 km diameter',
      description:
        "Née il y a 4,5 milliards d'années de la collision cataclysmique entre la proto-Terre et Théia, la Lune stabilise l'inclinaison de notre axe de rotation et gouverne les marées océaniques. Douze astronautes d'Apollo ont foulé son régolithe entre 1969 et 1972.",
      descriptionEn:
        'Formed 4.5 billion years ago from the giant Theia impact, the Moon stabilizes Earth’s axial tilt and drives ocean tides. Twelve Apollo astronauts walked upon its dusty regolith.',
      metrics: [
        { label: 'Diamètre', labelEn: 'Diameter', value: '3 474 km (0,27 ⊕)' },
        { label: 'Distance Terre', labelEn: 'Distance', value: '384 400 km (1,28 s-lumière)' },
        { label: 'Orbite', labelEn: 'Orbit', value: '27,3 jours (verrouillée)', valueEn: '27.3 days (locked)' },
        { label: 'Température', labelEn: 'Temperature', value: '-173 °C à +127 °C' },
        { label: 'Gravité', labelEn: 'Gravity', value: '1,62 m/s² (0,16 g)' },
        { label: 'Prochaine mission', labelEn: 'Next Mission', value: 'Artemis II & III (Lune)' },
      ],
      highlights: [
        'Ses pôles abritent des cratères éternellement dans l’ombre contenant de précieux gisements de glace d’eau.',
        'Elle s’éloigne de la Terre d’environ 3,8 cm par an sous l’effet du transfert de moment cinétique des marées.',
        'L’astronaute canadien Jeremy Hansen survolera sa face cachée lors de la mission Artemis II.',
      ],
      highlightsEn: [
        'Permanently shadowed polar craters trap pristine deposits of water ice.',
        'Slowly spirals away from Earth by 3.8 cm every year.',
        'CSA astronaut Jeremy Hansen will fly around the Moon aboard Artemis II.',
      ],
      visualConfig: {
        type: 'moon',
        primaryHex: '#64748b',
        secondaryHex: '#cbd5e1',
        glowHex: '#94a3b8',
        craterDensity: 26,
      },
      canExploreSurface: true,
      officialUrl: 'https://www.asc-csa.gc.ca/fra/astronomie/systeme-solaire/lune.asp',
      officialSourceName: 'ASC / CSA — La Lune',
    },
    {
      id: 'titan',
      category: 'moons',
      name: 'Titan (Saturne)',
      nameEn: 'Titan (Saturn)',
      posterImage: '/assets/aistudio/titan_ae113773.jpg',
      subtitle: 'Seule lune dotée d’une atmosphère dense et de mers liquides',
      subtitleEn: 'Only moon with a dense atmosphere and liquid seas',
      classification: 'Plus grande lune de Saturne',
      classificationEn: 'Largest Moon of Saturn',
      accentColor: '#f59e0b',
      secondaryColor: '#fde68a',
      distanceLabel: '1,22 million km de Saturne',
      distanceLabelEn: '1.22 million km from Saturn',
      sizeSummary: '5 149 km (plus grande que Mercure)',
      sizeSummaryEn: '5,149 km (larger than Mercury)',
      description:
        "Sous sa brume dorée d'azote et de méthane, Titan possède un cycle météorologique complet identique au cycle de l'eau terrestre, mais basé sur du méthane et de l'éthane liquides alimentant des rivières, des pluies froides et la vaste mer Kraken Mare.",
      descriptionEn:
        'Shrouded in golden nitrogen-methane haze, Titan sustains rivers, rainstorms, and vast seas of liquid methane and ethane across a frozen water-ice bedrock.',
      metrics: [
        { label: 'Diamètre', labelEn: 'Diameter', value: '5 149 km (1,48 Lune)' },
        { label: 'Pression sol', labelEn: 'Pressure', value: '1,45 bar (plus dense que Terre)' },
        { label: 'Température', labelEn: 'Temperature', value: '-179 °C' },
        { label: 'Gravité', labelEn: 'Gravity', value: '1,35 m/s² (0,14 g)' },
        { label: 'Atterrissage', labelEn: 'Lander', value: 'Sonde Huygens (ESA, 2005)' },
        { label: 'Future sonde', labelEn: 'Future Mission', value: 'Drone Dragonfly (NASA)' },
      ],
      highlights: [
        "Unique corps du Système solaire autre que la Terre à posséder des mers et lacs liquides stables en surface.",
        "La gravité faible (0,14 g) combinée à une atmosphère épaisse permettrait à un humain de voler avec des ailes mécaniques.",
      ],
      highlightsEn: [
        'The only body besides Earth with stable liquid lakes and seas on its surface.',
        'Dense air and low 0.14 g gravity make aerial exploration with Dragonfly ideal.',
      ],
      visualConfig: {
        type: 'moon',
        primaryHex: '#d97706',
        secondaryHex: '#fde68a',
        glowHex: '#f59e0b',
        craterDensity: 4,
      },
      officialUrl: 'https://science.nasa.gov/saturn/moons/titan/',
      officialSourceName: 'NASA — Titan',
    },
    {
      id: 'europa',
      category: 'moons',
      name: 'Europe (Jupiter)',
      nameEn: 'Europa (Jupiter)',
      posterImage: '/assets/aistudio/europe_225314bd.jpeg',
      subtitle: 'La banquise fracturée cachant un océan salé abyssal',
      subtitleEn: 'Fractured ice shell hiding a global saltwater ocean',
      classification: 'Lune galiléenne de Jupiter',
      classificationEn: 'Galilean Moon of Jupiter',
      accentColor: '#38bdf8',
      secondaryColor: '#f8fafc',
      distanceLabel: '671 000 km de Jupiter',
      distanceLabelEn: '671,000 km from Jupiter',
      sizeSummary: '3 121 km de diamètre',
      sizeSummaryEn: '3,121 km diameter',
      description:
        "Sous une croûte de glace d'eau pure épaisse de 15 à 25 km sillonnée de failles rougeâtres, Europe dissimule un océan d'eau liquide salée profond de 100 km—contenant deux fois plus d'eau que tous les océans de la Terre réunis !",
      descriptionEn:
        'Beneath a 15–25 km cracked water-ice crust lies a 100 km-deep liquid saltwater ocean containing twice the total water volume of Earth’s oceans.',
      metrics: [
        { label: 'Diamètre', labelEn: 'Diameter', value: '3 121 km' },
        { label: 'Océan interne', labelEn: 'Ocean Depth', value: '~100 km sous la glace' },
        { label: 'Température', labelEn: 'Temperature', value: '-160 °C en surface' },
        { label: 'Mission actuelle', labelEn: 'Active Mission', value: 'Europa Clipper (NASA) & JUICE (ESA)' },
      ],
      highlights: [
        'Les forces de marée de Jupiter réchauffent son plancher océanique rocheux, créant de potentielles sources hydrothermales propices à la vie.',
        'Surface presque sans cratères : sa croûte se recycle sans cesse comme la banquise arctique.',
      ],
      highlightsEn: [
        'Jovian tidal flexing heats its rocky seafloor, potentially powering hydrothermal vents.',
        'Virtually crater-free surface actively resurfaces through icy tectonics.',
      ],
      visualConfig: {
        type: 'moon',
        primaryHex: '#bae6fd',
        secondaryHex: '#f1f5f9',
        glowHex: '#38bdf8',
        hasOcean: true,
        craterDensity: 3,
      },
      officialUrl: 'https://science.nasa.gov/jupiter/jupiter-moons/europa/',
      officialSourceName: 'NASA — Europa',
    },
    {
      id: 'io',
      category: 'moons',
      name: 'Io (Jupiter)',
      nameEn: 'Io (Jupiter)',
      posterImage: '/assets/aistudio/io_b6ae2994.jpg',
      subtitle: 'Le monde le plus volcaniquement actif du Système solaire',
      subtitleEn: 'Most volcanically active body in the Solar System',
      classification: 'Lune galiléenne volcanique',
      classificationEn: 'Volcanic Galilean Moon',
      accentColor: '#eab308',
      secondaryColor: '#ef4444',
      distanceLabel: '421 700 km de Jupiter',
      distanceLabelEn: '421,700 km from Jupiter',
      sizeSummary: '3 643 km de diamètre',
      sizeSummaryEn: '3,643 km diameter',
      description:
        "Malaxée sans relâche par la gravité titanesque de Jupiter et de ses sœurs Europe et Ganymède, Io est tapissée de plus de 400 volcans actifs crachant des panaches de soufre et des lacs de lave silicatée de plus de 1 600 °C jusqu'à 500 km d'altitude.",
      descriptionEn:
        'Kneaded by extreme Jovian tidal heating, Io erupts continuously from over 400 active volcanoes, painting its crust sulfur-yellow and shooting plumes 500 km into space.',
      metrics: [
        { label: 'Diamètre', labelEn: 'Diameter', value: '3 643 km' },
        { label: 'Volcans actifs', labelEn: 'Active Volcanoes', value: '> 400 caldeiras' },
        { label: 'Panaches', labelEn: 'Plume Height', value: "Jusqu'à 500 km" },
        { label: 'Lave', labelEn: 'Lava Temp', value: '> 1 600 °C' },
      ],
      highlights: [
        'Le lac de lave Loki Patera mesure plus de 200 km de diamètre.',
        'Les marées rocheuses font monter et descendre la surface solide d’Io de 100 mètres !',
      ],
      highlightsEn: [
        'Loki Patera forms a molten silicate lava lake spanning over 200 km.',
        'Solid rock surface rises and falls by up to 100 meters with each Jovian orbit.',
      ],
      visualConfig: {
        type: 'moon',
        primaryHex: '#ca8a04',
        secondaryHex: '#fef08a',
        glowHex: '#ef4444',
        hasVolcanoes: true,
        craterDensity: 5,
      },
      officialUrl: 'https://science.nasa.gov/jupiter/jupiter-moons/io/',
      officialSourceName: 'NASA — Io',
    },
    {
      id: 'enceladus',
      category: 'moons',
      name: 'Encelade (Saturne)',
      nameEn: 'Enceladus (Saturn)',
      posterImage: '/assets/aistudio/encelade_ce92b7d0.jpeg',
      subtitle: 'Geysers glacés & ingrédients chimiques de la vie',
      subtitleEn: 'Cryovolcanic plumes & organic ocean chemistry',
      classification: 'Lune glacée de Saturne',
      classificationEn: 'Icy Moon of Saturn',
      accentColor: '#67e8f9',
      secondaryColor: '#ffffff',
      distanceLabel: '238 000 km de Saturne',
      distanceLabelEn: '238,000 km from Saturn',
      sizeSummary: '504 km de diamètre',
      sizeSummaryEn: '504 km diameter',
      description:
        "Recouverte de neige fraîche étincelante, cette petite lune éjecte à travers ses fractures polaires (« rayures de tigre ») d'immenses geysers d'eau salée, d'hydrogène moléculaire et de molécules organiques complexes qui alimentent l'anneau E de Saturne.",
      descriptionEn:
        'A bright icy world whose south polar Tiger Stripes blast supersonic plumes of saltwater, molecular hydrogen, and complex organics straight from a global subsurface ocean.',
      metrics: [
        { label: 'Diamètre', labelEn: 'Diameter', value: '504 km (taille du Royaume-Uni)' },
        { label: 'Albédo', labelEn: 'Albedo', value: '0,99 (miroir cosmique)' },
        { label: 'Geysers', labelEn: 'Plumes', value: 'Eau salée + H₂ + Phosphates' },
        { label: 'Température', labelEn: 'Temperature', value: '-198 °C surface / >0 °C fond marin' },
      ],
      highlights: [
        'La sonde Cassini a plongé directement dans les panaches pour détecter du dihydrogène et du phosphore, marqueurs d’habitabilité.',
        'Alimente à elle seule le gigantesque anneau E diffus de Saturne.',
      ],
      highlightsEn: [
        'Cassini flew through its water plumes and detected molecular hydrogen and phosphates.',
        'Its cryovolcanic jets supply all the icy particles of Saturn’s E ring.',
      ],
      visualConfig: {
        type: 'moon',
        primaryHex: '#cffafe',
        secondaryHex: '#ffffff',
        glowHex: '#22d3ee',
        hasOcean: true,
        craterDensity: 6,
      },
      officialUrl: 'https://science.nasa.gov/saturn/moons/enceladus/',
      officialSourceName: 'NASA — Enceladus',
    },
    {
      id: 'ganymede',
      category: 'moons',
      name: 'Ganymède (Jupiter)',
      nameEn: 'Ganymede (Jupiter)',
      posterImage: '/assets/aistudio/ganym_de_b8bae191.jpeg',
      subtitle: 'La plus grande lune du Système solaire (avec champ magnétique)',
      subtitleEn: 'Largest Solar System moon (with its own magnetosphere)',
      classification: 'Lune galiléenne de Jupiter',
      classificationEn: 'Galilean Moon of Jupiter',
      accentColor: '#93c5fd',
      secondaryColor: '#94a3b8',
      distanceLabel: '1,07 million km de Jupiter',
      distanceLabelEn: '1.07 million km from Jupiter',
      sizeSummary: '5 268 km (8 % plus grande que Mercure)',
      sizeSummaryEn: '5,268 km diameter (larger than Mercury)',
      description:
        "Unique satellite naturel du Système solaire à générer son propre champ magnétique intrinsèque et ses propres aurores polaires. La mission européenne JUICE se mettra en orbite autour de Ganymède en 2034 pour sonder son gigantesque océan stratifié.",
      descriptionEn:
        'The only moon known to generate its own intrinsic magnetic field and auroras. ESA’s JUICE mission will enter orbit around Ganymede in 2034 to probe its deep sandwiched oceans.',
      metrics: [
        { label: 'Diamètre', labelEn: 'Diameter', value: '5 268 km' },
        { label: 'Particularité', labelEn: 'Highlight', value: 'Magnétosphère propre active' },
        { label: 'Température', labelEn: 'Temperature', value: '-163 °C' },
        { label: 'Mission', labelEn: 'Mission', value: 'ESA JUICE (arrivée 2031-2034)' },
      ],
      highlights: [
        'Abrite un noyau de fer liquide convectif et plusieurs couches d’océans d’eau salée en profondeur.',
        'Surpasse Mercure et Pluton en taille physique.',
      ],
      highlightsEn: [
        'Possesses a convecting liquid iron core and deep multi-layered ice-water oceans.',
        'Physically wider than both Mercury and Pluto.',
      ],
      visualConfig: {
        type: 'moon',
        primaryHex: '#64748b',
        secondaryHex: '#cbd5e1',
        glowHex: '#60a5fa',
        craterDensity: 18,
      },
      officialUrl: 'https://science.nasa.gov/jupiter/jupiter-moons/ganymede/',
      officialSourceName: 'NASA — Ganymede',
    },
    {
      id: 'triton',
      category: 'moons',
      name: 'Triton (Neptune)',
      nameEn: 'Triton (Neptune)',
      posterImage: '/assets/aistudio/triton_e0da1fd5.jpeg',
      subtitle: 'Ancienne planète naine capturée aux geysers d’azote noir',
      subtitleEn: 'Captured Kuiper world with dark nitrogen geysers',
      classification: 'Lune rétrograde de Neptune',
      classificationEn: 'Retrograde Moon of Neptune',
      accentColor: '#a5b4fc',
      secondaryColor: '#fecdd3',
      distanceLabel: '354 759 km de Neptune',
      distanceLabelEn: '354,759 km from Neptune',
      sizeSummary: '2 707 km de diamètre',
      sizeSummaryEn: '2,707 km diameter',
      description:
        "Triton orbite autour de Neptune à contresens de la rotation de la planète ! Il s'agit très probablement d'un ancien objet jumeau de Pluton capturé gravitationnellement dans la ceinture de Kuiper. Sa surface ressemble à la peau d'un melon cantaloup et projette des panaches d'azote glacé.",
      descriptionEn:
        'Orbiting Neptune backward in a retrograde path, Triton is a captured Kuiper Belt twin of Pluto whose cantaloupe terrain erupts 8 km dark nitrogen-ice geysers.',
      metrics: [
        { label: 'Diamètre', labelEn: 'Diameter', value: '2 707 km' },
        { label: 'Orbite', labelEn: 'Orbit', value: 'Rétrograde (5,88 jours)' },
        { label: 'Température', labelEn: 'Temperature', value: '-235 °C (monde le plus froid survolé)' },
        { label: 'Sonde', labelEn: 'Spacecraft', value: 'Voyager 2 (1989)' },
      ],
      highlights: [
        'Geysers d’azote montant à 8 km avant d’être emportés par les vents stratosphériques.',
        'Rapproché inexorablement de Neptune, Triton sera pulvérisé en anneaux d’ici 3,6 milliards d’années.',
      ],
      highlightsEn: [
        'Nitrogen gas geysers rise 8 km before drifting sideways in high-altitude winds.',
        'Slowly spiraling inward and destined to shatter into a giant ring around Neptune.',
      ],
      visualConfig: {
        type: 'moon',
        primaryHex: '#94a3b8',
        secondaryHex: '#fbcfe8',
        glowHex: '#818cf8',
        craterDensity: 9,
      },
      officialUrl: 'https://science.nasa.gov/neptune/moons/triton/',
      officialSourceName: 'NASA — Triton',
    },
  ],

  stars: [
    {
      id: 'sun',
      category: 'stars',
      name: 'Le Soleil',
      nameEn: 'The Sun',
      posterImage: '/assets/aistudio/soleil_69716824.jpg',
      subtitle: 'Notre étoile naine jaune (Classe G2V)',
      subtitleEn: 'Our Yellow Dwarf Star (G2V Class)',
      classification: 'Étoile de la séquence principale (G2V)',
      classificationEn: 'G2V Main-Sequence Star',
      accentColor: '#fbbf24',
      secondaryColor: '#f97316',
      distanceLabel: '149,6 millions km (1,00 UA)',
      distanceLabelEn: '149.6 million km (1.00 AU)',
      sizeSummary: '1 392 700 km (109 × la Terre)',
      sizeSummaryEn: '1,392,700 km (109 × Earth)',
      description:
        "Réacteur thermonucléaire naturel concentrant 99,86 % de toute la masse du Système solaire, le Soleil convertit chaque seconde 600 millions de tonnes d'hydrogène en hélium en son cœur à 15 millions de degrés.",
      descriptionEn:
        'A natural fusion furnace holding 99.86% of the Solar System’s mass, converting 600 million tons of hydrogen into helium every second inside a 15-million-degree core.',
      metrics: [
        { label: 'Type spectral', labelEn: 'Spectral Class', value: 'Naine Jaune (G2V)' },
        { label: 'Temp. surface', labelEn: 'Photosphere', value: '5 500 °C (Cœur: 15M °C)' },
        { label: 'Âge estimé', labelEn: 'Age', value: '4,6 milliards d’années' },
        { label: 'Missions actives', labelEn: 'Probes', value: 'Parker Solar Probe & Solar Orbiter' },
      ],
      highlights: [
        'La lumière du cœur solaire met près de 170 000 ans à atteindre la surface, puis seulement 8 minutes 20 secondes jusqu’à la Terre.',
        'Son cycle magnétique de 11 ans provoque taches solaires, éruptions et aurores boréales spectaculaires.',
      ],
      highlightsEn: [
        'Photons take ~170,000 years to escape the dense radiative zone, then 8m 20s to reach Earth.',
        '11-year magnetic sunspot cycles drive coronal mass ejections and planetary auroras.',
      ],
      visualConfig: {
        type: 'star',
        primaryHex: '#fbbf24',
        secondaryHex: '#fef08a',
        glowHex: '#f97316',
        starRadiusScale: 1,
        spectralClass: 'G2V',
      },
      officialUrl: 'https://www.asc-csa.gc.ca/fra/astronomie/systeme-solaire/soleil.asp',
      officialSourceName: 'ASC / CSA — Le Soleil',
    },
    {
      id: 'proxima',
      category: 'stars',
      name: 'Proxima du Centaure',
      nameEn: 'Proxima Centauri',
      posterImage: '/assets/aistudio/Proxima_Centauri_93d68f3d.jpeg',
      subtitle: 'L’étoile la plus proche du Système solaire',
      subtitleEn: 'Nearest known star to the Solar System',
      classification: 'Naine rouge (Classe M5.5Ve)',
      classificationEn: 'Red Dwarf Star (M5.5Ve)',
      accentColor: '#ef4444',
      secondaryColor: '#f87171',
      distanceLabel: '4,24 années-lumière',
      distanceLabelEn: '4.24 light-years',
      sizeSummary: '214 000 km (15 % du Soleil)',
      sizeSummaryEn: '214,000 km (15% of Sun)',
      description:
        "Petite naine rouge discrète invisible à l'œil nu malgré sa proximité, Proxima abrite au moins deux exoplanètes confirmées dont Proxima Centauri b, un monde rocheux situé dans sa zone habitable tempérée.",
      descriptionEn:
        'A faint flare red dwarf invisible to the naked eye yet our closest stellar neighbor, hosting temperate rocky exoplanet Proxima Centauri b in its habitable zone.',
      metrics: [
        { label: 'Distance', labelEn: 'Distance', value: '4,24 a.l. (40 000 Mds km)' },
        { label: 'Temp. surface', labelEn: 'Surface Temp', value: '2 770 °C (3 042 K)' },
        { label: 'Masse', labelEn: 'Mass', value: '0,12 M☉' },
        { label: 'Durée de vie', labelEn: 'Lifespan', value: '~4 000 milliards d’années !' },
      ],
      highlights: [
        'Brûlant son hydrogène extrêmement lentement, elle brillera pendant des milliers de milliards d’années.',
        'Proxima b y accomplit une année complète en seulement 11,2 jours terrestres.',
      ],
      highlightsEn: [
        'Burns hydrogen so frugally it will shine for nearly 4 trillion years.',
        'Exoplanet Proxima b completes an entire orbit inside the habitable zone in 11.2 days.',
      ],
      visualConfig: {
        type: 'star',
        primaryHex: '#dc2626',
        secondaryHex: '#fb923c',
        glowHex: '#ef4444',
        starRadiusScale: 0.45,
        spectralClass: 'M5.5V',
      },
      officialUrl: 'https://science.nasa.gov/exoplanets/stars/',
      officialSourceName: 'NASA — Proxima Centauri',
    },
    {
      id: 'sirius',
      category: 'stars',
      name: 'Sirius A & B',
      nameEn: 'Sirius A & B',
      posterImage: '/assets/aistudio/sirius_94a3b7a3.jpeg',
      subtitle: 'L’étoile la plus brillante du ciel nocturne terrestre',
      subtitleEn: 'Brightest star in Earth’s night sky',
      classification: 'Système binaire (A1V + Naine blanche)',
      classificationEn: 'Binary System (A1V + White Dwarf)',
      accentColor: '#38bdf8',
      secondaryColor: '#e0f2fe',
      distanceLabel: '8,60 années-lumière',
      distanceLabelEn: '8.60 light-years',
      sizeSummary: '2,38 millions km (1,71 × Soleil)',
      sizeSummaryEn: '2.38 million km (1.71 × Sun)',
      description:
        "Joyau étincelant de la constellation du Grand Chien, Sirius A est une étoile blanche bleutée 25 fois plus lumineuse que le Soleil. Elle forme un couple gravitationnel avec Sirius B, une naine blanche ultra-dense grande comme la Terre mais lourde comme le Soleil.",
      descriptionEn:
        'Blazing gem of Canis Major, Sirius A shines 25 times brighter than the Sun alongside Sirius B—an Earth-sized white dwarf remnant packing an entire solar mass.',
      metrics: [
        { label: 'Type spectral', labelEn: 'Class', value: 'A1V + DA2 (Naine blanche)' },
        { label: 'Temp. surface', labelEn: 'Temperature', value: '9 670 °C (Sirius A) / 25 000 °C (B)' },
        { label: 'Luminosité', labelEn: 'Luminosity', value: '25,4 × Soleil' },
        { label: 'Magnitude', labelEn: 'Apparent Mag', value: '-1,46 (record du ciel nocturne)' },
      ],
      highlights: [
        'Une seule cuillère à café de matière de Sirius B pèserait plus de 5 tonnes sur Terre.',
        'Sirius servait de repère saisonnier majeur aux astronomes de l’Égypte antique pour prédire les crues du Nil.',
      ],
      highlightsEn: [
        'One teaspoon of Sirius B degenerate matter would weigh over 5 tons on Earth.',
        'Used in Ancient Egypt to herald the annual flooding of the Nile.',
      ],
      visualConfig: {
        type: 'star',
        primaryHex: '#60a5fa',
        secondaryHex: '#f8fafc',
        glowHex: '#38bdf8',
        starRadiusScale: 1.35,
        spectralClass: 'A1V',
      },
      officialUrl: 'https://science.nasa.gov/universe/stars/',
      officialSourceName: 'NASA Universe — Sirius',
    },
    {
      id: 'betelgeuse',
      category: 'stars',
      name: 'Bételgeuse (Alpha Orionis)',
      nameEn: 'Betelgeuse (Alpha Orionis)',
      posterImage: '/assets/aistudio/B_telgeuse_ae7561e6.jpeg',
      subtitle: 'Supergéante rouge colossale en fin de vie dans Orion',
      subtitleEn: 'Colossal red supergiant nearing supernova in Orion',
      classification: 'Supergéante rouge (Classe M1-M2)',
      classificationEn: 'Red Supergiant (M1-M2 Ia-ab)',
      accentColor: '#fb7185',
      secondaryColor: '#f59e0b',
      distanceLabel: '~548 années-lumière',
      distanceLabelEn: '~548 light-years',
      sizeSummary: '~1,06 milliard km (760 × Soleil)',
      sizeSummaryEn: '~1.06 billion km (760 × Sun)',
      description:
        "Épaule orangée emblématique du chasseur Orion, Bételgeuse est si gigantesque que placée au centre de notre Système solaire, elle engloutirait Mercure, Vénus, la Terre et Mars jusqu'à la ceinture d'astéroïdes ! Elle explosera en supernova d'ici 100 000 ans.",
      descriptionEn:
        'Marking Orion’s shoulder, Betelgeuse is so titanic that at the Sun’s position its photosphere would swallow Mercury, Venus, Earth, and Mars. It will explode as a core-collapse supernova.',
      metrics: [
        { label: 'Rayon', labelEn: 'Radius', value: '~760 à 900 R☉' },
        { label: 'Luminosité', labelEn: 'Luminosity', value: '~126 000 × Soleil' },
        { label: 'Temp. surface', labelEn: 'Temperature', value: '3 300 °C (3 600 K)' },
        { label: 'Stade', labelEn: 'Stage', value: 'Supergéante pré-supernova' },
      ],
      highlights: [
        'En 2019-2020, son « Grand Assombrissement » fut causé par une éjection colossale de poussière silicatée refroidie.',
        'Lorsqu’elle explosera en supernova, elle brillera en plein jour autant que la pleine Lune pendant des semaines.',
      ],
      highlightsEn: [
        'Its 2019–2020 Great Dimming was triggered by a massive dust-cloud ejection blocking its face.',
        'When it goes supernova, it will shine as bright as the Full Moon even in daylight.',
      ],
      visualConfig: {
        type: 'star',
        primaryHex: '#ea580c',
        secondaryHex: '#fbbf24',
        glowHex: '#f97316',
        starRadiusScale: 2.0,
        spectralClass: 'M1Ia',
      },
      officialUrl: 'https://science.nasa.gov/universe/stars/supergiants/',
      officialSourceName: 'NASA — Betelgeuse',
    },
    {
      id: 'rigel',
      category: 'stars',
      name: 'Rigel (Bêta Orionis)',
      nameEn: 'Rigel (Beta Orionis)',
      posterImage: '/assets/aistudio/Rigel_df4d8ad3.jpeg',
      subtitle: 'Phare supergéant bleu-blanc d’Orion',
      subtitleEn: 'Blazing blue-white supergiant beacon of Orion',
      classification: 'Supergéante bleue (Classe B8Ia)',
      classificationEn: 'Blue Supergiant (B8Ia)',
      accentColor: '#60a5fa',
      secondaryColor: '#e0f2fe',
      distanceLabel: '863 années-lumière',
      distanceLabelEn: '863 light-years',
      sizeSummary: '110 millions km (79 × Soleil)',
      sizeSummaryEn: '110 million km (79 × Sun)',
      description:
        "Malgré sa distance de plus de 860 années-lumière, Rigel brille comme la 7e étoile la plus lumineuse du ciel terrestre grâce à sa puissance rayonnante équivalente à 120 000 Soleils et à sa surface brûlante à 12 100 K.",
      descriptionEn:
        'Over 860 light-years away yet Earth’s 7th brightest star, Rigel radiates 120,000 times more energy than our Sun at a blistering 12,100 K.',
      metrics: [
        { label: 'Type spectral', labelEn: 'Class', value: 'Supergéante Bleue (B8Ia)' },
        { label: 'Temp. surface', labelEn: 'Temperature', value: '11 800 °C (12 100 K)' },
        { label: 'Luminosité', labelEn: 'Luminosity', value: '~120 000 × Soleil' },
        { label: 'Masse', labelEn: 'Mass', value: '~21 masses solaires' },
      ],
      highlights: [
        'Illumine la célèbre nébuleuse par réflexion de la Tête de Sorcière (IC 2118) située à proximité.',
        'Étoile quadruple entourée de trois compagnes stellaires plus petites.',
      ],
      highlightsEn: [
        'Illuminates the nearby Witch Head reflection nebula (IC 2118).',
        'A luminous quadruple star system gravitationally bound with three fainter companions.',
      ],
      visualConfig: {
        type: 'star',
        primaryHex: '#2563eb',
        secondaryHex: '#eff6ff',
        glowHex: '#60a5fa',
        starRadiusScale: 1.75,
        spectralClass: 'B8Ia',
      },
      officialUrl: 'https://science.nasa.gov/universe/',
      officialSourceName: 'NASA — Blue Supergiants',
    },
  ],

  comets: [
    {
      id: 'halley',
      category: 'comets',
      name: 'Comète 1P/Halley',
      nameEn: 'Comet 1P/Halley',
      posterImage: '/assets/aistudio/Com_te_de_Halley_5ae63d0b.jpeg',
      subtitle: 'La plus célèbre comète périodique de l’histoire humaine',
      subtitleEn: 'Most famous periodic comet in human history',
      classification: 'Comète périodique de type Halley',
      classificationEn: 'Short-Period Periodic Comet',
      accentColor: '#38bdf8',
      secondaryColor: '#e0f2fe',
      distanceLabel: 'Périhélie : 0,586 UA — Aphélie : 35,1 UA',
      distanceLabelEn: 'Perihelion: 0.586 AU — Aphelion: 35.1 AU',
      sizeSummary: 'Noyau : 15 × 8 km',
      sizeSummaryEn: 'Nucleus: 15 × 8 km',
      description:
        "Observée et consignée depuis au moins 240 av. J.-C., 1P/Halley revient traverser le Système solaire interne tous les 75 à 76 ans. En 1986, une flotte spatiale internationale menée par la sonde européenne Giotto photographia son noyau sombre pour la toute première fois.",
      descriptionEn:
        'Recorded by astronomers since at least 240 BCE, Halley returns every 75–76 years. In 1986, ESA’s Giotto probe captured the first close-up images of its charcoal-black icy nucleus.',
      metrics: [
        { label: 'Période orbitale', labelEn: 'Period', value: '75,3 ans', valueEn: '75.3 years' },
        { label: 'Dimensions noyau', labelEn: 'Nucleus', value: '15 × 8 × 8 km (cacahuète)' },
        { label: 'Dernier passage', labelEn: 'Last Perihelion', value: '9 février 1986' },
        { label: 'Prochain passage', labelEn: 'Next Return', value: '28 juillet 2061 !' },
      ],
      highlights: [
        'Ses poussières laissées le long de son orbite provoquent deux pluies de météores annuelles : les Êta Aquarides (mai) et les Orionides (octobre).',
        'Son noyau ne réfléchit que 4 % de la lumière solaire — plus sombre que du charbon !',
        'A figuré sur la célèbre Tapisserie de Bayeux lors de son passage en 1066.',
      ],
      highlightsEn: [
        'Debris along its path produces both the Eta Aquariids and Orionids meteor showers.',
        'Its nucleus reflects just 4% of sunlight—darker than fresh coal.',
        'Depicted on the historic Bayeux Tapestry during its 1066 apparition.',
      ],
      visualConfig: {
        type: 'comet',
        primaryHex: '#38bdf8',
        secondaryHex: '#f8fafc',
        glowHex: '#0ea5e9',
        cometTailAngle: -28,
      },
      officialUrl: 'https://science.nasa.gov/solar-system/comets/1p-halley/',
      officialSourceName: 'NASA — 1P/Halley',
    },
    {
      id: 'hale_bopp',
      category: 'comets',
      name: 'Comète Hale-Bopp (C/1995 O1)',
      nameEn: 'Comet Hale-Bopp (C/1995 O1)',
      posterImage: '/assets/aistudio/Hale_Bopp_609c11c6.jpeg',
      subtitle: 'La Grande Comète géante de 1997',
      subtitleEn: 'The Great Giant Comet of 1997',
      classification: 'Comète à très longue période (Oort)',
      classificationEn: 'Long-Period Oort Cloud Comet',
      accentColor: '#60a5fa',
      secondaryColor: '#fde047',
      distanceLabel: 'Périhélie : 0,91 UA — Aphélie : 370 UA',
      distanceLabelEn: 'Perihelion: 0.91 AU — Aphelion: 370 AU',
      sizeSummary: 'Noyau géant : ~60 km',
      sizeSummaryEn: 'Giant Nucleus: ~60 km',
      description:
        "Découverte indépendamment en juillet 1995 par Alan Hale et Thomas Bopp, elle est restée visible à l'œil nu pendant un record absolu de 18 mois ! Son noyau titanesque d'environ 60 km lui a donné une double queue de plasma bleu et de poussière jaune visible même en plein centre-ville.",
      descriptionEn:
        'Discovered in 1995 by Alan Hale and Thomas Bopp, this colossal 60 km comet remained visible to the naked eye for a record 18 straight months with twin blue ion and gold dust tails.',
      metrics: [
        { label: 'Noyau', labelEn: 'Nucleus', value: '~60 km (4× Halley)' },
        { label: 'Visibilité œil nu', labelEn: 'Visibility', value: '18 mois (record historique)' },
        { label: 'Période orbitale', labelEn: 'Period', value: '~2 533 ans', valueEn: '~2,533 years' },
        { label: 'Particularité', labelEn: 'Feature', value: '3e queue de sodium neutre découverte' },
      ],
      highlights: [
        'Les astronomes y ont identifié une troisième queue rectiligne inédite composée d’atomes de sodium neutre.',
        'Ne reviendra pas à proximité du Soleil avant l’an 4385.',
      ],
      highlightsEn: [
        'Surprised astronomers with a previously unseen third tail made of glowing neutral sodium atoms.',
        'Will not return to the inner Solar System until around the year 4385.',
      ],
      visualConfig: {
        type: 'comet',
        primaryHex: '#60a5fa',
        secondaryHex: '#fef08a',
        glowHex: '#3b82f6',
        cometTailAngle: -32,
      },
      officialUrl: 'https://science.nasa.gov/solar-system/comets/',
      officialSourceName: 'NASA — Hale-Bopp',
    },
    {
      id: 'chury',
      category: 'comets',
      name: '67P/Tchourioumov-Guérassimenko',
      nameEn: '67P/Churyumov–Gerasimenko',
      posterImage: '/assets/aistudio/67_Tchouri_6cf3576c.jpeg',
      subtitle: 'La comète en « canard » explorée par Rosetta & Philae',
      subtitleEn: 'Rubber-duck comet explored by Rosetta & Philae',
      classification: 'Comète de la famille de Jupiter',
      classificationEn: 'Jupiter-Family Comet',
      accentColor: '#94a3b8',
      secondaryColor: '#38bdf8',
      distanceLabel: 'Périhélie : 1,24 UA — Aphélie : 5,68 UA',
      distanceLabelEn: 'Perihelion: 1.24 AU — Aphelion: 5.68 AU',
      sizeSummary: 'Noyau bilobé : 4,3 × 4,1 km',
      sizeSummaryEn: 'Bilobed Nucleus: 4.3 × 4.1 km',
      description:
        "En 2014, la mission historique Rosetta de l'ESA s'est mise en orbite autour de 67P et y a posé le module Philae—le tout premier atterrissage contrôlé sur un noyau cométaire ! Sa silhouette bilobée résulte de la fusion douce de deux cométésimaux primitifs.",
      descriptionEn:
        'In 2014, ESA’s Rosetta orbiter escorted 67P and deployed lander Philae onto its surface—humanity’s first soft touchdown on a comet nucleus.',
      metrics: [
        { label: 'Période', labelEn: 'Period', value: '6,44 ans', valueEn: '6.44 years' },
        { label: 'Forme', labelEn: 'Shape', value: 'Bilobée (fusion de 2 noyaux)' },
        { label: 'Mission', labelEn: 'Mission', value: 'Rosetta & Philae (ESA, 2014-2016)' },
        { label: 'Gravité', labelEn: 'Gravity', value: '~0,0001 g (ultra-faible)' },
      ],
      highlights: [
        'Rosetta y a détecté de la glycine (un acide aminé) et du phosphore, briques chimiques essentielles à la vie.',
        'L’eau de 67P présente un rapport deutérium/hydrogène différent des océans terrestres.',
      ],
      highlightsEn: [
        'Rosetta discovered the amino acid glycine and phosphorus directly in the comet’s coma.',
        'Its bilobed rubber-duck shape formed via a gentle low-speed primordial collision.',
      ],
      visualConfig: {
        type: 'comet',
        primaryHex: '#cbd5e1',
        secondaryHex: '#7dd3fc',
        glowHex: '#38bdf8',
        cometTailAngle: -22,
      },
      officialUrl: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta',
      officialSourceName: 'ESA — Mission Rosetta',
    },
    {
      id: 'neowise',
      category: 'comets',
      name: 'Comète C/2020 F3 (NEOWISE)',
      nameEn: 'Comet C/2020 F3 (NEOWISE)',
      posterImage: '/assets/aistudio/Neowise_181a59f3.jpeg',
      subtitle: 'La comète lumineuse de l’été 2020',
      subtitleEn: 'Brilliant northern-sky comet of summer 2020',
      classification: 'Comète rétrograde à longue période',
      classificationEn: 'Retrograde Long-Period Comet',
      accentColor: '#f59e0b',
      secondaryColor: '#93c5fd',
      distanceLabel: 'Périhélie : 0,29 UA',
      distanceLabelEn: 'Perihelion: 0.29 AU',
      sizeSummary: 'Noyau : ~5 km',
      sizeSummaryEn: 'Nucleus: ~5 km',
      description:
        "Repérée en mars 2020 par le télescope spatial infrarouge NEOWISE, cette comète a survécu à un passage frôlant le Soleil à seulement 44 millions de kilomètres et a illuminé les nuits d'été boréales de sa double queue dorée et bleutée.",
      descriptionEn:
        'Spotted in March 2020 by NASA’s NEOWISE infrared space telescope, it survived a scorching 0.29 AU solar flyby to dazzle summer night skies across the northern hemisphere.',
      metrics: [
        { label: 'Découverte', labelEn: 'Discovered', value: '27 mars 2020 (NEOWISE)' },
        { label: 'Périhélie', labelEn: 'Perihelion', value: '0,295 UA (44 M km Soleil)' },
        { label: 'Période', labelEn: 'Period', value: '~6 800 ans' },
        { label: 'Noyau', labelEn: 'Nucleus', value: '~5 km de large' },
      ],
      highlights: [
        'Plus brillante comète visible dans l’hémisphère nord depuis Hale-Bopp en 1997.',
        'Éjectait près de 500 kg de poussières et de vapeur par seconde au périhélie.',
      ],
      highlightsEn: [
        'Brightest comet visible from the northern hemisphere since Hale-Bopp in 1997.',
        'Ejected ~500 kg of dust and gas every second during solar closest approach.',
      ],
      visualConfig: {
        type: 'comet',
        primaryHex: '#fbbf24',
        secondaryHex: '#60a5fa',
        glowHex: '#f59e0b',
        cometTailAngle: -35,
      },
      officialUrl: 'https://science.nasa.gov/solar-system/comets/c-2020-f3-neowise/',
      officialSourceName: 'NASA — NEOWISE',
    },
    {
      id: 'borisov',
      category: 'comets',
      name: '2I/Borisov (Visiteuse Interstellaire)',
      nameEn: '2I/Borisov (Interstellar Visitor)',
      posterImage: '/assets/aistudio/2I_Borissov_5a045447.jpeg',
      subtitle: 'La première comète interstellaire jamais confirmée',
      subtitleEn: 'First confirmed interstellar rogue comet',
      classification: 'Comète hyperbolique interstellaire',
      classificationEn: 'Hyperbolic Interstellar Comet',
      accentColor: '#34d399',
      secondaryColor: '#a7f3d0',
      distanceLabel: 'Trajectoire hyperbolique (vitesse > 110 000 km/h)',
      distanceLabelEn: 'Hyperbolic path (>110,000 km/h)',
      sizeSummary: 'Noyau : ~0,5 à 1 km',
      sizeSummaryEn: 'Nucleus: ~0.5 to 1 km',
      description:
        "Découverte en août 2019 par l'astronome amateur Gennadiy Borisov, 2I/Borisov ne tourne pas autour du Soleil : elle provient d'un autre système stellaire de la Voie lactée et traverse le nôtre à plus de 32 km/s avant de repartir à jamais vers l'espace profond.",
      descriptionEn:
        'Discovered in August 2019, 2I/Borisov is an alien messenger born around another star, racing through our Solar System on an unbound hyperbolic trajectory at over 32 km/s.',
      metrics: [
        { label: 'Excentricité', labelEn: 'Eccentricity', value: '3,36 (hyperbolique !)' },
        { label: 'Vitesse', labelEn: 'Velocity', value: '32,2 km/s à l’infini' },
        { label: 'Composition', labelEn: 'Chemistry', value: 'Riche en CO & cyanogène' },
        { label: 'Origine', labelEn: 'Origin', value: 'Espace interstellaire (Voie Lactée)' },
      ],
      highlights: [
        'Taux de monoxyde de carbone (CO) jusqu’à 10 fois supérieur à celui des comètes du Système solaire.',
        '2e objet interstellaire identifié après 1I/‘Oumuamua en 2017.',
      ],
      highlightsEn: [
        'Contained far more carbon monoxide gas than typical Solar System comets.',
        'Second confirmed interstellar visitor after 1I/‘Oumuamua.',
      ],
      visualConfig: {
        type: 'comet',
        primaryHex: '#34d399',
        secondaryHex: '#cffafe',
        glowHex: '#10b981',
        cometTailAngle: -18,
      },
      officialUrl: 'https://science.nasa.gov/solar-system/comets/2i-borisov/',
      officialSourceName: 'NASA — 2I/Borisov',
    },
  ],

  galaxies: [
    {
      id: 'milky_way',
      category: 'galaxies',
      name: 'La Voie Lactée',
      nameEn: 'The Milky Way',
      posterImage: '/assets/aistudio/Voie_Lact_e_595f5eae.jpg',
      subtitle: 'Notre galaxie natale — berceau de 200 à 400 milliards d’étoiles',
      subtitleEn: 'Our home galaxy — 200 to 400 billion stars',
      classification: 'Galaxie spirale barrée (SBbc)',
      classificationEn: 'Barred Spiral Galaxy (SBbc)',
      accentColor: '#60a5fa',
      secondaryColor: '#fde68a',
      distanceLabel: 'Soleil à 26 670 a.l. du centre',
      distanceLabelEn: 'Sun is 26,670 ly from core',
      sizeSummary: 'Diamètre : ~105 700 années-lumière',
      sizeSummaryEn: 'Diameter: ~105,700 light-years',
      description:
        "Notre Système solaire orbite paisiblement dans le bras d'Orion de la Voie lactée à 828 000 km/h, accomplissant une année galactique tous les 230 millions d'années. En son cœur règne Sagittarius A*, un trou noir supermassif de 4,3 millions de masses solaires.",
      descriptionEn:
        'Our Solar System rides the Orion Spur of the Milky Way at 828,000 km/h, taking 230 million years to orbit the supermassive black hole Sagittarius A* (4.3 million solar masses).',
      metrics: [
        { label: 'Type Hubble', labelEn: 'Hubble Type', value: 'Spirale barrée (SBbc)' },
        { label: 'Diamètre', labelEn: 'Diameter', value: '~105 700 années-lumière' },
        { label: 'Étoiles', labelEn: 'Stars', value: '200 à 400 milliards' },
        { label: 'Trou noir central', labelEn: 'Central Black Hole', value: 'Sagittarius A* (4,3M M☉)' },
      ],
      highlights: [
        'Le télescope Event Horizon a photographié l’ombre de Sagittarius A* pour la première fois en 2022.',
        'Fait partie du Groupe Local aux côtés d’Andromède et du Triangle.',
      ],
      highlightsEn: [
        'The Event Horizon Telescope captured the first image of Sagittarius A* in 2022.',
        'Forms the Milky Way subgroup inside the 80+ galaxy Local Group.',
      ],
      visualConfig: {
        type: 'galaxy',
        primaryHex: '#3b82f6',
        secondaryHex: '#fef08a',
        glowHex: '#818cf8',
        galaxyType: 'barred',
      },
      officialUrl: 'https://science.nasa.gov/universe/galaxies/',
      officialSourceName: 'NASA — Voie Lactée',
    },
    {
      id: 'andromeda',
      category: 'galaxies',
      name: 'Galaxie d’Andromède (M31)',
      nameEn: 'Andromeda Galaxy (M31)',
      posterImage: '/assets/aistudio/Androm_de_75c68ff8.jpg',
      subtitle: 'Notre immense voisine spirale aux mille milliards d’étoiles',
      subtitleEn: 'Our giant spiral neighbor of one trillion stars',
      classification: 'Galaxie spirale géante (SA(s)b)',
      classificationEn: 'Giant Spiral Galaxy (SA(s)b)',
      accentColor: '#a78bfa',
      secondaryColor: '#fde68a',
      distanceLabel: '2,537 millions d’années-lumière',
      distanceLabelEn: '2.537 million light-years',
      sizeSummary: 'Diamètre : ~152 000 à 220 000 a.l.',
      sizeSummaryEn: 'Diameter: ~152,000–220,000 ly',
      description:
        "Objet céleste le plus lointain visible à l'œil nu sous un ciel pur, Andromède s'approche de la Voie lactée à plus de 110 km/s (400 000 km/h). Dans environ 4,5 milliards d'années, les deux géantes fusionneront pour former une galaxie elliptique surnommée « Milkomeda ».",
      descriptionEn:
        'The farthest object visible to the unaided human eye, Andromeda races toward the Milky Way at 110 km/s and will merge with us in ~4.5 billion years.',
      metrics: [
        { label: 'Distance', labelEn: 'Distance', value: '2,54 millions a.l.' },
        { label: 'Étoiles', labelEn: 'Stars', value: '~1 000 milliards (10¹²)' },
        { label: 'Diamètre', labelEn: 'Diameter', value: '~152 000 années-lumière' },
        { label: 'Trou noir central', labelEn: 'Central Black Hole', value: '~140 millions M☉' },
      ],
      highlights: [
        'Compte plus de deux fois plus d’étoiles que la Voie lactée.',
        'Ses étoiles étant très espacées, quasiment aucune collision stellaire directe n’aura lieu lors de la fusion future avec notre galaxie.',
      ],
      highlightsEn: [
        'Holds roughly twice as many stars as the Milky Way.',
        'Despite merging in 4.5 billion years, stars are so far apart virtually none will collide.',
      ],
      visualConfig: {
        type: 'galaxy',
        primaryHex: '#8b5cf6',
        secondaryHex: '#fef3c7',
        glowHex: '#a78bfa',
        galaxyType: 'spiral',
      },
      officialUrl: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/',
      officialSourceName: 'NASA Hubble — Messier 31',
    },
    {
      id: 'whirlpool',
      category: 'galaxies',
      name: 'Galaxie du Tourbillon (M51)',
      nameEn: 'Whirlpool Galaxy (M51)',
      posterImage: '/assets/aistudio/M51_a6eb696b.jpg',
      subtitle: 'Chef-d’œuvre spiral parfait sculpté par sa compagne',
      subtitleEn: 'Textbook grand-design spiral sculpted by its companion',
      classification: 'Galaxie spirale grand dessin (SA(s)bc)',
      classificationEn: 'Grand Design Spiral (SA(s)bc)',
      accentColor: '#38bdf8',
      secondaryColor: '#f472b6',
      distanceLabel: '23 à 31 millions d’années-lumière (Chiens de Chasse)',
      distanceLabelEn: '23–31 million light-years (Canes Venatici)',
      sizeSummary: 'Diamètre : ~76 900 a.l.',
      sizeSummaryEn: 'Diameter: ~76,900 ly',
      description:
        "Icône photographique du télescope Hubble et du télescope James Webb, M51 déploie deux bras spiraux spectaculairement dessinés par l'attraction gravitationnelle de sa petite voisine jaunâtre NGC 5195, déclenchant de vastes flambées de naissances d'étoiles roses.",
      descriptionEn:
        'An astrophotography icon captured by Hubble and JWST, M51’s pristine spiral arms are gravitationally sculpted by companion galaxy NGC 5195, sparking crimson bursts of star formation.',
      metrics: [
        { label: 'Constellation', labelEn: 'Constellation', value: 'Chiens de Chasse (Canes Venatici)' },
        { label: 'Distance', labelEn: 'Distance', value: '~27 millions a.l.' },
        { label: 'Étoiles', labelEn: 'Stars', value: '~100 milliards' },
        { label: 'Compagne', labelEn: 'Companion', value: 'NGC 5195 (interaction marée)' },
      ],
      highlights: [
        'Première galaxie dont la structure spirale fut découverte, dessinée au télescope par Lord Rosse en 1845.',
        'Abrite des candidats d’exoplanètes extragalactiques détectés en rayons X (M51-ULS-1b).',
      ],
      highlightsEn: [
        'First galaxy ever recognized as having spiral structure (sketched by Lord Rosse in 1845).',
        'Hosts M51-ULS-1b, one of the first candidate extragalactic planets detected.',
      ],
      visualConfig: {
        type: 'galaxy',
        primaryHex: '#0ea5e9',
        secondaryHex: '#f472b6',
        glowHex: '#38bdf8',
        galaxyType: 'spiral',
      },
      officialUrl: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-51/',
      officialSourceName: 'NASA Hubble — Messier 51',
    },
    {
      id: 'sombrero',
      category: 'galaxies',
      name: 'Galaxie du Sombrero (M104)',
      nameEn: 'Sombrero Galaxy (M104)',
      posterImage: '/assets/aistudio/M104_930b2a97.jpg',
      subtitle: 'Bulbe doré éclatant tranché par un anneau de poussière',
      subtitleEn: 'Luminous golden bulge bisected by a sweeping dust lane',
      classification: 'Spirale / Lenticulaire vue par la tranche (SA(s)a)',
      classificationEn: 'Edge-on Spiral / Lenticular (SA(s)a)',
      accentColor: '#fbbf24',
      secondaryColor: '#fffbeb',
      distanceLabel: '29,3 millions d’années-lumière (Vierge)',
      distanceLabelEn: '29.3 million light-years (Virgo)',
      sizeSummary: 'Diamètre : ~50 000 a.l.',
      sizeSummaryEn: 'Diameter: ~50,000 ly',
      description:
        "Inclinée à seulement 6 degrés de la vue par la tranche, M104 évoque un chapeau mexicain lumineux : un bulbe central massif composé de milliards de vieilles étoiles est ceinturé d'une bande circulaire sombre et froide riche en poussières moléculaires.",
      descriptionEn:
        'Seen nearly edge-on at a 6° tilt, M104 pairs an immense glowing central stellar bulge with a symmetrical dark lane of dust and up to 2,000 ancient globular clusters.',
      metrics: [
        { label: 'Distance', labelEn: 'Distance', value: '29,3 millions a.l.' },
        { label: 'Amas globulaires', labelEn: 'Globular Clusters', value: '~2 000 (10× plus que Voie Lactée !)' },
        { label: 'Trou noir central', labelEn: 'Central Black Hole', value: '~1 milliard M☉' },
        { label: 'Diamètre', labelEn: 'Diameter', value: '~50 000 a.l.' },
      ],
      highlights: [
        'Possède l’un des trous noirs supermassifs les plus lourds du voisinage cosmique (~1 milliard de soleils).',
        'Récemment réétudiée en infrarouge moyen par l’instrument MIRI du télescope spatial James Webb.',
      ],
      highlightsEn: [
        'Anchored by a billion-solar-mass supermassive black hole.',
        'Imaged in crisp mid-infrared detail by JWST’s MIRI instrument.',
      ],
      visualConfig: {
        type: 'galaxy',
        primaryHex: '#f59e0b',
        secondaryHex: '#fef9c3',
        glowHex: '#fbbf24',
        galaxyType: 'sombrero',
      },
      officialUrl: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-104/',
      officialSourceName: 'NASA Hubble — Messier 104',
    },
    {
      id: 'lmc',
      category: 'galaxies',
      name: 'Grand Nuage de Magellan (LMC)',
      nameEn: 'Large Magellanic Cloud (LMC)',
      posterImage: '/assets/aistudio/Grand_Nuage_de_Magellan_188b5711.jpg',
      subtitle: 'Galaxie naine satellite abritant la nébuleuse de la Tarentule',
      subtitleEn: 'Satellite dwarf galaxy hosting the Tarantula Nebula',
      classification: 'Galaxie spirale barrée naine irrégulière (SB(s)m)',
      classificationEn: 'Magellanic Dwarf Spiral (SB(s)m)',
      accentColor: '#ec4899',
      secondaryColor: '#67e8f9',
      distanceLabel: '163 000 années-lumière',
      distanceLabelEn: '163,000 light-years',
      sizeSummary: 'Diamètre : ~32 200 a.l.',
      sizeSummaryEn: 'Diameter: ~32,200 ly',
      description:
        "Visible à l'œil nu depuis l'hémisphère sud comme un nuage étoilé détaché de la Voie lactée, le Grand Nuage de Magellan renferme la nébuleuse de la Tarentule — la pouponnière d'étoiles la plus active et la plus gigantesque de tout notre Groupe Local.",
      descriptionEn:
        'Shining like a detached cloud of starlight in southern skies, the LMC is home to the Tarantula Nebula—the most violent and massive starburst nursery in the Local Group.',
      metrics: [
        { label: 'Distance', labelEn: 'Distance', value: '163 000 années-lumière' },
        { label: 'Étoiles', labelEn: 'Stars', value: '~20 à 30 milliards' },
        { label: 'Pépinière clé', labelEn: 'Starburst', value: 'Nébuleuse de la Tarentule (30 Doradus)' },
        { label: 'Supernova', labelEn: 'Supernova', value: 'SN 1987A (la plus proche observée au XXe s.)' },
      ],
      highlights: [
        'C’est ici qu’explosa SN 1987A en 1987, permettant la toute première détection de neutrinos issus d’une supernova.',
        'L’étoile R136a1 au cœur de la Tarentule pèse plus de 200 masses solaires.',
      ],
      highlightsEn: [
        'Site of SN 1987A, the closest observed supernova since the invention of the telescope.',
        'Hosts R136a1, one of the most massive stars known (~200 solar masses).',
      ],
      visualConfig: {
        type: 'galaxy',
        primaryHex: '#db2777',
        secondaryHex: '#67e8f9',
        glowHex: '#ec4899',
        galaxyType: 'irregular',
      },
      officialUrl: 'https://science.nasa.gov/universe/galaxies/',
      officialSourceName: 'NASA — Large Magellanic Cloud',
    },
  ],
};
