"use client";

import * as React from "react";
import { DESIGNS, getDesign, setDesign, subscribeDesign } from "@/lib/design";
import { cn } from "@/lib/utils";

/** Přepínač vzhledu appky - stejný ve všech vzhledech, ať se dá vždycky přepnout zpátky. */
export function DesignChoice() {
  const current = React.useSyncExternalStore(subscribeDesign, getDesign, () => null);

  return (
    <div className="grid grid-cols-2 gap-2">
      {DESIGNS.map(({ id, label, hint }) => (
        <button
          key={id}
          type="button"
          aria-pressed={current === id}
          onClick={() => setDesign(id)}
          className={cn(
            "flex flex-col gap-1 rounded-lg border px-3 py-2.5 text-left transition-colors",
            current === id ? "border-foreground/40 bg-accent" : "hover:bg-accent/50",
          )}
        >
          <span className="text-sm font-medium">{label}</span>
          <span className="text-xs text-muted-foreground">{hint}</span>
        </button>
      ))}
    </div>
  );
}
