"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { AnimatedPercent, ProgressBar, type ProgressTone } from "@/designs/v2/ui/progress";
import { EntityIcon } from "@/designs/v2/ui/icon-picker";
import { useStore } from "@/components/providers/store-provider";
import { formatDate } from "@/lib/date";
import { daysLeftLabel, displayPercent, PACE_LABEL, pace, projectStats, type Pace } from "@/lib/projects";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Jantar patří výhře, skluz se proto říká slovem; barvu mění až projekt po termínu. */
export const PACE_TONE: Record<Pace, ProgressTone> = {
  none: "progress",
  done: "progress",
  ahead: "progress",
  behind: "progress",
  late: "destructive",
};

export function ProjectRow({ project }: { project: Project }) {
  const { state, today } = useStore();
  const stats = projectStats(state, project.id, today);
  if (!stats) return null;

  const done = stats.percent >= 100;
  const status = pace(stats);

  return (
    <Link
      href={`/projects?id=${project.id}`}
      className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/60 active:bg-accent"
    >
      <span
        className={cn(
          "relative grid size-11 shrink-0 place-items-center rounded-xl bg-muted text-lg transition-colors",
          done && "bg-progress-muted/60",
        )}
      >
        <EntityIcon icon={project.icon} size="lg" />
        {done ? (
          <span className="absolute -bottom-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-progress text-progress-foreground ring-2 ring-card">
            <CheckCircle2 className="size-3" />
          </span>
        ) : null}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-base font-medium">{project.name}</span>
        <ProgressBar value={stats.percent} tone={PACE_TONE[status]} className="my-1.5" />
        <span
          className={cn(
            "block truncate text-xs",
            stats.overdue ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {project.deadline
            ? [
                status === "behind" ? PACE_LABEL.behind : null,
                stats.daysLeft !== null && !done ? daysLeftLabel(stats.daysLeft) : null,
                status === "behind" ? null : `do ${formatDate(project.deadline)}`,
              ]
                .filter(Boolean)
                .join(", ")
            : `od ${formatDate(project.startDate)}`}
        </span>
      </span>

      <AnimatedPercent
        value={stats.percent}
        format={displayPercent}
        className={cn(
          "min-w-12 shrink-0 text-right text-base font-bold",
          done && "text-progress",
        )}
      />
    </Link>
  );
}
