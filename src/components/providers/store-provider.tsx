"use client";

import * as React from "react";
import * as actions from "@/lib/actions";
import * as projectActions from "@/lib/project-actions";
import { todayISO } from "@/lib/date";
import { applyDevSeed } from "@/lib/dev-seed";
import { todoTtlMs } from "@/lib/prefs";
import { loadState, saveState } from "@/lib/storage";
import { diffStates } from "@/lib/sync";
import { connectStore, journalCommit } from "@/lib/sync-runtime";
import * as blockActions from "@/lib/timeblocks";
import * as sheetActions from "@/lib/timebox";
import { isPriorityIndex } from "@/lib/timebox";
import * as todoActions from "@/lib/todos";
import {
  EMPTY_STATE,
  type ISODate,
  type MicroWinsState,
  type Milestone,
  type Project,
  type MapOffset,
  type Task,
  type TimeBlock,
  type Todo,
  type TreeNode,
} from "@/lib/types";
import { usePrefs } from "./use-prefs";

export interface StoreApi {
  state: MicroWinsState;
  /** Aktuální den uživatele - obnovuje se po půlnoci i po návratu do okna. */
  today: ISODate;
  hydrated: boolean;
  addCategory: (parentId: string | null, name: string, icon?: string) => TreeNode;
  addMetric: (parentId: string | null, input: actions.MetricInput) => TreeNode;
  addCheck: (parentId: string | null, name: string) => TreeNode;
  addOnce: (parentId: string | null, input: actions.OnceInput) => actions.AddOnceResult;
  updateNode: (
    id: string,
    patch: Partial<Pick<TreeNode, "name" | "icon" | "unit" | "aggregation">>,
  ) => void;
  updateOnce: (id: string, patch: actions.OncePatch) => void;
  /** Přesune uzel s celým podstromem pod jinou složku; null = kořen. */
  moveNode: (id: string, targetId: string | null) => void;
  /** Odloží uzel do archivu (zmizí ze stromu, data zůstanou), nebo ho vrátí. */
  setNodeArchived: (id: string, archived: boolean) => void;
  /** Změní pořadí uzlů v dané složce. */
  reorderNodes: (ids: string[]) => void;
  deleteNode: (id: string) => void;
  addEntry: (input: actions.AddEntryInput) => actions.AddEntryResult;
  toggleCheck: (id: string, date?: ISODate) => actions.ToggleCheckResult;
  deleteEntry: (id: string) => void;

  createProject: (input: projectActions.ProjectInput) => Project;
  updateProject: (id: string, patch: Partial<Omit<Project, "id" | "createdAt">>) => void;
  deleteProject: (id: string) => void;
  setProjectArchived: (id: string, archived: boolean) => void;
  moveProject: (id: string, direction: -1 | 1) => void;
  /** Nové pořadí po přetažení - `ids` jsou viditelné řádky shora dolů. */
  reorderProjects: (ids: string[]) => void;

