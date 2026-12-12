import {
  GlossaryCategory,
  GlossaryDifficulty,
  GlossaryTerm,
  INITIAL_GLOSSARY_TERMS,
} from '../data/spaceGlossaryData';

const DB_NAME = 'astroma_spatial_glossary_db';
const DB_VERSION = 1;
const STORE_NAME = 'terms';
const FALLBACK_STORAGE_KEY = 'astroma_glossary_local_fallback_v1';

function openGlossaryDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('category', 'category', { unique: false });
        store.createIndex('difficulty', 'difficulty', { unique: false });
        store.createIndex('term', 'term', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
  });
}

function readFallbackTerms(): GlossaryTerm[] {
  try {
    const raw = localStorage.getItem(FALLBACK_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_GLOSSARY_TERMS.map((t) => ({ ...t }));
}

function writeFallbackTerms(terms: GlossaryTerm[]): void {
  try {
    localStorage.setItem(FALLBACK_STORAGE_KEY, JSON.stringify(terms));
  } catch {
    // ignore storage errors
  }
}

export async function initAndLoadGlossaryTerms(): Promise<{
  terms: GlossaryTerm[];
  engine: 'indexeddb' | 'localstorage';
}> {
  try {
    const db = await openGlossaryDb();
    const existing = await new Promise<GlossaryTerm[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as GlossaryTerm[]) || []);
      req.onerror = () => reject(req.error);
    });

    const existingMap = new Map(existing.map((item) => [item.id, item]));
    const missingSeed = INITIAL_GLOSSARY_TERMS.filter((seed) => !existingMap.has(seed.id));

    if (missingSeed.length > 0) {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        for (const seed of missingSeed) {
          store.put({ ...seed, mastered: false, bookmarked: false, isCustom: false });
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }

    const all = await new Promise<GlossaryTerm[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as GlossaryTerm[]) || []);
      req.onerror = () => reject(req.error);
    });

    db.close();
    all.sort((a, b) => a.term.localeCompare(b.term, 'fr'));
    return { terms: all, engine: 'indexeddb' };
  } catch {
    const fallback = readFallbackTerms();
    writeFallbackTerms(fallback);
    fallback.sort((a, b) => a.term.localeCompare(b.term, 'fr'));
    return { terms: fallback, engine: 'localstorage' };
  }
}

export async function saveGlossaryTerm(term: GlossaryTerm): Promise<void> {
  const payload: GlossaryTerm = { ...term, updatedAt: Date.now() };
  try {
    const db = await openGlossaryDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(payload);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    const current = readFallbackTerms();
    const idx = current.findIndex((t) => t.id === payload.id);
    if (idx >= 0) current[idx] = payload;
    else current.push(payload);
    writeFallbackTerms(current);
  }
}

export async function createCustomGlossaryTerm(input: {
  term: string;
  pronunciation?: string;
  category: GlossaryCategory;
  difficulty: GlossaryDifficulty;
  shortDefinition: string;
  beginnerExplanation: string;
  everydayAnalogy: string;
  inAstroMaExample?: string;
}): Promise<GlossaryTerm> {
  const newTerm: GlossaryTerm = {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    term: input.term.trim(),
    pronunciation: input.pronunciation?.trim() || undefined,
    category: input.category,
    difficulty: input.difficulty,
    shortDefinition: input.shortDefinition.trim(),
    beginnerExplanation: input.beginnerExplanation.trim(),
    everydayAnalogy: input.everydayAnalogy.trim() || 'Note personnelle enregistrée localement.',
    inAstroMaExample:
      input.inAstroMaExample?.trim() || 'Ajouté dans votre glossaire personnel Astro-Ma.',
    relatedIds: [],
    mastered: false,
    bookmarked: true,
    isCustom: true,
    updatedAt: Date.now(),
  };

  await saveGlossaryTerm(newTerm);
  return newTerm;
}

export async function deleteCustomGlossaryTerm(id: string): Promise<void> {
  try {
    const db = await openGlossaryDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    const filtered = readFallbackTerms().filter((t) => t.id !== id);
    writeFallbackTerms(filtered);
  }
}
