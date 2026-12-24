"use client";

import * as React from "react";
import { CalendarCheck, Check, Flame, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { Disclosure } from "@/components/ui/disclosure";
import { ProgressBar } from "@/components/ui/progress";
import { useStore } from "@/components/providers/store-provider";
import { formatDate } from "@/lib/date";
import { dayRows, winDetail } from "@/lib/stats";
import {
  achievedMilestones,
  nextMilestones,
  type MilestoneKind,
  type WinMilestone,
} from "@/lib/milestones";
import { cn, formatNumber, plural } from "@/lib/utils";

export function TodayPanel() {
  const { state, today } = useStore();
  const todayRow = React.useMemo(
    () => dayRows(state).find((r) => r.date === today) ?? null,
    [state, today],
  );

  const count = todayRow?.count ?? 0;

  /* Týden ve sloupcích patří do Dnes; tady stačí, co dnes padlo. */
  return (
    <Card className="mw-hero overflow-hidden">
      <div className="flex items-baseline gap-3 p-5 pb-3">
        <span
          className={cn("mw-score text-4xl", count > 0 ? "text-win" : "text-muted-foreground")}
          aria-hidden
        >
          {count}
        </span>
        <h2 className="text-base font-semibold">
          <span className="sr-only">{count} </span>
          {plural(count, "microwin", "microwiny", "microwinů")} dnes
        </h2>
      </div>

      {todayRow ? (
        <ul className="flex flex-col px-5 pb-2">
          {todayRow.items.map((item) => (
            <li
              key={item.microwin.id}
              className="flex flex-wrap items-center gap-x-2 gap-y-0.5 border-t py-3"
            >
              <Trophy className="size-4 shrink-0 text-win" />
              {/* Přehled dne: dlouhý win ukáže dva řádky, celý je ve stromu. */}
              <span className="line-clamp-2 min-w-0 text-sm font-medium">{item.text}</span>
              <span className="text-xs text-muted-foreground">{winDetail(item)}</span>
              {item.path ? (
                <span className="ml-auto min-w-0 truncate text-xs text-muted-foreground">{item.path}</span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-5 pb-5 text-sm text-muted-foreground">
          Zatím nic. Zapiš záznam k winu níž - každý nový rekord je microwin.
        </p>
      )}
    </Card>
  );
}

const KIND_ICON: Record<MilestoneKind, React.ComponentType<{ className?: string }>> = {
  total: Trophy,
  streak: Flame,
  activeDays: CalendarCheck,
};

/**
 * Milníky se nikde nezaškrtávají - `lib/milestones.ts` je počítá ze stavu,
 * takže se překlopí ve chvíli, kdy microwin nebo den série skutečně padne.
 */
export function WinMilestones() {
  const { state } = useStore();
  const next = React.useMemo(() => nextMilestones(state), [state]);
  const done = React.useMemo(() => achievedMilestones(state), [state]);

  if (next.length === 0 && done.length === 0) return null;

  return (
    <Card className="flex flex-col gap-4 p-5">
      <CardTitle>Milníky</CardTitle>

      <ul className="flex flex-col gap-2.5">
        {next.map((m) => (
          <MilestoneRow key={m.id} milestone={m} />
        ))}
      </ul>

      {done.length > 0 ? (
        <Disclosure
          title={`${done.length} ${plural(done.length, "splněný", "splněné", "splněných")}`}
        >
          <ul className="flex flex-wrap gap-1.5">
            {done.map((m) => (
              <li key={m.id}>
                <Badge
                  className="tabular"
                  title={m.achievedOn ? `splněno ${formatDate(m.achievedOn)}` : undefined}
                >
                  <Check /> {m.label}
                </Badge>
              </li>
            ))}
          </ul>
        </Disclosure>
      ) : null}
    </Card>
  );
}

function MilestoneRow({ milestone }: { milestone: WinMilestone }) {
  const Icon = KIND_ICON[milestone.kind];
  const remaining = Math.max(0, milestone.target - milestone.current);
  const pct = (milestone.current / milestone.target) * 100;

  return (
    <li className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <Icon className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="min-w-0 truncate text-sm">{milestone.label}</span>
        <span className="tabular ml-auto shrink-0 text-xs text-muted-foreground">
          {formatNumber(milestone.current)} / {formatNumber(milestone.target)} · chybí{" "}
          {formatNumber(remaining)}
        </span>
      </div>
      <ProgressBar value={pct} size="sm" tone="win" />
    </li>
  );
}
