import type { AddonId, Addons, HubTab } from "./prefs";

/**
 * Místa ve spodní liště, která stojí na záložkách hubu (`/?tab=`). Strom
 * a Analýza jsou samostatné stránky a stojí vždy za nimi.
 *
 * Záložek je pět, místa tři: ToDo patří ke dnešku, Atomy k projektům.
 * Uložené pořadí (`prefs.tabOrder`) zůstává po záložkách, takže starší
 * nastavení platí dál a místo stojí tam, kde je jeho první záložka.
 */
export type HubPlace = "today" | "projects" | "timebox";

export const PLACE_LABEL: Record<HubPlace, string> = {
  today: "Dnes",
  projects: "Projekty",
  timebox: "Time box",
};

const TAB_PLACE: Record<HubTab, HubPlace> = {
  overview: "today",
  todo: "today",
  projects: "projects",
  atoms: "projects",
  timebox: "timebox",
};

export function placeOf(tab: HubTab): HubPlace {
  return TAB_PLACE[tab];
}

/** Projekty vypnout nejdou, ostatní záložky schová vypnutý addon. */
export function tabEnabled(tab: HubTab, addons: Addons): boolean {
  return tab === "projects" || addons[tab as AddonId];
}

export interface PlaceEntry {
  place: HubPlace;
  /** Zapnuté záložky místa v uloženém pořadí. První z nich se otevírá. */
  tabs: HubTab[];
}

export function hubPlaces(tabOrder: HubTab[], addons: Addons): PlaceEntry[] {
  const out: PlaceEntry[] = [];
  for (const tab of tabOrder) {
    if (!tabEnabled(tab, addons)) continue;
    const place = placeOf(tab);
    const entry = out.find((e) => e.place === place);
    if (entry) entry.tabs.push(tab);
    else out.push({ place, tabs: [tab] });
  }
  return out;
}

/**
 * Přeskládaná místa přepíšou pořadí záložek: záložky jednoho místa jdou za
 * sebou, záložky schovaných míst zůstanou na konci ve svém pořadí.
 */
export function reorderPlaces(tabOrder: HubTab[], places: HubPlace[]): HubTab[] {
  const moved = places.flatMap((place) => tabOrder.filter((tab) => placeOf(tab) === place));
  return [...moved, ...tabOrder.filter((tab) => !moved.includes(tab))];
}
