import { PLANETS_DATA, PlanetData } from '../data/solarSystemData';
import {
  COSMOS_INFOGRAPHICS,
  CosmosInfographicEntry,
  InfographicCategory,
} from '../data/cosmosInfographicsData';
import {
  PLANET_ATMOSPHERIC_PROFILES,
  PlanetAtmosphereProfile,
  CSA_MISSION_MILESTONES,
  CsaMissionMilestone,
} from '../data/planetaryAtmosphereCsaData';

const DB_NAME = 'astroma_csa_offline_db';
const DB_VERSION = 1;
const SHEETS_STORE = 'planetary_sheets';
const META_STORE = 'offline_meta';
const FALLBACK_STORAGE_KEY = 'astroma_csa_offline_fallback_v1';
const OFFLINE_MODE_PREF_KEY = 'astroma_csa_offline_mode_pref_v1';

export interface CachedCsaSheet {
  key: string; // e.g. 'planets:mars' or 'moons:moon'
  id: string;
  category: InfographicCategory;
  titleFr: string;
  titleEn: string;
  planetData?: PlanetData;
  cosmosEntry?: CosmosInfographicEntry;
  atmosphereProfile?: PlanetAtmosphereProfile;
  csaMilestones: CsaMissionMilestone[];
  cachedImageDataUrl?: string;
  cachedAt: number;
  sizeBytes: number;
  sourceAgency: 'ASC / CSA';
}

export interface CsaOfflineCacheState {
  sheets: Record<string, CachedCsaSheet>;
  engine: 'indexeddb' | 'localstorage';
  lastFullSyncAt: number | null;
  offlineModePreferred: boolean;
  totalSizeBytes: number;
}

function openCsaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(SHEETS_STORE)) {
        const store = db.createObjectStore(SHEETS_STORE, { keyPath: 'key' });
        store.createIndex('category', 'category', { unique: false });
        store.createIndex('cachedAt', 'cachedAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(META_STORE)) {
        db.createObjectStore(META_STORE, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open CSA IndexedDB'));
  });
}

function readFallbackSheets(): Record<string, CachedCsaSheet> {
  try {
    const raw = window.localStorage.getItem(FALLBACK_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, CachedCsaSheet>) : {};
  } catch {
    return {};
  }
}

function writeFallbackSheets(sheets: Record<string, CachedCsaSheet>): void {
  try {
    window.localStorage.setItem(FALLBACK_STORAGE_KEY, JSON.stringify(sheets));
  } catch {
    // ignore storage quota errors
  }
}

function readOfflinePrefFallback(): boolean {
  try {
    return window.localStorage.getItem(OFFLINE_MODE_PREF_KEY) === 'true';
  } catch {
    return false;
  }
}

function writeOfflinePrefFallback(val: boolean): void {
  try {
    window.localStorage.setItem(OFFLINE_MODE_PREF_KEY, val ? 'true' : 'false');
  } catch {
    // ignore
  }
}

async function fetchImageAsDataUrl(url: string): Promise<string | undefined> {
  if (!url || typeof window === 'undefined') return undefined;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return undefined;
  try {
    const resp = await fetch(url);
    if (!resp.ok) return undefined;
    const blob = await resp.blob();
    return await new Promise<string | undefined>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : undefined);
      reader.onerror = () => resolve(undefined);
      reader.readAsDataURL(blob);
    });
  } catch {
    return undefined;
  }
}

