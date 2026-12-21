"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { TaskAnalytics } from "@/components/projects/task-analytics";

function TaskStatsInner() {
  const id = useSearchParams().get("id") ?? "";
  return <TaskAnalytics taskId={id} />;
}

export default function TaskStatsPage() {
  return (
    <React.Suspense fallback={<div className="h-64 animate-pulse rounded-[1.25rem] bg-card" />}>
      <TaskStatsInner />
    </React.Suspense>
  );
}
