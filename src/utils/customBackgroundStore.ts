/**
 * Personal Background Store (IndexedDB, isolated per AstroCompte user ID or guest).
 *
 * Binary image/video blobs live in IndexedDB so large MP4/WebM/PNG files persist
 * across sessions without hitting localStorage's 5 MB quota.
 * Each user account gets its own key (`user:<id>`), and visitors use `guest`.
 */

export const DEFAULT_BACKGROUND_VIDEO_URL = '/assets/default-bg.mp4';
export const BACKGROUND_UPDATED_EVENT = 'astroma:background-updated';

export const MAX_CUSTOM_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB
export const MAX_CUSTOM_VIDEO_BYTES = 60 * 1024 * 1024; // 60 MB

export type BackgroundKind = 'default' | 'image' | 'video';

export interface StoredBackgroundRecord {
  ownerKey: string;
  kind: BackgroundKind;
  blob: Blob | null;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  overlayOpacity: number; // 0.0 -> 0.90 (higher = darker overlay for stronger text legibility)
  updatedAt: number;
}

export interface ResolvedBackgroundState {
  ownerKey: string;
  kind: BackgroundKind;
  src: string;
  isObjectUrl: boolean;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  overlayOpacity: number;
  updatedAt: number;
}

const DB_NAME = 'astroma_personal_backgrounds_v1';
const DB_VERSION = 1;
const STORE_NAME = 'backgrounds';
const DEFAULT_OVERLAY_OPACITY = 0.45;

export function getBackgroundOwnerKey(userId: string | null | undefined): string {
  return userId && userId.trim() ? `user:${userId.trim()}` : 'guest';
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'ownerKey' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open background DB'));
  });
}

function emitBackgroundUpdated(
  ownerKey: string,
  overlayOnly?: number
): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(BACKGROUND_UPDATED_EVENT, {
      detail: { ownerKey, overlayOnly },
    })
  );
}

async function readRecord(ownerKey: string): Promise<StoredBackgroundRecord | null> {
  try {
    const db = await openDb();
    return await new Promise<StoredBackgroundRecord | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(ownerKey);
      req.onsuccess = () => resolve((req.result as StoredBackgroundRecord) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function writeRecord(
  record: StoredBackgroundRecord,
  overlayOnly?: number
): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(record);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
  emitBackgroundUpdated(record.ownerKey, overlayOnly);
}

export async function loadResolvedBackground(
  userId: string | null | undefined
): Promise<ResolvedBackgroundState> {
  const ownerKey = getBackgroundOwnerKey(userId);
  const record = await readRecord(ownerKey);

  if (!record || record.kind === 'default' || !record.blob) {
    return {
      ownerKey,
      kind: 'default',
      src: DEFAULT_BACKGROUND_VIDEO_URL,
      isObjectUrl: false,
      fileName: 'Fond vidéo par défaut',
      mimeType: 'video/mp4',
      sizeBytes: 0,
      overlayOpacity:
        typeof record?.overlayOpacity === 'number'
          ? Math.max(0, Math.min(0.9, record.overlayOpacity))
          : DEFAULT_OVERLAY_OPACITY,
      updatedAt: record?.updatedAt ?? 0,
    };
  }

  const objectUrl = URL.createObjectURL(record.blob);
  return {
    ownerKey,
    kind: record.kind,
    src: objectUrl,
    isObjectUrl: true,
    fileName: record.fileName,
    mimeType: record.mimeType || record.blob.type,
    sizeBytes: record.sizeBytes || record.blob.size,
    overlayOpacity:
      typeof record.overlayOpacity === 'number'
        ? Math.max(0, Math.min(0.9, record.overlayOpacity))
        : DEFAULT_OVERLAY_OPACITY,
    updatedAt: record.updatedAt,
  };
}

export async function saveCustomBackgroundFile(
  userId: string | null | undefined,
  file: File
): Promise<StoredBackgroundRecord> {
  const isImage = file.type.startsWith('image/');
  const isVideo = file.type.startsWith('video/');

  if (!isImage && !isVideo) {
    throw new Error('Format non pris en charge. Importez une image ou une vidéo.');
  }

  if (isImage && file.size > MAX_CUSTOM_IMAGE_BYTES) {
    throw new Error('Image trop volumineuse (maximum 15 Mo).');
  }
  if (isVideo && file.size > MAX_CUSTOM_VIDEO_BYTES) {
    throw new Error('Vidéo trop volumineuse (maximum 60 Mo).');
  }

  const ownerKey = getBackgroundOwnerKey(userId);
  const existing = await readRecord(ownerKey);

  const record: StoredBackgroundRecord = {
    ownerKey,
    kind: isVideo ? 'video' : 'image',
    blob: file,
    fileName: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
    overlayOpacity:
      typeof existing?.overlayOpacity === 'number'
        ? existing.overlayOpacity
        : DEFAULT_OVERLAY_OPACITY,
    updatedAt: Date.now(),
  };

  await writeRecord(record);
  return record;
}

export async function saveBackgroundOverlayOpacity(
  userId: string | null | undefined,
  overlayOpacity: number
): Promise<void> {
  const clamped = Math.max(0, Math.min(0.9, overlayOpacity));
  const ownerKey = getBackgroundOwnerKey(userId);
  const existing = await readRecord(ownerKey);

  const record: StoredBackgroundRecord = existing
    ? {
        ...existing,
        overlayOpacity: clamped,
        updatedAt: Date.now(),
      }
    : {
        ownerKey,
        kind: 'default',
        blob: null,
        fileName: 'Fond vidéo par défaut',
        mimeType: 'video/mp4',
        sizeBytes: 0,
        overlayOpacity: clamped,
        updatedAt: Date.now(),
      };

  await writeRecord(record, clamped);
}

export async function resetCustomBackground(
  userId: string | null | undefined
): Promise<void> {
  const ownerKey = getBackgroundOwnerKey(userId);
  const existing = await readRecord(ownerKey);

  const record: StoredBackgroundRecord = {
    ownerKey,
    kind: 'default',
    blob: null,
    fileName: 'Fond vidéo par défaut',
    mimeType: 'video/mp4',
    sizeBytes: 0,
    overlayOpacity:
      typeof existing?.overlayOpacity === 'number'
        ? existing.overlayOpacity
        : DEFAULT_OVERLAY_OPACITY,
    updatedAt: Date.now(),
  };

  await writeRecord(record);
}

export async function deleteBackgroundForOwner(
  userId: string | null | undefined
): Promise<void> {
  try {
    const ownerKey = getBackgroundOwnerKey(userId);
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(ownerKey);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    emitBackgroundUpdated(ownerKey);
  } catch {
    // non-blocking cleanup
  }
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 Ko';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}