function buildCsaSheetRecord(
  category: InfographicCategory,
  id: string,
  cachedImageDataUrl?: string
): CachedCsaSheet | null {
  const key = `${category}:${id}`;
  if (category === 'planets') {
    const planet = PLANETS_DATA.find((p) => p.id === id);
    if (!planet) return null;
    const atmo = PLANET_ATMOSPHERIC_PROFILES[id];
    const milestones = CSA_MISSION_MILESTONES.filter((m) =>
      m.relatedBodies.includes(id)
    );
    const baseRecord: CachedCsaSheet = {
      key,
      id,
      category: 'planets',
      titleFr: planet.frenchName,
      titleEn: planet.name,
      planetData: planet,
      atmosphereProfile: atmo,
      csaMilestones: milestones,
      cachedImageDataUrl,
      cachedAt: Date.now(),
      sizeBytes: 0,
      sourceAgency: 'ASC / CSA',
    };
    baseRecord.sizeBytes = new TextEncoder().encode(JSON.stringify(baseRecord)).length;
    return baseRecord;
  }

  const list = COSMOS_INFOGRAPHICS[category];
  const entry = list.find((c) => c.id === id);
  if (!entry) return null;
  const bodyKey = entry.id === 'moon' ? 'moon' : category;
  const milestones = CSA_MISSION_MILESTONES.filter((m) =>
    m.relatedBodies.includes(bodyKey)
  );
  const baseRecord: CachedCsaSheet = {
    key,
    id,
    category,
    titleFr: entry.name,
    titleEn: entry.nameEn,
    cosmosEntry: entry,
    csaMilestones: milestones,
    cachedAt: Date.now(),
    sizeBytes: 0,
    sourceAgency: 'ASC / CSA',
  };
  baseRecord.sizeBytes = new TextEncoder().encode(JSON.stringify(baseRecord)).length;
  return baseRecord;
}

export function getAllCsaCatalogKeys(): Array<{
  category: InfographicCategory;
  id: string;
  key: string;
}> {
  const keys: Array<{ category: InfographicCategory; id: string; key: string }> = [];
  for (const p of PLANETS_DATA) {
    keys.push({ category: 'planets', id: p.id, key: `planets:${p.id}` });
  }
  const cats: Array<Exclude<InfographicCategory, 'planets'>> = [
    'dwarfPlanets',
    'moons',
    'stars',
    'comets',
    'galaxies',
  ];
  for (const cat of cats) {
    for (const item of COSMOS_INFOGRAPHICS[cat]) {
      keys.push({ category: cat, id: item.id, key: `${cat}:${item.id}` });
    }
  }
  return keys;
}

export async function initCsaOfflineCache(): Promise<CsaOfflineCacheState> {
  try {
    const db = await openCsaDb();

    const [sheetList, metaList] = await Promise.all([
      new Promise<CachedCsaSheet[]>((resolve, reject) => {
        const tx = db.transaction(SHEETS_STORE, 'readonly');
        const req = tx.objectStore(SHEETS_STORE).getAll();
        req.onsuccess = () => resolve((req.result as CachedCsaSheet[]) || []);
        req.onerror = () => reject(req.error);
      }),
      new Promise<Array<{ key: string; value: unknown }>>((resolve, reject) => {
        const tx = db.transaction(META_STORE, 'readonly');
        const req = tx.objectStore(META_STORE).getAll();
        req.onsuccess = () => resolve((req.result as Array<{ key: string; value: unknown }>) || []);
        req.onerror = () => reject(req.error);
      }),
    ]);

    db.close();

    const sheets: Record<string, CachedCsaSheet> = {};
    let totalSizeBytes = 0;
    for (const item of sheetList) {
      sheets[item.key] = item;
      totalSizeBytes += item.sizeBytes || 0;
    }

    const metaMap = new Map(metaList.map((m) => [m.key, m.value]));
    const lastFullSyncAt =
      typeof metaMap.get('lastFullSyncAt') === 'number'
        ? (metaMap.get('lastFullSyncAt') as number)
        : null;
    const offlineModePreferred =
      typeof metaMap.get('offlineModePreferred') === 'boolean'
        ? (metaMap.get('offlineModePreferred') as boolean)
        : readOfflinePrefFallback();

    return {
      sheets,
      engine: 'indexeddb',
      lastFullSyncAt,
      offlineModePreferred,
      totalSizeBytes,
    };
  } catch {
    const sheets = readFallbackSheets();
    const totalSizeBytes = Object.values(sheets).reduce(
      (sum, s) => sum + (s.sizeBytes || 0),
      0
    );
    return {
      sheets,
      engine: 'localstorage',
      lastFullSyncAt: null,
      offlineModePreferred: readOfflinePrefFallback(),
      totalSizeBytes,
    };
  }
}

