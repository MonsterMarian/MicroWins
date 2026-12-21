"use client";

import * as React from "react";
import { Figures, type Figure } from "@/components/ui/figures";
import { useStore } from "@/components/providers/store-provider";
import { formatDate } from "@/lib/date";
import { streaks, totals } from "@/lib/stats";
import { plural } from "@/lib/utils";

export function StatCards() {
  const { state, today } = useStore();
  const t = React.useMemo(() => totals(state, today), [state, today]);
  const s = React.useMemo(() => streaks(state, today), [state, today]);

  const cards: Figure[] = [
    {
      label: "Aktuální série",
      value: `${s.current} ${plural(s.current, "den", "dny", "dní")}`,
      hint: s.todayDone
        ? "dnešek zapsaný"
        : s.atRisk
          ? "dnes ještě nic - série visí na vlásku"
          : "začni novou",
      tone: s.todayDone ? "win" : undefined,
    },
    {
      label: "Nejdelší série",
      value: `${s.longest} ${plural(s.longest, "den", "dny", "dní")}`,
      hint: s.current > 0 && s.current >= s.longest ? "právě teď ji držíš" : "osobní maximum",
    },
    {
      label: "Microwinů celkem",
      value: String(t.allTime),
      hint: `${t.avgPerActiveDay} na aktivní den`,
    },
    {
      label: "Posledních 7 dní",
      value: String(t.last7),
      hint: `30 dní: ${t.last30}`,
    },
    {
      label: "Tento měsíc",
      value: String(t.thisMonth),
      hint: `dnes: ${t.today}`,
    },
    {
      label: "Nejlepší den",
      value: t.bestDay ? String(t.bestDay.count) : "—",
      hint: t.bestDay ? formatDate(t.bestDay.date) : "zatím žádný",
    },
  ];

  return <Figures items={cards} className="sm:grid-cols-3" />;
}
