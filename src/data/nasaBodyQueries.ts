/**
 * Curated NASA Image & Video Library search queries for every celestial body
 * displayed in the Information section so each sheet shows a real NASA photograph
 * and embeds it inside its exported PDF sheet.
 */
export const NASA_BODY_SEARCH_QUERIES: Record<
  string,
  { query: string; fallbackLabelFr: string; fallbackLabelEn: string }
> = {
  // 8 Planets
  mercury: {
    query: 'Mercury MESSENGER full disk color',
    fallbackLabelFr: 'Mercure photographiée par MESSENGER (NASA)',
    fallbackLabelEn: 'Mercury captured by MESSENGER (NASA)',
  },
  venus: {
    query: 'Venus Mariner Akatsuki planet global',
    fallbackLabelFr: 'Vénus — vue globale NASA',
    fallbackLabelEn: 'Venus global view (NASA)',
  },
  earth: {
    query: 'Earth Blue Marble Apollo 17',
    fallbackLabelFr: 'La Terre — Blue Marble (NASA)',
    fallbackLabelEn: 'Earth — Blue Marble (NASA)',
  },
  mars: {
    query: 'Mars Viking orbiter globe Valles Marineris',
    fallbackLabelFr: 'Mars — vue globale NASA/JPL',
    fallbackLabelEn: 'Mars global view (NASA/JPL)',
  },
  jupiter: {
    query: 'Jupiter Hubble Great Red Spot global',
    fallbackLabelFr: 'Jupiter et la Grande Tache Rouge (NASA)',
    fallbackLabelEn: 'Jupiter and the Great Red Spot (NASA)',
  },
  saturn: {
    query: 'Saturn Cassini rings natural color',
    fallbackLabelFr: 'Saturne et ses anneaux par Cassini (NASA)',
    fallbackLabelEn: 'Saturn and its rings by Cassini (NASA)',
  },
  uranus: {
    query: 'Uranus Voyager 2 planet',
    fallbackLabelFr: 'Uranus par Voyager 2 (NASA)',
    fallbackLabelEn: 'Uranus by Voyager 2 (NASA)',
  },
  neptune: {
    query: 'Neptune Voyager 2 full disk',
    fallbackLabelFr: 'Neptune par Voyager 2 (NASA)',
    fallbackLabelEn: 'Neptune by Voyager 2 (NASA)',
  },

  // 6 Dwarf Planets
  pluto: {
    query: 'Pluto New Horizons Tombaugh Regio',
    fallbackLabelFr: 'Pluton par New Horizons (NASA)',
    fallbackLabelEn: 'Pluto by New Horizons (NASA)',
  },
  ceres: {
    query: 'Ceres Dawn Occator crater',
    fallbackLabelFr: 'Cérès par la sonde Dawn (NASA)',
    fallbackLabelEn: 'Ceres by Dawn spacecraft (NASA)',
  },
  eris: {
    query: 'Eris dwarf planet Kuiper Hubble',
    fallbackLabelFr: 'Éris — illustration & données NASA',
    fallbackLabelEn: 'Eris — NASA observation',
  },
  haumea: {
    query: 'Haumea dwarf planet Kuiper belt',
    fallbackLabelFr: 'Hauméa — ceinture de Kuiper (NASA)',
    fallbackLabelEn: 'Haumea — Kuiper belt (NASA)',
  },
  makemake: {
    query: 'Makemake Hubble dwarf planet',
    fallbackLabelFr: 'Makémaké — observation Hubble (NASA)',
    fallbackLabelEn: 'Makemake — Hubble observation (NASA)',
  },
  sedna: {
    query: 'Sedna distant dwarf planet NASA',
    fallbackLabelFr: 'Sedna — confins du Système solaire (NASA)',
    fallbackLabelEn: 'Sedna — outer Solar System (NASA)',
  },

  // 7 Moons
  moon: {
    query: 'Moon Lunar Reconnaissance Orbiter full moon',
    fallbackLabelFr: 'La Lune par LRO (NASA)',
    fallbackLabelEn: 'The Moon by LRO (NASA)',
  },
  titan: {
    query: 'Titan Cassini Saturn moon orange haze',
    fallbackLabelFr: 'Titan par Cassini (NASA)',
    fallbackLabelEn: 'Titan by Cassini (NASA)',
  },
  europa: {
    query: 'Europa Galileo Jupiter moon ice',
    fallbackLabelFr: 'Europe par Galileo (NASA)',
    fallbackLabelEn: 'Europa by Galileo (NASA)',
  },
  io: {
    query: 'Io Galileo Jupiter volcanic moon',
    fallbackLabelFr: 'Io par Galileo (NASA)',
    fallbackLabelEn: 'Io by Galileo (NASA)',
  },
  enceladus: {
    query: 'Enceladus Cassini plumes Saturn moon',
    fallbackLabelFr: 'Encelade et ses geysers par Cassini (NASA)',
    fallbackLabelEn: 'Enceladus plumes by Cassini (NASA)',
  },
  ganymede: {
    query: 'Ganymede Juno Jupiter moon',
    fallbackLabelFr: 'Ganymède par Juno (NASA)',
    fallbackLabelEn: 'Ganymede by Juno (NASA)',
  },
  triton: {
    query: 'Triton Voyager 2 Neptune moon',
    fallbackLabelFr: 'Triton par Voyager 2 (NASA)',
    fallbackLabelEn: 'Triton by Voyager 2 (NASA)',
  },

  // 5 Stars
  sun: {
    query: 'Sun Solar Dynamics Observatory SDO flare',
    fallbackLabelFr: 'Le Soleil par SDO (NASA)',
    fallbackLabelEn: 'The Sun by SDO (NASA)',
  },
  proxima: {
    query: 'Proxima Centauri Hubble star',
    fallbackLabelFr: 'Proxima du Centaure — Hubble (NASA)',
    fallbackLabelEn: 'Proxima Centauri — Hubble (NASA)',
  },
  sirius: {
    query: 'Sirius A B Hubble star',
    fallbackLabelFr: 'Sirius A et B par Hubble (NASA)',
    fallbackLabelEn: 'Sirius A and B by Hubble (NASA)',
  },
  betelgeuse: {
    query: 'Betelgeuse Hubble supergiant star',
    fallbackLabelFr: 'Bételgeuse observée par Hubble (NASA)',
    fallbackLabelEn: 'Betelgeuse observed by Hubble (NASA)',
  },
  rigel: {
    query: 'Rigel Orion blue supergiant nebula NASA',
    fallbackLabelFr: 'Rigel dans Orion (NASA)',
    fallbackLabelEn: 'Rigel in Orion (NASA)',
  },

  // 5 Comets
  halley: {
    query: 'Halley Comet 1986 NASA',
    fallbackLabelFr: 'Comète 1P/Halley (archives NASA)',
    fallbackLabelEn: 'Comet 1P/Halley (NASA archives)',
  },
  hale_bopp: {
    query: 'Comet Hale-Bopp 1997 NASA',
    fallbackLabelFr: 'Comète Hale-Bopp (NASA)',
    fallbackLabelEn: 'Comet Hale-Bopp (NASA)',
  },
  chury: {
    query: '67P Churyumov Gerasimenko comet Rosetta',
    fallbackLabelFr: 'Comète 67P/Tchouri (ESA/NASA)',
    fallbackLabelEn: 'Comet 67P (ESA/NASA)',
  },
  neowise: {
    query: 'Comet NEOWISE C/2020 F3 NASA',
    fallbackLabelFr: 'Comète C/2020 F3 NEOWISE (NASA)',
    fallbackLabelEn: 'Comet C/2020 F3 NEOWISE (NASA)',
  },
  borisov: {
    query: '2I Borisov interstellar comet Hubble NASA',
    fallbackLabelFr: '2I/Borisov par Hubble (NASA)',
    fallbackLabelEn: '2I/Borisov by Hubble (NASA)',
  },

  // 5 Galaxies
  milky_way: {
    query: 'Milky Way galactic center Spitzer Hubble',
    fallbackLabelFr: 'La Voie Lactée — observatoires NASA',
    fallbackLabelEn: 'The Milky Way — NASA observatories',
  },
  andromeda: {
    query: 'Andromeda galaxy M31 Hubble',
    fallbackLabelFr: 'Galaxie d’Andromède M31 (NASA)',
    fallbackLabelEn: 'Andromeda Galaxy M31 (NASA)',
  },
  whirlpool: {
    query: 'Whirlpool galaxy M51 Hubble',
    fallbackLabelFr: 'Galaxie du Tourbillon M51 (NASA)',
    fallbackLabelEn: 'Whirlpool Galaxy M51 (NASA)',
  },
  sombrero: {
    query: 'Sombrero galaxy M104 Hubble',
    fallbackLabelFr: 'Galaxie du Sombrero M104 (NASA)',
    fallbackLabelEn: 'Sombrero Galaxy M104 (NASA)',
  },
  lmc: {
    query: 'Large Magellanic Cloud Tarantula Nebula Hubble',
    fallbackLabelFr: 'Grand Nuage de Magellan (NASA)',
    fallbackLabelEn: 'Large Magellanic Cloud (NASA)',
  },
};

