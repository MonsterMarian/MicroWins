"use client";

import * as React from "react";
import { tickFeedback } from "@/lib/native";
import { cn, formatCompact } from "@/lib/utils";

/** Vzdálenost dvou rysek v pixelech - tolik musí prst ujet na jeden krok. */
const GAP = 12;

/**
 * Kolečko s ryskami místo posuvníku: hodnota stojí pod pevnou ryskou
 * uprostřed a pásem se točí tahem do strany. Každý krok cvakne, takže se dá
 * ladit bez dívání (vzor Luminar a video DfPruJSxggG). Klávesnice jede po
 * šipkách, PageUp/PageDown po deseti.
 */
export function Ruler({
  value,
  max,
  step,
  onChange,
  "aria-label": ariaLabel,
  "aria-valuetext": valueText,
}: {
  value: number;
  max: number;
  /** Hodnota jedné rysky. */
  step: number;
  onChange: (value: number) => void;
  "aria-label": string;
  "aria-valuetext"?: string;
}) {
  const box = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(320);
  const drag = React.useRef<{ pointerId: number; x: number; start: number; last: number } | null>(null);

  React.useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Čtyři desetinná místa jako všude u úkolů, ať 0,5 + 0,5 nevyrobí 0,999…
  const snap = (v: number) =>
    Math.min(max, Math.max(0, Math.round(Math.round(v / step) * step * 1e4) / 1e4));

  const commit = (next: number) => {
    if (next === value) return;
    onChange(next);
    void tickFeedback();
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { pointerId: e.pointerId, x: e.clientX, start: value, last: value };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    // Ťuknutí ani chvění prstu hodnotou nehne, teprve půl rysky tahu.
    if (d.last === d.start && Math.abs(e.clientX - d.x) < GAP / 2) return;
    // Prst doleva posouvá pás doleva, takže pod rysku najíždí vyšší hodnota.
    const next = snap(d.start - ((e.clientX - d.x) / GAP) * step);
    if (next === d.last) return;
    d.last = next;
    commit(next);
  };

  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointerId === e.pointerId) drag.current = null;
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const by: Record<string, number> = {
      ArrowRight: step,
      ArrowUp: step,
      ArrowLeft: -step,
      ArrowDown: -step,
      PageUp: step * 10,
      PageDown: -step * 10,
    };
    if (e.key === "Home") commit(0);
    else if (e.key === "End") commit(max);
    else if (e.key in by) commit(snap(value + by[e.key]));
    else return;
    e.preventDefault();
  };

  const center = value / step;
  const half = Math.ceil(width / 2 / GAP) + 1;
  const ticks: number[] = [];
  for (let k = Math.floor(center) - half; k <= Math.ceil(center) + half; k++) {
    if (k >= 0 && k * step <= max + 1e-9) ticks.push(k);
  }

  return (
    <div
      ref={box}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
      className="relative h-16 w-full cursor-ew-resize touch-none select-none overflow-hidden rounded-md [mask-image:linear-gradient(90deg,transparent,black_18%,black_82%,transparent)]"
    >
      {ticks.map((k) => {
        const major = k % 10 === 0;
        const mid = k % 5 === 0;
        return (
          <React.Fragment key={k}>
            {major ? (
              <span
                className="tabular absolute top-0 -translate-x-1/2 whitespace-nowrap text-xs text-muted-foreground"
                style={{ left: width / 2 + (k - center) * GAP }}
                aria-hidden
              >
                {formatCompact(k * step)}
              </span>
            ) : null}
            <span
              aria-hidden
              className={cn(
                "absolute bottom-0 w-px -translate-x-1/2",
                major ? "h-7 bg-foreground/70" : mid ? "h-5 bg-muted-foreground/70" : "h-3.5 bg-muted-foreground/40",
              )}
              style={{ left: width / 2 + (k - center) * GAP }}
            />
          </React.Fragment>
        );
      })}
      <span
        aria-hidden
        className="absolute bottom-0 left-1/2 h-10 w-[3px] -translate-x-1/2 rounded-full bg-progress"
      />
    </div>
  );
}
