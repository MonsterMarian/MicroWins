"use client";

import { useStore } from "@/components/providers/store-provider";
import { TodayPanel, WinMilestones } from "@/designs/v2/today-panel";
import { TreeView } from "@/designs/v2/tree/tree-view";

export function TreePage() {
  const { hydrated } = useStore();

  if (!hydrated) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-40 animate-pulse rounded-[1.25rem] bg-card" />
        <div className="h-64 animate-pulse rounded-[1.25rem] bg-card" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <TodayPanel />
      <TreeView />
      <WinMilestones />
    </div>
  );
}