  createTask: (projectId: string, input: projectActions.TaskInput) => Task;
  updateTask: (id: string, patch: Partial<Omit<Task, "id" | "projectId" | "createdAt">>) => void;
  setTaskCurrent: (id: string, value: number) => void;
  adjustTask: (id: string, delta: number) => void;
  toggleTaskDone: (id: string) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, direction: -1 | 1) => void;
  /** Převěsí úkol i s podstromem pod jiný úkol; `null` = nahoru pod projekt. */
  reparentTask: (id: string, parentId: string | null) => void;
  /** Nové pořadí sourozenců po přetažení. */
  reorderTasks: (ids: string[]) => void;
  /** Ruční poloha uzlu v mapě atomů; `null` = zpátky na automatické místo. */
  placeTask: (id: string, offset: MapOffset | null) => void;
  /** Celá mapa úkolu zpátky na automatické rozmístění. */
  resetTaskMap: (rootId: string) => void;

  /** Jednoduchý seznam. Vrací null, když text po očištění nic neobsahuje. */
  addTodo: (text: string) => Todo | null;
  renameTodo: (id: string, text: string) => void;
  /** Odškrtne (nebo vrátí zpět). Odškrtnutá položka se pak sama smaže. */
  toggleTodo: (id: string) => void;
  /** Smaže a vrátí smazanou položku, aby ji šlo nabídnout zpátky. */
  deleteTodo: (id: string) => Todo | null;
  /** Vrátí smazanou položku na její původní místo. */
  restoreTodo: (todo: Todo) => void;
  reorderTodos: (ids: string[]) => void;
  /** Termín položky; `null` ho sundá. Hodina bez data se zahodí. */
  setTodoDue: (id: string, dueDate: ISODate | null, dueTime?: string | null) => void;

  /** Časový blok - blok času, do kterého se dá pověsit položka ToDo nebo úkol. */
  addBlock: (input: blockActions.BlockInput) => TimeBlock;
  updateBlock: (
    id: string,
    patch: { title?: string; start?: number; duration?: number; date?: ISODate; exact?: boolean },
  ) => void;
  /** Posun v rámci dne - z tahu prstem, proto zvlášť a bez ostatních polí. */
  moveBlock: (id: string, start: number) => void;
  resizeBlock: (id: string, duration: number) => void;
  moveBlockToDay: (id: string, date: ISODate) => void;
  /** Odškrtne blok; blok z položky ToDo nebo z priority odškrtne i ji. */
  toggleBlockDone: (id: string) => void;
  /** Naváže blok na hlavní věc dne (`YYYY-MM-DD#index`), nebo odkaz sundá. */
  linkBlockToPriority: (id: string, priorityId: string | null) => void;
  /** Smaže a vrátí smazaný blok, aby ho šlo nabídnout zpátky. */
  deleteBlock: (id: string) => TimeBlock | null;
  restoreBlock: (block: TimeBlock) => void;

  /**
   * List time boxu. Mřížka hodin vlastní data nemá - jedou na časových
   * blocích - ale tři priority a brain dump patří ke dni a bydlí tady.
   */
  setPriority: (date: ISODate, index: number, text: string) => void;
  /** Odškrtne hlavní věc dne; prázdný řádek se odškrtnout nedá. */
  togglePriority: (date: ISODate, index: number) => void;
  /** Prohodí dvě hlavní věci dne i s odkazy bloků, které z nich vznikly. */
  swapPriorities: (date: ISODate, a: number, b: number) => void;
  setBrainDump: (date: ISODate, text: string) => void;
  /**
   * Věc, která je v listu dne na více místech (dump, trojka, papír): sundá ji
   * ze všech naráz. Vrací, co zmizelo - pro Vrátit.
   */
  deleteEverywhere: (date: ISODate, text: string) => sheetActions.RemovedEverywhere | null;
  restoreEverywhere: (removed: sheetActions.RemovedEverywhere) => void;
  /** Přepsání textu věci na jednom místě přepíše i ostatní místa listu. */
  renameEverywhere: (date: ISODate, from: string, to: string) => void;
  /** Označí hlavní věc za přenesenou na jiný den (sekce „Nestihl jsem“). */
  markPriorityCarried: (date: ISODate, index: number, carriedTo: ISODate | null) => void;
  /**
   * Smaže věc ze sekce „Nestihl jsem" - jednou atomickou akcí.
   * Vrací popis, datum a případné bloky, které se smazaly, aby šlo
   * celé smazání jedním ťuknutím Vrátit zase poskládat zpátky.
   */
  deleteCarryoverItem: (
    item: {
      date: ISODate;
      index: number;
      text: string;
      block?: { id: string };
    },
  ) =>
    | { kind: "block"; item: TimeBlock }
    | { kind: "text"; item: { date: ISODate; index: number; text: string }; removedBlocks: TimeBlock[] }
    | null;

  createMilestone: (projectId: string, name: string, date: ISODate | null) => Milestone;
  updateMilestone: (id: string, patch: Partial<Pick<Milestone, "name" | "date">>) => void;
  /** Odškrtnutí milníku - procent úkolů ani projektu se nedotkne. */
  toggleMilestoneDone: (id: string) => void;
  deleteMilestone: (id: string) => void;

  reset: () => void;
}

