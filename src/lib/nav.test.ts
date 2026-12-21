import { describe, expect, it } from "vitest";
import { hubPlaces, reorderPlaces } from "./nav";
import { DEFAULT_ADDONS, DEFAULT_TAB_ORDER } from "./prefs";

describe("hubPlaces", () => {
  it("výchozí pořadí dá Dnes, Projekty, Time box", () => {
    expect(hubPlaces(DEFAULT_TAB_ORDER, DEFAULT_ADDONS)).toEqual([
      { place: "today", tabs: ["overview", "todo"] },
      { place: "projects", tabs: ["projects", "atoms"] },
      { place: "timebox", tabs: ["timebox"] },
    ]);
  });

  it("místo stojí tam, kde je jeho první záložka, a vypnuté záložky v něm nejsou", () => {
    const places = hubPlaces(["timebox", "todo", "atoms", "projects", "overview"], {
      ...DEFAULT_ADDONS,
      overview: false,
    });
    expect(places).toEqual([
      { place: "timebox", tabs: ["timebox"] },
      { place: "today", tabs: ["todo"] },
      { place: "projects", tabs: ["atoms", "projects"] },
    ]);
  });

  it("místo bez zapnuté záložky zmizí, Projekty zůstanou vždy", () => {
    const off = { overview: false, todo: false, timebox: false, atoms: false };
    expect(hubPlaces(DEFAULT_TAB_ORDER, off)).toEqual([{ place: "projects", tabs: ["projects"] }]);
  });
});

describe("reorderPlaces", () => {
  it("drží záložky místa u sebe a nic neztratí", () => {
    const next = reorderPlaces(["overview", "todo", "projects", "timebox", "atoms"], [
      "timebox",
      "projects",
    ]);
    expect(next).toEqual(["timebox", "projects", "atoms", "overview", "todo"]);
    expect(hubPlaces(next, DEFAULT_ADDONS).map((e) => e.place)).toEqual([
      "timebox",
      "projects",
      "today",
    ]);
  });
});
