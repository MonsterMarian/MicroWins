import * as React from "react";
import { ChevronDown } from "lucide-react";

/** Rozbalovací část pro to, co většinou není potřeba. */
export function Disclosure({
  title,
  hint,
  defaultOpen,
  children,
}: {
  title: React.ReactNode;
  hint?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details open={defaultOpen} className="group">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{title}</span>
          {hint ? <span className="block text-xs text-muted-foreground group-open:hidden">{hint}</span> : null}
        </span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <div className="pt-3">{children}</div>
    </details>
  );
}
