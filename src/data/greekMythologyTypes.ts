export type MythologyGroup = 'luminary' | 'terrestrial' | 'giant' | 'dwarf-cosmos';

export type MythologyFolderId =
  | 'planets'
  | 'dwarfs-asteroids'
  | 'moons'
  | 'constellations'
  | 'zodiac'
  | 'phenomena';

export interface MythologyFolderMeta {
  id: MythologyFolderId;
  order: string;
  zipSlugFr: string;
  zipSlugEn: string;
  titleFr: string;
  titleEn: string;
  subtitleFr: string;
  subtitleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  accentHex: string;
  badgeFr: string;
  badgeEn: string;
  entourageLabelFr: string;
  entourageLabelEn: string;
}

export interface GreekMythologyEntry {
  id: string;
  folder: MythologyFolderId;
  group: MythologyGroup;
  orderLabel: string;
  celestialNameFr: string;
  celestialNameEn: string;
  greekNameFr: string;
  greekNameEn: string;
  romanNameFr: string;
  romanNameEn: string;
  titleRoleFr: string;
  titleRoleEn: string;
  symbol: string;
  accentHex: string;
  whyThisNameFr: string;
  whyThisNameEn: string;
  mythStoryFr: string;
  mythStoryEn: string;
  astronomyFactFr: string;
  astronomyFactEn: string;
  associatedMoonsFr: string[];
  associatedMoonsEn: string[];
  funFactFr: string;
  funFactEn: string;
  greekOriginWord: string;
}

