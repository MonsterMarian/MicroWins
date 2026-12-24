import { expect, it } from "vitest";
import { DESIGN_KEY, DESIGN_SCRIPT, parseDesign } from "./design";

/** Skript v hlavičce a `parseDesign` musí rozhodnout stejně, jinak by appka při startu přeskočila. */
it.each([null, "", "v1", "v2", "v3", "v4", "v9", "V2"])("uložený vzhled %s", (stored) => {
  let applied = "";
  new Function("localStorage", "document", DESIGN_SCRIPT)(
    { getItem: (key: string) => (key === DESIGN_KEY ? stored : null) },
    { documentElement: { setAttribute: (_: string, value: string) => (applied = value) } },
  );
  expect(applied).toBe(parseDesign(stored));
  expect(["v1", "v2", "v3", "v4"]).toContain(applied);
});

it("bez úložiště platí původní vzhled", () => {
  let applied = "";
  new Function("localStorage", "document", DESIGN_SCRIPT)(
    { getItem: () => { throw new Error("blocked"); } },
    { documentElement: { setAttribute: (_: string, value: string) => (applied = value) } },
  );
  expect(applied).toBe("v1");
});
