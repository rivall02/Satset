import type { ReactNode } from "react";
import { cn } from "./cn";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-3 rounded-[22px] border-[1.5px] border-dashed border-[var(--color-line)] p-6 text-center", className)}>
      {icon && (
        <span className="flex size-14 items-center justify-center rounded-[18px] bg-[var(--color-surface)] text-[var(--color-text)]">
          {icon}
        </span>
      )}
      <p className="text-base font-bold text-[var(--color-text)]">{title}</p>
      {description && <p className="max-w-[40ch] text-[15px] font-medium leading-[1.55] text-[var(--color-text-secondary)]">{description}</p>}
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-[18px] bg-[var(--color-surface-active)]", className)} />;
}
