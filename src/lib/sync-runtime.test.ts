import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { addTodo } from "./todos";
import { EMPTY_STATE, type MicroWinsState } from "./types";

const USER = "user-1";

interface Row {
  kind: string;
  key: string;
  data: unknown;
  changed_at: string;
  updated_at: string;
  device_id: string | null;
}

/** Tabulka `records` v paměti a kolik dotazů na ni přišlo. */
const server = vi.hoisted(() => ({ rows: [] as Row[], pulls: 0, down: false }));

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    auth: {
      onAuthStateChange: () => undefined,
      getSession: async () => ({ data: { session: { user: { id: USER, email: "" } } } }),
    },
    from: () => ({
      select: () => {
        let since = "";
        const query = {
          gt: (_column: string, value: string) => ((since = value), query),
          order: () => query,
          eq: async (_column: string, kind: string) => ({ data: server.rows.filter((r) => r.kind === kind), error: null }),
          range: async () => {
            server.pulls += 1;
            if (server.down) return { data: null, error: new TypeError("Failed to fetch") };
            const data = server.rows.filter((r) => !since || Date.parse(r.updated_at) > Date.parse(since));
            return { data, error: null, count: data.length };
          },
        };
        return query;
      },
    }),
    rpc: async (_name: string, { rows }: { rows: Omit<Row, "updated_at">[] }) => {
      if (server.down) return { error: new TypeError("Failed to fetch") };
      save(rows);
      return { error: null };
    },
  }),
}));

function save(rows: Omit<Row, "updated_at">[]) {
  const updated_at = new Date().toISOString();
  for (const row of rows) {
    server.rows = server.rows.filter((r) => r.kind !== row.kind || r.key !== row.key);
    server.rows.push({ ...row, updated_at });
  }
}

let state: MicroWinsState;
let runtime: typeof import("./sync-runtime");
let visibilityChanged: () => void;
const page = { visibilityState: "visible" };

function change(next: MicroWinsState) {
  const prev = state;
  state = next;
  runtime.journalCommit(prev, next);
}
function setVisible(visible: boolean) {
  page.visibilityState = visible ? "visible" : "hidden";
  visibilityChanged();
}
/** Totéž, co udělá web na počítači: pošle do účtu nový úkol. */
function addOnComputer(text: string) {
  const [todo] = addTodo(EMPTY_STATE, text).state.todos;
  save([{ kind: "todos", key: todo.id, data: todo, changed_at: new Date().toISOString(), device_id: "pc" }]);
}
const onPhone = () => state.todos.map((t) => t.text);
const onServer = () => server.rows.filter((r) => r.kind === "todos").map((r) => (r.data as { text: string }).text);

beforeEach(async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-17T18:43:00Z"));
  Object.assign(server, { rows: [], pulls: 0, down: false });
  const storage = new Map([
    ["microwins:account", JSON.stringify({ id: USER, email: "" })],
    ["microwins:auth", JSON.stringify({ user: { id: USER } })],
    ["microwins:settings-seeded", USER],
    ["microwins:sync", JSON.stringify({ owner: USER, cursor: null, outbox: {} })],
  ]);
  vi.stubGlobal("window", globalThis);
  vi.stubGlobal("addEventListener", () => undefined);
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, v: string) => void storage.set(k, v),
    removeItem: (k: string) => void storage.delete(k),
  });
  page.visibilityState = "visible";
  vi.stubGlobal("document", {
    get visibilityState() {
      return page.visibilityState;
    },
    addEventListener: (_type: string, fn: () => void) => void (visibilityChanged = fn),
    documentElement: { classList: { contains: () => true, toggle: () => undefined }, dataset: {} },
  });
  vi.resetModules();
  state = EMPTY_STATE;
  runtime = await import("./sync-runtime");
  runtime.connectStore({ get: () => state, replace: (next) => void (state = next) });
  await vi.dynamicImportSettled();
  await vi.advanceTimersByTimeAsync(1_000);
  expect(runtime.getSyncStatus().phase).toBe("idle");
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("změna z počítače je v otevřené appce do pár sekund a Nastavení při tom nebliká", async () => {
  const phases = new Set<string>();
  runtime.subscribeSync(() => phases.add(runtime.getSyncStatus().phase));

  addOnComputer("Z počítače");
  await vi.advanceTimersByTimeAsync(6_000);

  expect(onPhone()).toEqual(["Z počítače"]);
  expect([...phases]).toEqual(["idle"]);
});

it("změna odejde, i když appku hned zavřu", async () => {
  change(addTodo(state, "Rychlá změna").state);
  setVisible(false);
  await vi.advanceTimersByTimeAsync(0);

  expect(onServer()).toEqual(["Rychlá změna"]);
});

it("skrytá appka se neptá, po návratu se zeptá hned", async () => {
  setVisible(false);
  const asked = server.pulls;
  addOnComputer("Zatímco byla zavřená");
  await vi.advanceTimersByTimeAsync(60_000);
  expect(server.pulls).toBe(asked);

  setVisible(true);
  await vi.advanceTimersByTimeAsync(0);
  expect(onPhone()).toEqual(["Zatímco byla zavřená"]);
});

it("změna bez signálu odejde do pár sekund po připojení, i z appky na pozadí", async () => {
  server.down = true;
  change(addTodo(state, "Bez signálu").state);
  await vi.advanceTimersByTimeAsync(1_000);
  setVisible(false);
  await vi.advanceTimersByTimeAsync(60_000);
  expect(onServer()).toEqual([]);

  server.down = false;
  await vi.advanceTimersByTimeAsync(6_000);
  expect(onServer()).toEqual(["Bez signálu"]);
});
