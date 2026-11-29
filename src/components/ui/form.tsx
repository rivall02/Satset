"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "./cn";
import { IconCaretDown } from "./icons";

/* Batas input memakai warna teks sekunder: kontras minimal 3:1 */
export const controlClass =
  "w-full rounded-[12px] border border-[var(--color-control-border)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-link)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-link)] disabled:opacity-50 aria-invalid:border-[var(--color-error)]";

type FieldProps = { label: string; error?: string; hint?: ReactNode };

function Field({ id, label, error, hint, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-[var(--color-text)]">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-[var(--color-text-secondary)]">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs font-semibold text-[var(--color-error)]">
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({ label, error, hint, className, id, ...props }: FieldProps & ComponentProps<"input">) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Field id={fieldId} label={label} error={error} hint={hint}>
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={cn(controlClass, className)}
        {...props}
      />
    </Field>
  );
}

export function Textarea({ label, error, hint, className, id, ...props }: FieldProps & ComponentProps<"textarea">) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Field id={fieldId} label={label} error={error} hint={hint}>
      <textarea id={fieldId} aria-invalid={error ? true : undefined} className={cn(controlClass, "min-h-24", className)} {...props} />
    </Field>
  );
}

export function Select({ label, error, hint, className, id, children, ...props }: FieldProps & ComponentProps<"select">) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Field id={fieldId} label={label} error={error} hint={hint}>
      <span className="relative block">
        <select id={fieldId} aria-invalid={error ? true : undefined} className={cn(controlClass, "appearance-none pr-11", className)} {...props}>
          {children}
        </select>
        <IconCaretDown size={20} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text)]" />
      </span>
    </Field>
  );
}

export function Checkbox({ label, className, ...props }: { label: ReactNode } & Omit<ComponentProps<"input">, "type">) {
  return (
    <label className={cn("flex min-h-9 cursor-pointer items-center gap-2 text-sm text-[var(--color-text)]", className)}>
      <input type="checkbox" className="size-5 shrink-0 accent-[var(--color-green)]" {...props} />
      {label}
    </label>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-7 w-12 shrink-0 rounded-full border transition-colors disabled:opacity-50",
        checked
          ? "border-[var(--color-green)] bg-[var(--color-green)]"
          : "border-[var(--color-control-border)] bg-[var(--color-surface-active)]"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute left-0.5 top-0.5 size-[22px] rounded-full transition-transform duration-[var(--duration-standard)]",
          checked ? "translate-x-5 bg-[var(--color-navy)]" : "bg-[var(--color-control-border)]"
        )}
      />
    </button>
  );
}