const StoreContext = React.createContext<StoreApi | null>(null);

export function useStore(): StoreApi {
  const ctx = React.useContext(StoreContext);
  if (!ctx) throw new Error("useStore musí být uvnitř StoreProvider");
  return ctx;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<MicroWinsState>(EMPTY_STATE);
  const [hydrated, setHydrated] = React.useState(false);
  const [today, setToday] = React.useState<ISODate>(() => todayISO());
  /* Doba do smazání odškrtnuté položky ToDo je nastavení, ne data - proto se
     sem tahá z prefs a nesedí ve stavu. Nula = mizení vypnuté. */
  const ttlMs = todoTtlMs(usePrefs());
  const ttlRef = React.useRef(ttlMs);
  ttlRef.current = ttlMs;

  // Nejnovější stav i mimo render - akce potřebují číst synchronně.
  const ref = React.useRef(state);
  /* Každá změna jde do deníku synchronizace (bez účtu se nezapíše nic) -
     kromě těch, které přišly ze sítě: ty jdou přes `connectStore` níž. */
  const replace = React.useCallback((next: MicroWinsState) => {
    ref.current = next;
    setState(next);
  }, []);
  const commit = React.useCallback(
    (next: MicroWinsState) => {
      journalCommit(ref.current, next);
      replace(next);
    },
    [replace],
  );

  React.useEffect(() => {
    // Testovací data z adresy `?seed` - jen ve vývoji, viz lib/dev-seed.ts.
    // Appka mohla být zavřená přes noc - odškrtnuté položky ToDo, kterým
    // mezitím vypršelo, musí být pryč ještě před prvním vykreslením.
    const loaded = todoActions.purgeTodos(applyDevSeed(loadState()), new Date(), ttlRef.current);
    replace(projectActions.applyAutoIncrease(loaded));
    setToday(todayISO());
    setHydrated(true);
    // Synchronizace smí sahat na stav až po načtení - dřív by stáhnuté
    // záznamy přistály do prázdného stavu a načtená data je přepsala.
    connectStore({
      get: () => ref.current,
      replace: (next) => {
        // Úkol z účtu nese den poslední úpravy, denní přičítání se dopočítá tady.
        const grown = projectActions.applyAutoIncrease(next);
        // Server posílá poslední záznam znovu (přesah kurzoru) - beze změny se nekreslí.
        if (diffStates(ref.current, grown).length > 0) replace(grown);
      },
    });
  }, [replace]);

  React.useEffect(() => {
    if (hydrated) saveState(state);
  }, [state, hydrated]);

  /*
   * Přechod přes půlnoc: co bylo "dnes", je najednou včerejšek. Na stejném
   * tiku visí i mazání dojetých ToDo - `purgeTodos` vrací tentýž stav, když
   * není co mazat, takže se z toho nestane překreslení každou minutu.
   */
  React.useEffect(() => {
    const tick = () => {
      setToday(todayISO());
      const purged = todoActions.purgeTodos(ref.current, new Date(), ttlRef.current);
      if (purged !== ref.current) commit(purged);
      const grown = projectActions.applyAutoIncrease(ref.current);
      if (grown !== ref.current) replace(grown);
    };
    const id = window.setInterval(tick, 60_000);
    window.addEventListener("focus", tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", tick);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [commit, replace]);

  const api = React.useMemo<StoreApi>(
    () => ({
      state,
      today,
      hydrated,
      addCategory: (parentId, name, icon) => {
        const res = actions.addCategory(ref.current, parentId, name, icon);
        commit(res.state);
        return res.node;
      },
      addMetric: (parentId, input) => {
        const res = actions.addMetric(ref.current, parentId, input);
        commit(res.state);
        return res.node;
      },
      addCheck: (parentId, name) => {
        const res = actions.addCheck(ref.current, parentId, name);
        commit(res.state);
        return res.node;
      },
      addOnce: (parentId, input) => {
        const res = actions.addOnce(ref.current, parentId, input, todayISO());
        commit(res.state);
        return res;
      },
      updateNode: (id, patch) => commit(actions.updateNode(ref.current, id, patch, todayISO())),
      updateOnce: (id, patch) => commit(actions.updateOnce(ref.current, id, patch, todayISO())),
      moveNode: (id, targetId) => commit(actions.moveNode(ref.current, id, targetId)),
      setNodeArchived: (id, archived) =>
        commit(actions.setNodeArchived(ref.current, id, archived)),
      reorderNodes: (ids) => commit(actions.reorderNodes(ref.current, ids)),
      deleteNode: (id) => commit(actions.deleteNode(ref.current, id)),
      addEntry: (input) => {
        const res = actions.addEntry(ref.current, input, todayISO());
        if (res.state !== ref.current) commit(res.state);
        return res;
      },
      toggleCheck: (id, date) => {
        const res = actions.toggleCheck(ref.current, id, date, todayISO());
        if (res.state !== ref.current) commit(res.state);
        return res;
      },
      deleteEntry: (id) => commit(actions.deleteEntry(ref.current, id, todayISO())),

      createProject: (input) => {
        const res = projectActions.createProject(ref.current, input, todayISO());
        commit(res.state);
        return res.project;
      },
      updateProject: (id, patch) => commit(projectActions.updateProject(ref.current, id, patch)),
      deleteProject: (id) => commit(projectActions.deleteProject(ref.current, id)),
      setProjectArchived: (id, archived) =>
        commit(projectActions.setProjectArchived(ref.current, id, archived)),
      moveProject: (id, direction) => commit(projectActions.moveProject(ref.current, id, direction)),
      reorderProjects: (ids) => commit(projectActions.reorderProjects(ref.current, ids)),

      createTask: (projectId, input) => {
        const res = projectActions.createTask(ref.current, projectId, input, todayISO());
        commit(res.state);
        return res.task;
      },
      updateTask: (id, patch) =>
        commit(projectActions.updateTask(ref.current, id, patch, todayISO())),
      setTaskCurrent: (id, value) =>
        commit(projectActions.setTaskCurrent(ref.current, id, value, todayISO())),
      adjustTask: (id, delta) =>
        commit(projectActions.adjustTask(ref.current, id, delta, todayISO())),
      toggleTaskDone: (id) => commit(projectActions.toggleTaskDone(ref.current, id, todayISO())),
      deleteTask: (id) => commit(projectActions.deleteTask(ref.current, id, todayISO())),
      moveTask: (id, direction) => commit(projectActions.moveTask(ref.current, id, direction)),
      reparentTask: (id, parentId) =>
        commit(projectActions.reparentTask(ref.current, id, parentId, todayISO())),
      reorderTasks: (ids) => commit(projectActions.reorderTasks(ref.current, ids)),
      placeTask: (id, offset) => commit(projectActions.setTaskMapOffset(ref.current, id, offset)),
      resetTaskMap: (rootId) => commit(projectActions.clearTaskMap(ref.current, rootId)),

      addTodo: (text) => {
        const res = todoActions.addTodo(ref.current, text);
        if (res.todo) commit(res.state);
        return res.todo;
      },
      renameTodo: (id, text) => commit(todoActions.renameTodo(ref.current, id, text)),
      toggleTodo: (id) => commit(todoActions.toggleTodo(ref.current, id)),
      deleteTodo: (id) => {
        const todo = ref.current.todos.find((t) => t.id === id) ?? null;
        commit(todoActions.deleteTodo(ref.current, id));
        return todo;
      },
      restoreTodo: (todo) => commit(todoActions.restoreTodo(ref.current, todo)),
      reorderTodos: (ids) => commit(todoActions.reorderTodos(ref.current, ids)),
      setTodoDue: (id, dueDate, dueTime) =>
        commit(todoActions.setTodoDue(ref.current, id, dueDate, dueTime ?? null)),

      addBlock: (input) => {
        const res = blockActions.addBlock(ref.current, input);
        commit(res.state);
        return res.block;
      },
      updateBlock: (id, patch) => commit(blockActions.updateBlock(ref.current, id, patch)),
      moveBlock: (id, start) => commit(blockActions.moveBlock(ref.current, id, start)),
      resizeBlock: (id, duration) => commit(blockActions.resizeBlock(ref.current, id, duration)),
      moveBlockToDay: (id, date) => commit(blockActions.moveBlockToDay(ref.current, id, date)),
      // Přes `timebox`, ne přes `timeblocks`: odškrtnutí platí i pro hlavní
      // věc dne, ze které blok vznikl.
      toggleBlockDone: (id) => commit(sheetActions.toggleBlockDone(ref.current, id)),
      linkBlockToPriority: (id, priorityId) =>
        commit(blockActions.linkBlockToPriority(ref.current, id, priorityId)),
      deleteBlock: (id) => {
        const block = ref.current.timeBlocks.find((b) => b.id === id) ?? null;
        // Blok, který držel přenesenou věc („Nestihl jsem“), ji při smazání
        // zase pustí - slib bez plánu nesmí zmizet spolu s plánem.
        if (block) commit(sheetActions.releaseCarriedBlock(ref.current, block));
        commit(blockActions.deleteBlock(ref.current, id));
        return block;
      },
      restoreBlock: (block) => commit(blockActions.restoreBlock(ref.current, block)),

      setPriority: (date, index, text) =>
        commit(sheetActions.setPriority(ref.current, date, index, text)),
      togglePriority: (date, index) =>
        commit(sheetActions.togglePriority(ref.current, date, index)),
      swapPriorities: (date, a, b) =>
        commit(sheetActions.swapPriorities(ref.current, date, a, b)),
      setBrainDump: (date, text) => commit(sheetActions.setBrainDump(ref.current, date, text)),
      deleteEverywhere: (date, text) => {
        const res = sheetActions.deleteEverywhere(ref.current, date, text);
        if (res.removed) commit(res.state);
        return res.removed;
      },
      restoreEverywhere: (removed) => commit(sheetActions.restoreEverywhere(ref.current, removed)),
      renameEverywhere: (date, from, to) =>
        commit(sheetActions.renameEverywhere(ref.current, date, from, to)),
      markPriorityCarried: (date, index, carriedTo) =>
        commit(sheetActions.markPriorityCarried(ref.current, date, index, carriedTo)),

      deleteCarryoverItem: (item) => {
        const state = ref.current;
        if (item.block) {
          const block = state.timeBlocks.find((b) => b.id === item.block!.id);
          if (!block) return null;
          let next = sheetActions.releaseCarriedBlock(state, block);
          next = blockActions.deleteBlock(next, block.id);
          commit(next);
          return { kind: "block" as const, item: block };
        }
        if (!isPriorityIndex(item.index)) return null;
        const priorityRefStr = `${item.date}#${item.index}`;
        const removedBlocks = state.timeBlocks.filter((b) => b.priorityId === priorityRefStr);
        let next = state;
        removedBlocks.forEach((b) => {
          next = sheetActions.releaseCarriedBlock(next, b);
          next = blockActions.deleteBlock(next, b.id);
        });
        next = sheetActions.setPriority(next, item.date, item.index, "");
        commit(next);
        return {
          kind: "text" as const,
          item: { date: item.date, index: item.index, text: item.text },
          removedBlocks,
        };
      },

      createMilestone: (projectId, name, date) => {
        const res = projectActions.createMilestone(ref.current, projectId, name, date);
        commit(res.state);
        return res.milestone;
      },
      updateMilestone: (id, patch) =>
        commit(projectActions.updateMilestone(ref.current, id, patch)),
      toggleMilestoneDone: (id) => commit(projectActions.toggleMilestoneDone(ref.current, id)),
      deleteMilestone: (id) => commit(projectActions.deleteMilestone(ref.current, id)),

      reset: () => commit(EMPTY_STATE),
    }),
    [state, today, hydrated, commit],
  );

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}
