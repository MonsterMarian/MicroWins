"use client";

import * as React from "react";
import Link from "next/link";
import {
  ChevronsDownUp,
  ChevronsUpDown,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from "lucide-react";
import { Button, buttonVariants } from "@/designs/v2/ui/button";
import { Card, CardContent } from "@/designs/v2/ui/card";
import { Dialog } from "@/designs/v2/ui/dialog";
import { HoldButton } from "@/designs/v2/ui/hold-button";
import { Field, Input, Select } from "@/components/ui/input";
import { ProgressBar } from "@/designs/v2/ui/progress";
import { EntityIcon } from "@/designs/v2/ui/icon-picker";
import { SwitchRow } from "@/designs/v2/ui/switch-row";
import { Choice } from "@/designs/v2/ui/choice";
import { useStore } from "@/components/providers/store-provider";
import { tapFeedback } from "@/lib/native";
import {
  atomsOf,
  descendantsOf,
  displayPercent,
  isTaskDone,
  projectById,
  subtasksOf,
  taskPercent,
  tasksOfProject,
} from "@/lib/projects";
import type { MicroWinsState, Task } from "@/lib/types";
import { plural } from "@/lib/utils";
import { AtomCanvas } from "@/designs/v2/atoms/atom-canvas";
import { AtomEditor } from "@/designs/v2/atoms/atom-editor";

/**
 * Atomizér - rozsekání úkolu na stále menší kusy.
 *
 * Nahoře je posouvací lišta úkolů, pod ní mapa jednoho z nich: nahoře úkol,
 * pod ním jeho části, pod nimi ještě menší části, až dolů k atomům, které se
 * dají jen odškrtnout.
 *
 * Žádná vlastní data: atom **je** podúkol, jak ho appka zná odjakživa. Díky
 * tomu se rozsekání rovnou počítá do procent úkolu i projektu a hotový atom
 * posouvá postup - kdyby měl atomizér vlastní strukturu, žil by každý úkol
 * dvakrát a čísla by si odporovala.
 *
 * Mapa se kreslí jako graf na plátně (`atom-canvas.tsx`), ne odsazeným
 * seznamem: rozsekaný úkol se čte jako strom, ne jako odrážky.
 */
export function AtomsPanel() {
  const { state } = useStore();
  const [selected, setSelected] = React.useState<string | null>(null);
  const [creating, setCreating] = React.useState(false);

  /* V liště jsou úkoly nejvyšší úrovně ze všech neodložených projektů - to jsou
     ty celky, které se rozsekávají. Podúkoly v ní nejsou, ty už jsou uvnitř. */
  const tasks = React.useMemo(() => topTasks(state), [state]);
  const current = tasks.find((t) => t.id === selected) ?? tasks[0] ?? null;

  return (
    <div className="flex flex-col gap-3">
      {tasks.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="text-sm font-medium">Zatím není co rozsekávat</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Atomizér krájí úkoly na menší kusy. Nemusíš kvůli tomu nic chystat jinde - založ
              úkol rovnou tady, klidně do projektu, který nikde jinde nebude svítit.
            </p>
            <Button size="sm" onClick={() => setCreating(true)}>
              <Plus /> Nový úkol
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <TaskStrip
            tasks={tasks}
            current={current}
            onPick={setSelected}
            onNew={() => setCreating(true)}
          />
          {current ? <AtomMap key={current.id} task={current} /> : null}
        </>
      )}

      <NewTaskDialog open={creating} onOpenChange={setCreating} onCreated={setSelected} />
    </div>
  );
}

/**
 * Nový úkol k rozsekání - i s projektem, když pro něj ještě žádný není.
 *
 * Projekt se dá založit **schovaný**: nápad, který se teprve krájí, nemusí
 * hned zabírat řádek mezi projekty s procenty a deadlinem. Přepnout se to dá
 * kdykoliv potom nad mapou.
 */
function NewTaskDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (taskId: string) => void;
}) {
  const { state, createProject, createTask } = useStore();
  const projects = React.useMemo(
    () =>
      state.projects
        .filter((p) => p.archivedAt === null)
        .sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt)),
    [state.projects],
  );

  const [name, setName] = React.useState("");
  const [projectId, setProjectId] = React.useState<string>(NEW_PROJECT);
  const [projectName, setProjectName] = React.useState("");
  const [listed, setListed] = React.useState(true);

  // Při otevření se formulář vrátí na začátek; předvybraný je první projekt.
  React.useEffect(() => {
    if (!open) return;
    setName("");
    setProjectName("");
    setListed(true);
    setProjectId(projects[0]?.id ?? NEW_PROJECT);
  }, [open]);

  const fresh = projectId === NEW_PROJECT;
  const ready = name.trim() !== "" && (!fresh || projectName.trim() !== "");

  const submit = () => {
    if (!ready) return;
    const target = fresh
      ? createProject({ name: projectName.trim(), icon: "🧩", hidden: !listed }).id
      : projectId;
    // Cíl 1: úkol se zatím jen odškrtává. Jakmile se rozseká, počítá se z kusů.
    const task = createTask(target, { name: name.trim(), target: 1 });
    void tapFeedback();
    onCreated(task.id);
    onOpenChange(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Nový úkol k rozsekání"
      description="Úkol vždycky někam patří - buď do projektu, který už máš, nebo do nového."
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Zrušit
          </Button>
          <Button disabled={!ready} onClick={submit}>
            <Plus /> Založit
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <Field label="Co je potřeba udělat" htmlFor="atom-name">
          <Input
            id="atom-name"
            autoFocus
            value={name}
            placeholder="Např. Spustit web"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && ready) submit();
            }}
          />
        </Field>

        <Field label="Projekt" htmlFor="atom-project">
          <Select
            id="atom-project"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
                {p.hidden ? " (jen tady)" : ""}
              </option>
            ))}
            <option value={NEW_PROJECT}>— nový projekt —</option>
          </Select>
        </Field>

        {fresh ? (
          <>
            <Field label="Název projektu" htmlFor="atom-project-name">
              <Input
                id="atom-project-name"
                value={projectName}
                placeholder="Např. Nápady"
                onChange={(e) => setProjectName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && ready) submit();
                }}
              />
            </Field>

            <SwitchRow
              on={listed}
              onToggle={() => setListed((v) => !v)}
              title="Ukázat i v Projektech"
              hint={
                listed
                  ? "Běžný projekt s procenty, termínem a statistikami."
                  : "Zůstane jen v atomizéru - do seznamu projektů ani do přehledů se nedostane."
              }
            />
          </>
        ) : null}
      </div>
    </Dialog>
  );
}

const NEW_PROJECT = "__new__";

/** Úkoly nejvyšší úrovně napříč projekty, v pořadí projektů. */
function topTasks(state: MicroWinsState): Task[] {
  return state.projects
    .filter((p) => p.archivedAt === null)
    .sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt))
    .flatMap((p) => tasksOfProject(state, p.id));
}

