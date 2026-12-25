import { Preferences } from "@capacitor/preferences";
import { SAVE_DEBOUNCE_MS, STORAGE_KEY } from "./config.ts";
import { initial, valid, type Data } from "./core.ts";

let db: IDBDatabase | undefined;
let prefsAvailable = false;
let localAvailable = false;

export let storage = "Đang mở kho dữ liệu";

let pendingData: Data | undefined;
let debounceTimer: ReturnType<typeof setTimeout> | undefined;

async function readPreference(): Promise<Data | undefined> {
  try {
    const res = await Preferences.get({ key: STORAGE_KEY });
    if (!res?.value) return undefined;
    const parsed = JSON.parse(res.value);
    prefsAvailable = true;
    return valid(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

async function writePreference(json: string): Promise<boolean> {
  try {
    await Preferences.set({ key: STORAGE_KEY, value: json });
    prefsAvailable = true;
    return true;
  } catch {
    return false;
  }
}

function readLocal(): Data | undefined {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    localAvailable = true;
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    return valid(parsed) ? parsed : undefined;
  } catch {
    localAvailable = false;
    return undefined;
  }
}

function writeLocal(json: string): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, json);
    localAvailable = true;
    return true;
  } catch {
    localAvailable = false;
    return false;
  }
}

async function openAndReadIdb(): Promise<Data | undefined> {
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(STORAGE_KEY, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains("state")) {
          request.result.createObjectStore("state");
        }
      };
      request.onerror = request.onblocked = () => resolve(undefined);
      request.onsuccess = () => {
        db = request.result;
        try {
          const get = db
            .transaction("state", "readonly")
            .objectStore("state")
            .get(STORAGE_KEY);
          get.onsuccess = () => {
            resolve(valid(get.result) ? get.result : undefined);
          };
          get.onerror = () => resolve(undefined);
        } catch {
          resolve(undefined);
        }
      };
    } catch {
      resolve(undefined);
    }
  });
}

function writeIdb(v: Data): Promise<boolean> {
  return new Promise((resolve) => {
    if (!db) return resolve(false);
    try {
      const t = db.transaction("state", "readwrite");
      t.oncomplete = () => resolve(true);
      t.onabort = t.onerror = () => resolve(false);
      t.objectStore("state").put(v, STORAGE_KEY);
    } catch {
      resolve(false);
    }
  });
}

function updateStorageLabel() {
  const layers: string[] = [];
  if (prefsAvailable) layers.push("Capacitor Preferences");
  if (db) layers.push("IndexedDB");
  if (!layers.length && localAvailable) layers.push("Bộ nhớ cục bộ");
  storage = layers.length
    ? layers.join(" + ")
    : "Chỉ lưu tạm trong phiên này";
}

export async function load(): Promise<Data> {
  const [fromLocal, fromIdb, fromPrefs] = await Promise.all([
    Promise.resolve(readLocal()),
    openAndReadIdb(),
    readPreference(),
  ]);

  let best = initial();
  for (const candidate of [fromLocal, fromIdb, fromPrefs]) {
    if (candidate && candidate.updated > best.updated) {
      best = candidate;
    }
  }

  const json = JSON.stringify(best);
  writeLocal(json);
  await Promise.all([writeIdb(best), writePreference(json)]);
  updateStorageLabel();
  return best;
}

async function commitNow(v: Data) {
  const json = JSON.stringify(v);
  const okLocal = writeLocal(json);
  const [okIdb, okPrefs] = await Promise.all([
    writeIdb(v),
    writePreference(json),
  ]);
  updateStorageLabel();
  if (!okLocal && !okIdb && !okPrefs && typeof window !== "undefined") {
    window.dispatchEvent(new Event("nostorage"));
  }
}

export function flushSave() {
  if (debounceTimer !== undefined) {
    clearTimeout(debounceTimer);
    debounceTimer = undefined;
  }
  if (!pendingData) return;
  const snapshot = pendingData;
  pendingData = undefined;
  // Write synchronously to localStorage first, then flush async stores
  writeLocal(JSON.stringify(snapshot));
  void commitNow(snapshot);
}

export function save(v: Data, immediate = false) {
  v.updated = Date.now();
  pendingData = v;
  // Immediate lightweight mirror to localStorage when urgent or clean debounce
  if (immediate) {
    flushSave();
    return;
  }
  if (debounceTimer !== undefined) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    debounceTimer = undefined;
    if (!pendingData) return;
    const snapshot = pendingData;
    pendingData = undefined;
    void commitNow(snapshot);
  }, SAVE_DEBOUNCE_MS);
}