export const MYTHOLOGY_FOLDERS: MythologyFolderMeta[] = [
  {
    id: 'planets',
    order: '01',
    zipSlugFr: '01-soleil-lune-planetes',
    zipSlugEn: '01-sun-moon-planets',
    titleFr: 'Soleil, Lune & Planètes',
    titleEn: 'Sun, Moon & Planets',
    subtitleFr: 'Les astres errants (« planētēs »)',
    subtitleEn: 'The wandering stars ("planētēs")',
    descriptionFr:
      'Hélios, Séléné, Hermès (Mercure), Aphrodite, Gaïa, Arès, Zeus, Cronos, Ouranos et Poséidon : comment les 10 grands astres du Système solaire portent l’empreinte des dieux grecs.',
    descriptionEn:
      'Helios, Selene, Hermes (Mercury), Aphrodite, Gaia, Ares, Zeus, Cronus, Ouranos, and Poseidon: how the 10 major bodies of the Solar System carry Greek divine heritage.',
    accentHex: '#f59e0b',
    badgeFr: 'Dieux de l’Olympe',
    badgeEn: 'Olympian Gods',
    entourageLabelFr: 'Lunes & Entourage Mythologique',
    entourageLabelEn: 'Associated Moons & Entourage',
  },
  {
    id: 'dwarfs-asteroids',
    order: '02',
    zipSlugFr: '02-planetes-naines-asteroides',
    zipSlugEn: '02-dwarf-planets-asteroids',
    titleFr: 'Planètes Naines & Astéroïdes',
    titleEn: 'Dwarf Planets & Asteroids',
    subtitleFr: 'Enfers, moissons, sagesse & discorde',
    subtitleEn: 'Underworld, harvests, wisdom & discord',
    descriptionFr:
      'Hadès (Pluton), Charon le passeur du Styx, Déméter (Cérès), Éris, Pallas Athéna, Hestia (Vesta) et le centaure Chiron : la mythologie des mondes mineurs.',
    descriptionEn:
      'Hades (Pluto), Charon the ferryman, Demeter (Ceres), Eris, Pallas Athena, Hestia (Vesta), and the centaur Chiron: the myths of minor worlds.',
    accentHex: '#c084fc',
    badgeFr: 'Ceintures & Confins',
    badgeEn: 'Belts & Frontiers',
    entourageLabelFr: 'Compagnons & Famille Orbitale',
    entourageLabelEn: 'Companions & Orbital Family',
  },
  {
    id: 'moons',
    order: '03',
    zipSlugFr: '03-lunes-divines',
    zipSlugEn: '03-divine-moons',
    titleFr: 'Grandes Lunes & Héros',
    titleEn: 'Major Moons & Heroes',
    subtitleFr: 'Io, Europe, Ganymède, Titan, Triton…',
    subtitleEn: 'Io, Europa, Ganymede, Titan, Triton…',
    descriptionFr:
      'Chaque grande lune du Système solaire prolonge la cour de sa planète : les métamorphoses de Zeus, les fils d’Arès, les Géants de Saturne et le fils de Poséidon.',
    descriptionEn:
      'Every major moon extends its planet’s court: Zeus’s transformations, Ares’s twin sons, Saturn’s Titans and Giants, and Poseidon’s herald.',
    accentHex: '#38bdf8',
    badgeFr: 'Satellites Naturels',
    badgeEn: 'Natural Satellites',
    entourageLabelFr: 'Liens Mythologiques & Découverte',
    entourageLabelEn: 'Mythic Links & Discovery',
  },
  {
    id: 'constellations',
    order: '04',
    zipSlugFr: '04-constellations',
    zipSlugEn: '04-constellations',
    titleFr: 'Grandes Constellations',
    titleEn: 'Major Constellations',
    subtitleFr: 'Héros, monstres, reines & légendes',
    subtitleEn: 'Heroes, monsters, queens & legends',
    descriptionFr:
      'Orion, les Ourses, Cassiopée, Andromède, Persée, Céphée, Pégase, Héraclès, la Lyre d’Orphée, le Cygne et le Dragon : les grandes sagas inscrites dans la voûte céleste.',
    descriptionEn:
      'Orion, the Bears, Cassiopeia, Andromeda, Perseus, Cepheus, Pegasus, Heracles, Orpheus’s Lyre, Cygnus, and Draco: epic Greek sagas written across the sky.',
    accentHex: '#818cf8',
    badgeFr: 'Ciel Boréal & Hiver',
    badgeEn: 'Sky Legends',
    entourageLabelFr: 'Étoiles Clés & Objets Célestes',
    entourageLabelEn: 'Key Stars & Deep-Sky Objects',
  },
  {
    id: 'zodiac',
    order: '05',
    zipSlugFr: '05-zodiaque',
    zipSlugEn: '05-zodiac',
    titleFr: 'Les 12 Constellations du Zodiaque',
    titleEn: 'The 12 Zodiac Constellations',
    subtitleFr: 'Le cercle des créatures (« zōdiakós »)',
    subtitleEn: 'The circle of figures ("zōdiakós")',
    descriptionFr:
      'Du Bélier de la Toison d’or aux Poissons d’Aphrodite et d’Éros, découvrez le mythe grec exact caché derrière chacune des 12 constellations traversées par le Soleil.',
    descriptionEn:
      'From the Golden Fleece ram to Aphrodite and Eros as fish, explore the authentic Greek myth behind each of the 12 ecliptic constellations.',
    accentHex: '#fb7185',
    badgeFr: 'Écliptique (12)',
    badgeEn: 'Ecliptic (12)',
    entourageLabelFr: 'Étoiles Principales & Mois Solaire',
    entourageLabelEn: 'Major Stars & Solar Season',
  },
  {
    id: 'phenomena',
    order: '06',
    zipSlugFr: '06-phenomenes-vocabulaire',
    zipSlugEn: '06-phenomena-vocabulary',
    titleFr: 'Galaxie, Phénomènes & Mots Grecs',
    titleEn: 'Galaxy, Phenomena & Greek Words',
    subtitleFr: 'Pléiades, éclipses, comètes & étymologie',
    subtitleEn: 'Pleiades, eclipses, comets & etymology',
    descriptionFr:
      'La Voie lactée, les Pléiades, les Hyades, les éclipses, les comètes et pluies d’étoiles filantes, Éos/Nyx/Héméra et tout le vocabulaire grec de l’astronomie moderne.',
    descriptionEn:
      'The Milky Way, Pleiades, Hyades, eclipses, comets and meteor showers, Eos/Nyx/Hemera, and the ancient Greek roots powering modern astronomy.',
    accentHex: '#34d399',
    badgeFr: 'Phénomènes & Langue',
    badgeEn: 'Sky & Etymology',
    entourageLabelFr: 'Termes Grecs & Exemples',
    entourageLabelEn: 'Greek Terms & Examples',
  },
];
