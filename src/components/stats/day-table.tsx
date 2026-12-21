"use client";

import * as React from "react";
import { useStore } from "@/components/providers/store-provider";
import { dayOfMonth, dayShort, formatDate, monthDays, monthName } from "@/lib/date";
import { dayRows } from "@/lib/stats";
import { cn } from "@/lib/utils";

/**
 * Pruh dnů aktuálního měsíce.
 *
 * Celý měsíc se na displej nevejde, takže se pruh při otevření sám posune tak,
 * aby byl dnešek uprostřed - cílem je, aby uživatel po vstupu do Analýzy viděl
 * dnešek bez scrollování. Na začátku a na konci měsíce se posun zarazí o kraj,
 * dnešek je pak u okraje, ale pořád v obraze.
 */
export function MonthStrip() {
  const { state, today } = useStore();
  const scroller = React.useRef<HTMLDivElement>(null);
  const todayTile = React.useRef<HTMLDivElement>(null);

  const days = React.useMemo(() => {
    const map = new Map(dayRows(state).map((r) => [r.date, r.count]));
    return monthDays(today).map((date) => ({
      date,
      count: map.get(date) ?? 0,
      future: date > today,
    }));
  }, [state, today]);

  React.useEffect(() => {
    const box = scroller.current;
    const tile = todayTile.current;
    if (!box || !tile) return;
    // scrollTo se zarazí sám na 0 i na konci - kraje měsíce řešit netřeba.
    box.scrollTo({
      left: tile.offsetLeft - (box.clientWidth - tile.offsetWidth) / 2,
      behavior: "instant",
    });
  }, [today, days.length]);

  return (
    <section className="flex flex-col gap-2">
      {/* Souhrn měsíce (aktivní dny, microwiny) tady byl dvakrát - stejná čísla
          drží karty nad pruhem. Zůstal holý název měsíce jako popiska. */}
      <h2 className="text-sm font-medium text-muted-foreground">{monthName(today)}</h2>

      <div ref={scroller} className="scroll-quiet flex gap-1 overflow-x-auto pb-1">
        {days.map((d) => (
          <div
            key={d.date}
            ref={d.date === today ? todayTile : undefined}
            className={cn(
              "flex min-w-9 flex-1 flex-col items-center gap-1 rounded-md bg-card px-1.5 pb-1.5 pt-2",
              // Dny, které teprve přijdou, drží místo, ale netváří se jako propásnuté.
              d.future && "bg-transparent opacity-50",
              d.date === today && "ring-1 ring-inset ring-foreground/50",
            )}
            title={`${formatDate(d.date)}: ${d.count}`}
          >
            <span className="text-[10px] text-muted-foreground">{dayShort(d.date)}</span>
            <span
              className={cn(
                "tabular text-sm",
                d.count > 0 ? "font-semibold text-win" : "text-muted-foreground",
              )}
            >
              {d.count || "–"}
            </span>
            <span className="tabular text-[10px] leading-none text-muted-foreground/70">
              {dayOfMonth(d.date)}.
            </span>
            {/* Jantarová linka nese význam i bez barvy čísla - den s microwinem. */}
            <span className={cn("h-[3px] w-4 rounded-full", d.count > 0 ? "bg-win" : "bg-transparent")} />
          </div>
        ))}
      </div>
    </section>
  );
}
