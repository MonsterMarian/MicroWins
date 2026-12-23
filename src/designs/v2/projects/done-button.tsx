"use client";

import { Check } from "lucide-react";
import { Burst } from "@/designs/v2/ui/burst";
import { cn } from "@/lib/utils";

/**
 * Přepínač hotovo/nehotovo u úkolu s cílem 1.
 *
 * Podoba je jedna. Chvíli jich bylo pět, přepínaly se v Nastavení a všechny
 * dělaly totéž - lišily se jen tím, jak nahlas to říkají. Volba, u které
 * nezáleží na tom, jak dopadne, je jen další obrazovka k projití.
 */
export function DoneButton({
  done,
  onToggle,
  className,
}: {
  done: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={done}
      aria-label={done ? "Zrušit hotovo" : "Označit jako hotové"}
      className={cn(
        "flex items-center justify-center gap-3 rounded-2xl px-4 py-6 text-base font-semibold transition-[transform,background-color,color] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-[0.97]",
        done
          ? "bg-progress-muted text-progress-muted-foreground"
          : "bg-secondary text-secondary-foreground",
        className,
      )}
    >
      <span
        className={cn(
          "relative grid size-7 place-items-center rounded-[9px] border-2",
          done ? "border-progress bg-progress text-progress-foreground" : "border-muted-foreground/50",
        )}
      >
        {done ? <Check className="mw-pop size-5" strokeWidth={3} /> : null}
        <Burst done={done} />
      </span>
      {done ? "Hotovo" : "Označit jako hotové"}
    </button>
  );
}