function TaskStrip({
  tasks,
  current,
  onPick,
  onNew,
}: {
  tasks: Task[];
  current: Task | null;
  onPick: (id: string) => void;
  onNew: () => void;
}) {
  const { state } = useStore();
  const stripRef = React.useRef<HTMLDivElement>(null);

  /* Nový i načtený úkol přibývá na konec lišty, kam na telefonu není vidět.
     Vybraná dlaždice se proto do lišty dotočí sama. */
  React.useEffect(() => {
    stripRef.current
      ?.querySelector<HTMLElement>('[aria-pressed="true"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [current?.id]);

  return (
    /* Lišta se posouvá do boku - na telefon se vejdou dva a půl úkolu a
       přetahovat je není proč, pořadí drží projekt. */
    <div ref={stripRef} className="scroll-quiet -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <div className="flex w-max gap-2 pb-1">
        {tasks.map((task) => {
          const active = current?.id === task.id;
          const percent = taskPercent(state, task);
          const project = projectById(state, task.projectId);
          const atoms = atomsOf(state, task.id);
          const done = atoms.filter((a) => isTaskDone(state, a)).length;

          return (
            <Choice
              key={task.id}
              active={active}
              onClick={() => onPick(task.id)}
              className="flex w-44 shrink-0 flex-col gap-1.5 bg-card"
            >
              <span className="flex items-center gap-1.5 pr-4">
                <EntityIcon icon={task.icon} />
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{task.name}</span>
              </span>
              <span className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                {project?.hidden ? <EyeOff className="size-2.5 shrink-0" /> : null}
                <span className="truncate">{project?.name}</span>
              </span>
              <ProgressBar value={percent} />
              <span className="tabular text-xs text-muted-foreground">
                {displayPercent(percent)} % · {done} / {atoms.length}{" "}
                {plural(atoms.length, "atom", "atomy", "atomů")}
              </span>
            </Choice>
          );
        })}

        <button
          type="button"
          onClick={onNew}
          aria-label="Nový úkol k rozsekání"
          className="flex w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-2xl border border-dashed p-3 text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
        >
          <Plus className="size-4" />
          <span className="text-xs">Nový úkol</span>
        </button>
      </div>
    </div>
  );
}

// --- mapa jednoho úkolu -----------------------------------------------------

function AtomMap({ task }: { task: Task }) {
  const { state, deleteTask, updateProject } = useStore();
  const project = projectById(state, task.projectId);
  const [collapsed, setCollapsed] = React.useState<Set<string>>(() => new Set());
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [adding, setAdding] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState<Task | null>(null);

  const toggle = React.useCallback(
    (id: string) =>
      setCollapsed((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      }),
    [],
  );

  const below = descendantsOf(state, pending?.id ?? task.id).length;

  /* Sbalit jde všechno, co má pod sebou další kusy - kromě kořene. Sbalený
     kořen by z celé mapy nechal jeden rámeček a to není přehled, to je prázdno. */
  const parents = React.useMemo(
    () =>
      descendantsOf(state, task.id)
        .filter((t) => subtasksOf(state, t.id).length > 0)
        .map((t) => t.id),
    [state, task.id],
  );
  const allCollapsed = parents.length > 0 && parents.every((id) => collapsed.has(id));

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1">
        <Link
          href={`/tasks?id=${task.id}`}
          className={buttonVariants({ variant: "ghost", size: "sm", className: "px-2.5" })}
        >
          <ExternalLink /> Otevřít úkol
        </Link>
        {project ? (
          <Button
            variant="ghost"
            size="sm"
            className="px-2.5"
            onClick={() => updateProject(project.id, { hidden: !project.hidden })}
          >
            {project.hidden ? <Eye /> : <EyeOff />}
            {project.hidden ? "Ukázat v Projektech" : "Schovat z Projektů"}
          </Button>
        ) : null}
        {parents.length > 0 ? (
          <Button
            variant="ghost"
            size="sm"
            className="px-2.5"
            onClick={() => setCollapsed(allCollapsed ? new Set() : new Set(parents))}
          >
            {allCollapsed ? <ChevronsUpDown /> : <ChevronsDownUp />}
            {allCollapsed ? "Rozbalit" : "Sbalit"}
          </Button>
        ) : null}
      </div>

      <AtomCanvas
        root={task}
        collapsed={collapsed}
        onToggle={toggle}
        onOpen={(t) => setOpenId(t.id)}
        adding={adding}
        onAdding={setAdding}
      />

      <p className="px-1 text-xs text-muted-foreground">
        Buňku chytíš a přesuneš, puštěná na jinou se pod ni převěsí. Ťuknutím ji upravíš, plusem
        pod ní ji rozsekáš.
      </p>

      <AtomEditor
        task={openId ? (state.tasks.find((t) => t.id === openId) ?? null) : null}
        onClose={() => setOpenId(null)}
        onDelete={setPending}
      />

      <Dialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        title={pending ? `Smazat "${pending.name}"?` : ""}
        description={
          below > 0
            ? `Zmizí i ${below} ${plural(below, "kus", "kusy", "kusů")} pod ním. Postup se přepočítá.`
            : "Postup se přepočítá."
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => setPending(null)}>
              Zrušit
            </Button>
            <HoldButton
              onConfirm={() => {
                if (pending) deleteTask(pending.id);
                setPending(null);
              }}
            >
              <Trash2 /> Podržením smazat
            </HoldButton>
          </>
        }
      />
    </div>
  );
}

