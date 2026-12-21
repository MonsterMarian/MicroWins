"use client";

import * as React from "react";
import { useStore } from "@/components/providers/store-provider";
import { MonthStrip } from "@/components/stats/day-table";
import { Heatmap } from "@/components/stats/heatmap";
import { PortfolioAnalytics } from "@/components/stats/portfolio-analytics";
import { StatCards } from "@/components/stats/stat-cards";
import { WinsOverview } from "@/components/stats/wins-overview";
import { TabPill, TabPills } from "@/components/ui/tab-pills";

type Section = "wins" | "projects";

export default function StatsPage() {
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
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Analýza</h1>
        <p className="text-sm text-muted-foreground">
          Série microwinů a tempo projektů na jednom místě.
        </p>
      </header>

      <TabPills active={section}>
        <div className="flex">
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
        </div>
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
