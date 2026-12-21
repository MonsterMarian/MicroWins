import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  adjustTask,
  applyAutoIncrease,
  carryProgressToSubtask,
  clearTaskMap,
  createProject,
  createTask,
  deleteProject,
  deleteTask,
  hasOwnProgress,
  moveTask,
  reorderProjects,
  reorderTasks,
  reparentTask,
  setProjectArchived,
  setTaskCurrent,
  setTaskMapOffset,
  toggleTaskDone,
  updateProject,
  updateTask,
} from "./project-actions";
import {
  atomsOf,
  dailyChanges,
  dayRing,
  descendantsOf,
  filterProjects,
  leavesOf,
  isBinaryTask,
  ownPercent,
  progressSourceOf,
  subtasksPercent,
  isTaskDone,
  pace,
  portfolioStats,
  progressSeries,
  projectMovements,
  projectPercent,
  projectStats,
  sortProjects,
  subtaskCounts,
  subtasksOf,
  taskById,
  taskDailyChanges,
  taskDayRing,
  taskDeltaToday,
  taskPercent,
  taskProgressSeries,
  taskStats,
  tasksOfProject,
  trackerOf,
} from "./projects";
import { EMPTY_STATE, type MicroWinsState } from "./types";

const TODAY = "2026-08-06";

function withProject(deadlineOffsetDays: number | null = null) {
  const { state, project } = createProject(
    EMPTY_STATE,
    {
      name: "10K kliků",
      startDate: "2026-07-19",
      deadline: deadlineOffsetDays === null ? null : "2026-08-18",
    },
    TODAY,
  );
  return { state, projectId: project.id };
}

describe("denní přičítání", () => {
  const at = (day: number, h: number, m: number) => new Date(2026, 7, day, h, m);
  const withAuto = (input: { current?: number; target?: number; step?: number } = {}) => {
    const { state, projectId } = withProject();
    const r = createTask(state, projectId, { name: "a", target: 100, current: 5, ...input }, TODAY);
    return { projectId, id: r.task.id, state: updateTask(r.state, r.task.id, { autoIncreasedOn: TODAY }, TODAY) };
  };
  const current = (s: MicroWinsState, id: string) => taskById(s, id)?.current;

  it("přičte krok až v 0:01 a za jeden den jen jednou", () => {
    const { state, id } = withAuto({ step: 2 });
    expect(applyAutoIncrease(state, at(6, 23, 59))).toBe(state);
    expect(applyAutoIncrease(state, at(7, 0, 0))).toBe(state);
    const next = applyAutoIncrease(state, at(7, 0, 1));
    expect(current(next, id)).toBe(7);
    expect(applyAutoIncrease(next, at(7, 18, 0))).toBe(next);
  });

  it("dožene dny, kdy byla appka zavřená, a graf má každý den", () => {
    const { state, id } = withAuto();
    const next = applyAutoIncrease(state, at(9, 8, 0));
    expect(current(next, id)).toBe(8);
    expect(next.taskSnapshots.filter((s) => s.taskId === id).map((s) => [s.date, s.percent])).toEqual([
      ["2026-08-06", 5],
      ["2026-08-07", 6],
      ["2026-08-08", 7],
      ["2026-08-09", 8],
    ]);
  });

  it("zastaví se na cíli a po jeho zvednutí nedohání dny, kdy bylo hotovo", () => {
    const { state, id } = withAuto({ target: 6 });
    const done = applyAutoIncrease(state, at(10, 8, 0));
    expect(current(done, id)).toBe(6);
    expect(taskById(done, id)?.completedAt).not.toBeNull();
    const raised = updateTask(done, id, { target: 50 }, "2026-08-10");
    expect(current(applyAutoIncrease(raised, at(11, 8, 0)), id)).toBe(7);
  });

  it("archivovaný projekt stojí a po vrácení nic nedohání", () => {
    const { state, id, projectId } = withAuto();
    const archived = applyAutoIncrease(setProjectArchived(state, projectId, true), at(9, 8, 0));
    expect(current(archived, id)).toBe(5);
    const back = setProjectArchived(archived, projectId, false);
    expect(current(applyAutoIncrease(back, at(10, 8, 0)), id)).toBe(6);
  });

  it("vypnuté nepřičítá a přechází s postupem do prvního podúkolu", () => {
    const { state, id } = withAuto();
    const off = updateTask(state, id, { autoIncreasedOn: null }, TODAY);
    expect(applyAutoIncrease(off, at(9, 8, 0))).toBe(off);

    const split = applyAutoIncrease(carryProgressToSubtask(state, id, TODAY), at(7, 8, 0));
    expect(current(split, id)).toBe(5);
    expect(subtasksOf(split, id)[0].current).toBe(6);
  });
});

