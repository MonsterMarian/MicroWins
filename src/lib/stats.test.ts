import { describe, expect, it } from "vitest";
import { streakLine } from "./stats";

const base = { current: 0, longest: 0, todayDone: false, atRisk: false, lastActiveDate: null };

describe("streakLine", () => {
  it("bez série zve k první výhře", () => {
    expect(streakLine({ ...base, longest: 5 })).toBe("První výhra začne sérii");
  });

  it("dokud dnešek chybí, řekne, na kolik série poroste", () => {
    expect(streakLine({ ...base, current: 8, longest: 9, atRisk: true })).toBe(
      "Zapiš jeden a série poroste na 9",
    );
  });

  it("nejdelší sérii neopakuje, když je to ta dnešní", () => {
    expect(streakLine({ ...base, current: 1, longest: 1, todayDone: true })).toBe(
      "Série 1 den, tvoje nejdelší",
    );
    expect(streakLine({ ...base, current: 3, longest: 9, todayDone: true })).toBe(
      "Série 3 dny, nejdelší 9",
    );
  });
});
