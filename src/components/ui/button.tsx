import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

export type ButtonVariant = "primary" | "dark" | "secondary" | "ghost" | "danger";
export type ButtonSize = "md" | "sm";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--color-primary)] text-[var(--color-on-primary)]",
  dark: "bg-[var(--color-navy)] text-[var(--color-cloud)]",
  secondary:
    "border-[1.5px] border-[var(--color-text)] text-[var(--color-text)]",
  ghost: "text-[var(--color-text)]",
  danger: "bg-[var(--color-error)] text-[var(--color-on-error)]",
};

const sizes: Record<ButtonSize, string> = {
  md: "min-h-12 px-[22px] py-3 text-[15px] leading-tight",
  sm: "min-h-9 px-4 py-1.5 text-xs",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold",
    "transition-[transform,opacity] duration-[var(--duration-micro)] hover:opacity-[0.88] active:scale-[0.98] active:opacity-80",
    "disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40",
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
