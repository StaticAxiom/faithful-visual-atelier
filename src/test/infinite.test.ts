import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { DEFAULT_SETTINGS, parseSettings } from "@/lib/settings";
import { parseNotes, parseTags } from "@/lib/notes";

describe("routes", () => {
  it.each(["/", "/settings", "/materials", "/notebook", "/lab", "/about"])("matches %s", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes(path).at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

describe("settings parsing", () => {
  it("falls back to defaults for garbage", () => {
    expect(parseSettings("nope")).toEqual(DEFAULT_SETTINGS);
  });
  it("clamps precision to 0–6", () => {
    expect(parseSettings({ precision: 99 }).precision).toBe(6);
    expect(parseSettings({ precision: -3 }).precision).toBe(0);
  });
  it("keeps valid stored values", () => {
    expect(parseSettings({ units: "imperial", reduceMotion: true }).units).toBe("imperial");
  });
});

describe("notes", () => {
  it("drops malformed notes", () => {
    expect(parseNotes([{ id: 1 }, { id: "a", title: "t", body: "", createdAt: 1, updatedAt: 1 }])).toHaveLength(1);
  });
  it("normalises tags", () => {
    expect(parseTags(" Steel, steel ,, Heat ")).toEqual(["steel", "heat"]);
  });
});
