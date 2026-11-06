import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useLocalStorage } from "./use-local-storage";

export type UnitSystem = "SI" | "imperial";
export type Density = "comfortable" | "compact";

export interface Settings {
  units: UnitSystem;
  temperature: "K" | "C" | "F";
  precision: number; // decimal places, 0–6
  density: Density;
  reduceMotion: boolean;
  showGrid: boolean;
  researcherName: string;
}

export const DEFAULT_SETTINGS: Settings = {
  units: "SI",
  temperature: "K",
  precision: 3,
  density: "comfortable",
  reduceMotion: false,
  showGrid: true,
  researcherName: "",
};

export const SETTINGS_KEY = "infinite.settings.v1";

export function validateSettings(raw: unknown): boolean {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false;
  const r = raw as Record<string, unknown>;
  return Object.entries(r).every(([key, value]) => {
    switch (key) {
      case "units": return value === "SI" || value === "imperial";
      case "temperature": return value === "K" || value === "C" || value === "F";
      case "density": return value === "comfortable" || value === "compact";
      case "precision": return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 6 && Number.isInteger(value);
      case "reduceMotion": case "showGrid": return typeof value === "boolean";
      case "researcherName": return typeof value === "string" && value.length <= 60;
      default: return true;
    }
  });
}

/** Merge unknown stored data onto defaults, discarding invalid fields. */
export function parseSettings(raw: unknown): Settings {
  const s = { ...DEFAULT_SETTINGS };
  if (!raw || typeof raw !== "object") return s;
  const r = raw as Partial<Record<keyof Settings, unknown>>;
  if (r.units === "SI" || r.units === "imperial") s.units = r.units;
  if (r.temperature === "K" || r.temperature === "C" || r.temperature === "F") s.temperature = r.temperature;
  if (typeof r.precision === "number" && Number.isFinite(r.precision))
    s.precision = Math.min(6, Math.max(0, Math.round(r.precision)));
  if (r.density === "comfortable" || r.density === "compact") s.density = r.density;
  if (typeof r.reduceMotion === "boolean") s.reduceMotion = r.reduceMotion;
  if (typeof r.showGrid === "boolean") s.showGrid = r.showGrid;
  if (typeof r.researcherName === "string") s.researcherName = r.researcherName.slice(0, 60);
  return s;
}

interface Ctx {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
  loaded: boolean;
}

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings, loaded] = useLocalStorage(SETTINGS_KEY, DEFAULT_SETTINGS, parseSettings, validateSettings);

  useEffect(() => {
    const el = document.documentElement;
    el.dataset["density"] = settings.density;
    el.dataset["reduceMotion"] = String(settings.reduceMotion);
  }, [settings.density, settings.reduceMotion]);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        loaded,
        update: (patch) => setSettings((prev) => ({ ...prev, ...patch })),
        reset: () => setSettings(DEFAULT_SETTINGS),
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}
