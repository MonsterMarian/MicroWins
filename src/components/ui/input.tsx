import * as React from "react";
import { cn, formatPlain, NUMBER_MAX, NUMBER_MAX_DIGITS, parseNumber, parseWhole } from "@/lib/utils";

/** Číselné pole pustí jen tolik znaků, kolik má největší povolené číslo (desetinné o pár víc na čárku). */
function numericMaxLength(inputMode: React.HTMLAttributes<HTMLInputElement>["inputMode"]) {
  if (inputMode === "numeric") return NUMBER_MAX_DIGITS;
  if (inputMode === "decimal") return NUMBER_MAX_DIGITS + 5;
  return undefined;
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      maxLength={numericMaxLength(props.inputMode)}
      className={cn(
        "flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors",
        "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

/**
 * Pole na číslo (celé, s `decimal` i desetinné), které se ukládá rovnou při psaní. Rozepsaný text si drží
 * samo: kdyby ukazovalo jen uloženou hodnotu, nešlo by ho vymazat a z 1 by
 * přepsáním na 5 vzniklo 15.
 */
export function WholeInput({
  value,
  min = 0,
  max = NUMBER_MAX,
  decimal = false,
  onCommit,
  onBlur,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "min" | "max" | "onChange"> & {
  value: number;
  min?: number;
  /** Víc pole nepustí: napsané číslo se srazí na strop a ten se v poli i ukáže. */
  max?: number;
  /** Pustí i desetinné číslo ("0,5"). */
  decimal?: boolean;
  onCommit: (value: number) => void;
}) {
  const [draft, setDraft] = React.useState<string | null>(null);
  return (
    <Input
      inputMode={decimal ? "decimal" : "numeric"}
      {...props}
      value={draft ?? (decimal ? formatPlain(value) : String(value))}
      onChange={(e) => {
        const next = (decimal ? parseNumber : parseWhole)(e.target.value);
        if (Number.isFinite(next) && next > max) {
          setDraft(String(max));
          onCommit(max);
          return;
        }
        setDraft(e.target.value);
        if (Number.isFinite(next) && next >= min) onCommit(next);
      }}
      onBlur={(e) => {
        setDraft(null);
        onBlur?.(e);
      }}
    />
  );
}

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors",
      "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      className,
    )}
    {...props}
  />
));
Select.displayName = "Select";

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

export function Field({
  label,
  hint,
  children,
  htmlFor,
  className,
}: {
  label: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
  htmlFor?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
