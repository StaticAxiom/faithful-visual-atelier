import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Button, EmptyState, inputStyles, PageHeader, Panel, Readout, Tag } from "@/components/infinite/primitives";
import { CATEGORIES, MATERIALS, PROPERTY_LABELS, type MaterialCategory, type PropertyKey } from "@/data/materials";
import { useSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/materials")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Materials catalogue — INFINITE" },
      { name: "description", content: "Browse sample materials and their physical properties in INFINITE." },
      { property: "og:title", content: "Materials catalogue — INFINITE" },
      { property: "og:description", content: "Sample materials and physical properties reference." },
    ],
  }),
  component: Materials,
});

function Materials() {
  const { settings } = useSettings();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<MaterialCategory | "all">("all");
  const [selectedId, setSelectedId] = useState("steel-1020");

  const list = useMemo(
    () =>
      MATERIALS.filter(
        (m) => (cat === "all" || m.category === cat) &&
          (m.name + m.code + m.summary).toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [query, cat],
  );
  const selected = MATERIALS.find((m) => m.id === selectedId) ?? MATERIALS[0]!;
  const fmt = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: settings.precision });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        index="01"
        title="Materials"
        description="Reference catalogue. All entries are sample data with approximate room-temperature values for interface development."
        actions={<Tag tone="signal">Sample data</Tag>}
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <input className={cn(inputStyles, "sm:max-w-xs")} placeholder="Search name or code…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search materials" />
        <div className="flex flex-wrap gap-1.5">
          {(["all", ...CATEGORIES] as const).map((c) => (
            <Button key={c} size="sm" variant={cat === c ? "primary" : "ghost"} onClick={() => setCat(c)} className="capitalize">{c}</Button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <Panel label={`Entries · ${list.length}`}>
          {list.length === 0 ? (
            <EmptyState title="No matching materials" description="Try a different search term or category." action={<Button size="sm" onClick={() => { setQuery(""); setCat("all"); }}>Clear filters</Button>} />
          ) : (
            <ul className="divide-y divide-border">
              {list.map((m) => (
                <li key={m.id}>
                  <button
                    onClick={() => setSelectedId(m.id)}
                    className={cn("flex w-full items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-surface-raised", m.id === selected.id && "bg-surface-raised")}
                    aria-pressed={m.id === selected.id}
                  >
                    <span className={cn("h-8 w-px", m.id === selected.id ? "bg-signal" : "bg-transparent")} />
                    <span className="w-14 font-mono text-xs text-subtle">{m.code}</span>
                    <span className="flex-1 text-sm">{m.name}</span>
                    <Tag>{m.category}</Tag>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel code={selected.code} label="Specimen record" actions={<Tag tone="data">{selected.category}</Tag>} className="lg:sticky lg:top-20 lg:self-start">
          <div className="flex flex-col gap-6 p-5">
            <div>
              <h2 className="text-2xl font-medium">{selected.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{selected.summary}</p>
            </div>
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-2">
              {(Object.keys(PROPERTY_LABELS) as PropertyKey[]).map((k) => {
                const p = selected.properties[k];
                return (
                  <div key={k} className="bg-background p-3">
                    <Readout label={PROPERTY_LABELS[k]} value={p ? fmt(p.value) : <span className="text-subtle">— not recorded</span>} unit={p?.unit} />
                  </div>
                );
              })}
            </div>
            <p className="font-mono text-[11px] text-subtle">
              Values shown in SI regardless of unit preference ({settings.units}); conversion is deferred to a later phase.
            </p>
          </div>
        </Panel>
      </div>
    </div>
  );
}
