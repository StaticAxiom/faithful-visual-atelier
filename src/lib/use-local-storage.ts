import { useCallback, useEffect, useRef, useState } from "react";
import { preserveDamagedData } from "./storage-recovery";

/**
 * Hydration-safe localStorage state. Renders `fallback` on the server and first
 * client render, then loads the stored value. Writes only after loading so the
 * fallback never overwrites stored data.
 */
export function useLocalStorage<T>(
  key: string,
  fallback: T,
  parse: (raw: unknown) => T = (raw) => raw as T,
  validate: (raw: unknown) => boolean = () => true,
) {
  const [value, setValue] = useState<T>(fallback);
  const [loaded, setLoaded] = useState(false);
  const current = useRef(fallback);
  const writable = useRef(false);

  useEffect(() => {
    let recovered = fallback;
    writable.current = false;
    try {
      const storage = window.localStorage;
      const raw = storage.getItem(key);
      writable.current = true;
      if (raw !== null) {
        let decoded: unknown;
        let valid = false;
        try { decoded = JSON.parse(raw); valid = validate(decoded); } catch { /* damaged JSON */ }
        try { recovered = parse(decoded); } catch { recovered = fallback; valid = false; }
        if (!valid) writable.current = preserveDamagedData(storage, key, raw);
        if (writable.current) storage.setItem(key, JSON.stringify(recovered));
      }
    } catch {
      /* Unavailable storage: continue in memory without overwriting anything. */
    }
    current.current = recovered;
    setValue(recovered);
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = useCallback((next: T | ((prev: T) => T)) => {
    const updated = typeof next === "function" ? (next as (prev: T) => T)(current.current) : next;
    current.current = updated;
    // Write within the input event, not a later effect: immediate reloads retain edits.
    if (writable.current) {
      try { window.localStorage.setItem(key, JSON.stringify(updated)); } catch { /* quota or privacy mode */ }
    }
    setValue(updated);
  }, [key]);
  return [value, update, loaded] as const;
}
