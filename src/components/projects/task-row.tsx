"use client";

import * as React from "react";
import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { AnimatedPercent, ProgressBar } from "@/components/ui/progress";
import { EntityIcon } from "@/components/ui/icon-picker";
import { useStore } from "@/components/providers/store-provider";
import { formatDate } from "@/lib/date";
import {
  displayPercent,
  isBinaryTask,
  isTaskDone,
  progressSourceOf,
  subtasksOf,
  taskPercent,
  taskDeltaToday,
} from "@/lib/projects";
import type { Task } from "@/lib/types";
import { cn, formatCompact, formatTenth, plural } from "@/lib/utils";

/**
 * Řádek úkolu v seznamu. Schválně nic nepřepíná: dřív tu vlevo bylo
 * zaškrtávátko, které jedním ťuknutím vyhnalo úkol na sto procent - a protože
 * sedělo hned vedle názvu, spouštělo se hlavně omylem. Postup se teď mění
 * výhradně v detailu úkolu, řádek je jen cesta tam.
 */
export function TaskRow({
  task,
  showProject,
  compact,
}: {
  task: Task;
  showProject?: string;
  compact?: boolean;
}) {
  const { state, today } = useStore();
  const percent = taskPercent(state, task);
  const done = isTaskDone(state, task);
  const children = subtasksOf(state, task.id);
  const overdue = task.dueDate !== null && task.dueDate < today && !done;
  const deltaToday = taskDeltaToday(state, task, today);
  /* Cíl 1 bez podúkolů je jen "hotovo / nehotovo" - pruh ani "1 / 1" k tomu
     nic nedodají, takže zbyde samotný stav u ikony. */
  const binary = isBinaryTask(state, task);
  const source = progressSourceOf(state, task);
  const ownLabel = `${formatCompact(task.current)} / ${formatCompact(task.target)}${task.unit ? ` ${task.unit}` : ""}`;
  const subtasksLabel = `${children.filter((c) => isTaskDone(state, c)).length} / ${children.length} ${plural(
    children.length,
    "podúkol",
    "podúkoly",
    "podúkolů",
  )}`;

  return (
    <Link
      href={`/tasks?id=${task.id}`}
      className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/50 active:bg-accent"
    >
      <span className="relative grid size-8 shrink-0 place-items-center text-xl">
        <EntityIcon icon={task.icon} size="lg" />
        {/* Bez ikony by odznak visel v rohu prázdného místa - pak stojí uprostřed sám. */}
        {done ? (
          <span
            className={cn(
              "grid place-items-center rounded-full bg-progress text-progress-foreground",
              task.icon ? "absolute -bottom-1 -right-1 size-4 ring-2 ring-card" : "size-6",
            )}
          >
            <Check className={task.icon ? "size-2.5" : "size-3.5"} />
          </span>
        ) : null}
      </span>

      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block truncate text-base font-medium",
            done && "text-muted-foreground line-through",
          )}
        >
          {task.name}
        </span>
        {binary ? null : <ProgressBar value={percent} className="my-1.5" />}
        {!compact ? (
          <span className="flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
            {/* Řádek říká totéž co detail: čísla, podúkoly, nebo obojí. */}
            {binary ? null : (
              <span className="tabular line-clamp-2">
                {source === "own"
                  ? ownLabel
                  : source === "subtasks"
                    ? subtasksLabel
                    : `${ownLabel} · ${subtasksLabel}`}
              </span>
            )}
            {task.dueDate ? (
              <span className={cn(overdue && "text-destructive")}>
                termín {formatDate(task.dueDate)}
              </span>
            ) : null}
            {showProject ? <span>{showProject}</span> : null}
            {deltaToday > 0.05 ? (
              <span className="text-progress font-medium">+{formatTenth(deltaToday)} % dnes</span>
            ) : null}
          </span>
        ) : null}
      </span>

      {binary ? (
        <span
          className={cn(
            "shrink-0 text-xs font-medium",
            done ? "text-progress" : "text-muted-foreground",
          )}
        >
          {done ? "hotovo" : "nehotovo"}
        </span>
      ) : (
        <AnimatedPercent
          value={percent}
          format={displayPercent}
          className={cn(
            "min-w-12 shrink-0 text-right text-base font-bold",
            done && "text-progress",
          )}
        />
      )}

      {/* Šipka místo zmizelého zaškrtávátka - řádek tím říká, že vede dál. */}
      <ChevronRight className="size-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
