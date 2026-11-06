export interface Note {
  id: string;
  code: string;
  title: string;
  body: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export const NOTES_KEY = "infinite.notes.v1";

export interface NotebookData { notes: Note[]; nextNumber: number }
export const EMPTY_NOTEBOOK: NotebookData = { notes: [], nextNumber: 1 };

function isRecord(raw: unknown): raw is Record<string, unknown> {
  return !!raw && typeof raw === "object" && !Array.isArray(raw);
}
function isNote(raw: unknown): raw is Record<string, unknown> & Omit<Note, "code" | "tags"> {
  return isRecord(raw) && typeof raw["id"] === "string" && raw["id"].length > 0 &&
    typeof raw["title"] === "string" && typeof raw["body"] === "string" &&
    typeof raw["createdAt"] === "number" && Number.isFinite(raw["createdAt"]) &&
    typeof raw["updatedAt"] === "number" && Number.isFinite(raw["updatedAt"]);
}
function codeNumber(code: unknown): number {
  if (typeof code !== "string" || !/^NB-\d{4,}$/.test(code)) return 0;
  const number = Number(code.slice(3));
  return Number.isSafeInteger(number) && number > 0 ? number : 0;
}

export function validateNotebook(raw: unknown): boolean {
  const legacy = Array.isArray(raw);
  const rows = legacy ? raw : isRecord(raw) ? raw["notes"] : null;
  if (!Array.isArray(rows)) return false;
  const ids = new Set<string>();
  const codes = new Set<number>();
  for (const row of rows) {
    if (!isNote(row) || ids.has(row.id) || !Array.isArray(row["tags"]) || row["tags"].some((t: unknown) => typeof t !== "string")) return false;
    ids.add(row.id);
    const number = codeNumber(row["code"]);
    if ((!legacy || row["code"] !== undefined) && (!number || codes.has(number))) return false;
    if (number) codes.add(number);
  }
  return legacy || (isRecord(raw) && Number.isSafeInteger(raw["nextNumber"]) &&
    typeof raw["nextNumber"] === "number" && raw["nextNumber"] > Math.max(0, ...codes));
}

/** Legacy arrays migrate to an envelope; the high-water mark survives deletions. */
export function parseNotebook(raw: unknown): NotebookData {
  const rows = Array.isArray(raw) ? raw : isRecord(raw) && Array.isArray(raw["notes"]) ? raw["notes"] : [];
  const valid = rows.filter(isNote);
  const used = new Set<number>();
  const ids = new Set<string>();
  let nextNumber = Math.max(1, ...valid.map((n) => codeNumber(n["code"]) + 1));
  if (isRecord(raw) && typeof raw["nextNumber"] === "number" && Number.isSafeInteger(raw["nextNumber"])) nextNumber = Math.max(nextNumber, raw["nextNumber"]);
  const assigned = new Map<Record<string, unknown>, string>();
  // Fresh legacy arrays start at 1, in original creation order, not display order.
  for (const n of [...valid].sort((a, b) => a.createdAt - b.createdAt)) {
    const number = codeNumber(n["code"]);
    if (number && !used.has(number)) { used.add(number); assigned.set(n, entryCode(number)); }
  }
  for (const n of [...valid].sort((a, b) => a.createdAt - b.createdAt)) {
    if (!assigned.has(n)) { assigned.set(n, entryCode(nextNumber)); used.add(nextNumber++); }
  }
  const notes = valid.map((n): Note => {
    const id = ids.has(n.id) ? crypto.randomUUID() : n.id;
    ids.add(id);
    return { id, code: assigned.get(n) ?? entryCode(nextNumber++), title: n.title, body: n.body,
      createdAt: n.createdAt, updatedAt: n.updatedAt,
      tags: Array.isArray(n["tags"]) ? n["tags"].filter((t): t is string => typeof t === "string") : [] };
  });
  return { notes, nextNumber };
}

export function parseNotes(raw: unknown): Note[] {
  return parseNotebook(raw).notes;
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

export function createNote(now: number, id: string, number: number): Note {
  return { id, code: entryCode(number), title: "Untitled entry", body: "", tags: [], createdAt: now, updatedAt: now };
}

/** Format an allocated permanent sequence number, never an array position. */
export function entryCode(number: number) {
  return `NB-${String(number).padStart(4, "0")}`;
}
