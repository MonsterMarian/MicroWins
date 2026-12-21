"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { ProjectAnalytics } from "@/components/projects/project-analytics";

function ProjectStatsInner() {
  const id = useSearchParams().get("id") ?? "";
  return <ProjectAnalytics projectId={id} />;
}

export default function ProjectStatsPage() {
  return (
    <React.Suspense fallback={<div className="h-64 animate-pulse rounded-[1.25rem] bg-card" />}>
      <ProjectStatsInner />
    </React.Suspense>
  );
}
