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
    <div className={cn("flex flex-col items-center px-4 py-10 text-center", className)}>
      {icon && <span className="mb-3 text-[var(--color-primary-text)]">{icon}</span>}
      <p className="text-sm font-bold text-[var(--color-text)]">{title}</p>
      {description && <p className="mt-1 max-w-[40ch] text-xs leading-relaxed text-[var(--color-text-secondary)]">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-[18px] bg-[var(--color-surface-active)]", className)} />;
}
