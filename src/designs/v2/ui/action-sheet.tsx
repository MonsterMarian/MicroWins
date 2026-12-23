"use client";

import type { LucideIcon } from "lucide-react";
import { BottomSheet } from "@/designs/v2/ui/bottom-sheet";
import { Button } from "@/designs/v2/ui/button";
import { cn } from "@/lib/utils";

export interface SheetAction {
  label: string;
  icon: LucideIcon;
  run: () => void;
  destructive?: boolean;
}

/** Nabídka „⋯“ jedné položky: akce pod sebou v dosahu palce. */
export function ActionSheet({
  open,
  onClose,
  title,
  actions,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  actions: SheetAction[];
}) {
  return (
    <BottomSheet open={open} onClose={onClose} title={title}>
      <div className="flex flex-col gap-1">
        {actions.map(({ label, icon: Icon, run, destructive }) => (
          <Button
            key={label}
            variant="ghost"
            className={cn("h-14 justify-start gap-3 px-3 text-base", destructive && "text-destructive")}
            onClick={() => {
              run();
              onClose();
            }}
          >
            <Icon className="size-5" /> {label}
          </Button>
        ))}
      </div>
    </BottomSheet>
  );
}
