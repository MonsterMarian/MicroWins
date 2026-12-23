"use client";

import { useStore } from "@/components/providers/store-provider";
import { TodayPanel } from "@/designs/v1/today-panel";
import { TreeView } from "@/designs/v1/tree/tree-view";

export function TreePage() {
  const { hydrated } = useStore();

  if (!hydrated) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-40 animate-pulse rounded-xl border bg-muted/40" />
        <div className="h-64 animate-pulse rounded-xl border bg-muted/40" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <TodayPanel />
      <TreeView />
    </div>
  );
}
