import type { DailyLogEntry, UserProfile } from '../types/domain';
import type { MealSlotKey } from '../nutrition/mealPlanner';

export type AppMode = 'welcome' | 'demo' | 'personal';

const DB_NAME = 'terra_atlas_db';
const DB_VERSION = 1;
const STORE_KV = 'kv_store';

const KEYS = {
  PROFILE: 'terra_profile_v1',
  LOGS: 'terra_logs_v1',
  THEME: 'terra_theme_v1',
  MODE: 'terra_mode_v1',
  TOUR_DONE: 'terra_tour_done_v1',
  MEAL_SWAPS: 'terra_meal_swaps_v1',
} as const;

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_KV)) {
        db.createObjectStore(STORE_KV);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openDb();
  if (!db) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_KV, 'readonly');
    const store = tx.objectStore(STORE_KV);
    const req = store.get(key);
    req.onsuccess = () => resolve((req.result as T) ?? null);
    req.onerror = () => resolve(null);
  });
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    const tx = db.transaction(STORE_KV, 'readwrite');
    const store = tx.objectStore(STORE_KV);
    store.put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

async function idbDelete(key: string): Promise<void> {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    const tx = db.transaction(STORE_KV, 'readwrite');
    const store = tx.objectStore(STORE_KV);
    store.delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function loadUserProfile(): Promise<UserProfile | null> {
  return idbGet<UserProfile>(KEYS.PROFILE);
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  return idbSet(KEYS.PROFILE, profile);
}

export async function loadDailyLogs(): Promise<DailyLogEntry[]> {
  const logs = await idbGet<DailyLogEntry[]>(KEYS.LOGS);
  return Array.isArray(logs) ? logs : [];
}

export async function saveDailyLogs(logs: DailyLogEntry[]): Promise<void> {
  return idbSet(KEYS.LOGS, logs);
}

export async function clearAllStoredProfileAndLogs(): Promise<void> {
  await Promise.all([
    idbDelete(KEYS.PROFILE),
    idbDelete(KEYS.LOGS),
    idbDelete(KEYS.MEAL_SWAPS),
  ]);
}

export function loadAppMode(): AppMode | null {
  try {
    const raw = localStorage.getItem(KEYS.MODE);
    if (raw === 'welcome' || raw === 'demo' || raw === 'personal') return raw;
  } catch {
    // ignore
  }
  return null;
}

export function saveAppMode(mode: AppMode): void {
  try {
    localStorage.setItem(KEYS.MODE, mode);
  } catch {
    // ignore
  }
}

export function loadTourCompleted(): boolean {
  try {
    return localStorage.getItem(KEYS.TOUR_DONE) === 'true';
  } catch {
    return false;
  }
}

export function saveTourCompleted(done: boolean): void {
  try {
    localStorage.setItem(KEYS.TOUR_DONE, done ? 'true' : 'false');
  } catch {
    // ignore
  }
}

export function loadMealSelections(): Partial<Record<MealSlotKey, number>> {
  try {
    const raw = localStorage.getItem(KEYS.MEAL_SWAPS);
    return raw ? (JSON.parse(raw) as Partial<Record<MealSlotKey, number>>) : {};
  } catch {
    return {};
  }
}

export function saveMealSelections(map: Partial<Record<MealSlotKey, number>>): void {
  try {
    localStorage.setItem(KEYS.MEAL_SWAPS, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function loadThemePreference(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(KEYS.THEME, theme);
  } catch {
    // ignore
  }
}

export interface ExportBundle {
  version: 1;
  exportedAtIso: string;
  profile: UserProfile | null;
  logs: DailyLogEntry[];
}

export async function exportAtlasJson(): Promise<string> {
  const [profile, logs] = await Promise.all([loadUserProfile(), loadDailyLogs()]);
  const bundle: ExportBundle = {
    version: 1,
    exportedAtIso: new Date().toISOString(),
    profile,
    logs,
  };
  return JSON.stringify(bundle, null, 2);
}

export async function importAtlasJson(
  jsonText: string,
): Promise<{ profile: UserProfile | null; logs: DailyLogEntry[] }> {
  const parsed = JSON.parse(jsonText) as Partial<ExportBundle>;
  const profile = parsed.profile ?? null;
  const logs = Array.isArray(parsed.logs) ? parsed.logs : [];
  if (profile) await saveUserProfile(profile);
  await saveDailyLogs(logs);
  return { profile, logs };
}