describe("procenta úkolů a projektu", () => {
  it("úkol počítá postup jako current / target", () => {
    const { state, projectId } = withProject();
    const r = createTask(state, projectId, { name: "2000", target: 2000, current: 630 }, TODAY);

    expect(Math.round(taskPercent(r.state, r.task) * 10) / 10).toBe(31.5);
    expect(isTaskDone(r.state, r.task)).toBe(false);
  });

  it("projekt je vážený průměr top-level úkolů", () => {
    const { state, projectId } = withProject();
    let s: MicroWinsState = state;
    s = createTask(s, projectId, { name: "a", target: 100, current: 100 }, TODAY).state;
    s = createTask(s, projectId, { name: "b", target: 100, current: 0 }, TODAY).state;

    expect(projectPercent(s, projectId)).toBe(50);
  });

  it("váha úkolu mění jeho podíl", () => {
    const { state, projectId } = withProject();
    let s: MicroWinsState = state;
    s = createTask(s, projectId, { name: "a", target: 100, current: 100, weight: 3 }, TODAY).state;
    s = createTask(s, projectId, { name: "b", target: 100, current: 0, weight: 1 }, TODAY).state;

    expect(projectPercent(s, projectId)).toBe(75);
  });

  it("úkol s podúkoly bere průměr podúkolů", () => {
    const { state, projectId } = withProject();
    const parent = createTask(state, projectId, { name: "kapitola", target: 1 }, TODAY);
    let s = parent.state;
    s = createTask(s, projectId, { name: "a", target: 10, current: 10, parentId: parent.task.id }, TODAY).state;
    s = createTask(s, projectId, { name: "b", target: 10, current: 5, parentId: parent.task.id }, TODAY).state;

    expect(taskPercent(s, parent.task)).toBe(75);
    expect(projectPercent(s, projectId)).toBe(75);
  });

  it("hodnota se ořízne na rozsah 0 až target", () => {
    const { state, projectId } = withProject();
    const r = createTask(state, projectId, { name: "a", target: 100, current: 0 }, TODAY);

    const over = setTaskCurrent(r.state, r.task.id, 500, TODAY);
    expect(tasksOfProject(over, projectId)[0].current).toBe(100);

    const under = setTaskCurrent(r.state, r.task.id, -20, TODAY);
    expect(tasksOfProject(under, projectId)[0].current).toBe(0);
  });

  it("tlačítka +/- posouvají o krok a přepínač dokončí úkol", () => {
    const { state, projectId } = withProject();
    const r = createTask(state, projectId, { name: "a", target: 10, current: 0, step: 2 }, TODAY);

    const plus = adjustTask(r.state, r.task.id, 2, TODAY);
    expect(tasksOfProject(plus, projectId)[0].current).toBe(2);

    const done = toggleTaskDone(plus, r.task.id, TODAY);
    expect(tasksOfProject(done, projectId)[0].current).toBe(10);
    expect(tasksOfProject(done, projectId)[0].completedAt).not.toBeNull();

    const undone = toggleTaskDone(done, r.task.id, TODAY);
    expect(tasksOfProject(undone, projectId)[0].current).toBe(0);
    expect(tasksOfProject(undone, projectId)[0].completedAt).toBeNull();
  });
});

describe("souhrn projektu", () => {
  it("počítá dny, zbývající dny a denní tempo", () => {
    const { state, projectId } = withProject(30);
    const s = createTask(state, projectId, { name: "a", target: 100, current: 66 }, TODAY).state;
    const stats = projectStats(s, projectId, TODAY)!;

    expect(stats.percent).toBe(66);
    expect(stats.daysElapsed).toBe(18); // 19. 7. -> 6. 8.
    expect(stats.daysLeft).toBe(12); // 6. 8. -> 18. 8.
    expect(Math.round(stats.targetPerDay! * 10) / 10).toBe(2.8);
    expect(stats.overdue).toBe(false);
  });

  it("hlásí skluz po termínu", () => {
    const { state, project } = createProject(
      EMPTY_STATE,
      { name: "pozdní", startDate: "2026-07-01", deadline: "2026-08-01" },
      TODAY,
    );
    const s = createTask(state, project.id, { name: "a", target: 10, current: 1 }, TODAY).state;

    expect(projectStats(s, project.id, TODAY)!.overdue).toBe(true);
  });

  it("počítá hotové úkoly", () => {
    const { state, projectId } = withProject();
    let s: MicroWinsState = state;
    s = createTask(s, projectId, { name: "a", target: 10, current: 10 }, TODAY).state;
    s = createTask(s, projectId, { name: "b", target: 10, current: 4 }, TODAY).state;

    const stats = projectStats(s, projectId, TODAY)!;
    expect(stats.tasksDone).toBe(1);
    expect(stats.tasksTotal).toBe(2);
  });
});

/* Projekt na 30 dní (19. 7. - 18. 8.), dokončený 14. 8. Kolečko dní se má
   v ten moment zastavit na 26 a nepočítat dál k termínu. */
describe("kolečko dní", () => {
  const DONE_DAY = "2026-08-14";
  const AFTER = "2026-08-20";

  const finished = () => {
    const { state, projectId } = withProject(30);
    const r = createTask(state, projectId, { name: "a", target: 10, current: 4 }, TODAY);
    return { state: setTaskCurrent(r.state, r.task.id, 10, DONE_DAY), projectId };
  };

  it("rozdělaný projekt ukazuje postup k termínu", () => {
    const { state, projectId } = withProject(30);
    const s = createTask(state, projectId, { name: "a", target: 100, current: 60 }, TODAY).state;

    const ring = dayRing(projectStats(s, projectId, TODAY)!);
    expect(ring.days).toBe(18);
    expect(ring.total).toBe(30);
    expect(Math.round(ring.value)).toBe(60);
  });

  it("na 100 % je prstenec plný a jmenovatel zmizí", () => {
    const { state, projectId } = finished();

    const ring = dayRing(projectStats(state, projectId, DONE_DAY)!);
    expect(ring.value).toBe(100);
    expect(ring.days).toBe(26); // 19. 7. -> 14. 8.
    expect(ring.total).toBe(null);
  });

  it("počet dní se dál nezvyšuje, i když čas běží", () => {
    const { state, projectId } = finished();

    expect(dayRing(projectStats(state, projectId, AFTER)!).days).toBe(26);
    expect(projectStats(state, projectId, AFTER)!.daysElapsed).toBe(32);
  });

  it("po pádu pod stovku a návratu platí pozdější dokončení", () => {
    const { state, projectId } = finished();
    const taskId = state.tasks[0].id;
    const reopened = setTaskCurrent(state, taskId, 5, "2026-08-16");
    const again = setTaskCurrent(reopened, taskId, 10, "2026-08-18");

    const ring = dayRing(projectStats(again, projectId, AFTER)!);
    expect(ring.value).toBe(100);
    expect(ring.days).toBe(30); // 19. 7. -> 18. 8.
  });

  it("bez deadlinu drží nedokončený projekt počet dní bez jmenovatele", () => {
    const { state, projectId } = withProject(null);
    const s = createTask(state, projectId, { name: "a", target: 10, current: 1 }, TODAY).state;

    const ring = dayRing(projectStats(s, projectId, TODAY)!);
    expect(ring.days).toBe(18);
    expect(ring.total).toBe(null);
  });
});

