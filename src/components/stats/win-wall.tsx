"use client";

import * as React from "react";
import { useStore } from "@/components/providers/store-provider";
import { addDays, dayName, formatDate } from "@/lib/date";
import { useValueChange } from "@/lib/motion";
import { dayRows, streakLine, streaks } from "@/lib/stats";
import { cn, plural } from "@/lib/utils";

const DAYS = 7;
/** Vyšší sloupec by kartu natáhl; přesný počet pak stojí nad ním. */
const MAX_BRICKS = 5;

/**
 * Dnešek a posledních sedm dní: co microwin, to cihla. Kdo dnes ještě nic
 * nezapsal, vidí v posledním sloupci obrys, kam první cihla patří.
 */
export function WinWall() {
  const { state, today } = useStore();
  const counts = React.useMemo(
    () => new Map(dayRows(state).map((row) => [row.date, row.count])),
    [state],
  );
  const streak = React.useMemo(() => streaks(state, today), [state, today]);
  const count = counts.get(today) ?? 0;
  const change = useValueChange(count);
  const days = Array.from({ length: DAYS }, (_, i) => addDays(today, i - DAYS + 1));

  return (
    <div className="flex flex-col gap-6 p-5">
      <div className="flex items-center gap-4">
        <span
          className={cn(
            "mw-score text-7xl leading-[0.8]",
            count > 0 ? "text-win" : "text-muted-foreground",
          )}
          aria-hidden
        >
          {count}
        </span>
        <div className="min-w-0">
          <h1 className="text-lg font-bold leading-tight">
            <span className="sr-only">{count} </span>
            {plural(count, "microwin", "microwiny", "microwinů")} dnes
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">{streakLine(streak)}</p>
        </div>
      </div>

      <ol className="flex items-end gap-1.5" aria-label="Microwiny za posledních 7 dní">
        {days.map((date) => {
          const wins = counts.get(date) ?? 0;
          const isToday = date === today;
          return (
            <li
              key={date}
              className="flex flex-1 flex-col items-center gap-1"
              aria-label={`${formatDate(date)}: ${wins}`}
            >
              {wins > MAX_BRICKS ? (
                <span className="tabular text-xs text-muted-foreground">{wins}</span>
              ) : null}
              {Array.from({ length: Math.min(wins, MAX_BRICKS) }, (_, i) => {
                const fresh = isToday && i === 0 && change !== null && change.delta > 0;
                return (
                  <span
                    key={fresh ? `fresh-${change.nonce}` : i}
                    className={cn(
                      "h-5 w-full rounded-[6px]",
                      isToday ? "bg-win" : "bg-win/45",
                      fresh && "mw-brick",
                    )}
                  />
                );
              })}
              {wins === 0 ? (
                <span
                  className={cn(
                    "w-full",
                    isToday
                      ? "h-5 rounded-[6px] border-2 border-dashed border-win/70"
                      : "h-1 rounded-full bg-track",
                  )}
                />
              ) : null}
              <span
                className={cn("mt-1 text-xs", isToday ? "font-bold" : "text-muted-foreground")}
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
