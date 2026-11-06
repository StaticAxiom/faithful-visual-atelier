import { useSyncExternalStore } from "react";

export interface StorageWarning { key: string; backupKey: string | null }
const warnings = new Map<string, StorageWarning>();
let snapshot: StorageWarning[] = [];
const empty: StorageWarning[] = [];
const listeners = new Set<() => void>();

function warn(key: string, backupKey: string | null) {
  if (warnings.has(key)) return;
  warnings.set(key, { key, backupKey });
  snapshot = [...warnings.values()];
  listeners.forEach((notify) => notify());
}

export function useStorageWarnings() {
  return useSyncExternalStore(
    (notify) => { listeners.add(notify); return () => { listeners.delete(notify); }; },
    () => snapshot,
    () => empty,
  );
}

/** Preserve every distinct damaged value, and verify preservation before writing. */
export function preserveDamagedData(storage: Storage, key: string, raw: string): boolean {
  let backupKey = `${key}.damaged-backup`;
  try {
    let suffix = 0;
    while (storage.getItem(backupKey) !== null && storage.getItem(backupKey) !== raw) {
      backupKey = `${key}.damaged-backup.${++suffix}`;
    }
    storage.setItem(backupKey, raw);
    if (storage.getItem(backupKey) !== raw) throw new Error("Backup not preserved");
    warn(key, backupKey);
    return true;
  } catch {
    warn(key, null);
    return false;
  }
}