export interface ResolvedNasaBodyImage {
  bodyId: string;
  imageUrl: string;
  nasaId: string;
  title: string;
  center: string;
  dateCreated: string;
  description: string;
}

const memoryCache = new Map<string, ResolvedNasaBodyImage>();
const STORAGE_KEY = 'astroma_nasa_body_images_v1';

function readStorageCache(): Record<string, ResolvedNasaBodyImage> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeStorageCache(entry: ResolvedNasaBodyImage): void {
  try {
    const current = readStorageCache();
    current[entry.bodyId] = entry;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // ignore storage quota errors
  }
}

export function getCachedNasaBodyImage(bodyId: string): ResolvedNasaBodyImage | null {
  const mem = memoryCache.get(bodyId);
  if (mem) return mem;
  const stored = readStorageCache()[bodyId];
  if (stored && stored.imageUrl) {
    memoryCache.set(bodyId, stored);
    return stored;
  }
  return null;
}

export async function fetchNasaBodyImage(
  bodyId: string,
  fallbackNameEn: string
): Promise<ResolvedNasaBodyImage | null> {
  const cached = getCachedNasaBodyImage(bodyId);
  if (cached) return cached;

  const queryCfg = NASA_BODY_SEARCH_QUERIES[bodyId];
  const query = queryCfg?.query || `${fallbackNameEn} space NASA`;

  try {
    const resp = await fetch(`/api/nasa/media?q=${encodeURIComponent(query)}`);
    if (!resp.ok) return null;
    const json = (await resp.json()) as {
      items?: Array<{
        nasaId: string;
        title: string;
        description: string;
        dateCreated: string;
        center: string;
        imageUrl: string;
      }>;
    };
    const items = Array.isArray(json.items) ? json.items : [];
    const pick =
      items.find(
        (it) =>
          it.imageUrl &&
          !it.title.toLowerCase().includes('poster') &&
          !it.title.toLowerCase().includes('infographic') &&
          !it.title.toLowerCase().includes('diagram') &&
          !it.title.toLowerCase().includes('logo')
      ) || items[0];

    if (!pick || !pick.imageUrl) return null;

    const resolved: ResolvedNasaBodyImage = {
      bodyId,
      imageUrl: pick.imageUrl,
      nasaId: pick.nasaId,
      title: pick.title,
      center: pick.center || 'NASA',
      dateCreated: pick.dateCreated || '',
      description: pick.description || '',
    };
    memoryCache.set(bodyId, resolved);
    writeStorageCache(resolved);
    return resolved;
  } catch {
    return null;
  }
}
