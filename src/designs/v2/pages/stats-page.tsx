"use client";

import * as React from "react";
import { useStore } from "@/components/providers/store-provider";
import { MonthStrip } from "@/designs/v2/stats/day-table";
import { Heatmap } from "@/designs/v2/stats/heatmap";
import { PortfolioAnalytics } from "@/designs/v2/stats/portfolio-analytics";
import { StatCards } from "@/designs/v2/stats/stat-cards";
import { WinsOverview } from "@/designs/v2/stats/wins-overview";
import { TabPill, TabPills } from "@/designs/v2/ui/tab-pills";

type Section = "wins" | "projects";

export function StatsPage() {
  const { hydrated, state } = useStore();
  const [section, setSection] = React.useState<Section>("wins");

  if (!hydrated) {
    return (
      <div className="flex flex-col gap-4">
        <div className="h-28 animate-pulse rounded-[1.25rem] bg-card" />
        <div className="h-64 animate-pulse rounded-[1.25rem] bg-card" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight">Analýza</h1>

      <TabPills active={section}>
        {(
          [
            { id: "wins", label: "Microwiny" },
            { id: "projects", label: "Projekty" },
          ] as const
        ).map((t) => (
          <TabPill key={t.id} active={section === t.id} onClick={() => setSection(t.id)}>
            {t.label}
          </TabPill>
        ))}
      </TabPills>

      {section === "wins" ? (
        <>
          <StatCards />
          <MonthStrip />

          {state.microwins.length > 0 ? <Heatmap /> : null}
          <WinsOverview />
        </>
      ) : (
        <PortfolioAnalytics />
      )}
    </div>
  );
}
