"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useViews } from "@/designs/design-root";

/**
 * Detail jede přes `?id=`, ne přes dynamickou routu. Statický export (a tím
 * i APK) neumí předgenerovat cesty pro id, která vzniknou až v telefonu.
 */
function Inner() {
  const { ProjectAnalytics } = useViews();
  return <ProjectAnalytics projectId={useSearchParams().get("id") ?? ""} />;
}

export default function Page() {
  return (
    <React.Suspense fallback={<div className="h-64 animate-pulse rounded-lg bg-muted/40" />}>
      <Inner />
    </React.Suspense>
  );
}
