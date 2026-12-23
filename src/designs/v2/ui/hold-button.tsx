"use client";

import * as React from "react";
import { Button } from "@/designs/v2/ui/button";
import { tapFeedback } from "@/lib/native";

const HOLD_MS = 900;

/**
 * Tlačítko pro nevratnou akci: musí se podržet, výplň ukazuje, kolik zbývá,
 * a puštění dřív nic neudělá. Čtečka obrazovky podržet neumí a pošle rovnou
 * `click` bez stisku - ten projde hned.
 */
export function HoldButton({ onConfirm, children }: { onConfirm: () => void; children: React.ReactNode }) {
  const [holding, setHolding] = React.useState(false);
  const timer = React.useRef<number | null>(null);
  const pressed = React.useRef(false);

  const cancel = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    setHolding(false);
  };
  const start = () => {
    if (timer.current !== null) return;
    pressed.current = true;
    setHolding(true);
    void tapFeedback();
    timer.current = window.setTimeout(() => {
      cancel();
      onConfirm();
    }, HOLD_MS);
  };

  React.useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const isPressKey = (e: React.KeyboardEvent) => e.key === "Enter" || e.key === " ";

  return (
    <Button
      variant="destructive"
      className="relative touch-none select-none overflow-hidden"
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onBlur={cancel}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (isPressKey(e)) start();
      }}
      onKeyUp={(e) => {
        if (isPressKey(e)) cancel();
      }}
      onClick={() => {
        if (!pressed.current) onConfirm();
        pressed.current = false;
      }}
    >
      <span
        aria-hidden
        className="absolute inset-0 origin-left bg-black/25"
        style={{
          transform: `scaleX(${holding ? 1 : 0})`,
          transition: `transform ${holding ? HOLD_MS : 150}ms linear`,
        }}
      />
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </Button>
  );
}