export async function cacheSingleCsaSheet(
  category: InfographicCategory,
  id: string
): Promise<CachedCsaSheet | null> {
  let imageDataUrl: string | undefined;
  if (category === 'planets') {
    const planet = PLANETS_DATA.find((p) => p.id === id);
    if (planet?.image) {
      imageDataUrl = await fetchImageAsDataUrl(planet.image);
    }
  }

  const record = buildCsaSheetRecord(category, id, imageDataUrl);
  if (!record) return null;

  try {
    const db = await openCsaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(SHEETS_STORE, 'readwrite');
      tx.objectStore(SHEETS_STORE).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    const current = readFallbackSheets();
    current[record.key] = record;
    writeFallbackSheets(current);
  }

  return record;
}

export async function removeCachedCsaSheet(key: string): Promise<void> {
  try {
    const db = await openCsaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(SHEETS_STORE, 'readwrite');
      tx.objectStore(SHEETS_STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    const current = readFallbackSheets();
    delete current[key];
    writeFallbackSheets(current);
  }
}

export async function cacheAllCsaSheets(
  onProgress?: (done: number, total: number) => void
): Promise<CsaOfflineCacheState> {
  const catalog = getAllCsaCatalogKeys();
  const records: CachedCsaSheet[] = [];

  for (let i = 0; i < catalog.length; i++) {
    const item = catalog[i];
    let imgUrl: string | undefined;
    if (item.category === 'planets') {
      const planet = PLANETS_DATA.find((p) => p.id === item.id);
      if (planet?.image) {
        imgUrl = await fetchImageAsDataUrl(planet.image);
      }
    }
    const rec = buildCsaSheetRecord(item.category, item.id, imgUrl);
    if (rec) records.push(rec);
    onProgress?.(i + 1, catalog.length);
  }

  const syncTs = Date.now();
  try {
    const db = await openCsaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([SHEETS_STORE, META_STORE], 'readwrite');
      const sheetsStore = tx.objectStore(SHEETS_STORE);
      for (const rec of records) {
        sheetsStore.put(rec);
      }
      tx.objectStore(META_STORE).put({ key: 'lastFullSyncAt', value: syncTs });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    const map: Record<string, CachedCsaSheet> = {};
    for (const rec of records) map[rec.key] = rec;
    writeFallbackSheets(map);
  }

  return await initCsaOfflineCache();
}

export async function clearCsaOfflineCache(): Promise<CsaOfflineCacheState> {
  try {
    const db = await openCsaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([SHEETS_STORE, META_STORE], 'readwrite');
      tx.objectStore(SHEETS_STORE).clear();
      tx.objectStore(META_STORE).delete('lastFullSyncAt');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    writeFallbackSheets({});
  }
  return await initCsaOfflineCache();
}

export async function setCsaOfflineModePreference(enabled: boolean): Promise<void> {
  writeOfflinePrefFallback(enabled);
  try {
    const db = await openCsaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(META_STORE, 'readwrite');
      tx.objectStore(META_STORE).put({ key: 'offlineModePreferred', value: enabled });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // fallback already written
  }
}

export function formatBytesCompact(bytes: number, isEn: boolean): string {
  if (bytes < 1024) return `${bytes} ${isEn ? 'B' : 'o'}`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} ${isEn ? 'KB' : 'Ko'}`;
  return `${(kb / 1024).toFixed(2)} ${isEn ? 'MB' : 'Mo'}`;
}