describe("tempo proti kalendáři", () => {
  /* Projekt běží 19. 7. - 18. 8. (30 dní), dnes je 6. 8. = 18. den.
     Očekávaný postup je tedy 60 %; pásmo ±5 bodů kolem něj se nebarví. */
  const paceAt = (current: number, deadlineOffset: number | null = 30) => {
    const { state, projectId } = withProject(deadlineOffset);
    const s = createTask(state, projectId, { name: "a", target: 100, current }, TODAY).state;
    return pace(projectStats(s, projectId, TODAY)!);
  };

  it("bez deadlinu se tempo neřeší", () => {
    expect(paceAt(10, null)).toBe("none");
  });

  it("na plánu i v pásmu kolem něj mlčí", () => {
    expect(paceAt(60)).toBe("none");
    expect(paceAt(56)).toBe("none");
    expect(paceAt(64)).toBe("none");
  });

  it("pozná náskok i skluz", () => {
    expect(paceAt(80)).toBe("ahead");
    expect(paceAt(20)).toBe("behind");
  });

  it("hotový projekt je hotový, i když se k tomu došlo pozdě", () => {
    const { state, project } = createProject(
      EMPTY_STATE,
      { name: "pozdní", startDate: "2026-07-01", deadline: "2026-08-01" },
      TODAY,
    );
    const s = createTask(state, project.id, { name: "a", target: 10, current: 10 }, TODAY).state;

    expect(pace(projectStats(s, project.id, TODAY)!)).toBe("done");
  });

  it("po termínu a nedodělaný je pozdě", () => {
    const { state, project } = createProject(
      EMPTY_STATE,
      { name: "pozdní", startDate: "2026-07-01", deadline: "2026-08-01" },
      TODAY,
    );
    const s = createTask(state, project.id, { name: "a", target: 10, current: 1 }, TODAY).state;

    expect(pace(projectStats(s, project.id, TODAY)!)).toBe("late");
  });
});

describe("historie postupu", () => {
  it("řada dědí poslední známou hodnotu a končí dneškem", () => {
    const { state, projectId } = withProject();
    let s = createTask(state, projectId, { name: "a", target: 100, current: 0 }, "2026-08-01").state;
    s = setTaskCurrent(s, tasksOfProject(s, projectId)[0].id, 40, "2026-08-03");
    s = setTaskCurrent(s, tasksOfProject(s, projectId)[0].id, 66, TODAY);

    const series = progressSeries(s, projectId, TODAY);
    expect(series[0].date).toBe("2026-07-19");
    expect(series.at(-1)).toEqual({ date: TODAY, percent: 66 });
    // 4. a 5. 8. nemají otisk - drží hodnotu ze 3. 8.
    expect(series.find((p) => p.date === "2026-08-05")?.percent).toBe(40);
  });

  it("deník změn ukáže z kolika na kolik a o kolik", () => {
    const { state, projectId } = withProject();
    let s = createTask(state, projectId, { name: "a", target: 100, current: 0 }, "2026-08-01").state;
    s = setTaskCurrent(s, tasksOfProject(s, projectId)[0].id, 62, "2026-08-03");
    s = setTaskCurrent(s, tasksOfProject(s, projectId)[0].id, 65, "2026-08-04");

    const changes = dailyChanges(s, projectId, TODAY);
    expect(changes[0].date).toBe("2026-08-04");
    expect(changes[0].from).toBe(62);
    expect(changes[0].to).toBe(65);
    expect(changes[0].delta).toBe(3);
  });

  it("dnešní přírůstek se počítá proti včerejšku", () => {
    const { state, projectId } = withProject();
    let s = createTask(state, projectId, { name: "a", target: 100, current: 60 }, "2026-08-05").state;
    s = setTaskCurrent(s, tasksOfProject(s, projectId)[0].id, 66, TODAY);

    expect(projectStats(s, projectId, TODAY)!.deltaToday).toBe(6);
  });
});

describe("seznam projektů", () => {
  it("filtry oddělí rozpracované, hotové i archiv", () => {
    let s: MicroWinsState = EMPTY_STATE;
    const a = createProject(s, { name: "hotový", startDate: "2026-07-01" }, TODAY);
    s = createTask(a.state, a.project.id, { name: "x", target: 1, current: 1 }, TODAY).state;
    const b = createProject(s, { name: "rozdělaný", startDate: "2026-07-01" }, TODAY);
    s = createTask(b.state, b.project.id, { name: "y", target: 10, current: 2 }, TODAY).state;

    expect(filterProjects(s, "done", TODAY).map((p) => p.name)).toEqual(["hotový"]);
    expect(filterProjects(s, "active", TODAY).map((p) => p.name)).toEqual(["rozdělaný"]);
    expect(filterProjects(s, "all", TODAY)).toHaveLength(2);
  });

  it("řazení podle postupu dá nejdál dotažený projekt první", () => {
    let s: MicroWinsState = EMPTY_STATE;
    const a = createProject(s, { name: "A" }, TODAY);
    s = createTask(a.state, a.project.id, { name: "x", target: 10, current: 2 }, TODAY).state;
    const b = createProject(s, { name: "B" }, TODAY);
    s = createTask(b.state, b.project.id, { name: "y", target: 10, current: 9 }, TODAY).state;

    const sorted = sortProjects(s, s.projects, "progress");
    expect(sorted[0].name).toBe("B");
  });

  it("smazání projektu odklidí úkoly i otisky", () => {
    const { state, projectId } = withProject();
    const s = createTask(state, projectId, { name: "a", target: 10 }, TODAY).state;
    const after = deleteProject(s, projectId);

    expect(after.projects).toHaveLength(0);
    expect(after.tasks).toHaveLength(0);
    expect(after.snapshots).toHaveLength(0);
  });

  it("smazání úkolu vezme s sebou podúkoly", () => {
    const { state, projectId } = withProject();
    const parent = createTask(state, projectId, { name: "p", target: 1 }, TODAY);
    const s = createTask(
      parent.state,
      projectId,
      { name: "c", target: 1, parentId: parent.task.id },
      TODAY,
    ).state;

    expect(deleteTask(s, parent.task.id, TODAY).tasks).toHaveLength(0);
  });

  it("přesun úkolu prohodí pořadí", () => {
    const { state, projectId } = withProject();
    let s = createTask(state, projectId, { name: "první", target: 1 }, TODAY).state;
    s = createTask(s, projectId, { name: "druhý", target: 1 }, TODAY).state;

    const moved = moveTask(s, tasksOfProject(s, projectId)[1].id, -1);
    expect(tasksOfProject(moved, projectId).map((t) => t.name)).toEqual(["druhý", "první"]);
  });

  it("přejmenování a změna cíle úkolu drží hodnotu v rozsahu", () => {
    const { state, projectId } = withProject();
    const r = createTask(state, projectId, { name: "a", target: 100, current: 80 }, TODAY);
    const after = updateTask(r.state, r.task.id, { target: 50 }, TODAY);

    expect(tasksOfProject(after, projectId)[0].current).toBe(50);
    expect(projectPercent(after, projectId)).toBe(100);
  });
});

