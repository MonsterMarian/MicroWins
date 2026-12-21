import { useValueChange } from "@/lib/motion";

/** Tečky, které se rozletí ve chvíli odškrtnutí. Patří do rodiče s `relative`. */
export function Burst({ done }: { done: boolean }) {
  const change = useValueChange(done ? 1 : 0);
  if (!change || change.delta < 0) return null;

  return (
    <span key={change.nonce} aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
      {Array.from({ length: 8 }, (_, i) => (
        <span
          key={i}
          className="mw-burst col-start-1 row-start-1 size-1 rounded-full bg-win"
          style={{ "--angle": `${i * 45}deg` } as React.CSSProperties}
        />
      ))}
    </span>
  );
}
