"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Podklad záložek: pilulka pod aktivní záložkou, která na novou přejede.
 * Aktivní záložku pozná podle `data-active="true"`.
 */
export function TabPills({
  active,
  className,
  children,
}: {
  active: string;
  className?: string;
  children: React.ReactNode;
}) {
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
    // Písmo se načte až po prvním změření a změní šířku záložek, ne nutně celého podkladu.
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    box.querySelectorAll("[data-active]").forEach((tab) => observer.observe(tab));
    return () => observer.disconnect();
  }, [active, children]);

  return (
    <div ref={ref} className={cn("relative flex w-max min-w-full rounded-2xl bg-card p-1", className)}>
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
      {...(props.role === "tab" ? { "aria-selected": active } : { "aria-pressed": active })}
      className={cn(
        "relative inline-flex h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-2.5 text-sm font-semibold transition-colors duration-200",
        active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground [&_svg]:size-4",
        className,
      )}
      {...props}
    />
  );
}
