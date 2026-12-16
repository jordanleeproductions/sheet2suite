import { WeddingData } from '@/lib/sheets/types';

export interface WorkspaceSnapshot {
  data: WeddingData;
  weddingName?: string;
  weddingDate?: string;
  locationDetails?: string;
  budgetThreshold?: number;
  currency?: string;
  cachedAt: number;
}

const SNAPSHOT_PREFIX = 's2v_snapshot_v1_';
const MAX_CACHED_WORKSPACES = 4;
const SNAPSHOT_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function getSnapshotKey(spreadsheetId: string): string {
  return `${SNAPSHOT_PREFIX}${spreadsheetId}`;
}

function isValidSnapshot(parsed: unknown): parsed is WorkspaceSnapshot {
  if (!parsed || typeof parsed !== 'object') return false;
  const snap = parsed as Partial<WorkspaceSnapshot>;
  if (!snap.data || typeof snap.data !== 'object') return false;
  if (typeof snap.cachedAt !== 'number') return false;
  if (Date.now() - snap.cachedAt > SNAPSHOT_TTL_MS) return false;
  return true;
}

function readFromStorage(storage: Storage, key: string): WorkspaceSnapshot | null {
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!isValidSnapshot(parsed)) {
      storage.removeItem(key);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function pruneOldSnapshots(storage: Storage, keepKey: string): void {
  try {
    const entries: { key: string; cachedAt: number }[] = [];
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k && k.startsWith(SNAPSHOT_PREFIX) && k !== keepKey) {
        try {
          const raw = storage.getItem(k);
          const parsed = raw ? JSON.parse(raw) : null;
          entries.push({ key: k, cachedAt: typeof parsed?.cachedAt === 'number' ? parsed.cachedAt : 0 });
        } catch {
          entries.push({ key: k, cachedAt: 0 });
        }
      }
    }
    if (entries.length >= MAX_CACHED_WORKSPACES) {
      entries.sort((a, b) => a.cachedAt - b.cachedAt);
      const excess = entries.length - (MAX_CACHED_WORKSPACES - 1);
      for (let i = 0; i < excess; i++) {
        storage.removeItem(entries[i].key);
      }
    }
  } catch {
    // Ignore storage iteration errors
  }
}

function writeToStorage(storage: Storage, key: string, serialized: string): void {
  try {
    pruneOldSnapshots(storage, key);
    storage.setItem(key, serialized);
  } catch {
    // Quota exceeded or private browsing: evict older snapshots and try once more
    try {
      for (let i = storage.length - 1; i >= 0; i--) {
        const k = storage.key(i);
        if (k && k.startsWith(SNAPSHOT_PREFIX) && k !== key) {
          storage.removeItem(k);
        }
      }
      storage.setItem(key, serialized);
    } catch {
      // Silently skip caching if storage is unavailable
    }
  }
}

/**
 * Synchronously loads a cached Sheet2Vow workspace snapshot for instant
 * stale-while-revalidate hydration (< 50ms perceived load).
 */
export function loadWorkspaceSnapshot(spreadsheetId: string): WorkspaceSnapshot | null {
  if (typeof window === 'undefined' || !spreadsheetId) return null;
  const key = getSnapshotKey(spreadsheetId);
  return readFromStorage(window.sessionStorage, key) || readFromStorage(window.localStorage, key);
}

/**
 * Persists a workspace snapshot to sessionStorage and localStorage so
 * returning to a workspace or switching between workspaces renders instantly
 * while fresh Google Sheets data revalidates in the background.
 */
export function saveWorkspaceSnapshot(
  spreadsheetId: string,
  snapshot: Omit<WorkspaceSnapshot, 'cachedAt'>
): void {
  if (typeof window === 'undefined' || !spreadsheetId || !snapshot?.data) return;
  const key = getSnapshotKey(spreadsheetId);
  const payload: WorkspaceSnapshot = {
    ...snapshot,
    cachedAt: Date.now(),
  };
  let serialized: string;
  try {
    serialized = JSON.stringify(payload);
  } catch {
    return;
  }
  // Avoid bloating browser storage if a single workspace exceeds ~1.5 MB
  if (serialized.length > 1_500_000) return;

  writeToStorage(window.sessionStorage, key, serialized);
  writeToStorage(window.localStorage, key, serialized);
}

/**
 * Removes all cached Sheet2Vow workspace snapshots (called on workspace disconnect).
 */
export function clearAllWorkspaceSnapshots(): void {
  if (typeof window === 'undefined') return;
  const storages = [window.sessionStorage, window.localStorage];
  for (const storage of storages) {
    try {
      for (let i = storage.length - 1; i >= 0; i--) {
        const k = storage.key(i);
        if (k && k.startsWith(SNAPSHOT_PREFIX)) {
          storage.removeItem(k);
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }
}
