import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button, EmptyState, inputStyles, PageHeader, Panel, Tag } from "@/components/infinite/primitives";
import { createNote, EMPTY_NOTEBOOK, NOTES_KEY, parseNotebook, validateNotebook, parseTags, type Note } from "@/lib/notes";
import { useLocalStorage } from "@/lib/use-local-storage";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/notebook")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Scientific notebook — INFINITE" },
      { name: "description", content: "Record observations, hypotheses and results in your INFINITE notebook." },
      { property: "og:title", content: "Scientific notebook — INFINITE" },
      { property: "og:description", content: "Create, edit and organise research notes." },
    ],
  }),
  component: Notebook,
});

const fmtDate = (t: number) => new Date(t).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

function Notebook() {
  const [notebook, setNotebook, loaded] = useLocalStorage(NOTES_KEY, EMPTY_NOTEBOOK, parseNotebook, validateNotebook);
  const notes = notebook.notes;
  const [activeId, setActiveId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const ordered = useMemo(() => [...notes].sort((a, b) => b.updatedAt - a.updatedAt), [notes]);
  const visible = ordered.filter((n) => (n.title + n.body + n.tags.join(" ")).toLowerCase().includes(query.toLowerCase()));
  const active = notes.find((n) => n.id === activeId) ?? null;

  const add = () => {
    const n = createNote(Date.now(), crypto.randomUUID(), notebook.nextNumber);
    setNotebook((prev) => ({ notes: [...prev.notes, n], nextNumber: prev.nextNumber + 1 }));
    setActiveId(n.id);
    setConfirmDelete(false);
  };
  const patch = (id: string, p: Partial<Note>) =>
    setNotebook((prev) => ({ ...prev, notes: prev.notes.map((n) => (n.id === id ? { ...n, ...p, updatedAt: Date.now() } : n)) }));
  const remove = (id: string) => {
    setNotebook((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }));
    setActiveId(null);
    setConfirmDelete(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        index="03"
        title="Notebook"
        description="Observations and results. Entries are stored in this browser only."
        actions={<Button variant="primary" disabled={!loaded} onClick={add}><Plus /> New entry</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Panel label={`Entries · ${notes.length}`} className={cn(active && "hidden lg:block")}>
          <div className="border-b border-border p-3">
            <input className={inputStyles} placeholder="Search entries…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search notes" />
          </div>
          {!loaded ? (
            <p className="p-4 font-mono text-xs text-subtle">Loading…</p>
          ) : visible.length === 0 ? (
            <EmptyState
              title={notes.length ? "No matches" : "Notebook is empty"}
              description={notes.length ? "No entries match this search." : "Start your first entry to record an observation."}
              action={!notes.length && <Button size="sm" onClick={add}><Plus /> New entry</Button>}
            />
          ) : (
            <ul className="divide-y divide-border">
              {visible.map((n) => (
                <li key={n.id}>
                  <button
                    onClick={() => { setActiveId(n.id); setConfirmDelete(false); }}
                    className={cn("flex w-full flex-col gap-1 px-4 py-3 text-left transition-colors hover:bg-surface-raised", n.id === activeId && "bg-surface-raised")}
                  >
                    <span className="flex items-center justify-between font-mono text-[10px] text-subtle">
                       <span className={n.id === activeId ? "text-signal" : ""}>{n.code}</span>
                      {fmtDate(n.updatedAt)}
                    </span>
                    <span className="truncate text-sm">{n.title || "Untitled entry"}</span>
                    <span className="truncate text-xs text-muted-foreground">{n.body || "No content"}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          code={active?.code}
          label={active ? "Editing" : "Editor"}
          className={cn(!active && "hidden lg:block")}
          actions={active && (
            <div className="flex items-center gap-2">
              <Button size="sm" variant="ghost" className="lg:hidden" onClick={() => setActiveId(null)}>Back</Button>
              {confirmDelete ? (
                <>
                  <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>Cancel</Button>
                  <Button size="sm" variant="danger" onClick={() => remove(active.id)}>Confirm delete</Button>
                </>
              ) : (
                <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(true)} aria-label="Delete entry"><Trash2 /> Delete</Button>
              )}
            </div>
          )}
        >
          {active ? (
            <div className="flex flex-col gap-4 p-5">
              <input
                className="w-full bg-transparent font-display text-2xl font-medium outline-none placeholder:text-subtle"
                value={active.title}
                onChange={(e) => patch(active.id, { title: e.target.value })}
                placeholder="Entry title"
                aria-label="Title"
              />
              <TagEditor tags={active.tags} onChange={(tags) => patch(active.id, { tags })} key={active.id} />
              <textarea
                className={cn(inputStyles, "min-h-[320px] resize-y font-mono text-[13px] leading-relaxed")}
                value={active.body}
                onChange={(e) => patch(active.id, { body: e.target.value })}
                placeholder="Observation, method, result…"
                aria-label="Body"
              />
              <div className="flex flex-wrap gap-4 font-mono text-[11px] text-subtle">
                <span>Created {fmtDate(active.createdAt)}</span>
                <span>Updated {fmtDate(active.updatedAt)}</span>
                <span>{active.body.trim() ? active.body.trim().split(/\s+/).length : 0} words</span>
                <span className="text-ok">● Saved locally</span>
              </div>
            </div>
          ) : (
            <EmptyState title="No entry selected" description="Choose an entry from the list or create a new one." />
          )}
        </Panel>
      </div>
    </div>
  );
}

function TagEditor({ tags, onChange }: { tags: string[]; onChange: (t: string[]) => void }) {
  // The draft retains delimiters while normalized tags are persisted on every edit.
  const [draft, setDraft] = useState(tags.join(", "));
  return (
    <div className="flex flex-col gap-2">
      <input
        className={inputStyles}
        value={draft}
        onChange={(e) => { setDraft(e.target.value); onChange(parseTags(e.target.value)); }}
        placeholder="Tags, comma separated"
        aria-label="Tags"
      />
      {tags.length > 0 && <div className="flex flex-wrap gap-1.5">{tags.map((t) => <Tag key={t} tone="data">{t}</Tag>)}</div>}
    </div>
  );
}
