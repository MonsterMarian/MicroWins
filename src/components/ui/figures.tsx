import { cn } from "@/lib/utils";

export interface Figure {
  label: string;
  value: string;
  hint?: string;
  /** Barvu dostane jen údaj, který znamená výhru, dnešní postup, nebo prošvih. */
  tone?: "win" | "progress" | "late";
}

/**
 * Klíčové údaje v jedné ploše dělené vlasovými čarami - místo řady stejných
 * dlaždic, z nichž každá křičí stejně nahlas.
 */
export function Figures({ items, className }: { items: Figure[]; className?: string }) {
  return (
    <dl className={cn("grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-border", className)}>
      {items.map((f) => (
        <div key={f.label} className="flex min-w-0 flex-col gap-1.5 bg-card p-4">
          <dt className="text-sm text-muted-foreground">{f.label}</dt>
          <dd
            className={cn(
              "mw-score text-2xl",
              f.tone === "win" && "text-win",
              f.tone === "progress" && "text-progress-muted-foreground",
              f.tone === "late" && "text-destructive",
            )}
          >
            {f.value}
          </dd>
          {f.hint ? (
            <dd className="truncate text-xs text-muted-foreground" title={f.hint}>
              {f.hint}
            </dd>
          ) : null}
        </div>
      ))}
    </dl>
  );
}
