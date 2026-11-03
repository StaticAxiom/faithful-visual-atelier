export interface Note {
  id: string;
  title: string;
  body: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export const NOTES_KEY = "infinite.notes.v1";

export function parseNotes(raw: unknown): Note[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (n): n is Note =>
        !!n && typeof n === "object" && typeof n.id === "string" && typeof n.title === "string" &&
        typeof n.body === "string" && typeof n.createdAt === "number" && typeof n.updatedAt === "number",
    )
    .map((n) => ({ ...n, tags: Array.isArray(n.tags) ? n.tags.filter((t) => typeof t === "string") : [] }));
}

export function parseTags(input: string): string[] {
  return Array.from(
    new Set(
      input
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    ),
  ).slice(0, 12);
}

export function createNote(now: number, id: string): Note {
  return { id, title: "Untitled entry", body: "", tags: [], createdAt: now, updatedAt: now };
}

/** Entry identifier like NB-0042 based on creation order. */
export function entryCode(index: number) {
  return `NB-${String(index + 1).padStart(4, "0")}`;
}
