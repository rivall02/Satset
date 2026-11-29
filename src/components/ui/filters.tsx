"use client";

import { cn } from "./cn";
import { IconCheck } from "./icons";

type Option<T extends string> = { value: T; label: string; count?: number };
type Props<T extends string> = {
  options: ReadonlyArray<Option<T>>;
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
};

export function ChipFilter<T extends string>({ options, value, onChange, label, className }: Props<T>) {
  return (
    <div role="group" aria-label={label} className={cn("flex gap-2 overflow-x-auto pb-1", className)}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border-[1.5px] px-4 text-xs font-semibold transition-colors",
              active
                ? "border-[var(--color-green)] bg-[var(--color-green)] text-[var(--color-navy)]"
                : "border-[var(--color-text-secondary)] text-[var(--color-text)] hover:border-[var(--color-text)]"
            )}
          >
            {active && <IconCheck size={14} />}
            {o.label}
            {o.count !== undefined && <span className="ml-1.5 tabular-nums">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Pengganti tampilan dalam satu halaman */
export function Tabs<T extends string>({ options, value, onChange, label, className }: Props<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-[var(--color-line)] bg-[var(--color-surface)] p-1", className)}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "min-h-9 shrink-0 rounded-full px-4 text-xs font-semibold transition-colors",
              active
                ? "bg-[var(--color-green)] text-[var(--color-navy)]"
                : "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