describe("desetinná čísla v úkolech", () => {
  it("cíl, hodnota a krok smí být desetinné, váha se zaokrouhlí", () => {
    const { state, projectId } = withProject();
    const r = createTask(
      state,
      projectId,
      { name: "a", target: 20.6, current: 13.6, step: 0.5, weight: 1.5 },
      TODAY,
    );

    expect(r.task.target).toBe(20.6);
    expect(r.task.current).toBe(13.6);
    expect(r.task.step).toBe(0.5);
    expect(r.task.weight).toBe(2);
  });

  it("krok 0,1 desetkrát dá přesně 1 (žádné 0,9999999999999999)", () => {
    const { state, projectId } = withProject();
    const r = createTask(state, projectId, { name: "a", target: 5, step: 0.1 }, TODAY);
    let s = r.state;
    for (let i = 0; i < 10; i++) s = adjustTask(s, r.task.id, 0.1, TODAY);

    expect(tasksOfProject(s, projectId)[0].current).toBe(1);
  });

  it("krok 0 nebo záporný spadne na 1", () => {
    const { state, projectId } = withProject();
    const r = createTask(state, projectId, { name: "a", target: 5, step: 0 }, TODAY);
    const after = updateTask(r.state, r.task.id, { step: -2 }, TODAY);

    expect(r.task.step).toBe(1);
    expect(tasksOfProject(after, projectId)[0].step).toBe(1);
  });

  it("cíl pod jedničku nebo nesmysl spadne na 1", () => {
    const { state, projectId } = withProject();
    const r = createTask(state, projectId, { name: "a", target: 0.2 }, TODAY);

    expect(r.task.target).toBe(1);
    expect(isBinaryTask(r.state, r.task)).toBe(true);
  });

  it("úkol s podúkoly zaškrtávátko není - řídí ho podúkoly", () => {
    const { state, projectId } = withProject();
    const parent = createTask(state, projectId, { name: "p", target: 1 }, TODAY);
    const s = createTask(
      parent.state,
      projectId,
      { name: "c", target: 1, parentId: parent.task.id },
      TODAY,
    ).state;

    expect(isBinaryTask(s, taskById(s, parent.task.id)!)).toBe(false);
    expect(subtaskCounts(s, parent.task.id)).toEqual({ done: 0, total: 1 });
  });
});

describe("ruční pořadí přetažením", () => {
  function threeProjects() {
    let s = EMPTY_STATE;
    for (const name of ["a", "b", "c"]) {
      s = createProject(s, { name, startDate: "2026-07-19" }, TODAY).state;
    }
    return s;
  }

  const names = (s: MicroWinsState) => sortProjects(s, s.projects, "custom").map((p) => p.name);

  it("projekt přetažený na konec se tam uloží", () => {
    const s = threeProjects();
    const ids = sortProjects(s, s.projects, "custom").map((p) => p.id);
    const after = reorderProjects(s, [ids[1], ids[2], ids[0]]);

    expect(names(after)).toEqual(["b", "c", "a"]);
    expect(after.projects.map((p) => p.order).sort()).toEqual([0, 1, 2]);
  });

  it("skryté projekty zůstanou na svých místech", () => {
    const s = threeProjects();
    const ids = sortProjects(s, s.projects, "custom").map((p) => p.id);
    // Vidět jsou jen "a" a "c" (filtr schoval "b"), prohodí se mezi sebou.
    const after = reorderProjects(s, [ids[2], ids[0]]);

    expect(names(after)).toEqual(["c", "b", "a"]);
  });

  it("úkoly se přetahují jen mezi sourozenci", () => {
    const { state, projectId } = withProject();
    let s = createTask(state, projectId, { name: "první", target: 1 }, TODAY).state;
    s = createTask(s, projectId, { name: "druhý", target: 1 }, TODAY).state;
    const parent = tasksOfProject(s, projectId)[0];
    s = createTask(s, projectId, { name: "pod", target: 1, parentId: parent.id }, TODAY).state;

    const top = tasksOfProject(s, projectId).map((t) => t.id);
    const after = reorderTasks(s, [top[1], top[0]]);

    expect(tasksOfProject(after, projectId).map((t) => t.name)).toEqual(["druhý", "první"]);
    // Podúkol zůstal pod svým rodičem a nezamíchal se do horní úrovně.
    expect(subtasksOf(after, parent.id).map((t) => t.name)).toEqual(["pod"]);
  });

  it("neznámá id pořadí nerozhází", () => {
    const s = threeProjects();
    expect(names(reorderProjects(s, ["nic", "taky nic"]))).toEqual(["a", "b", "c"]);
  });
});

describe("souhrn napříč projekty", () => {
  it("spočítá projekty, úkoly i dnešní přírůstek", () => {
    let s: MicroWinsState = EMPTY_STATE;
    const a = createProject(s, { name: "A", startDate: "2026-08-01" }, TODAY);
    s = createTask(a.state, a.project.id, { name: "x", target: 10, current: 5 }, "2026-08-05").state;
    s = setTaskCurrent(s, s.tasks[0].id, 8, TODAY);

    const p = portfolioStats(s, TODAY);
    expect(p.projects).toBe(1);
    expect(p.tasksTotal).toBe(1);
    expect(p.avgPercent).toBe(80);
    expect(p.todayDelta).toBe(30);
  });
});

