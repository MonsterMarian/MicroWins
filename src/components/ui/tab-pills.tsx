"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Podklad záložek: pilulka pod aktivní záložkou, která na novou přejede.
 * Aktivní záložku pozná podle `data-active="true"`.
 */
export function TabPills({ active, children }: { active: string; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [pill, setPill] = React.useState<{ left: number; width: number } | null>(null);

  React.useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const measure = () => {
      const tab = box.querySelector<HTMLElement>('[data-active="true"]');
      if (!tab) return setPill(null);
      const left = tab.getBoundingClientRect().left - box.getBoundingClientRect().left;
      setPill({ left, width: tab.offsetWidth });
    };
    measure();
    // Šířka záložek se změní i po načtení písma a po přeskládání.
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [active, children]);

  return (
    <div ref={ref} className="relative w-max min-w-full rounded-2xl bg-card p-1">
      {pill ? (
        <span
          aria-hidden
          className="absolute inset-y-1 left-0 rounded-xl bg-primary transition-[transform,width] duration-300 ease-[cubic-bezier(0.3,1.25,0.5,1)] motion-reduce:transition-none"
          style={{ width: pill.width, transform: `translateX(${pill.left}px)` }}
        />
      ) : null}
      {children}
    </div>
  );
}

export function TabPill({
  active,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { active: boolean }) {
  return (
    <button
      type="button"
      data-active={active}
      aria-pressed={active}
      className={cn(
        "relative h-10 flex-1 whitespace-nowrap rounded-xl px-2.5 text-sm font-semibold transition-colors duration-200",
        active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
        className,
      )}
      {...props}
    />
  );
}
