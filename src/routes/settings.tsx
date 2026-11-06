import { createFileRoute } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Button, inputStyles, PageHeader, Panel } from "@/components/infinite/primitives";
import { useSettings, type Settings } from "@/lib/settings";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Settings — INFINITE" },
      { name: "description", content: "Configure units, display precision and interface preferences for INFINITE." },
      { property: "og:title", content: "Settings — INFINITE" },
      { property: "og:description", content: "Interface and measurement preferences." },
    ],
  }),
  component: SettingsPage,
});

function Row({ label, hint, children }: { label: string; hint: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-b border-border px-5 py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: T[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-sm border border-border-strong p-0.5">
      {options.map((o) => (
        <button
          key={o}
          role="radio"
          aria-checked={value === o}
          onClick={() => onChange(o)}
          className={cn("rounded-[2px] px-3 py-1 font-mono text-xs transition-colors", value === o ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative h-6 w-11 rounded-sm border transition-colors", checked ? "border-primary bg-primary/20" : "border-border-strong bg-background")}
    >
      <span className={cn("absolute top-0.5 size-4 rounded-[2px] transition-all", checked ? "left-[22px] bg-primary" : "left-0.5 bg-subtle")} />
    </button>
  );
}

function SettingsPage() {
  const { settings, update, reset } = useSettings();
  const [confirmReset, setConfirmReset] = useState(false);
  const set = <K extends keyof Settings>(k: K) => (v: Settings[K]) => update({ [k]: v } as Partial<Settings>);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        index="04"
        title="Settings"
        description="Preferences are saved automatically in this browser."
        actions={confirmReset ? (
          <>
            <Button size="sm" variant="ghost" onClick={() => setConfirmReset(false)}>Cancel</Button>
            <Button size="sm" variant="danger" onClick={() => { reset(); setConfirmReset(false); }}>Confirm reset</Button>
          </>
        ) : (
          <Button size="sm" onClick={() => setConfirmReset(true)}>Reset to defaults</Button>
        )}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel label="Measurement" code="S-01">
          <Row label="Unit system" hint="Preferred system for future readouts.">
            <Segmented label="Unit system" value={settings.units} options={["SI", "imperial"]} onChange={set("units")} />
          </Row>
          <Row label="Temperature scale" hint="Default scale for thermal instruments.">
            <Segmented label="Temperature" value={settings.temperature} options={["K", "C", "F"]} onChange={set("temperature")} />
          </Row>
          <Row label="Display precision" hint={`Decimal places shown in readouts: ${settings.precision}`}>
            <input
              type="range" min={0} max={6} value={settings.precision}
              onChange={(e) => set("precision")(Number(e.target.value))}
              className="w-40 accent-[var(--primary)]" aria-label="Display precision"
            />
          </Row>
        </Panel>

        <Panel label="Interface" code="S-02">
          <Row label="Density" hint="Spacing and text size across the interface.">
            <Segmented label="Density" value={settings.density} options={["comfortable", "compact"]} onChange={set("density")} />
          </Row>
          <Row label="Reduce motion" hint="Disable interface animations and transitions.">
            <Switch label="Reduce motion" checked={settings.reduceMotion} onChange={set("reduceMotion")} />
          </Row>
          <Row label="Blueprint grid" hint="Show the background measurement grid.">
            <Switch label="Blueprint grid" checked={settings.showGrid} onChange={set("showGrid")} />
          </Row>
        </Panel>

        <Panel label="Researcher" code="S-03" className="lg:col-span-2">
          <Row label="Display name" hint="Shown on laboratory session headers.">
            <input className={cn(inputStyles, "sm:w-64")} maxLength={60} value={settings.researcherName} onChange={(e) => set("researcherName")(e.target.value)} placeholder="e.g. Dr. Ada Kovacs" aria-label="Display name" />
          </Row>
        </Panel>
      </div>
    </div>
  );
}
