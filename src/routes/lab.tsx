import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { buttonStyles, EmptyState, PageHeader, Panel, Readout, Tag } from "@/components/infinite/primitives";
import { MATERIALS } from "@/data/materials";
import { useSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/lab")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Laboratory — INFINITE" },
      { name: "description", content: "The INFINITE experimental laboratory workspace. Experiments arrive in a later phase." },
      { property: "og:title", content: "Laboratory — INFINITE" },
      { property: "og:description", content: "Workspace layout for future experiments." },
    ],
  }),
  component: Lab,
});

const INSTRUMENTS = [
  { code: "IN-01", name: "Tensile test rig", phase: "Planned" },
  { code: "IN-02", name: "Thermal chamber", phase: "Planned" },
  { code: "IN-03", name: "Drop / impact bay", phase: "Planned" },
  { code: "IN-04", name: "Calorimeter", phase: "Planned" },
];

function Lab() {
  const { settings } = useSettings();
  const [specimen, setSpecimen] = useState<string | null>(null);
  const mat = MATERIALS.find((m) => m.id === specimen);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        index="02"
        title="Laboratory"
        description="Workspace layout for future experiments. No physics simulation runs in this prototype."
        actions={<Tag tone="signal">Engine offline</Tag>}
      />

      <div className="grid gap-4 lg:grid-cols-[240px_1fr_260px]">
        <Panel label="Specimens">
          <ul className="divide-y divide-border">
            {MATERIALS.map((m) => (
              <li key={m.id}>
                <button onClick={() => setSpecimen(m.id === specimen ? null : m.id)} aria-pressed={m.id === specimen}
                  className={cn("flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-surface-raised", m.id === specimen && "bg-surface-raised text-signal")}>
                  <span className="font-mono text-[10px] text-subtle">{m.code}</span>{m.name}
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel label="Test bench" code="TB-01" actions={<span className="font-mono text-[10px] text-subtle">{settings.researcherName ? `Session · ${settings.researcherName}` : "Session · anonymous"}</span>}>
          <div className="relative grid min-h-[380px] place-items-center bg-blueprint">
            {mat ? (
              <div className="flex flex-col items-center gap-4 animate-rise">
                <div className="grid size-32 place-items-center rounded-sm border border-signal/60 bg-surface-raised font-mono text-xs text-signal">{mat.code}</div>
                <p className="font-display text-lg">{mat.name}</p>
                <p className="max-w-sm text-center text-xs text-muted-foreground">Specimen placed on bench. Instruments to act on it are not yet available.</p>
              </div>
            ) : (
              <EmptyState title="Bench is empty" description="Select a specimen to place it on the bench." />
            )}
            <span className="absolute bottom-2 left-3 font-mono text-[10px] text-subtle">BENCH 1200 × 800 mm</span>
          </div>
          <div className="grid grid-cols-2 gap-px border-t border-border bg-border sm:grid-cols-4">
            <div className="bg-surface p-3"><Readout label="Temperature" value="—" unit={settings.temperature} /></div>
            <div className="bg-surface p-3"><Readout label="Load" value="—" unit={settings.units === "SI" ? "N" : "lbf"} /></div>
            <div className="bg-surface p-3"><Readout label="Strain" value="—" unit="%" /></div>
            <div className="bg-surface p-3"><Readout label="Elapsed" value="—" unit="s" /></div>
          </div>
        </Panel>

        <div className="flex flex-col gap-4">
          <Panel label="Instruments">
            <ul className="divide-y divide-border">
              {INSTRUMENTS.map((i) => (
                <li key={i.code} className="flex items-center justify-between px-4 py-2.5 text-sm text-muted-foreground">
                  <span><span className="mr-2 font-mono text-[10px] text-subtle">{i.code}</span>{i.name}</span>
                  <Tag>{i.phase}</Tag>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel label="Log">
            <div className="flex flex-col gap-3 p-4">
              <p className="font-mono text-[11px] text-muted-foreground">Record findings in the notebook while instruments are offline.</p>
              <Link to="/notebook" className={buttonStyles({ variant: "outline", size: "sm" })}>Open notebook</Link>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
