import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Panel, Tag } from "@/components/infinite/primitives";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "About — INFINITE" },
      { name: "description", content: "The vision, philosophy and technical direction behind INFINITE, an open-world scientific sandbox." },
      { property: "og:title", content: "About — INFINITE" },
      { property: "og:description", content: "Vision, philosophy and technical direction of INFINITE." },
    ],
  }),
  component: About,
});

const ROADMAP = [
  { phase: "Phase 1", title: "Interface foundation", status: "Current", tone: "signal" as const },
  { phase: "Phase 2", title: "Material data model & unit conversion", status: "Planned", tone: "neutral" as const },
  { phase: "Phase 3", title: "Engine prototype (Python · Panda3D · Bullet)", status: "Planned", tone: "neutral" as const },
  { phase: "Phase 4", title: "Instruments & experiments", status: "Planned", tone: "neutral" as const },
];

function About() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader index="05" title="About INFINITE" description="An open-world sandbox where curiosity is the main mechanic." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel label="Vision" code="A-01">
          <p className="p-5 text-sm leading-relaxed text-muted-foreground">
            A world where every object is made of a material with properties, and players learn
            by investigating them — measuring, testing and building rather than following scripts.
          </p>
        </Panel>
        <Panel label="Philosophy" code="A-02">
          <p className="p-5 text-sm leading-relaxed text-muted-foreground">
            Honest over impressive. The interface should behave like engineering software: precise,
            legible, and clear about what is measured, what is approximate and what does not yet exist.
          </p>
        </Panel>
        <Panel label="Technical direction" code="A-03">
          <p className="p-5 text-sm leading-relaxed text-muted-foreground">
            The game itself is planned in Python with Panda3D for rendering and Bullet for rigid-body
            physics. This web prototype explores interface and data structure only — it contains no
            physics engine.
          </p>
        </Panel>
      </div>

      <Panel label="Roadmap">
        <ol className="divide-y divide-border">
          {ROADMAP.map((r) => (
            <li key={r.phase} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <span className="w-16 font-mono text-xs text-subtle">{r.phase}</span>
                <span className="text-sm">{r.title}</span>
              </div>
              <Tag tone={r.tone}>{r.status}</Tag>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}
