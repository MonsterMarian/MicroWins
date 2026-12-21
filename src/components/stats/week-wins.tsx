"use client";

import * as React from "react";
import { useStore } from "@/components/providers/store-provider";
import { addDays, dayName, formatDate } from "@/lib/date";
import { dayRows, streakLine, streaks } from "@/lib/stats";
import { cn, plural } from "@/lib/utils";

const DAYS = 7;
/** Nejnižší strop grafu: jeden microwin nesmí vypadat jako plný sloupec. */
const MIN_SCALE = 3;

/**
 * Dnešek a posledních sedm dní: počet microwinů nahoře, pod ním týden
 * v tenkých sloupcích. Jantar svítí jen u dnů, kdy padl microwin.
 */
export function WeekWins() {
  const { state, today } = useStore();
  const counts = React.useMemo(
    () => new Map(dayRows(state).map((row) => [row.date, row.count])),
    [state],
  );
  const streak = React.useMemo(() => streaks(state, today), [state, today]);
  const count = counts.get(today) ?? 0;
  const days = Array.from({ length: DAYS }, (_, i) => addDays(today, i - DAYS + 1));
  const scale = Math.max(MIN_SCALE, ...days.map((d) => counts.get(d) ?? 0));

  return (
    <div className="flex flex-col gap-5 p-5">
      <div className="flex items-end gap-3">
        <span
          className={cn("mw-score text-5xl", count > 0 ? "text-win" : "text-muted-foreground")}
          aria-hidden
        >
          {count}
        </span>
        <div className="min-w-0 pb-0.5">
          <h2 className="text-base font-semibold leading-tight">
            <span className="sr-only">{count} </span>
            {plural(count, "microwin", "microwiny", "microwinů")} dnes
          </h2>
          <p className="text-sm text-muted-foreground">{streakLine(streak)}</p>
        </div>
      </div>

      <ol className="flex h-24 items-end gap-2" aria-label="Microwiny za posledních 7 dní">
        {days.map((date) => {
          const wins = counts.get(date) ?? 0;
          const isToday = date === today;
          return (
            <li
              key={date}
              className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
              aria-label={`${formatDate(date)}: ${wins}`}
            >
              <span className="tabular text-xs text-muted-foreground" aria-hidden>
                {wins > 0 ? wins : ""}
              </span>
              <span
                className={cn(
                  "w-full rounded-[3px] transition-[height] duration-300 ease-out motion-reduce:transition-none",
                  wins > 0 ? (isToday ? "bg-win" : "bg-win/50") : "bg-track",
                )}
                style={{ height: wins > 0 ? `${(wins / scale) * 3.5}rem` : "2px" }}
              />
              <span
                className={cn("text-xs", isToday ? "font-semibold text-foreground" : "text-muted-foreground")}
                aria-hidden
              >
                {dayName(date).slice(0, 2).toLowerCase()}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
