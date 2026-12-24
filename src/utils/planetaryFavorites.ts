import { PLANETS_DATA } from '../data/solarSystemData';
import {
  CATEGORY_DEFINITIONS,
  COSMOS_INFOGRAPHICS,
  InfographicCategory,
} from '../data/cosmosInfographicsData';

export const FAVORITES_STORAGE_KEY = 'astroma_planetary_favorites_v1';
export const FAVORITES_UPDATED_EVENT = 'astroma:favorites-updated';

export interface FavoriteTarget {
  category: InfographicCategory;
  id: string;
}

export interface FavoriteQuickEntry {
  key: string;
  category: InfographicCategory;
  id: string;
  labelFr: string;
  labelEn: string;
  categoryLabelFr: string;
  categoryLabelEn: string;
  color: string;
}

export function readFavoriteKeys(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

export function writeFavoriteKeys(keys: string[]): void {
  const unique = Array.from(new Set(keys.filter((k) => typeof k === 'string' && k.trim().length > 0)));
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(unique));
  } catch {
    // Ignore quota / privacy mode storage errors
  }
  try {
    window.dispatchEvent(
      new CustomEvent<{ keys: string[] }>(FAVORITES_UPDATED_EVENT, {
        detail: { keys: unique },
      })
    );
  } catch {
    // Ignore event dispatch failures
  }
}

export function toggleFavoriteKeyInStorage(key: string): string[] {
  const current = readFavoriteKeys();
  const next = current.includes(key)
    ? current.filter((item) => item !== key)
    : [...current, key];
  writeFavoriteKeys(next);
  return next;
}

export function resolveFavoriteEntries(keys: string[]): FavoriteQuickEntry[] {
  return keys
    .map((key): FavoriteQuickEntry | null => {
      const [rawCat, id] = key.includes(':') ? key.split(':') : ['planets', key];
      const cat = rawCat as InfographicCategory;
      const catDef = CATEGORY_DEFINITIONS[cat];
      if (!catDef) return null;

      if (cat === 'planets') {
        const p = PLANETS_DATA.find((item) => item.id === id);
        if (!p) return null;
        return {
          key,
          category: 'planets',
          id: p.id,
          labelFr: p.frenchName,
          labelEn: p.name,
          categoryLabelFr: catDef.titleFr,
          categoryLabelEn: catDef.titleEn,
          color: p.colors.primary,
        };
      }

      const list = COSMOS_INFOGRAPHICS[cat];
      const entry = list?.find((item) => item.id === id);
      if (!entry) return null;
      return {
        key,
        category: cat,
        id: entry.id,
        labelFr: entry.name,
        labelEn: entry.nameEn,
        categoryLabelFr: catDef.titleFr,
        categoryLabelEn: catDef.titleEn,
        color: entry.accentColor,
      };
    })
    .filter((item): item is FavoriteQuickEntry => item !== null);
}
