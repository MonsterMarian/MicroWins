import * as React from "react";
import { SwitchPill } from "@/designs/v2/ui/switch-pill";
import { cn } from "@/lib/utils";

/** Řádek se zapínací volbou: klepe se kamkoli do něj. */
export function SwitchRow({
  on,
  onToggle,
  title,
  hint,
  icon,
  className,
}: {
  on: boolean;
  onToggle: () => void;
  title: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onToggle}
      className={cn(
        "flex min-h-14 w-full items-center gap-3 rounded-2xl bg-muted px-4 py-3 text-left transition-colors hover:bg-accent active:bg-accent",
        className,
      )}
    >
      {icon ? <span className="grid size-8 shrink-0 place-items-center">{icon}</span> : null}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{title}</span>
        {hint ? <span className="mt-0.5 block text-xs text-muted-foreground">{hint}</span> : null}
      </span>
      <SwitchPill on={on} />
    </button>
  );
}

/** Související přepínače slepené do jedné plochy. */
export function SwitchGroup({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 overflow-hidden rounded-2xl [&>*]:rounded-none">{children}</div>
  );
}
