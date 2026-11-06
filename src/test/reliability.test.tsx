import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createNote, EMPTY_NOTEBOOK, NOTES_KEY, parseNotebook, parseTags, validateNotebook } from "@/lib/notes";
import { DEFAULT_SETTINGS, parseSettings, validateSettings } from "@/lib/settings";
import { useLocalStorage } from "@/lib/use-local-storage";

const legacy = [1, 2, 3].map((number) => ({ id: String(number), title: String(number), body: "preserved", tags: ["steel"], createdAt: number, updatedAt: number }));
beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("permanent notebook identifiers", () => {
  it("creates NB-0001, NB-0002 and NB-0003", () => {
    expect([1, 2, 3].map((n) => createNote(n, String(n), n).code)).toEqual(["NB-0001", "NB-0002", "NB-0003"]);
  });
  it("does not renumber after deletion, reordering or reload", () => {
    const migrated = parseNotebook(legacy);
    const surviving = { ...migrated, notes: migrated.notes.slice(1).reverse() };
    const reloaded = parseNotebook(JSON.parse(JSON.stringify(surviving)));
    expect(reloaded.notes.map((n) => n.code)).toEqual(["NB-0003", "NB-0002"]);
    expect(createNote(4, "4", reloaded.nextNumber).code).toBe("NB-0004");
  });
  it("migrates legacy notes exactly once while preserving content and tags", () => {
    const migrated = parseNotebook(legacy);
    expect(migrated.notes.map((n) => n.code)).toEqual(["NB-0001", "NB-0002", "NB-0003"]);
    expect(migrated.notes[0]).toMatchObject(legacy[0] ?? {});
    expect(parseNotebook(JSON.parse(JSON.stringify(migrated)))).toEqual(migrated);
  });
  it("keeps the sequence after every note is deleted", () => {
    expect(parseNotebook({ notes: [], nextNumber: 4 }).nextNumber).toBe(4);
  });
});

describe("immediate tag persistence", () => {
  function Tags() {
    const [, update] = useLocalStorage(NOTES_KEY, EMPTY_NOTEBOOK, parseNotebook, validateNotebook);
    return <input aria-label="Tags" onChange={(e) => update((prev) => ({ ...prev, notes: prev.notes.map((n) => ({ ...n, tags: parseTags(e.target.value) })) }))} />;
  }
  it("persists x, y inside the input event without blur or Enter", () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify(legacy));
    render(<Tags />);
    fireEvent.change(screen.getByLabelText("Tags"), { target: { value: "x, y" } });
    expect(parseNotebook(JSON.parse(localStorage.getItem(NOTES_KEY) ?? "null")).notes[0]?.tags).toEqual(["x", "y"]);
    fireEvent.keyDown(screen.getByLabelText("Tags"), { key: "Enter" });
    expect(parseNotebook(JSON.parse(localStorage.getItem(NOTES_KEY) ?? "null")).notes[0]?.tags).toEqual(["x", "y"]);
    fireEvent.change(screen.getByLabelText("Tags"), { target: { value: "" } });
    expect(parseNotebook(JSON.parse(localStorage.getItem(NOTES_KEY) ?? "null")).notes[0]?.tags).toEqual([]);
  });
  it("normalises and deduplicates comma separated tags", () => {
    expect(parseTags(" Steel, steel ,, Heat ")).toEqual(["steel", "heat"]);
  });
});

describe("damaged storage protection", () => {
  const mount = () => renderHook(() => useLocalStorage(NOTES_KEY, EMPTY_NOTEBOOK, parseNotebook, validateNotebook));
  it("backs up invalid JSON before any recovery write", () => {
    localStorage.setItem(NOTES_KEY, "{damaged");
    const spy = vi.spyOn(Storage.prototype, "setItem");
    mount();
    expect(localStorage.getItem(`${NOTES_KEY}.damaged-backup`)).toBe("{damaged");
    expect(spy.mock.calls[0]).toEqual([`${NOTES_KEY}.damaged-backup`, "{damaged"]);
    expect(spy.mock.calls[1]?.[0]).toBe(NOTES_KEY);
  });
  it("backs up the complete partially invalid dataset before filtering", () => {
    const raw = JSON.stringify([...legacy, { broken: true }]);
    localStorage.setItem(NOTES_KEY, raw);
    const { result } = mount();
    expect(localStorage.getItem(`${NOTES_KEY}.damaged-backup`)).toBe(raw);
    expect(result.current[0].notes).toHaveLength(3);
  });
  it("backs up malformed tags before repairing them", () => {
    const raw = JSON.stringify([{ ...legacy[0], tags: ["steel", 7] }]);
    localStorage.setItem(NOTES_KEY, raw);
    const { result } = mount();
    expect(localStorage.getItem(`${NOTES_KEY}.damaged-backup`)).toBe(raw);
    expect(result.current[0].notes[0]?.tags).toEqual(["steel"]);
  });
  it("leaves damaged originals intact when backup fails, even after edits", () => {
    localStorage.setItem(NOTES_KEY, "broken");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("full"); });
    const { result } = mount();
    act(() => result.current[1]({ notes: [], nextNumber: 3 }));
    expect(localStorage.getItem(NOTES_KEY)).toBe("broken");
  });
  it("does not back up valid or legacy data", () => {
    localStorage.setItem(NOTES_KEY, JSON.stringify(legacy));
    mount();
    expect(localStorage.getItem(`${NOTES_KEY}.damaged-backup`)).toBeNull();
    expect(validateNotebook(JSON.parse(localStorage.getItem(NOTES_KEY) ?? "null"))).toBe(true);
  });
  it("does not overwrite an earlier distinct backup", () => {
    localStorage.setItem(`${NOTES_KEY}.damaged-backup`, "first");
    localStorage.setItem(NOTES_KEY, "second");
    mount();
    expect(localStorage.getItem(`${NOTES_KEY}.damaged-backup`)).toBe("first");
    expect(localStorage.getItem(`${NOTES_KEY}.damaged-backup.1`)).toBe("second");
  });
  it("continues safely when storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("unavailable"); });
    const { result } = mount();
    expect(result.current[0]).toEqual(EMPTY_NOTEBOOK);
    act(() => result.current[1]({ notes: [], nextNumber: 2 }));
    expect(result.current[0].nextNumber).toBe(2);
  });
  it("backs up structurally invalid settings while recovering valid fields", () => {
    const raw = JSON.stringify({ units: "imperial", showGrid: "broken" });
    localStorage.setItem("settings", raw);
    const { result } = renderHook(() => useLocalStorage("settings", DEFAULT_SETTINGS, parseSettings, validateSettings));
    expect(localStorage.getItem("settings.damaged-backup")).toBe(raw);
    expect(result.current[0].units).toBe("imperial");
    expect(result.current[0].showGrid).toBe(true);
  });
});