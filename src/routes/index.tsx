import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { buttonStyles, Panel, Readout, Tag } from "@/components/infinite/primitives";
import { LatticeVisual } from "@/components/infinite/LatticeVisual";
import { MATERIALS } from "@/data/materials";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "INFINITE — Open-world scientific sandbox" },
      { name: "description", content: "Explore, measure and build in INFINITE, an open-world scientific sandbox. Phase 1 interface prototype." },
      { property: "og:title", content: "INFINITE — Open-world scientific sandbox" },
      { property: "og:description", content: "Explore, measure and build in an open-world scientific sandbox." },
    ],
  }),
  component: Home,
});

const SECTIONS = [
  { to: "/materials", code: "01", title: "Materials", text: "Reference catalogue of substances and their physical properties." },
  { to: "/lab", code: "02", title: "Laboratory", text: "Workspace layout for future experiments and instruments." },
  { to: "/notebook", code: "03", title: "Notebook", text: "Record observations, hypotheses and results. Saved on this device." },
  { to: "/about", code: "05", title: "About", text: "Vision, design philosophy and technical direction." },
] as const;

function Home() {
  return (
    <div className="flex flex-col gap-10">
      <section className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col justify-center gap-6 animate-rise">
          <p className="label-mono"><span className="text-signal">00</span> / Open-world scientific sandbox</p>
          <h1 className="text-5xl font-semibold leading-[1.02] md:text-7xl">
            A world built<br />to be <span className="text-signal">measured.</span>
          </h1>
          <p className="max-w-lg text-base text-muted-foreground">
            INFINITE is a sandbox where every object is made of something, and every something
            has properties you can investigate. This is the Phase 1 interface — the instruments
            are being calibrated.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/lab" className={buttonStyles({ variant: "primary" })}>Enter laboratory <ArrowRight /></Link>
            <Link to="/materials" className={buttonStyles({ variant: "outline" })}>Browse materials</Link>
          </div>
        </div>
        <Panel label="Structure viewer" code="VW-01" actions={<Tag tone="data">Schematic</Tag>} className="animate-rise">
          <div className="aspect-[4/3.4] p-4"><LatticeVisual /></div>
        </Panel>
      </section>

      <section className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border md:grid-cols-4">
        {([
          ["Build", "0.1.0-proto"],
          ["Phase", "1 · Interface"],
          ["Sample materials", String(MATERIALS.length)],
          ["Simulation", "Not implemented"],
        ] as const).map(([l, v]) => (
          <div key={l} className="bg-surface p-4"><Readout label={l} value={v} /></div>
        ))}
      </section>

      <section>
        <p className="label-mono mb-4">Sections</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SECTIONS.map((s) => (
            <Link key={s.to} to={s.to} className="group flex flex-col gap-3 rounded-md border border-border bg-surface p-5 transition-colors hover:border-signal/60 hover:bg-surface-raised">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-signal">{s.code}</span>
                <ArrowRight className="size-4 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-signal" />
              </div>
              <h2 className="text-lg font-medium">{s.title}</h2>
              <p className="text-sm text-muted-foreground">{s.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["Observe", "Every object carries real material identity — not just a texture."],
          ["Measure", "Instruments report values with units, precision and uncertainty."],
          ["Build", "Combine materials into structures and test them in the world."],
        ].map(([t, d], i) => (
          <Panel key={t} code={`P-0${i + 1}`} label="Principle">
            <div className="p-5">
              <h3 className="text-xl font-medium">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          </Panel>
        ))}
      </section>
    </div>
  );
}
