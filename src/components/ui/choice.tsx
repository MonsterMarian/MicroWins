import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { active: boolean };

/** Dlaždice s volbou. Vybraná má obrys i fajfku, ať nestojí jen na barvě. */
export function Choice({ active, className, children, ...props }: Props) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "relative rounded-2xl bg-muted p-3 text-left transition-[transform,background-color,box-shadow] duration-200 active:scale-[0.98]",
        active ? "ring-2 ring-inset ring-primary" : "hover:bg-accent",
        className,
      )}
      {...props}
    >
      {children}
      {active ? (
        <span className="mw-pop absolute right-2 top-2 grid size-4 place-items-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-3" strokeWidth={3} />
        </span>
      ) : null}
    </button>
  );
}

/** Krátká volba v řadě (délka, den, doba). */
export function Chip({ active, className, ...props }: Props) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "tabular h-10 rounded-full px-3.5 text-sm transition-[transform,background-color] duration-200 active:scale-95",
        active ? "bg-muted font-semibold ring-2 ring-inset ring-primary" : "bg-muted hover:bg-accent",
        className,
      )}
      {...props}
    />
  );
}