describe("posun projektů za období", () => {
  it("vrátí jen projekty, kde se za období něco změnilo", () => {
    let s: MicroWinsState = EMPTY_STATE;
    const a = createProject(s, { name: "hýbe se", startDate: "2026-06-01" }, "2026-06-01");
    s = createTask(a.state, a.project.id, { name: "x", target: 10, current: 2 }, "2026-06-01").state;
    // Postup před týdnem, pak ještě jednou dnes.
    s = setTaskCurrent(s, s.tasks[0].id, 4, "2026-07-20");
    s = setTaskCurrent(s, s.tasks[0].id, 7, TODAY);

    const b = createProject(s, { name: "stojí", startDate: "2026-06-01" }, "2026-06-01");
    s = createTask(b.state, b.project.id, { name: "y", target: 10, current: 5 }, "2026-06-01").state;

    const week = projectMovements(s, "week", TODAY);
    expect(week.map((m) => m.project.name)).toEqual(["hýbe se"]);
    // Za týden se hnulo jen z 40 % na 70 %.
    expect(week[0].from).toBe(40);
    expect(week[0].to).toBe(70);
    expect(week[0].delta).toBe(30);
  });

  it("delší období bere postup od svého začátku", () => {
    let s: MicroWinsState = EMPTY_STATE;
    const a = createProject(s, { name: "A", startDate: "2026-06-01" }, "2026-06-01");
    s = createTask(a.state, a.project.id, { name: "x", target: 10, current: 2 }, "2026-06-01").state;
    s = setTaskCurrent(s, s.tasks[0].id, 4, "2026-07-20");
    s = setTaskCurrent(s, s.tasks[0].id, 7, TODAY);

    // Měsíc zpět (2026-07-07) byl projekt pořád na 20 %, čtvrtletí zpět neexistoval.
    expect(projectMovements(s, "month", TODAY)[0]).toMatchObject({ from: 20, to: 70, delta: 50 });
    expect(projectMovements(s, "quarter", TODAY)[0]).toMatchObject({ from: 0, to: 70, delta: 70 });
  });

  it("řadí od největšího posunu a archivované vynechá", () => {
    let s: MicroWinsState = EMPTY_STATE;
    const a = createProject(s, { name: "malý", startDate: "2026-08-01" }, "2026-08-01");
    s = createTask(a.state, a.project.id, { name: "x", target: 10, current: 0 }, "2026-08-01").state;
    const b = createProject(s, { name: "velký", startDate: "2026-08-01" }, "2026-08-01");
    s = createTask(b.state, b.project.id, { name: "y", target: 10, current: 0 }, "2026-08-01").state;

    s = setTaskCurrent(s, s.tasks[0].id, 2, TODAY);
    s = setTaskCurrent(s, s.tasks[1].id, 9, TODAY);

    expect(projectMovements(s, "week", TODAY).map((m) => m.project.name)).toEqual([
      "velký",
      "malý",
    ]);

    const archived = {
      ...s,
      projects: s.projects.map((p) =>
        p.name === "velký" ? { ...p, archivedAt: `${TODAY}T10:00:00.000Z` } : p,
      ),
    };
    expect(projectMovements(archived, "week", TODAY).map((m) => m.project.name)).toEqual(["malý"]);
  });

  it("pokles hlásí jako záporný posun", () => {
    let s: MicroWinsState = EMPTY_STATE;
    const a = createProject(s, { name: "A", startDate: "2026-07-01" }, "2026-07-01");
    s = createTask(a.state, a.project.id, { name: "x", target: 10, current: 8 }, "2026-07-01").state;
    s = setTaskCurrent(s, s.tasks[0].id, 3, TODAY);

    const [m] = projectMovements(s, "week", TODAY);
    expect(m.delta).toBe(-50);
  });
});

describe("schovaný projekt", () => {
  it("nekreslí se mezi projekty ani do součtů, úkoly v něm ale žijí dál", () => {
    let s: MicroWinsState = EMPTY_STATE;
    const open = createProject(s, { name: "běžný", startDate: "2026-08-01" }, TODAY);
    s = createTask(open.state, open.project.id, { name: "x", target: 10, current: 5 }, TODAY).state;
    const secret = createProject(
      s,
      { name: "nápad", startDate: "2026-08-01", hidden: true },
      TODAY,
    );
    s = createTask(secret.state, secret.project.id, { name: "y", target: 10, current: 10 }, TODAY)
      .state;

    expect(filterProjects(s, "all", TODAY).map((p) => p.name)).toEqual(["běžný"]);
    // Ani v archivu - schovaný projekt do seznamu prostě nepatří.
    expect(filterProjects(s, "archived", TODAY)).toEqual([]);
    expect(portfolioStats(s, TODAY)).toMatchObject({ projects: 1, tasksTotal: 1 });

    // Úkol uvnitř se počítá normálně, jen projekt není vidět.
    expect(projectPercent(s, secret.project.id)).toBe(100);
    expect(isTaskDone(s, s.tasks.find((t) => t.name === "y")!)).toBe(true);
  });

  it("odschování ho vrátí mezi ostatní", () => {
    const { state, project } = createProject(EMPTY_STATE, { name: "nápad", hidden: true }, TODAY);
    const shown = updateProject(state, project.id, { hidden: false });

    expect(filterProjects(shown, "all", TODAY).map((p) => p.name)).toEqual(["nápad"]);
  });
});

/* Atomizér rozsekává úkol na stále menší kusy, takže strom bývá hluboký -
   dvě patra už nejsou výjimka, ale běžný stav. */
