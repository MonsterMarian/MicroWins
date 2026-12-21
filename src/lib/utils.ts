import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function createId(prefix = "id"): string {
  const rnd =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rnd}`;
}

/** Čísla zobrazujeme česky: 4 -> "4", 2.5 -> "2,5". */
export function formatNumber(n: number): string {
  const rounded = Math.round(n * 1e4) / 1e4;
  return new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 4 }).format(rounded);
}

/**
 * Do úzkých míst (řádek úkolu, kroužek, štítek rekordu): od milionu zkráceně
 * "12,5 mil.". Ořezává se dolů, aby 1 999 999 nevypadalo jako hotové 2 mil.
 */
export function formatCompact(n: number): string {
  if (Math.abs(n) < 1_000_000) return formatNumber(n);
  return new Intl.NumberFormat("cs-CZ", {
    notation: "compact",
    maximumFractionDigits: 1,
    roundingMode: "trunc",
  }).format(n);
}

/**
 * Hodnota jedné rysky kolečka: nejmenší „hezké“ číslo (1, 2, 5 × 10ⁿ), se
 * kterým se celý rozsah vejde zhruba do `ticks` rysek. Nikdy jemnější než
 * `min` - krok úkolu po půlce musí jít natočit i kolečkem.
 */
export function niceStep(range: number, min: number, ticks = 150): number {
  const raw = range / ticks;
  if (raw <= min) return min;
  const pow = 10 ** Math.floor(Math.log10(raw));
  return ([1, 2, 5].map((m) => m * pow).find((s) => s >= raw) ?? 10 * pow);
}

/** Jedno desetinné místo - pro přírůstky a tempo ("+3,3 %", "2,8 % / den"). */
export function formatTenth(n: number): string {
  return new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 1 }).format(
    Math.round(n * 10) / 10,
  );
}

/**
 * Největší číslo, které appka od uživatele přijme. Kdo sleduje peníze, potřebuje
 * miliony i miliardy; víc než 999 miliard nedává smysl a "1e20" už je jen překlep.
 * V úzkých místech se ukáže zkráceně ("999,9 mld."), viz formatCompact.
 */
export const NUMBER_MAX = 999_999_999_999;
/** Tolik znaků pustí číselné pole - celé číslo do NUMBER_MAX. */
export const NUMBER_MAX_DIGITS = 12;
/** Váha úkolu: 100× víc než běžný úkol stačí - s větší by ostatní úkoly v procentech zmizely. */
export const WEIGHT_MAX = 100;
/** Jednotka ("km", "stran", "hodin čtení") stojí hned za číslem - delší by v řádku nedávala smysl. */
export const UNIT_MAX_LENGTH = 24;

/** Číslo do pole k úpravě: česká čárka, bez mezer mezi tisíci (ty by parseNumber nevzal). */
export function formatPlain(n: number): string {
  return String(n).replace(".", ",");
}

/** Nejmenší kladná hodnota úkolu po zaokrouhlení na 4 místa (krok musí být > 0). */
export const AMOUNT_MIN = 0.0001;

/**
 * Cíl, hodnota a krok úkolu smí být desetinné (po 0,5 km, 2,5 h). Zaokrouhlí se na
 * 4 místa, ať sčítání kroků nevyrobí 0,30000000000000004. Pod `min` nebo nesmysl -> `fallback`.
 */
export function taskAmount(value: unknown, min: number, fallback = min): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  const rounded = Math.round(value * 1e4) / 1e4;
  return rounded >= min ? rounded : fallback;
}

/** Přijímá "2.5" i české "2,5". Prázdný vstup -> NaN. Víc než NUMBER_MAX se srazí na strop. */
export function parseNumber(input: string): number {
  const cleaned = input.trim().replace(",", ".");
  if (!cleaned) return NaN;
  const value = Number(cleaned);
  // "1e20" má jen 4 znaky, takže samotná délka pole strop neudrží.
  return Number.isFinite(value) ? Math.min(NUMBER_MAX, Math.max(-NUMBER_MAX, value)) : value;
}

/**
 * Totéž pro celá čísla (váha, dny a minuty termínů). Napsané "2,5"
 * se nezahodí, jen se zaokrouhlí - zahozený vstup vypadá jako rozbité pole.
 */
export function parseWhole(input: string): number {
  const value = parseNumber(input);
  return Number.isFinite(value) ? Math.round(value) : NaN;
}

/** "5 microwinů" - české skloňování. */
export function plural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n >= 2 && n <= 4) return few;
  return many;
}
