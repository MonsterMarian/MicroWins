import { describe, expect, it } from "vitest";
import { formatCompact, NUMBER_MAX, parseNumber, parseWhole } from "./utils";

describe("strop čísel", () => {
  it("obří číslo i zápis 1e20 se srazí na NUMBER_MAX", () => {
    expect(parseNumber("99999999999999999999")).toBe(NUMBER_MAX);
    expect(parseNumber("1e20")).toBe(NUMBER_MAX);
    expect(parseNumber("-1e20")).toBe(-NUMBER_MAX);
    expect(parseWhole("1e20")).toBe(NUMBER_MAX);
  });

  it("běžná čísla a prázdný vstup zůstávají", () => {
    expect(parseNumber("2,5")).toBe(2.5);
    expect(parseNumber("")).toBeNaN();
    expect(parseNumber("abc")).toBeNaN();
  });
});

// Intl dává mezi číslo a "mil." nezlomitelnou mezeru - ta je správně, test ji jen srovná.
const plain = (text: string) => text.replace(/\u00a0/g, " ");

describe("formatCompact", () => {
  it("pod milion píše celé číslo", () => {
    expect(formatCompact(999_999)).toBe(new Intl.NumberFormat("cs-CZ").format(999_999));
  });

  it("od milionu zkracuje a ořezává dolů", () => {
    expect(plain(formatCompact(12_500_000))).toBe("12,5 mil.");
    expect(plain(formatCompact(1_999_999))).toBe("1,9 mil.");
    expect(plain(formatCompact(999_999_999))).toBe("999,9 mil.");
    expect(plain(formatCompact(NUMBER_MAX))).toBe("999,9 mld.");
  });
});