describe("rozsekaný úkol", () => {
  /** Kapitola → části a, b → pod částí a ještě a1 a a2. */
  function tree() {
    const { state, projectId } = withProject();
    const root = createTask(state, projectId, { name: "kapitola", target: 1 }, TODAY);
    const a = createTask(root.state, projectId, { name: "a", target: 1, parentId: root.task.id }, TODAY);
    const b = createTask(a.state, projectId, { name: "b", target: 1, parentId: root.task.id }, TODAY);
    const a1 = createTask(b.state, projectId, { name: "a1", target: 1, parentId: a.task.id }, TODAY);
    const a2 = createTask(a1.state, projectId, { name: "a2", target: 1, parentId: a.task.id }, TODAY);
    return {
      state: a2.state,
      projectId,
      ids: { root: root.task.id, a: a.task.id, b: b.task.id, a1: a1.task.id },
    };
  }

  it("potomci jdou do hloubky, atomy jsou listy", () => {
    const { state, ids } = tree();

    expect(descendantsOf(state, ids.root).map((t) => t.name)).toEqual(["a", "a1", "a2", "b"]);
    expect(leavesOf(state, ids.root).map((t) => t.name)).toEqual(["a1", "a2", "b"]);
    // Nerozsekaný úkol je atomem sám sobě - jinak by hlásil "hotovo 0 z 0".
    expect(leavesOf(state, ids.b).map((t) => t.name)).toEqual(["b"]);
  });

  it("smazání vezme celý podstrom, ne jen první patro", () => {
    const { state, ids } = tree();

    const after = deleteTask(state, ids.a, TODAY);
    expect(after.tasks.map((t) => t.name)).toEqual(["kapitola", "b"]);
  });

  it("odškrtnutý atom posouvá procenta až nahoru", () => {
    const { state, projectId, ids } = tree();

    const s = toggleTaskDone(state, ids.a1, TODAY);
    expect(taskPercent(s, taskById(s, ids.a)!)).toBe(50);
    expect(taskPercent(s, taskById(s, ids.root)!)).toBe(25);
    expect(projectPercent(s, projectId)).toBe(25);
  });

  it("kus se dá převěsit pod jiný - i s tím, co pod ním visí", () => {
    const { state, ids } = tree();

    const moved = reparentTask(state, ids.a, ids.b, TODAY);
    expect(taskById(moved, ids.a)!.parentId).toBe(ids.b);
    expect(subtasksOf(moved, ids.root).map((t) => t.name)).toEqual(["b"]);
    // Vnoučata jdou s ním, visí na svém rodiči.
    expect(leavesOf(moved, ids.root).map((t) => t.name)).toEqual(["a1", "a2"]);
  });

  it("převěšení nahoru pod projekt z kusu udělá samostatný úkol", () => {
    const { state, projectId, ids } = tree();

    const up = reparentTask(state, ids.a, null, TODAY);
    expect(taskById(up, ids.a)!.parentId).toBe(null);
    expect(tasksOfProject(up, projectId).map((t) => t.name)).toEqual(["kapitola", "a"]);
    // Nový sourozenec jde na konec, ne mezi ty, co už pořadí mají.
    expect(taskById(up, ids.a)!.order).toBe(1);
  });

  it("do sebe ani do svého potomka to nejde - strom by se zacyklil", () => {
    const { state, ids } = tree();

    expect(reparentTask(state, ids.a, ids.a, TODAY)).toBe(state);
    expect(reparentTask(state, ids.a, ids.a1, TODAY)).toBe(state);
    // Tam, kde už visí, se taky nic nemění.
    expect(reparentTask(state, ids.a, ids.root, TODAY)).toBe(state);
  });

  it("do cizího projektu se kus nepřevěsí", () => {
    const { state, ids } = tree();
    const other = createProject(state, { name: "jinde" }, TODAY);
    const host = createTask(other.state, other.project.id, { name: "host", target: 1 }, TODAY);

    expect(reparentTask(host.state, ids.a, host.task.id, TODAY)).toBe(host.state);
  });
});

describe("statistiky úkolu", () => {
  /* Založení i dokončení úkolu se razítkuje podle hodinek, ne podle `today`.
     `at` posune hodinky na daný den a ten den vrátí jako `today` akce. */
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const at = (day: string) => {
    vi.setSystemTime(new Date(`${day}T10:00:00`));
    return day;
  };
  const diary = (s: MicroWinsState, taskId: string) =>
    taskDailyChanges(s, taskId, TODAY).map((c) => [c.date, c.from, c.to]);

  it("graf a deník patří úkolu, ne průměru projektu", () => {
    const { state, projectId } = withProject();
    const a = createTask(state, projectId, { name: "a", target: 100 }, at("2026-08-01"));
    const b = createTask(a.state, projectId, { name: "b", target: 100 }, at("2026-08-01"));
    let s = setTaskCurrent(b.state, a.task.id, 40, at("2026-08-03"));
    s = setTaskCurrent(s, b.task.id, 90, at("2026-08-04"));
    s = setTaskCurrent(s, a.task.id, 60, at(TODAY));

    const series = taskProgressSeries(s, a.task.id, TODAY);
    // 4. 8. se hnul jen úkol b - úkol a drží svých 40 %.
    expect(series.find((p) => p.date === "2026-08-04")?.percent).toBe(40);
    expect(series.at(-1)).toEqual({ date: TODAY, percent: 60 });
    expect(diary(s, a.task.id)).toEqual([
      [TODAY, 40, 60],
      ["2026-08-03", 0, 40],
    ]);
    // Projekt je průměr obou úkolů - úkol a ho nesmí převzít.
    expect(projectPercent(s, projectId)).toBe(75);
    expect(taskStats(s, a.task.id, TODAY)!.percent).toBe(60);
  });

  it("první den úkolu roste od nuly, stejně jako „+X % dnes“", () => {
    const { state, projectId } = withProject();
    const r = createTask(state, projectId, { name: "a", target: 10 }, at("2026-08-05"));
    const first = setTaskCurrent(r.state, r.task.id, 3, "2026-08-05");
    const s = setTaskCurrent(first, r.task.id, 5, at(TODAY));

    expect(taskDeltaToday(first, taskById(first, r.task.id)!, "2026-08-05")).toBe(30);
    expect(diary(s, r.task.id)).toEqual([
      [TODAY, 30, 50],
      ["2026-08-05", 0, 30],
    ]);
  });

  it("starší úkol bez historie si skok z nuly nevymyslí", () => {
    const { state, projectId } = withProject();
    const r = createTask(state, projectId, { name: "a", target: 10, current: 4 }, at("2026-07-20"));
    // Úkol z doby před otisky: založený dávno a bez jediného řádku historie.
    const legacy: MicroWinsState = { ...r.state, taskSnapshots: [] };

    expect(taskProgressSeries(legacy, r.task.id, TODAY)).toEqual([{ date: TODAY, percent: 40 }]);
    expect(diary(legacy, r.task.id)).toEqual([]);

    const s = setTaskCurrent(legacy, r.task.id, 6, at(TODAY));
    expect(taskProgressSeries(s, r.task.id, TODAY)[0]).toEqual({ date: "2026-08-05", percent: 40 });
    expect(diary(s, r.task.id)).toEqual([[TODAY, 40, 60]]);
  });

  it("kolečko dní běží od založení k termínu úkolu, ne od startu projektu", () => {
    const { state, projectId } = withProject(30);
    const r = createTask(
      state,
      projectId,
      { name: "a", target: 10, current: 2, dueDate: "2026-08-11" },
      at("2026-08-01"),
    );

    expect(taskDayRing(taskStats(r.state, r.task.id, TODAY)!)).toEqual({
      value: 50,
      days: 5,
      total: 10,
    });
  });

  it("hotový úkol zastaví kolečko dní v den dokončení", () => {
    const { state, projectId } = withProject();
    const r = createTask(
      state,
      projectId,
      { name: "a", target: 10, current: 2, dueDate: "2026-08-11" },
      at("2026-08-01"),
    );
    const s = setTaskCurrent(r.state, r.task.id, 10, at("2026-08-04"));

    expect(taskDayRing(taskStats(s, r.task.id, "2026-08-20")!)).toEqual({
      value: 100,
      days: 3,
      total: null,
    });
  });

  it("úkol s podúkoly bere postup i den dokončení z vlastní historie", () => {
    const { state, projectId } = withProject();
    const parent = createTask(state, projectId, { name: "kapitola", target: 1 }, at("2026-08-01"));
    const child = createTask(
      parent.state,
      projectId,
      { name: "a", target: 2, parentId: parent.task.id },
      at("2026-08-01"),
    );
    let s = setTaskCurrent(child.state, child.task.id, 1, at("2026-08-02"));
    s = setTaskCurrent(s, child.task.id, 2, at("2026-08-05"));

    expect(diary(s, parent.task.id)).toEqual([
      ["2026-08-05", 50, 100],
      ["2026-08-02", 0, 50],
    ]);
    expect(taskDayRing(taskStats(s, parent.task.id, "2026-08-20")!).days).toBe(4);
  });
});

