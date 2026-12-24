import { syncStatusBar } from "./native";

/**
 * Vzhled celé appky. Všechny jsou v jednom balíku, mění se za běhu a data
 * mají společná.
 *
 * Volba zůstává jen v tomhle zařízení (nejde do `prefs`): na telefonu se dá
 * zkoušet nový vzhled a počítač přitom zůstane, jak byl. Atribut na <html>
 * nasazuje skript v hlavičce před prvním paintem, stejně jako téma.
 */
export const DESIGNS = [
  { id: "v1", label: "Původní", hint: "Jak appku znáš" },
  { id: "v2", label: "Nový v2", hint: "Barvy loga, cihly" },
  { id: "v3", label: "Nový v3", hint: "Střídmý, jedna lišta" },
  { id: "v4", label: "Nový v4", hint: "Černá a volt, velká čísla" },
] as const;

export type DesignId = (typeof DESIGNS)[number]["id"];

export const DESIGN_KEY = "microwins:design";
export const DEFAULT_DESIGN: DesignId = "v1";

export function parseDesign(raw: unknown): DesignId {
  return DESIGNS.find((d) => d.id === raw)?.id ?? DEFAULT_DESIGN;
}

/** Před prvním paintem; `parseDesign` tu ještě není, proto výčet v podmínce. */
export const DESIGN_SCRIPT = `(function(){var v=null;try{v=localStorage.getItem("${DESIGN_KEY}")}catch(e){}document.documentElement.setAttribute("data-design",${JSON.stringify(
  DESIGNS.map((d) => d.id),
)}.indexOf(v)<0?"${DEFAULT_DESIGN}":v)})()`;

const listeners = new Set<() => void>();

export function getDesign(): DesignId {
  return parseDesign(document.documentElement.dataset.design);
}

export function setDesign(design: DesignId): void {
  const root = document.documentElement;
  root.dataset.design = design;
  void syncStatusBar(root.classList.contains("dark"));
  try {
    window.localStorage.setItem(DESIGN_KEY, design);
  } catch {
    // soukromý režim - vzhled vydrží do zavření appky
  }
  for (const fn of listeners) fn();
}

export function subscribeDesign(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
