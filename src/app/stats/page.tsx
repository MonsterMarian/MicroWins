"use client";

import { useViews } from "@/designs/design-root";

export default function Page() {
  const { StatsPage } = useViews();
  return <StatsPage />;
}