describe("buňky mapy atomů", () => {
  function withRoot() {
    const { state, projectId } = withProject();
    const root = createTask(state, projectId, { name: "Web", target: 1 }, TODAY);
    return { state: root.state, projectId, root: root.task };
  }

  it("bez uložené volby rozhodne cíl, kus s podúkoly má procenta z nich", () => {
    const { state, projectId, root } = withRoot();
    const count = createTask(state, projectId, { name: "Stránky", target: 6, parentId: root.id }, TODAY);

    expect(trackerOf(count.state, count.task)).toBe("count");
    expect(trackerOf(count.state, root)).toBe("parent");
  });

  it("poznámka se do procent ani do atomů nepočítá", () => {
    const { state, projectId, root } = withRoot();
    const a = createTask(state, projectId, { name: "A", target: 1, current: 1, parentId: root.id }, TODAY);
    const note = createTask(a.state, projectId, { name: "Pozn.", parentId: root.id }, TODAY);
    const next = updateTask(note.state, note.task.id, { tracker: "none", weight: 0 }, TODAY);

    expect(taskPercent(next, taskById(next, root.id)!)).toBe(100);
    expect(atomsOf(next, root.id).map((t) => t.name)).toEqual(["A"]);
  });

  it("pod poznámkou vznikne kus - z poznámky je zase normální kus s vahou", () => {
    const { state, projectId, root } = withRoot();
    const note = createTask(state, projectId, { name: "Pozn.", parentId: root.id }, TODAY);
    const noted = updateTask(note.state, note.task.id, { tracker: "none", weight: 0 }, TODAY);
    const child = createTask(noted, projectId, { name: "Krok", parentId: note.task.id }, TODAY);
    const promoted = taskById(child.state, note.task.id)!;

    expect(promoted.tracker).toBeUndefined();
    expect(promoted.weight).toBe(1);
  });

  it("posun buňky nepíše historii a srovnání ho smaže celé mapě", () => {
    const { state, projectId, root } = withRoot();
    const child = createTask(state, projectId, { name: "A", parentId: root.id }, TODAY);
    const moved = setTaskMapOffset(child.state, child.task.id, { x: 40.4, y: -12 });

    expect(taskById(moved, child.task.id)!.mapOffset).toEqual({ x: 40, y: -12 });
    expect(moved.taskSnapshots).toBe(child.state.taskSnapshots);
    expect(moved.snapshots).toBe(child.state.snapshots);

    const tidy = clearTaskMap(moved, root.id);
    expect(taskById(tidy, child.task.id)!.mapOffset).toBeUndefined();
    // Nulový posun se neukládá vůbec.
    expect(taskById(setTaskMapOffset(moved, child.task.id, { x: 0, y: 0 }), child.task.id)!.mapOffset).toBeUndefined();
  });
});

