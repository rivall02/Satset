import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

export type ButtonVariant = "primary" | "dark" | "secondary" | "ghost" | "danger";
export type ButtonSize = "md" | "sm";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]",
  dark: "bg-[var(--color-navy)] text-[var(--color-cloud)] hover:bg-[var(--color-navy-surface)]",
  secondary:
    "border border-[var(--color-control-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]",
  ghost: "text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]",
  danger: "bg-[var(--color-error)] text-[var(--color-on-error)] hover:opacity-90",
};

const sizes: Record<ButtonSize, string> = {
  md: "min-h-12 px-[22px] py-3 text-sm",
  sm: "min-h-9 px-4 py-1.5 text-xs",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold",
    "transition-[transform,background-color,opacity] duration-[var(--duration-micro)] active:scale-[0.98]",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    variants[variant],
    sizes[size],
    extra
  );
}

type CommonProps = { variant?: ButtonVariant; size?: ButtonSize; loading?: boolean; children: ReactNode };

export function Button({
  variant,
  size,
  loading,
  className,
  children,
  disabled,
  type = "button",
  ...props
}: CommonProps & ComponentProps<"button">) {
  return (
    <button
      type={type}
      className={buttonClass(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && (
        <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  className,
  children,
  ...props
}: Omit<CommonProps, "loading"> & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonClass(variant, size, className as string)} {...props}>
      {children}
    </Link>
  );
}
