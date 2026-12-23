"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/designs/v2/ui/button";
import { lockBodyScroll } from "@/components/ui/scroll-lock";

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  fullScreen?: boolean;
}

/** Otevřené dialogy v pořadí, jak přišly - kvůli Escape u vnořených oken. */
const dialogStack: object[] = [];

/**
 * Odlehčený dialog bez externích závislostí - stejné API jako shadcn/ui,
 * takže se dá později nahradit komponentou z 21st.dev bez zásahu do volání.
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  className,
  fullScreen,
}: DialogProps) {
  const [mounted, setMounted] = React.useState(false);
  const panelRef = React.useRef<HTMLDivElement>(null);
  /* Volající často předá funkci přímo v JSX. Efekt na ní nesmí záviset: běžel by
     po každém překreslení a fokus by při psaní skákal zpátky na první pole. */
  const onOpenChangeRef = React.useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  React.useEffect(() => setMounted(true), []);

  React.useEffect(() => {
    // Až s `mounted`: dialog otevřený rovnou při připojení ještě nemá panel, kam dát fokus.
    if (!open || !mounted) return;
    // Dialogy se dají vnořit (výběr ikony nad formulářem projektu). Escape smí
    // zavřít jen ten nejvýš, jinak by zmizely oba naráz.
    const token = {};
    dialogStack.push(token);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && dialogStack[dialogStack.length - 1] === token) {
        onOpenChangeRef.current(false);
      }
    };
    document.addEventListener("keydown", onKey);
    const unlockScroll = lockBodyScroll();
    // Napřed pole formuláře, teprve pak tlačítka - jinak by fokus sebral křížek.
    const panel = panelRef.current;
    const focusTarget =
      panel?.querySelector<HTMLElement>("input:not([type='hidden']), select, textarea") ??
      panel?.querySelector<HTMLElement>("button");
    focusTarget?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      const at = dialogStack.indexOf(token);
      if (at !== -1) dialogStack.splice(at, 1);
      unlockScroll();
    };
  }, [open, mounted]);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-50 flex justify-center",
        fullScreen
          ? "items-start sm:items-center"
          // Malé okno (potvrzení, krátký formulář) patří doprostřed. U horní
          // hrany vypadalo ztracené: pár řádků nahoře a pod nimi půl displeje
          // prázdna. Odsazení drží i dlouhé okno mimo výřezy a pruh gest.
          : "items-center px-4 pt-[calc(1rem+var(--mw-safe-top))] pb-[calc(1rem+var(--mw-safe-bottom))] sm:px-0 sm:pt-0 sm:pb-0",
      )}
    >
      <div
        className={cn("absolute inset-0 bg-black/40", fullScreen && "hidden sm:block")}
        onClick={() => onOpenChange(false)}
        aria-hidden
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "mw-raised animate-in-up relative z-10 w-full bg-popover shadow-lg",
          // Výška je pevná (`h-[100dvh]`), ne minimální. `min-h` totiž nechá
          // panel vyrůst do výšky obsahu - a `overflow-y-auto` pak nemá co
          // odříznout, takže se nikde neroluje a konec nastavení je
          // nedosažitelný. S pevnou výškou má panel kam scrollovat.
          fullScreen
            ? "h-[100dvh] overflow-y-auto px-5 pb-[calc(2rem+var(--mw-safe-bottom))] pt-[calc(1.5rem+var(--mw-safe-top))] sm:h-auto sm:max-h-[85dvh] sm:max-w-md sm:rounded-xl sm:border sm:p-5 sm:pb-8"
            : "max-h-[calc(100dvh-2rem-var(--mw-safe-top)-var(--mw-safe-bottom))] max-w-md overflow-y-auto rounded-3xl p-6 sm:max-h-[85dvh]",
          className,
        )}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-bold tracking-tight">{title}</h2>
            {description ? (
              <p className="text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="-mr-2 -mt-2 size-11 shrink-0"
            aria-label="Zavřít"
            onClick={() => onOpenChange(false)}
          >
            <X />
          </Button>
        </div>
        {children}
        {footer ? <div className="mt-6 flex justify-end gap-2">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}