describe("první podúkol a vlastní postup úkolu", () => {
  const DAY = "2026-09-30";

  /** Úkol "Kliky" s postupem 50 / 250, zatím bez podúkolů. */
  function klikyState() {
    const p = createProject(EMPTY_STATE, { name: "Fitness" }, DAY);
    const t = createTask(p.state, p.project.id, { name: "Kliky", target: 250, current: 50, unit: "ks", step: 10 }, DAY);
    return { state: t.state, projectId: p.project.id, task: t.task };
  }

  /* Hlášená chyba: 50 / 250, přidám podúkol - a úkol spadne na 0 % a ukazuje
     jen "0 / 1 podúkolů". Úkol s podúkoly počítá procenta jen z nich. */
  it("bez převodu první podúkol vlastní postup přebije - tak to bylo", () => {
    const { state, projectId, task } = klikyState();
    const sub = createTask(state, projectId, { name: "Strečink", target: 1, parentId: task.id }, DAY);

    expect(taskPercent(sub.state, taskById(sub.state, task.id)!)).toBe(0);
  });

  it("s převodem se 50 / 250 stane prvním podúkolem a procenta nespadnou na nulu", () => {
    const { state, projectId, task } = klikyState();
    const sub = createTask(
      state,
      projectId,
      { name: "Strečink", target: 1, parentId: task.id, keepParentProgress: true },
      DAY,
    );
    const children = subtasksOf(sub.state, task.id);

    expect(children.map((c) => c.name)).toEqual(["Kliky", "Strečink"]);
    expect(children[0]).toMatchObject({ current: 50, target: 250, unit: "ks", step: 10 });
    // 20 % a 0 % v průměru - poctivě, úkol má teď dva kusy.
    expect(taskPercent(sub.state, taskById(sub.state, task.id)!)).toBe(10);
    // Vrácená hodnota je nový podúkol, ne ten převedený.
    expect(sub.task.name).toBe("Strečink");
  });

  it("u dalšího podúkolu se už nic nepřevádí", () => {
    const { state, projectId, task } = klikyState();
    const first = createTask(state, projectId, { name: "A", target: 1, parentId: task.id, keepParentProgress: true }, DAY);
    const second = createTask(first.state, projectId, { name: "B", target: 1, parentId: task.id, keepParentProgress: true }, DAY);

    expect(subtasksOf(second.state, task.id).map((c) => c.name)).toEqual(["Kliky", "A", "B"]);
  });

  it("úkol bez postupu nemá co převádět", () => {
    const p = createProject(EMPTY_STATE, { name: "X" }, DAY);
    const t = createTask(p.state, p.project.id, { name: "Nula", target: 250 }, DAY);

    expect(hasOwnProgress(t.state, t.task)).toBe(false);
    expect(carryProgressToSubtask(t.state, t.task.id, DAY)).toBe(t.state);
  });

  /* Vlastní hodnoty rodiče zůstávají - smazáním podúkolů se úkol vrátí
     ke svým 50 / 250, jako by se nic nestalo. */
  it("po smazání podúkolů je úkol zpátky na svém postupu", () => {
    const { state, projectId, task } = klikyState();
    const sub = createTask(state, projectId, { name: "S", target: 1, parentId: task.id, keepParentProgress: true }, DAY);
    let next = sub.state;
    for (const child of subtasksOf(next, task.id)) next = deleteTask(next, child.id, DAY);

    expect(taskPercent(next, taskById(next, task.id)!)).toBe(20);
  });

  it("odškrtnutý úkol se převede jako hotový podúkol", () => {
    const p = createProject(EMPTY_STATE, { name: "X" }, DAY);
    const t = createTask(p.state, p.project.id, { name: "Zavolat", target: 1, current: 1 }, DAY);
    const sub = createTask(t.state, p.project.id, { name: "Poslat mail", target: 1, parentId: t.task.id, keepParentProgress: true }, DAY);

    expect(taskPercent(sub.state, taskById(sub.state, t.task.id)!)).toBe(50);
  });

  /* Stejná chyba jinudy: kus přetažený v mapě atomů pod úkol s postupem z něj
     udělal rodiče a 50 / 250 z procent zmizelo. */
  it("kus převěšený pod úkol s postupem ho taky nesmaže", () => {
    const { state, projectId, task } = klikyState();
    const other = createTask(state, projectId, { name: "Dřepy", target: 10 }, DAY);
    const piece = createTask(other.state, projectId, { name: "Kus", target: 1, parentId: other.task.id }, DAY);

    const moved = reparentTask(piece.state, piece.task.id, task.id, DAY);

    expect(subtasksOf(moved, task.id).map((c) => c.name)).toEqual(["Kliky", "Kus"]);
    expect(taskPercent(moved, taskById(moved, task.id)!)).toBe(10);
  });
});

describe("z čeho se počítá úkol s podúkoly", () => {
  const DAY = "2026-09-30";

  /** Kliky 50 / 250 (20 %) a pod nimi jeden hotový a jeden nehotový podúkol (50 %). */
  function mixed() {
    const p = createProject(EMPTY_STATE, { name: "Fitness" }, DAY);
    const t = createTask(p.state, p.project.id, { name: "Kliky", target: 250, current: 50 }, DAY);
    const a = createTask(t.state, p.project.id, { name: "A", target: 1, current: 1, parentId: t.task.id }, DAY);
    const b = createTask(a.state, p.project.id, { name: "B", target: 1, parentId: t.task.id }, DAY);
    return { state: b.state, id: t.task.id };
  }

  const percentOf = (state: MicroWinsState, id: string) => taskPercent(state, taskById(state, id)!);

  it("bez volby se s podúkoly počítá z podúkolů - jako dřív", () => {
    const { state, id } = mixed();
    expect(progressSourceOf(state, taskById(state, id)!)).toBe("subtasks");
    expect(percentOf(state, id)).toBe(50);
  });

  it("obojí je průměr čísel a podúkolů", () => {
    const { state, id } = mixed();
    const both = updateTask(state, id, { progressFrom: "both" }, DAY);
    const task = taskById(both, id)!;

    expect(ownPercent(task)).toBe(20);
    expect(subtasksPercent(both, task)).toBe(50);
    expect(percentOf(both, id)).toBe(35);
  });

  it("jen čísla podúkoly do procent nepouští", () => {
    const { state, id } = mixed();
    expect(percentOf(updateTask(state, id, { progressFrom: "own" }, DAY), id)).toBe(20);
  });

  it("úkol bez podúkolů má vždycky jen čísla, ať je volba jakákoli", () => {
    const p = createProject(EMPTY_STATE, { name: "X" }, DAY);
    const t = createTask(p.state, p.project.id, { name: "Kliky", target: 250, current: 50 }, DAY);
    const both = updateTask(t.state, t.task.id, { progressFrom: "both" }, DAY);

    expect(progressSourceOf(both, taskById(both, t.task.id)!)).toBe("own");
    expect(percentOf(both, t.task.id)).toBe(20);
  });

  /* Podúkoly se samými nulovými vahami nemají z čeho průměrovat - úkol pak
     řídí čísla, jinak by navždy visel na nule. Platí i pro "obojí". */
  it("podúkoly bez váhy předají slovo číslům", () => {
    const p = createProject(EMPTY_STATE, { name: "X" }, DAY);
    const t = createTask(p.state, p.project.id, { name: "Kliky", target: 250, current: 50 }, DAY);
    const sub = createTask(t.state, p.project.id, { name: "Poznámka", target: 1, weight: 0, parentId: t.task.id }, DAY);
    const both = updateTask(sub.state, t.task.id, { progressFrom: "both" }, DAY);

    expect(percentOf(sub.state, t.task.id)).toBe(20);
    expect(percentOf(both, t.task.id)).toBe(20);
  });

  it("přepnutí zdroje pohne procenty projektu a zapíše otisk", () => {
    const { state, id } = mixed();
    const both = updateTask(state, id, { progressFrom: "both" }, DAY);
    const projectId = taskById(both, id)!.projectId;

    expect(projectPercent(both, projectId)).toBe(35);
    expect(both.snapshots.find((s) => s.projectId === projectId && s.date === DAY)?.percent).toBe(35);
  });
});
