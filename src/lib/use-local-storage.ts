import { useCallback, useEffect, useState } from "react";

/**
 * Hydration-safe localStorage state. Renders `fallback` on the server and first
 * client render, then loads the stored value. Writes only after loading so the
 * fallback never overwrites stored data.
 */
export function useLocalStorage<T>(
  key: string,
  fallback: T,
  parse: (raw: unknown) => T = (raw) => raw as T,
) {
  const [value, setValue] = useState<T>(fallback);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) setValue(parse(JSON.parse(raw)));
    } catch {
      /* corrupt or unavailable storage: keep fallback */
    }
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* quota or privacy mode */
    }
  }, [key, value, loaded]);

  const update = useCallback((next: T | ((prev: T) => T)) => setValue(next), []);
  return [value, update, loaded] as const;
}
